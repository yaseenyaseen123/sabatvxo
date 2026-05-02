import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Radio, Users, Copy, Edit, Trash2, Plus, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Channels() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: channels = [], isLoading, refetch } = trpc.channels.list.useQuery();
  const createMutation = trpc.channels.create.useMutation();
  const updateMutation = trpc.channels.update.useMutation();
  const deleteMutation = trpc.channels.delete.useMutation();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    streamUrl: "",
    thumbnailUrl: "",
  });

  const handleCreate = async () => {
    if (!formData.name || !formData.streamUrl) {
      toast.error("الرجاء ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      await createMutation.mutateAsync(formData);
      toast.success("تم إنشاء القناة بنجاح");
      setFormData({ name: "", description: "", streamUrl: "", thumbnailUrl: "" });
      setIsCreateOpen(false);
      refetch();
    } catch (error) {
      toast.error("فشل في إنشاء القناة");
    }
  };

  const handleUpdate = async () => {
    if (!formData.name || !formData.streamUrl) {
      toast.error("الرجاء ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: editingChannel.id,
        ...formData,
      });
      toast.success("تم تحديث القناة بنجاح");
      setFormData({ name: "", description: "", streamUrl: "", thumbnailUrl: "" });
      setIsEditOpen(false);
      setEditingChannel(null);
      refetch();
    } catch (error) {
      toast.error("فشل في تحديث القناة");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("هل تريد حذف هذه القناة؟")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("تم حذف القناة بنجاح");
        refetch();
      } catch (error) {
        toast.error("فشل في حذف القناة");
      }
    }
  };

  const handleEdit = (channel: any) => {
    setEditingChannel(channel);
    setFormData({
      name: channel.name,
      description: channel.description || "",
      streamUrl: channel.streamUrl,
      thumbnailUrl: channel.thumbnailUrl || "",
    });
    setIsEditOpen(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("تم نسخ الرابط");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
                className="hover:bg-muted/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">إدارة القنوات</h1>
                <p className="text-muted-foreground text-sm mt-1">أنشئ وأدر قنوات البث الخاصة بك</p>
              </div>
            </div>
            <Button
              onClick={() => {
                setFormData({ name: "", description: "", streamUrl: "", thumbnailUrl: "" });
                setIsCreateOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              إنشاء قناة جديدة
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="card-elegant p-4 animate-pulse">
                <div className="h-40 bg-muted/20 rounded-lg mb-4"></div>
                <div className="h-4 bg-muted/20 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted/20 rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        ) : channels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {channels.map((channel) => (
              <Card key={channel.id} className="channel-card overflow-hidden">
                {/* Thumbnail */}
                <div className="relative h-40 bg-muted/20 overflow-hidden cursor-pointer">
                  {channel.thumbnailUrl ? (
                    <img
                      src={channel.thumbnailUrl}
                      alt={channel.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Radio className="w-12 h-12 text-muted/50" />
                    </div>
                  )}

                  {/* Live Badge */}
                  {channel.isOnline === 1 && (
                    <div className="absolute top-3 right-3 badge-live">
                      <span className="text-xs font-medium">مباشر</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-1 truncate">{channel.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3 truncate-2">
                    {channel.description || "بدون وصف"}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {channel.viewerCount?.toLocaleString() || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${channel.isOnline === 1 ? 'bg-accent animate-pulse' : 'bg-muted'}`}></div>
                      <span className={channel.isOnline === 1 ? 'text-accent' : 'text-muted-foreground'}>
                        {channel.isOnline === 1 ? 'متصل' : 'غير متصل'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mb-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-border hover:bg-muted/20"
                      onClick={() => copyToClipboard(channel.streamUrl)}
                      title="نسخ رابط M3U8"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-border hover:bg-muted/20"
                      onClick={() => handleEdit(channel)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-border hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDelete(channel.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* View Button */}
                  <Button
                    size="sm"
                    className="w-full bg-primary hover:bg-primary/90 text-white"
                    onClick={() => navigate(`/channels/${channel.id}`)}
                  >
                    عرض القناة
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="card-elegant p-12 text-center">
            <Radio className="w-16 h-16 text-muted/30 mx-auto mb-4" />
            <p className="text-muted-foreground mb-6">لا توجد قنوات حالياً</p>
            <Button
              onClick={() => {
                setFormData({ name: "", description: "", streamUrl: "", thumbnailUrl: "" });
                setIsCreateOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              إنشاء قناة جديدة
            </Button>
          </Card>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setEditingChannel(null);
        }
      }}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingChannel ? "تعديل القناة" : "إنشاء قناة جديدة"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">اسم القناة *</label>
              <Input
                placeholder="مثال: قناة الأخبار"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-input border-border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">الوصف</label>
              <Textarea
                placeholder="وصف القناة..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-input border-border resize-none"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">رابط البث (M3U8) *</label>
              <Input
                placeholder="https://example.com/stream.m3u8"
                value={formData.streamUrl}
                onChange={(e) => setFormData({ ...formData, streamUrl: e.target.value })}
                className="bg-input border-border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">رابط الصورة المصغرة</label>
              <Input
                placeholder="https://example.com/thumbnail.jpg"
                value={formData.thumbnailUrl}
                onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                className="bg-input border-border"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => {
                  if (editingChannel) {
                    setIsEditOpen(false);
                  } else {
                    setIsCreateOpen(false);
                  }
                  setEditingChannel(null);
                }}
                variant="outline"
                className="flex-1 border-border hover:bg-muted/20"
              >
                إلغاء
              </Button>
              <Button
                onClick={editingChannel ? handleUpdate : handleCreate}
                className="flex-1 bg-primary hover:bg-primary/90 text-white"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingChannel ? "تحديث" : "إنشاء"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
