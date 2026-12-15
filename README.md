# Equipment Borrowing System (Frontend)

เว็บแอปพลิเคชันระบบบริหารจัดการและยืม-คืนอุปกรณ์ภายในสถานศึกษา พัฒนาด้วย **Angular 21**, **Angular Material** และ **Tailwind CSS v4** โดยรองรับการใช้งานแยกตามบทบาท (**User** และ **Admin**) ตั้งแต่การค้นหาอุปกรณ์ ส่งคำขอยืม ติดตามสถานะ ไปจนถึงการอนุมัติ รับคืน ซ่อมบำรุง และส่งออกรายงาน

> **Backend Repository:** `<ใส่ลิงก์ GitHub ของฝั่ง .NET 9 Web API ที่นี่>`

---

## Screenshots

<!-- ลากรูปหน้าจอมาวางใน GitHub Editor เพื่อสร้างลิงก์รูปอัตโนมัติ -->
| หน้าหลัก / คลังอุปกรณ์ | Admin Dashboard |
| --- | --- |
| ![Equipment List](ใส่ลิงก์รูปที่นี่) | ![Admin Dashboard](ใส่ลิงก์รูปที่นี่) |

| ระบบขอยืม-คืนอุปกรณ์ | รายงานและการส่งออก PDF / Excel |
| --- | --- |
| ![Borrow Flow](ใส่ลิงก์รูปที่นี่) | ![Reports](ใส่ลิงก์รูปที่นี่) |

---

## Tech Stack

- **Framework:** Angular 21 (Standalone Components, Signals, Lazy-loaded Routes, SSR with Express)
- **Language:** TypeScript 5.9
- **UI & Styling:** Angular Material 21, Tailwind CSS v4, Custom Design System ([DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md))
- **State & Async:** Angular Signals, RxJS
- **Document & Report Export:** `jspdf`, `jspdf-autotable`, `html2canvas` (รองรับ PDF ภาษาไทย), `xlsx` (Excel `.xlsx`)
- **Testing & Formatting:** Vitest, jsdom, Prettier

---

## Key Features

### ผู้ใช้งานทั่วไป (`User`)
- สมัครสมาชิกและเข้าสู่ระบบด้วย Bearer Token Authentication
- ค้นหา กรองหมวดหมู่/สถานะ และดูรายละเอียดอุปกรณ์
- สร้างคำขอยืมอุปกรณ์แบบหลายรายการพร้อมตรวจสอบรายการก่อนยืนยัน
- ติดตามประวัติและสถานะคำขอยืมของตนเองแบบละเอียด รวมถึงจัดการข้อมูลโปรไฟล์

### ผู้ดูแลระบบ (`Admin`)
- **Dashboard & Reports:** สรุปภาพรวมสถิติอุปกรณ์ การยืม-คืน และส่งออกรายงานเป็นไฟล์ **PDF** ภาษาไทยหรือพิมพ์รายงาน
- **Equipment & Inventory:** เพิ่ม/แก้ไข/ลบอุปกรณ์ พร้อมอัปโหลดรูปภาพและเอกสารแนบ (`pdf`, `doc`, `docx`, `xls`, `xlsx`, `jpg`, `png`)
- **Master Data:** จัดการหมวดหมู่อุปกรณ์ (`Categories`) และแหล่งที่มาของทรัพย์สิน/งบประมาณ (`Asset Sources`)
- **Borrow & Return Workflow:** อนุมัติ/ปฏิเสธคำขอยืม ส่งออกตารางคำขอยืมเป็น **Excel (`.xlsx`)** / **PDF**, บันทึกการรับคืน และติดตามรายการเกินกำหนด
- **Maintenance:** บันทึกและติดตามสถานะการซ่อมบำรุงอุปกรณ์

---

## Technical Highlights

- **Role-Based Access & Layouts:** แยก Layout และสิทธิ์การเข้าถึงชัดเจน (`PublicLayout`, `UserLayout`, `AdminLayout`) ด้วย `authGuard` และ `adminGuard`
- **Functional HTTP Interceptors:** จัดการแนบ Authorization header, สถานะโหลด และ Error handling แบบรวมศูนย์ผ่าน `authInterceptor`, `loadingInterceptor` และ `errorInterceptor`
- **Performance:** ใช้ Lazy-loading Components ในทุกหน้า และ `provideClientHydration(withEventReplay())`
- **Consistent UI:** ออกแบบตาม Design System มาตรฐานเดียวกันทั้งระบบใน [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)

---

## Getting Started

### Prerequisites
- Node.js & npm (`npm@11.9.0`)
- Backend API รันอยู่ที่ `http://localhost:5275` (ตั้งค่า proxy ใน `proxy.conf.json`)

### Installation & Run
```bash
# 1. ติดตั้ง dependencies
npm install

# 2. รันเซิร์ฟเวอร์พัฒนา (พร้อม proxy ไปยัง Backend API)
npm start
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:4200`

### Available Scripts
- `npm start` — รัน dev server พร้อม `proxy.conf.json`
- `npm run build` — build โปรเจกต์สำหรับ production
- `npm test` — รัน unit tests ด้วย Vitest

---

## Demo Accounts (Seed Data)

> ข้อมูลจำลองสำหรับทดสอบในเครื่องพัฒนา (Seed จากฝั่ง Backend)

| Role | Email | Password |
| --- | --- | --- |
| Admin (System) | `admin@school.local` | `Pa$$w0rd123` |
| Admin (Equipment) | `equipment.admin@school.local` | `Pa$$w0rd123` |
| User (Student) | `student@school.local` | `Pa$$w0rd123` |ฏ
