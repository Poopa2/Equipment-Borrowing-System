<div align="center">

# 🛠️ Equipment Borrowing System

**ระบบบริหารจัดการและยืม-คืนอุปกรณ์ภายในสถานศึกษา (Full-Stack Web Application)**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Angular Material](https://img.shields.io/badge/Angular_Material-21-757575?style=for-the-badge&logo=angular&logoColor=white)](https://material.angular.io/)
[![.NET](https://img.shields.io/badge/.NET-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![EF Core](https://img.shields.io/badge/EF_Core-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://learn.microsoft.com/ef/core/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)

รองรับการทำงานแบบ **Role-Based Access Control (User & Admin)** ครอบคลุมตั้งแต่การค้นหาอุปกรณ์ ส่งคำขอยืม ติดตามสถานะ ไปจนถึงการอนุมัติ รับคืน ซ่อมบำรุง ส่งออกรายงาน และจัดการข้อมูลผ่าน RESTful API

> 🔗 **Backend Repository:** `<ใส่ลิงก์ GitHub ของฝั่ง Backend (.NET 9 Web API) หากแยก Repository>`

</div>

---

## 🗺️ Application Pages & Routes

### 🌐 Public (ทุกคนเข้าถึงได้)
| Route | หน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/` | Landing Page | หน้าแรกแนะนำระบบและภาพรวมการใช้งาน |
| `/login` | เข้าสู่ระบบ | ล็อกอินด้วยอีเมลและรหัสผ่าน |
| `/register` | สมัครสมาชิก | ลงทะเบียนบัญชีผู้ใช้งานใหม่ (`User` role) |

### 👤 User Portal (ต้องเข้าสู่ระบบ — `authGuard`)
| Route | หน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/equipments` | คลังอุปกรณ์ | ค้นหา กรองหมวดหมู่/สถานะ และเลือกดูอุปกรณ์ |
| `/equipments/:id` | รายละเอียดอุปกรณ์ | ดูข้อมูล สภาพ รูปภาพ และเอกสารประกอบอุปกรณ์ |
| `/borrow/:equipmentId` | ฟอร์มขอยืมอุปกรณ์ | กรอกข้อมูลคำขอยืมและกำหนดส่งคืน |
| `/borrow/review` | ตรวจสอบคำขอยืม | ตรวจสอบรายการอุปกรณ์ที่เลือกก่อนส่งคำขอ |
| `/my-requests` | คำขอยืมของฉัน | ติดตามประวัติและสถานะคำขอยืมทั้งหมด |
| `/my-requests/:id` | รายละเอียดคำขอยืม | ดูรายการอุปกรณ์ในคำขอและประวัติสถานะ |
| `/profile` | โปรไฟล์ผู้ใช้ | แสดงข้อมูลส่วนตัวและบทบาทของผู้ใช้งาน |

### 🛡️ Admin Portal (เฉพาะผู้ดูแลระบบ — `authGuard` + `adminGuard`)
| Route | หน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/admin` | Admin Dashboard | สรุปสถิติอุปกรณ์ คำขอยืม และรายการเคลื่อนไหวล่าสุด |
| `/admin/equipments` | จัดการอุปกรณ์ | ดู ค้นหา และจัดการรายการครุภัณฑ์ทั้งหมด |
| `/admin/equipments/new` | เพิ่มอุปกรณ์ใหม่ | บันทึกอุปกรณ์ แหล่งงบประมาณ รูปภาพ และเอกสารแนบ |
| `/admin/equipments/:id/edit` | แก้ไขอุปกรณ์ | อัปเดตข้อมูล รูปภาพ และเอกสารประกอบอุปกรณ์ |
| `/admin/categories` | จัดการหมวดหมู่ | เพิ่ม แก้ไข ลบหมวดหมู่อุปกรณ์ |
| `/admin/asset-sources` | แหล่งที่มาทรัพย์สิน | จัดการข้อมูลแหล่งงบประมาณและผู้รับผิดชอบ |
| `/admin/borrow-requests` | จัดการคำขอยืม | อนุมัติ/ปฏิเสธคำขอ และส่งออก Excel (`.xlsx`) / PDF |
| `/admin/returns` | จัดการการรับคืน | บันทึกการรับคืนและตรวจสอบสภาพอุปกรณ์ |
| `/admin/maintenance` | จัดการซ่อมบำรุง | บันทึกแจ้งซ่อมและอัปเดตสถานะการซ่อมบำรุง |
| `/admin/reports` | รายงานและสถิติ | สรุปภาพรวมการใช้งานและส่งออกรายงาน PDF ภาษาไทย |

## 🧰 Tech Stack

### Frontend (`client`)
| หมวดหมู่ | เทคโนโลยีที่ใช้ |
| :--- | :--- |
| **Core Framework** | Angular 21 (Standalone Components, Signals, Lazy-loaded Routes, SSR with Express) |
| **Language** | TypeScript 5.9 |
| **UI & Styling** | Angular Material 21, Tailwind CSS v4, Custom Design System ([`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)) |
| **State & Reactive** | Angular Signals, RxJS |
| **Export & Reporting** | `jspdf`, `jspdf-autotable`, `html2canvas` (รองรับฟอนต์ PDF ภาษาไทย), `xlsx` (Excel `.xlsx`) |
| **Testing & Tooling** | Vitest, jsdom, Prettier |

### Backend (`Core` / `Infrastructure` / `API`)
| หมวดหมู่ | เทคโนโลยีที่ใช้ |
| :--- | :--- |
| **Framework** | ASP.NET Core Web API (.NET 9) |
| **Architecture** | Layered / Clean Architecture (`Core`, `Infrastructure`, `API`) |
| **Database & ORM** | Microsoft SQL Server, Entity Framework Core 9.0.7 (Migrations & Auto-Seeding) |
| **Data Access Patterns** | Repository Pattern, Unit of Work, Specification Pattern |
| **Auth & Security** | Custom Bearer Token (HMAC-SHA256), PBKDF2-SHA256 Password Hashing (100,000 iterations), Role-Based Authorization |
| **Real-time & API Docs** | SignalR (`NotificationHub`), Swagger / OpenAPI (`Swashbuckle.AspNetCore`) |

---

## ✨ Key Features

### 👤 ผู้ใช้งานทั่วไป (`User`)
- **Authentication:** สมัครสมาชิกและเข้าสู่ระบบด้วย Bearer Token Authentication
- **Catalog & Search:** ค้นหา กรองตามหมวดหมู่หรือสถานะ และดูรายละเอียดอุปกรณ์แต่ละชิ้น
- **Multi-Item Borrow:** สร้างคำขอยืมอุปกรณ์แบบหลายรายการพร้อมตรวจสอบสรุปรายการก่อนยืนยัน
- **Tracking & Profile:** ติดตามประวัติและสถานะคำขอยืมของตนเองแบบละเอียด รวมถึงจัดการข้อมูลส่วนตัว

### 🛡️ ผู้ดูแลระบบ (`Admin`)
- **Dashboard & Reports:** สรุปภาพรวมสถิติอุปกรณ์ การยืม-คืน และส่งออกรายงานเป็นไฟล์ **PDF** ภาษาไทยหรือสั่งพิมพ์ได้ทันที
- **Equipment & Inventory:** เพิ่ม/แก้ไข/ลบอุปกรณ์ พร้อมอัปโหลดรูปภาพ (`.jpg`, `.jpeg`, `.png`, `.webp` สูงสุด 5MB) และเอกสารแนบ (`.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.jpg`, `.png` สูงสุด 10MB)
- **Master Data:** จัดการหมวดหมู่อุปกรณ์ (`Categories`) และแหล่งที่มาของทรัพย์สิน/งบประมาณ (`Asset Sources`)
- **Borrow & Return Workflow:** อนุมัติ/ปฏิเสธคำขอยืม ส่งออกตารางคำขอยืมเป็น **Excel (`.xlsx`)** / **PDF**, บันทึกการรับคืน ตรวจสภาพอุปกรณ์ และติดตามรายการเกินกำหนด
- **Maintenance & Audit History:** บันทึกประวัติการซ่อมบำรุงและตรวจสอบประวัติการเปลี่ยนสถานะคำขอยืมย้อนหลัง

---

## 🏗️ Technical Highlights

### Frontend Architecture
- **Role-Based Access & Layouts:** แยก Layout และสิทธิ์การเข้าถึงอย่างชัดเจน (`PublicLayout`, `UserLayout`, `AdminLayout`) ผ่าน `authGuard` และ `adminGuard`
- **Functional HTTP Interceptors:** จัดการแนบ Authorization Header, สถานะ Loading และ Error Handling แบบรวมศูนย์ด้วย `authInterceptor`, `loadingInterceptor` และ `errorInterceptor`
- **Performance Optimization:** ใช้ Lazy-loading Components ในทุก Route และ `provideClientHydration(withEventReplay())`
- **Consistent UI:** ออกแบบและควบคุมมาตรฐาน Component ทั้งระบบตามคู่มือ [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)

### Backend Architecture
- **Clean Separation of Concerns:**
  - `Core`: Entities (`User`, `Role`, `Equipment`, `BorrowRequest`, `ReturnRecord`, `MaintenanceRecord`, `AssetSource`, ฯลฯ), Enums, Domain Exceptions, Specifications และ Service Interfaces
  - `Infrastructure`: EF Core `StoreContext`, Fluent Configurations, Migrations, `GenericRepository`, `SpecificationEvaluator`, `UnitOfWork`, `StoreContextSeed`, Workflow Services, `PasswordHasher` และ `TokenService`
  - `API`: RESTful Controllers, DTOs, Global `ExceptionMiddleware`, Custom `TokenAuthenticationHandler`, SignalR Hub (`/hub/notifications`) และ Swagger UI
- **Workflow & Data Integrity:** แยก Business Logic การยืม-คืน (`BorrowRequestWorkflowService`) และการรับเข้า/ตรวจสภาพ/ซ่อมบำรุง (`EquipmentWorkflowService`) ออกจาก Controller พร้อมบันทึก Status History
- **Global Exception Handling & Validation:** แปลง `DomainException`, `NotFoundException`, `UnauthorizedAccessException` และ Model Validation Error เป็น JSON Response มาตรฐานเดียวกัน
- **Single-Site Publish Support:** รองรับ `dotnet publish` ที่ Build Angular Production เข้าไปเสิร์ฟใน `wwwroot` ของ API ได้ในตัวเดียว

---

## 🔌 Backend API Overview

| Controller / Hub | Base Route | หน้าที่หลัก |
| :--- | :--- | :--- |
| `AccountController` | `/api/account` | สมัครสมาชิก (`register`), เข้าสู่ระบบ (`login`), ออกจากระบบ (`logout`), ข้อมูลผู้ใช้ (`user-info`) |
| `EquipmentsController` | `/api/equipments` | จัดการอุปกรณ์ ค้นหา/แบ่งหน้า อัปโหลดรูปภาพและเอกสารแนบ |
| `CategoriesController` | `/api/categories` | จัดการหมวดหมู่อุปกรณ์ |
| `AssetSourcesController` | `/api/asset-sources` | จัดการแหล่งที่มาของครุภัณฑ์/งบประมาณ |
| `BorrowRequestsController` | `/api/borrow-requests` | สร้างคำขอยืม อนุมัติ/ปฏิเสธ และดูรายละเอียดคำขอ |
| `ReturnRecordsController` | `/api/return-records` | บันทึกการรับคืนและตรวจสภาพอุปกรณ์ |
| `MaintenanceRecordsController` | `/api/maintenance-records` | จัดการและติดตามงานซ่อมบำรุงอุปกรณ์ |
| `AdminController` | `/api/admin` | ข้อมูล Dashboard, รายการเกินกำหนด (`overdue`), ประวัติสถานะ (`audit-status-history`) |
| `NotificationHub` | `/hub/notifications` | SignalR Hub สำหรับ Broadcast อีเวนต์การยืม/อนุมัติ/รับคืนแบบ Real-time |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** & **npm** (`npm@11.9.0` หรือใหม่กว่า)
- **.NET 9 SDK** (`net9.0`)
- **Microsoft SQL Server**

### 1. Run Backend (`API`)
1. ตั้งค่า Connection String และ Token Key ใน `API/appsettings.Development.json` (หรือใช้ User Secrets)
2. รันคำสั่งที่โฟลเดอร์ root ของโซลูชัน:
   ```bash
   dotnet run --project API
   ```
   > ระบบจะรัน EF Core Migrations และ Seed ข้อมูลเริ่มต้นให้อัตโนมัติเมื่อเปิดเซิร์ฟเวอร์  
   > API จะทำงานที่ `http://localhost:5275` และเปิด Swagger UI ได้ที่ `http://localhost:5275/swagger`

### 2. Run Frontend (`client`)
1. เข้าไปที่โฟลเดอร์ `client` และติดตั้ง Dependencies:
   ```bash
   cd client
   npm install
   ```
2. รันเซิร์ฟเวอร์พัฒนา (เชื่อมต่อ Backend ผ่าน `proxy.conf.json`):
   ```bash
   npm start
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:4200`

### Available Frontend Scripts
- `npm start` — รัน dev server พร้อม `proxy.conf.json`
- `npm run build` — build โปรเจกต์สำหรับ production
- `npm test` — รัน unit tests ด้วย Vitest

---

## 🔐 Demo Accounts (Seed Data)

> ข้อมูลจำลองสำหรับทดสอบในเครื่องพัฒนา (Seed อัตโนมัติจาก `Infrastructure/Data/SeedData/users.json`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin (System)** | `admin@school.local` | `Pa$$w0rd123` |
| **Admin (Equipment)** | `equipment.admin@school.local` | `Pa$$w0rd123` |
| **User (Student)** | `student@school.local` | `Pa$$w0rd123` |
