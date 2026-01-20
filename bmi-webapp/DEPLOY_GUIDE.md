# คำแนะนำการเตรียม Deploy ขึ้น Vercel

โปรเจกต์นี้ปัจจุบันตั้งค่าให้ใช้ **SQLite** (`dev_v2.db`) เพื่อให้สามารถ Run ทดสอบบนเครื่อง Local ได้สะดวก

หากต้องการนำขึ้น **Vercel** (ซึ่งไม่รองรับ SQLite) ให้ทำตามขั้นตอนดังนี้:

## 1. เตรียม PostgreSQL Database
คุณต้องมี Database ที่ออนไลน์อยู่ แนะนำให้ใช้:
- **Vercel Postgres** (สร้างใน Vercel Dashboard ได้เลย)
- หรือ **Neon**, **Supabase**

เมื่อสร้างเสร็จ ให้ Copy **Connection String** (URL) เก็บไว้

## 2. แก้ไขไฟล์ `prisma/schema.prisma`
เปลี่ยน `provider` จาก `sqlite` เป็น `postgresql`

```prisma
datasource db {
  provider = "postgresql" // เปลี่ยนตรงนี้
  url      = env("DATABASE_URL")
}
```

## 3. ตั้งค่า Environment Variables ใน Vercel
ในหน้า Settings > Environment Variables ของโปรเจกต์บน Vercel ให้เพิ่ม:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | ใส่ URL ของ PostgreSQL ที่ได้จากข้อ 1 |
| `AUTH_SECRET` | ใส่รหัสลับอะไรก็ได้ยาวๆ (เช่น generated uuid) |
| `AUTH_URL` | ใส่ URL ของเว็บคุณ (เช่น `https://your-project.vercel.app`) |

## 4. Deploy
เมื่อ Push Code ขึ้น GitHub และ Vercel ทำการ Deploy ระบบจะใช้ PostgreSQL ตามที่ตั้งค่าไว้

> **หมายเหตุ:** หากต้องการกลับมา Run บนเครื่อง (Localhost) ให้แก้ `schema.prisma` กลับเป็น `sqlite` หรือจะใช้ `postgresql` บนเครื่องด้วยก็ได้ (ถ้ามี Docker หรือ Local Postgres)
