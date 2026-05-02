import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Activity, Radio, Users, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: channels = [], isLoading } = trpc.channels.list.useQuery();
  const [totalViewers, setTotalViewers] = useState(0);
  const [onlineChannels, setOnlineChannels] = useState(0);

  useEffect(() => {
    if (channels.length > 0) {
      const viewers = channels.reduce((sum, ch) => sum + (ch.viewerCount || 0), 0);
      const online = channels.filter(ch => ch.isOnline === 1).length;
      setTotalViewers(viewers);
      setOnlineChannels(online);
    }
  }, [channels]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">SabaTV</h1>
              <p className="text-muted-foreground text-sm mt-1">لوحة تحكم البث المباشر</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">مرحباً بك</p>
              <p className="font-medium">{user?.name || "المستخدم"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Channels */}
          <Card className="card-elegant p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">إجمالي القنوات</p>
                <p className="text-3xl font-bold">{channels.length}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Radio className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>

          {/* Online Channels */}
          <Card className="card-elegant p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">القنوات المتصلة</p>
                <p className="text-3xl font-bold text-accent">{onlineChannels}</p>
              </div>
              <div className="p-3 bg-accent/10 rounded-lg">
                <Activity className="w-6 h-6 text-accent animate-pulse" />
              </div>
            </div>
          </Card>

          {/* Total Viewers */}
          <Card className="card-elegant p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">إجمالي المشاهدين</p>
                <p className="text-3xl font-bold">{totalViewers.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-secondary/10 rounded-lg">
                <Users className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </Card>

          {/* Server Status */}
          <Card className="card-elegant p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">حالة السيرفر</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-3 h-3 rounded-full bg-success animate-pulse"></div>
                  <span className="font-medium text-success">متصل</span>
                </div>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <BarChart3 className="w-6 h-6 text-success" />
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Channels */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">القنوات الأخيرة</h2>
            <Button
              onClick={() => navigate("/channels")}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              عرض الكل
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="card-elegant p-4 animate-pulse">
                  <div className="h-40 bg-muted/20 rounded-lg mb-4"></div>
                  <div className="h-4 bg-muted/20 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted/20 rounded w-1/2"></div>
                </Card>
              ))}
            </div>
          ) : channels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {channels.slice(0, 3).map((channel) => (
                <Card
                  key={channel.id}
                  className="channel-card p-4 cursor-pointer"
                  onClick={() => navigate(`/channels/${channel.id}`)}
                >
                  {/* Thumbnail */}
                  <div className="relative mb-4 overflow-hidden rounded-lg bg-muted/20 aspect-video">
                    {channel.thumbnailUrl ? (
                      <img
                        src={channel.thumbnailUrl}
                        alt={channel.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Radio className="w-12 h-12 text-muted/50" />
                      </div>
                    )}
                    {/* Live Badge */}
                    {channel.isOnline === 1 && (
                      <div className="absolute top-2 right-2 badge-live">
                        <span className="text-xs font-medium">مباشر</span>
                      </div>
                    )}
                  </div>

                  {/* Channel Info */}
                  <h3 className="font-bold text-lg mb-1 truncate">{channel.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3 truncate-2">
                    {channel.description || "بدون وصف"}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{channel.viewerCount?.toLocaleString() || 0}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/channels/${channel.id}`);
                      }}
                      className="text-primary hover:text-primary/80"
                    >
                      عرض
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="card-elegant p-12 text-center">
              <Radio className="w-16 h-16 text-muted/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">لا توجد قنوات حالياً</p>
              <Button
                onClick={() => navigate("/channels")}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                إنشاء قناة جديدة
              </Button>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="card-elegant p-6">
            <h3 className="font-bold text-lg mb-4">إجراءات سريعة</h3>
            <div className="space-y-3">
              <Button
                onClick={() => navigate("/channels")}
                className="w-full bg-primary hover:bg-primary/90 text-white justify-start"
              >
                <Radio className="w-4 h-4 mr-2" />
                إدارة القنوات
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start border-border hover:bg-muted/20"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                عرض الإحصائيات
              </Button>
            </div>
          </Card>

          <Card className="card-elegant p-6">
            <h3 className="font-bold text-lg mb-4">معلومات النظام</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">الإصدار:</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">الحالة:</span>
                <span className="font-medium text-success">نشط</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">آخر تحديث:</span>
                <span className="font-medium">{new Date().toLocaleDateString('ar-SA')}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
