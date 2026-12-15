<div align="center">

# 🛠️ Equipment Borrowing System (Frontend)

**เว็บแอปพลิเคชันระบบบริหารจัดการและยืม-คืนอุปกรณ์ภายในสถานศึกษา**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Angular Material](https://img.shields.io/badge/Angular_Material-21-757575?style=for-the-badge&logo=angular&logoColor=white)](https://material.angular.io/)

รองรับการทำงานแบบ **Role-Based Access Control (User & Admin)** ครอบคลุมตั้งแต่การค้นหาอุปกรณ์ ส่งคำขอยืม ติดตามสถานะ ไปจนถึงการอนุมัติ รับคืน ซ่อมบำรุง และส่งออกรายงาน

🔗 **Backend Repository (.NET 9 Web API):** `<ใส่ลิงก์ GitHub ของฝั่ง Backend ที่นี่>`

</div>

---

## 📸 Screenshots

<!-- 💡 ลากไฟล์รูปภาพมาวางทับข้อความในวงเล็บด้านล่างในหน้า GitHub Editor เพื่อสร้างลิงก์รูปอัตโนมัติ -->

| 🏠 หน้าหลัก / คลังอุปกรณ์ | 📊 Admin Dashboard |
| :---: | :---: |
| ![Equipment List](ใส่ลิงก์รูปหน้าคลังอุปกรณ์) | ![Admin Dashboard](ใส่ลิงก์รูปหน้า_Dashboard) |

| 🔄 ระบบขอยืม-คืนอุปกรณ์ | 📄 รายงานและการส่งออก PDF / Excel |
| :---: | :---: |
| ![Borrow Flow](ใส่ลิงก์รูปหน้าขอยืมอุปกรณ์) | ![Reports](ใส่ลิงก์รูปหน้ารายงาน) |

---

## 🧰 Tech Stack

| หมวดหมู่ | เทคโนโลยีที่ใช้ |
| :--- | :--- |
| **Core Framework** | Angular 21 (Standalone Components, Signals, Lazy-loaded Routes, SSR with Express) |
| **Language** | TypeScript 5.9 |
| **UI & Styling** | Angular Material 21, Tailwind CSS v4, Custom Design System ([`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)) |
| **State & Reactive** | Angular Signals, RxJS |
| **Export & Reporting** | `jspdf`, `jspdf-autotable`, `html2canvas` (รองรับฟอนต์ PDF ภาษาไทย), `xlsx` (Excel `.xlsx`) |
| **Testing & Tooling** | Vitest, jsdom, Prettier |

---

## ✨ Key Features

### 👤 ผู้ใช้งานทั่วไป (`User`)
- **Authentication:** สมัครสมาชิกและเข้าสู่ระบบด้วย Bearer Token Authentication
- **Catalog & Search:** ค้นหา กรองตามหมวดหมู่หรือสถานะ และดูรายละเอียดอุปกรณ์แต่ละชิ้น
- **Multi-Item Cart & Borrow:** สร้างคำขอยืมอุปกรณ์แบบหลายรายการพร้อมตรวจสอบสรุปรายการก่อนยืนยัน
- **Tracking & Profile:** ติดตามประวัติและสถานะคำขอยืมของตนเองแบบละเอียด รวมถึงจัดการข้อมูลส่วนตัว

### 🛡️ ผู้ดูแลระบบ (`Admin`)
- **Dashboard & Reports:** สรุปภาพรวมสถิติอุปกรณ์ การยืม-คืน และส่งออกรายงานเป็นไฟล์ **PDF** ภาษาไทยหรือสั่งพิมพ์ได้ทันที
- **Equipment & Inventory:** เพิ่ม/แก้ไข/ลบอุปกรณ์ พร้อมอัปโหลดรูปภาพและเอกสารแนบ (`pdf`, `doc`, `docx`, `xls`, `xlsx`, `jpg`, `png`)
- **Master Data:** จัดการหมวดหมู่อุปกรณ์ (`Categories`) และแหล่งที่มาของทรัพย์สิน/งบประมาณ (`Asset Sources`)
- **Borrow & Return Workflow:** อนุมัติ/ปฏิเสธคำขอยืม ส่งออกตารางคำขอยืมเป็น **Excel (`.xlsx`)** / **PDF**, บันทึกการรับคืน และติดตามรายการเกินกำหนด
- **Maintenance:** บันทึกประวัติและติดตามสถานะการส่งซ่อมบำรุงอุปกรณ์

---

## 🏗️ Technical Highlights

- **Role-Based Access & Layouts:** แยก Layout และสิทธิ์การเข้าถึงอย่างชัดเจน (`PublicLayout`, `UserLayout`, `AdminLayout`) ผ่าน `authGuard` และ `adminGuard`
- **Functional HTTP Interceptors:** จัดการแนบ Authorization Header, สถานะ Loading และ Error Handling แบบรวมศูนย์ด้วย `authInterceptor`, `loadingInterceptor` และ `errorInterceptor`
- **Performance Optimization:** ใช้ Lazy-loading Components ในทุก Route และ `provideClientHydration(withEventReplay())` เพื่อประสิทธิภาพการโหลดหน้าเว็บ
- **Consistent UI:** ออกแบบและควบคุมมาตรฐาน Component ทั้งระบบตามคู่มือ [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** & **npm** (`npm@11.9.0` หรือใหม่กว่า)
- **Backend API** รันอยู่ที่ `http://localhost:5275` (เชื่อมต่อผ่าน `proxy.conf.json`)

### Installation & Run

1. **ติดตั้ง Dependencies**
   ```bash
   npm install
