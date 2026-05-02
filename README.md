# SabaTV - لوحة تحكم البث المباشر

لوحة تحكم احترافية وأنيقة لإدارة قنوات البث المباشر (Live Streaming) مع واجهة مستخدم حديثة وتجربة سلسة. تم تطويرها باستخدام أحدث التقنيات في مجال تطوير الويب.

## الميزات الرئيسية

**لوحة التحكم الرئيسية**: عرض شامل لإحصائيات البث المباشر بما في ذلك عدد القنوات النشطة، إجمالي المشاهدين، وحالة الاتصال بالسيرفر في الوقت الفعلي.

**إدارة القنوات**: إنشاء وتعديل وحذف قنوات البث بسهولة مع واجهة سهلة الاستخدام. كل قناة تدعم معلومات مفصلة مثل الاسم والوصف ورابط البث.

**مشغل الفيديو المدمج**: عرض مباشر للبث باستخدام مشغل HLS متوافق مع معظم المتصفحات الحديثة، مما يسمح بمراقبة جودة البث والمشاهدين.

**نسخ روابط البث**: نسخ سريعة لروابط M3U8 بزر واحد لتسهيل مشاركة البث مع الآخرين.

**تصميم أنيق واحترافي**: واجهة مستخدم حديثة بألوان متناسقة وتأثيرات بصرية سلسة، مع دعم كامل للأجهزة المختلفة (Responsive Design).

**نظام مصادقة آمن**: تسجيل دخول آمن باستخدام OAuth مع إدارة جلسات موثوقة.

## المتطلبات

قبل البدء، تأكد من توفر المتطلبات التالية على سيرفر أوبنتو الخاص بك:

- **Node.js**: الإصدار 18 أو أحدث
- **npm أو pnpm**: مدير الحزم
- **MySQL/TiDB**: قاعدة البيانات (يمكن استخدام خدمة سحابية)
- **PM2**: لإدارة العمليات (اختياري لكن موصى به)
- **Nginx**: خادم الويب العكسي (اختياري لكن موصى به)

## التثبيت على سيرفر أوبنتو

### الخطوة 1: تحديث النظام

```bash
sudo apt update
sudo apt upgrade -y
```

### الخطوة 2: تثبيت Node.js

```bash
# تثبيت Node.js من مستودع NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# التحقق من التثبيت
node --version
npm --version
```

### الخطوة 3: تثبيت pnpm (مدير الحزم الموصى به)

```bash
npm install -g pnpm

# التحقق من التثبيت
pnpm --version
```

### الخطوة 4: استنساخ المشروع

```bash
# الانتقال إلى مجلد التطبيقات
cd /home/ubuntu

# استنساخ المستودع
git clone https://github.com/yaseenyaseen123/sabatvxo.git
cd sabatvxo

# تثبيت الحزم
pnpm install
```

### الخطوة 5: إعداد متغيرات البيئة

```bash
# إنشاء ملف .env
cp .env.example .env

# تحرير ملف البيئة
nano .env
```

أضف المتغيرات التالية:

```env
# قاعدة البيانات
DATABASE_URL="mysql://user:password@localhost:3306/sabatv"

# OAuth
VITE_APP_ID="your_app_id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://oauth.manus.im"

# السيرفر
NODE_ENV="production"
PORT=3000

# المفاتيح السرية
JWT_SECRET="your_secret_key_here"
```

### الخطوة 6: بناء المشروع

```bash
# بناء التطبيق
pnpm build

# التحقق من البناء
ls -la dist/
```

### الخطوة 7: تثبيت PM2 (مدير العمليات)

```bash
# تثبيت PM2 عالمياً
sudo npm install -g pm2

# إنشاء ملف PM2 ecosystem
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'sabatv',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
EOF

# بدء التطبيق مع PM2
pm2 start ecosystem.config.js

# حفظ قائمة العمليات
pm2 save

# تفعيل الإعادة التلقائية عند إعادة تشغيل النظام
pm2 startup
```

### الخطوة 8: تثبيت وإعداد Nginx

```bash
# تثبيت Nginx
sudo apt install -y nginx

# إنشاء ملف الإعدادات
sudo nano /etc/nginx/sites-available/sabatv
```

أضف الإعدادات التالية:

```nginx
upstream sabatv_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    listen [::]:80;
    server_name your_domain.com;

    # إعادة التوجيه من HTTP إلى HTTPS (اختياري)
    # return 301 https://$server_name$request_uri;

    location / {
        proxy_pass http://sabatv_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # تحسين الأداء
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/json application/javascript;
    gzip_min_length 1000;
}
```

```bash
# تفعيل الموقع
sudo ln -s /etc/nginx/sites-available/sabatv /etc/nginx/sites-enabled/

# اختبار إعدادات Nginx
sudo nginx -t

# إعادة تشغيل Nginx
sudo systemctl restart nginx

# تفعيل Nginx عند بدء النظام
sudo systemctl enable nginx
```

### الخطوة 9: تثبيت شهادة SSL (اختياري لكن موصى به)

