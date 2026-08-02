# krumook-web-student

เว็บฝั่งนักเรียน (React + Vite + TypeScript + Tailwind CSS v4) สำหรับดูสินค้า, เข้าสู่ระบบด้วย Discord,
ลงทะเบียน/แก้โปรไฟล์, สั่งซื้อ, แนบสลิป, และดูคลิป/PDF ที่ซื้อแล้ว

> ตั้งใจให้แยกเป็น git repo อิสระของตัวเอง (`git init` ในโฟลเดอร์นี้ได้เลย)

## เริ่มต้นใช้งาน

```bash
npm install
npm run dev        # http://localhost:5173 อ่านค่าจาก .env.development
```

ต้องรัน `krumook-api` (ดูโฟลเดอร์ `../api`) คู่กันด้วย `npm run dev` ที่พอร์ต 8787

## Environments

ไฟล์ `.env.development` / `.env.sit` / `.env.production` กำหนดค่า `VITE_API_URL` ต่อ environment

```bash
npm run build            # build ด้วยค่า .env.production (default mode)
npm run build:sit        # build ด้วยค่า .env.sit
npm run build:production # build ด้วยค่า .env.production
```

แนะนำ deploy ผลลัพธ์ในโฟลเดอร์ `dist/` ขึ้น **Cloudflare Pages** (ฟรี) แยกโปรเจกต์ Pages สำหรับ SIT และ Production

## Flow สำคัญที่ implement ไว้

1. `CatalogPage` (`/`) — ดูสินค้าได้โดยไม่ต้อง login, ใส่ตะกร้าเก็บใน localStorage
2. `CheckoutPage` (`/checkout`) — กด login ตอนนี้เท่านั้น (Discord OAuth) → ถ้ายังไม่เคยลงทะเบียนจะขึ้นฟอร์ม → สรุปตะกร้า (ตัดของที่ซื้อแล้วออกอัตโนมัติ) → สร้างออเดอร์
3. `OrderDetailPage` (`/orders/:id`) — ข้อมูลโอนเงิน + แนบสลิป
4. `ProfilePage` (`/profile`) — แก้ไขข้อมูลลงทะเบียน
5. `LibraryPage` (`/library`) — PDF + ลิงก์ YouTube ของ paper ที่มีสิทธิ์เท่านั้น

## หมายเหตุ: npm audit แจ้งเตือน react-router-dom

`npm audit` จะแจ้ง advisory ระดับ high ของ `react-router-dom` (GHSA-qwww-vcr4-c8h2) ซึ่งเป็นช่องโหว่เฉพาะ
**RSC/framework mode** (server actions) เท่านั้น โปรเจกต์นี้ใช้แค่ `BrowserRouter` แบบ client-side ธรรมดา
ไม่มี server actions/RSC จึงไม่เข้าเงื่อนไขช่องโหว่นี้ การแก้ให้หายต้องอัปเกรดเป็น `react-router` v8
ซึ่งต้องการ Node.js >= 22.22 (ใหม่มาก ไม่แนะนำตอนนี้เพราะ deploy environment ส่วนใหญ่ยังไม่รองรับ)
ให้ติดตามอัปเกรดอีกครั้งเมื่อ Node 22 เป็น LTS ที่แพร่หลายแล้ว

## หมายเหตุความปลอดภัยฝั่งเว็บ

- ไม่เก็บ token ใดๆ ใน localStorage — session อยู่ใน httpOnly cookie ที่ตั้งโดย API เท่านั้น
- ทุก request ที่แก้ข้อมูลแนบ header `X-Krumook-Client: 1` ผ่าน `lib/api.ts` อัตโนมัติ (กัน CSRF คู่กับ CORS ฝั่ง API)
- ไฟล์ PDF/สลิปโหลดผ่าน API ที่ตรวจสิทธิ์เสมอ ไม่มีการฝัง URL ตรงไป R2
