import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createChannel, getChannelsByUserId, getChannelById, updateChannel, deleteChannel, getChannelStats } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  channels: router({
    list: protectedProcedure.query(({ ctx }) =>
      getChannelsByUserId(ctx.user.id)
    ),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getChannelById(input.id)),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        streamUrl: z.string().url(),
        thumbnailUrl: z.string().url().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createChannel({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          streamUrl: input.streamUrl,
          thumbnailUrl: input.thumbnailUrl,
          isActive: 1,
          viewerCount: 0,
          isOnline: 0,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        streamUrl: z.string().url().optional(),
        thumbnailUrl: z.string().url().optional(),
        viewerCount: z.number().optional(),
        isOnline: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return updateChannel(id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => deleteChannel(input.id)),

    stats: protectedProcedure
      .input(z.object({ channelId: z.number() }))
      .query(async ({ input }) => getChannelStats(input.channelId)),
  }),
});

export type AppRouter = typeof appRouter;