```bash
# تثبيت Certbot
sudo apt install -y certbot python3-certbot-nginx

# الحصول على شهادة SSL
sudo certbot --nginx -d your_domain.com

# تجديد الشهادات تلقائياً
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

## الاستخدام

### بدء التطبيق

```bash
# إذا كنت تستخدم PM2
pm2 start ecosystem.config.js

# أو للتطوير المحلي
pnpm dev
```

### الوصول إلى التطبيق

افتح متصفحك وانتقل إلى:

```
http://your_domain.com
```

أو للتطوير المحلي:

```
http://localhost:3000
```

### إدارة التطبيق مع PM2

```bash
# عرض حالة التطبيق
pm2 status

# عرض السجلات
pm2 logs sabatv

# إعادة تشغيل التطبيق
pm2 restart sabatv

# إيقاف التطبيق
pm2 stop sabatv

# حذف التطبيق من PM2
pm2 delete sabatv
```

## هيكل المشروع

```
sabatv_project/
├── client/                 # تطبيق React
│   ├── src/
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── components/    # مكونات React
│   │   ├── lib/           # مكتبات وأدوات
│   │   └── App.tsx        # المكون الرئيسي
│   └── public/            # ملفات ثابتة
├── server/                # خادم Express
│   ├── routers.ts         # مسارات tRPC
│   ├── db.ts              # استعلامات قاعدة البيانات
│   └── _core/             # ملفات النظام الأساسية
├── drizzle/               # إدارة قاعدة البيانات
│   ├── schema.ts          # تعريف الجداول
│   └── migrations/        # ملفات الترحيل
├── shared/                # ملفات مشتركة
├── package.json           # حزم المشروع
└── README.md              # هذا الملف
```

## قاعدة البيانات

### إنشاء قاعدة البيانات

```bash
# الاتصال بـ MySQL
mysql -u root -p

# إنشاء قاعدة البيانات
CREATE DATABASE sabatv CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sabatv_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON sabatv.* TO 'sabatv_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### تطبيق الترحيلات

```bash
# تطبيق جميع ترحيلات قاعدة البيانات
pnpm db:push
```

## استكشاف الأخطاء

### المشكلة: خطأ في الاتصال بقاعدة البيانات

**الحل**: تحقق من متغيرات البيئة وتأكد من أن قاعدة البيانات تعمل بشكل صحيح.

```bash
# اختبار الاتصال
mysql -u sabatv_user -p -h localhost -D sabatv
```

### المشكلة: المنفذ 3000 مشغول

**الحل**: غيّر المنفذ في ملف البيئة أو أوقف التطبيق الآخر:

```bash
# البحث عن العملية التي تستخدم المنفذ
sudo lsof -i :3000

# إيقاف العملية
sudo kill -9 <PID>
```

### المشكلة: Nginx لا يعيد التوجيه بشكل صحيح

**الحل**: تحقق من إعدادات Nginx:

```bash
# اختبار الإعدادات
sudo nginx -t

# عرض السجلات
sudo tail -f /var/log/nginx/error.log
```

## الأداء والتحسينات

### تحسين الأداء

- استخدام PM2 في وضع Cluster لتوزيع الحمل على عدة عمليات
- تفعيل Gzip في Nginx لضغط الملفات
- استخدام CDN لتوزيع الملفات الثابتة
- تحسين قاعدة البيانات بإضافة فهارس مناسبة

### المراقبة

```bash
# مراقبة استخدام الموارد
pm2 monit

# عرض الإحصائيات
pm2 info sabatv
```

## الأمان

- استخدم شهادات SSL/TLS لتشفير البيانات
- حدّث جميع الحزم بانتظام: `pnpm update`
- استخدم كلمات مرور قوية لقاعدة البيانات
- قيّد الوصول إلى الملفات الحساسة
- استخدم جدار حماية (Firewall) لحماية السيرفر

## المساهمة

نرحب بمساهماتك! يرجى اتباع الخطوات التالية:

1. انسخ المستودع (Fork)
2. أنشئ فرعاً جديداً (`git checkout -b feature/AmazingFeature`)
3. قم بالتغييرات والالتزام بها (`git commit -m 'Add AmazingFeature'`)
4. ادفع إلى الفرع (`git push origin feature/AmazingFeature`)
5. افتح طلب دمج (Pull Request)

## الترخيص

هذا المشروع مرخص تحت رخصة MIT. انظر ملف LICENSE للمزيد من التفاصيل.

## الدعم

للحصول على الدعم والمساعدة:

- افتح مشكلة (Issue) على GitHub
- راجع الوثائق الكاملة
- تواصل مع فريق التطوير

## معلومات الاتصال

**المطور**: Yaseen Yaseen  
**البريد الإلكتروني**: contact@example.com  
**GitHub**: [yaseenyaseen123](https://github.com/yaseenyaseen123)

---

**ملاحظة**: تم تطوير هذا المشروع بواسطة Manus AI كجزء من خدمة تطوير التطبيقات الاحترافية.

**آخر تحديث**: 2 مايو 2026
