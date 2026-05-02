import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { Radio, Users, Copy, ArrowLeft, Edit, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export default function ChannelView() {
  const [match, params] = useRoute("/channels/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const channelId = parseInt(params?.id || "0");
  const { data: channel, isLoading } = trpc.channels.get.useQuery(
    { id: channelId },
    { enabled: !!channelId }
  );
  const deleteMutation = trpc.channels.delete.useMutation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (channel?.streamUrl && videoRef.current) {
      const video = videoRef.current;

      // Check if HLS is supported
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = channel.streamUrl;
        video.load();
      } else if (typeof (window as any).MediaSource !== "undefined") {
        // Fallback for browsers that don't support HLS natively
        // In production, you might want to use hls.js library
        console.warn("HLS not natively supported, consider using hls.js");
      }
    }
  }, [channel?.streamUrl]);

  const handleDelete = async () => {
    if (confirm("هل تريد حذف هذه القناة؟")) {
      try {
        await deleteMutation.mutateAsync({ id: channelId });
        toast.success("تم حذف القناة بنجاح");
        navigate("/channels");
      } catch (error) {
        toast.error("فشل في حذف القناة");
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("تم نسخ الرابط");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-96 bg-muted/20 rounded-xl"></div>
            <div className="h-8 bg-muted/20 rounded w-1/2"></div>
            <div className="h-4 bg-muted/20 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <Card className="card-elegant p-8 text-center max-w-md">
          <Radio className="w-16 h-16 text-muted/30 mx-auto mb-4" />
          <p className="text-muted-foreground mb-6">لم يتم العثور على القناة</p>
          <Button
            onClick={() => navigate("/channels")}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            العودة للقنوات
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/channels")}
            className="hover:bg-muted/20 gap-2 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة للقنوات
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <Card className="card-elegant overflow-hidden">
              {/* Video Container */}
              <div className="relative bg-black aspect-video">
                <video
                  ref={videoRef}
                  className="w-full h-full"
                  controls
                  autoPlay
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                >
                  <source src={channel.streamUrl} type="application/x-mpegURL" />
                  متصفحك لا يدعم تشغيل الفيديو
                </video>
              </div>

              {/* Channel Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{channel.name}</h1>
                    <p className="text-muted-foreground">{channel.description || "بدون وصف"}</p>
                  </div>
                  {channel.isOnline === 1 && (
                    <div className="badge-live">
                      <span className="text-xs font-medium">مباشر</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-border">
                  <div>
                    <p className="text-muted-foreground text-sm mb-1">عدد المشاهدين</p>
                    <p className="text-2xl font-bold flex items-center gap-2">
                      <Users className="w-5 h-5 text-muted-foreground" />
                      {channel.viewerCount?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm mb-1">حالة البث</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${channel.isOnline === 1 ? 'bg-accent animate-pulse' : 'bg-muted'}`}></div>
                      <span className={`font-bold ${channel.isOnline === 1 ? 'text-accent' : 'text-muted-foreground'}`}>
                        {channel.isOnline === 1 ? 'متصل' : 'غير متصل'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Stream URL */}
                <div className="mt-6">
                  <p className="text-sm font-medium mb-2">رابط البث</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={channel.streamUrl}
                      readOnly
                      className="flex-1 bg-input border border-border rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-border hover:bg-muted/20"
                      onClick={() => copyToClipboard(channel.streamUrl)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Thumbnail */}
            {channel.thumbnailUrl && (
              <Card className="card-elegant overflow-hidden">
                <img
                  src={channel.thumbnailUrl}
                  alt={channel.name}
                  className="w-full h-auto"
                />
              </Card>
            )}

            {/* Actions */}
            <Card className="card-elegant p-6">
              <h3 className="font-bold text-lg mb-4">الإجراءات</h3>
              <div className="space-y-3">
                <Button
                  onClick={() => navigate(`/channels/${channel.id}/edit`)}
                  className="w-full bg-primary hover:bg-primary/90 text-white justify-start gap-2"
                >
                  <Edit className="w-4 h-4" />
                  تعديل القناة
                </Button>
                <Button
                  onClick={() => copyToClipboard(channel.streamUrl)}
                  variant="outline"
                  className="w-full border-border hover:bg-muted/20 justify-start gap-2"
                >
                  <Copy className="w-4 h-4" />
                  نسخ رابط البث
                </Button>
                <Button
                  onClick={handleDelete}
                  variant="outline"
                  className="w-full border-border hover:bg-destructive/10 hover:text-destructive justify-start gap-2"
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                  حذف القناة
                </Button>
              </div>
            </Card>

            {/* Channel Details */}
            <Card className="card-elegant p-6">
              <h3 className="font-bold text-lg mb-4">تفاصيل القناة</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">معرّف القناة</p>
                  <p className="font-mono text-xs bg-muted/20 p-2 rounded break-all">{channel.id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">تاريخ الإنشاء</p>
                  <p>{new Date(channel.createdAt).toLocaleDateString('ar-SA')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">آخر تحديث</p>
                  <p>{new Date(channel.updatedAt).toLocaleDateString('ar-SA')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">الحالة</p>
                  <p className={channel.isActive === 1 ? 'text-success' : 'text-muted-foreground'}>
                    {channel.isActive === 1 ? 'نشطة' : 'معطلة'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Playback Info */}
            <Card className="card-elegant p-6">
              <h3 className="font-bold text-lg mb-4">معلومات التشغيل</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">حالة التشغيل</p>
                  <p>{isPlaying ? 'قيد التشغيل' : 'متوقف'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">نوع المحتوى</p>
                  <p className="font-mono text-xs bg-muted/20 p-2 rounded">HLS (M3U8)</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">الدعم</p>
                  <p className="text-xs">يدعم معظم المتصفحات الحديثة</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
