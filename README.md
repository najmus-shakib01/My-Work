# My Work — ব্যক্তিগত কাজ ও রিমাইন্ডার ম্যানেজমেন্ট PWA

> **স্লোগান:** আপনার দায়িত্ব আর কখনো ভুলবেন না।

**My Work** একটি আধুনিক, Android-অনুপ্রাণিত, সম্পূর্ণ **বাংলা ভাষার (বাংলাদেশ)** Progressive Web Application (PWA)। এটি HTML5, CSS3 (কাস্টম ডিজাইন সিস্টেম ও CSS ভেরিয়েবল) এবং Vanilla JavaScript (ES6+) দিয়ে তৈরি—কোনো এক্সটার্নাল ফ্রেমওয়ার্ক বা বাধ্যতামূলক ডেটাবেস ছাড়াই।

---

## প্রধান বৈশিষ্ট্যসমূহ

- **সম্পূর্ণ বাংলা ইন্টারফেস:** ড্যাশবোর্ড, ফর্ম, নোটিফিকেশন, সেটিংস ও ৪০৪ পৃষ্ঠাসহ সবকিছু বাংলাদেশের প্রমিত বাংলায়।
- **SPA আর্কিটেকচার:** History API ভিত্তিক ক্লায়েন্ট-সাইড রাউটিং, পেজ রিলোড ছাড়াই স্মুথ নেভিগেশন।
- **অফলাইন-ফার্স্ট PWA:** Service Worker ও Cache Storage দিয়ে অফলাইনেও অ্যাপ শেল কাজ করে।
- **সম্পূর্ণ CRUD ও স্ট্যাটাস ম্যানেজমেন্ট:** কাজ তৈরি, সম্পাদনা, মুছে ফেলা, `বাকি আছে` / `চলমান` / `সম্পন্ন` অবস্থা পরিবর্তন, অনুসন্ধান, ফিল্টার ও সর্টিং।
- **স্মার্ট রিমাইন্ডার ইঞ্জিন:**
  - দৈনিক অনুপস্থিতি রিমাইন্ডার (দিনে একবার ব্যানার + নোটিফিকেশন)।
  - ৩ দিন পরপর অসমাপ্ত কাজের রিমাইন্ডার (সম্পন্ন না হওয়া পর্যন্ত, ডুপ্লিকেট ছাড়া)।
  - সময়সীমা (Deadline) ও মেয়াদোত্তীর্ণ কাজের সতর্কতা।
- **ব্রাউজার-ভিত্তিক পার্সিস্টেন্ট স্টোরেজ:** IndexedDB (প্রধান ডেটা), LocalStorage (থিম ও ভিজিট তথ্য), SessionStorage (সাময়িক ফিল্টার), Cache Storage (অফলাইন অ্যাসেট)।
- **লাইট, ডার্ক ও সিস্টেম থিম** + বাংলা-উপযোগী টাইপোগ্রাফি (`Hind Siliguri`, `Noto Sans Bengali`)।
- **ডেটা ব্যাকআপ:** JSON এক্সপোর্ট/ইমপোর্ট, নিরাপদ ক্যাশ পরিষ্কার ও নিশ্চিতকরণসহ রিসেট সুবিধা।

---

## প্রজেক্ট স্ট্রাকচার

```text
├── index.html
├── manifest.json
├── service-worker.js
├── favicon.ico
├── favicon.svg
├── vercel.json
├── api/
│   └── push-subscribe.js
├── assets/
│   └── icons/
│       ├── logo.svg
│       ├── logo-horizontal.svg
│       ├── favicon.svg
│       ├── favicon-32.png
│       ├── icon-192.png
│       ├── icon-512.png
│       └── apple-touch-icon.png
├── css/
│   ├── themes.css
│   ├── animations.css
│   └── styles.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── database.js
│   ├── storage.js
│   ├── task-manager.js
│   ├── reminder-engine.js
│   ├── notification-manager.js
│   ├── theme-manager.js
│   ├── pwa-manager.js
│   └── utils.js
├── components/
│   ├── icons.js
│   ├── sidebar.js
│   ├── navbar.js
│   ├── bottom-nav.js
│   ├── task-card.js
│   ├── task-form.js
│   ├── modal.js
│   ├── toast.js
│   ├── skeleton.js
│   └── notification-panel.js
└── pages/
    ├── dashboard.js
    ├── tasks.js
    ├── task-details.js
    ├── pending.js
    ├── running.js
    ├── completed.js
    ├── overdue.js
    ├── notifications.js
    ├── settings.js
    └── not-found.js
```

---

## লোকাল ডেভেলপমেন্ট

Service Worker এবং ES Modules সঠিকভাবে কাজ করার জন্য একটি লোকাল HTTP সার্ভার ব্যবহার করুন (যেমন `npx serve` অথবা `python -m http.server`):

```bash
# Node.js দিয়ে (SPA রাউটিং সাপোর্টসহ -s ফ্ল্যাগ দিন):
npx serve -s .

# অথবা Vercel CLI দিয়ে:
npx vercel dev
```

এরপর ব্রাউজারে `http://localhost:8000` (বা সার্ভারের প্রদর্শিত ঠিকানা) খুলুন।

---

## PWA ইনস্টলেশন

- **Android / Chrome / Edge:** সাইডবার বা সেটিংস পৃষ্ঠার **"অ্যাপ ইনস্টল করুন"** বাটনে ক্লিক করুন, অথবা ব্রাউজার মেনু থেকে **"Install app"** নির্বাচন করুন।
- **iPhone / Safari:** নিচে **Share** আইকনে ট্যাপ করে **"Add to Home Screen"** নির্বাচন করুন।

---

## Vercel-এ ডিপ্লয়মেন্ট

1. প্রজেক্টটি GitHub/GitLab/Bitbucket রিপোজিটরিতে পুশ করুন।
2. Vercel ড্যাশবোর্ডে গিয়ে রিপোজিটরিটি ইম্পোর্ট করুন।
3. কোনো বিল্ড কমান্ডের প্রয়োজন নেই (Framework Preset: **Other**)।
4. `vercel.json`-এ ইতিমধ্যেই SPA ফলব্যাক রি-রাইট এবং Service Worker হেডার কনফিগার করা আছে।

---

## নোটিফিকেশন সীমাবদ্ধতা ও ভবিষ্যৎ Web Push

- **Level 1 (সক্রিয়):** অ্যাপ খোলা থাকা অবস্থায়, চালু হওয়ার সময় এবং ট্যাবে ফিরে এলে লোকাল রিমাইন্ডার ইঞ্জিন স্বয়ংক্রিয়ভাবে কাজ করে ও IndexedDB-তে সংরক্ষণ করে।
- **Level 2 (ভবিষ্যৎ ইন্টিগ্রেশন):** ব্রাউজার সম্পূর্ণ বন্ধ থাকা অবস্থায় নোটিফিকেশন পাঠাতে হলে **Web Push সার্ভার** (VAPID কী, সাবস্ক্রিপশন ডেটাবেস এবং Cron জব) প্রয়োজন। এর জন্য `service-worker.js`-এ `push` ও `notificationclick` হ্যান্ডলার এবং `api/push-subscribe.js` Vercel Serverless ফাংশন কাঠামো প্রস্তুত রাখা হয়েছে।
