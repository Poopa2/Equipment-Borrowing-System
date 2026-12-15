<div align="center">

# 🛠️ ระบบบริหารจัดการและยืม-คืนอุปกรณ์ (Equipment Borrowing System)

**เว็บแอปพลิเคชันสำหรับบริหารจัดการครุภัณฑ์และการยืม-คืนอุปกรณ์ภายในสถานศึกษา (Full-Stack)**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Angular Material](https://img.shields.io/badge/Angular_Material-21-757575?style=for-the-badge&logo=angular&logoColor=white)](https://material.angular.io/)
[![.NET](https://img.shields.io/badge/.NET-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![EF Core](https://img.shields.io/badge/EF_Core-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://learn.microsoft.com/ef/core/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)

รองรับการแบ่งสิทธิ์ผู้ใช้งาน (**User** และ **Admin**) ครอบคลุมตั้งแต่การค้นหาอุปกรณ์ ส่งคำขอยืม ติดตามสถานะ ไปจนถึงการอนุมัติ รับคืน ซ่อมบำรุง ส่งออกรายงาน และเชื่อมต่อข้อมูลผ่าน RESTful API

> 🔗 **ซอร์สโค้ดฝั่ง Backend:** `<ใส่ลิงก์ GitHub ของฝั่ง Backend (.NET 9 Web API) ที่นี่>`

</div>

---

## 🗺️ หน้าจอและเส้นทางทั้งหมดในระบบ (Pages & Routes)

### 🌐 หน้าทั่วไป (เข้าถึงได้โดยไม่ต้องเข้าสู่ระบบ)
| เส้นทาง (Route) | ชื่อหน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/` | หน้าแรก | แนะนำระบบและภาพรวมการใช้งาน |
| `/login` | เข้าสู่ระบบ | ล็อกอินด้วยอีเมลและรหัสผ่าน |
| `/register` | สมัครสมาชิก | ลงทะเบียนบัญชีผู้ใช้งานใหม่ (ได้รับสิทธิ์ `User`) |

### 👤 ส่วนผู้ใช้งานทั่วไป (ต้องเข้าสู่ระบบ — `authGuard`)
| เส้นทาง (Route) | ชื่อหน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/equipments` | คลังอุปกรณ์ | ค้นหา กรองตามหมวดหมู่/สถานะ และเลือกดูอุปกรณ์ |
| `/equipments/:id` | รายละเอียดอุปกรณ์ | ดูข้อมูล สภาพ รูปภาพ และเอกสารประกอบอุปกรณ์ |
| `/borrow/:equipmentId` | ฟอร์มขอยืมอุปกรณ์ | กรอกรายละเอียดคำขอยืมและกำหนดวันส่งคืน |
| `/borrow/review` | ตรวจสอบคำขอยืม | ตรวจสอบรายการอุปกรณ์ที่เลือกก่อนกดยืนยันส่งคำขอ |
| `/my-requests` | คำขอยืมของฉัน | ติดตามประวัติและสถานะคำขอยืมทั้งหมดของตนเอง |
| `/my-requests/:id` | รายละเอียดคำขอยืม | ดูรายการอุปกรณ์ในคำขอและประวัติการเปลี่ยนสถานะ |
| `/profile` | โปรไฟล์ผู้ใช้ | แสดงข้อมูลส่วนตัวและบทบาทของผู้ใช้งาน |

### 🛡️ ส่วนผู้ดูแลระบบ (เฉพาะผู้ดูแลระบบ — `authGuard` + `adminGuard`)
| เส้นทาง (Route) | ชื่อหน้าจอ | รายละเอียด |
| :--- | :--- | :--- |
| `/admin` | แดชบอร์ดผู้ดูแลระบบ | สรุปสถิติอุปกรณ์ คำขอยืม และรายการเคลื่อนไหวล่าสุด |
| `/admin/equipments` | จัดการอุปกรณ์ | ดู ค้นหา และจัดการรายการครุภัณฑ์ทั้งหมด |
| `/admin/equipments/new` | เพิ่มอุปกรณ์ใหม่ | บันทึกอุปกรณ์ แหล่งงบประมาณ รูปภาพ และเอกสารแนบ |
| `/admin/equipments/:id/edit` | แก้ไขอุปกรณ์ | อัปเดตข้อมูล รูปภาพ และเอกสารประกอบอุปกรณ์ |
| `/admin/categories` | จัดการหมวดหมู่ | เพิ่ม แก้ไข และลบหมวดหมู่อุปกรณ์ |
| `/admin/asset-sources` | แหล่งที่มาทรัพย์สิน | จัดการข้อมูลแหล่งงบประมาณและผู้รับผิดชอบ |
| `/admin/borrow-requests` | จัดการคำขอยืม | อนุมัติ/ปฏิเสธคำขอ และส่งออกเป็น Excel (`.xlsx`) / PDF |
| `/admin/returns` | จัดการการรับคืน | บันทึกการรับคืนและตรวจสอบสภาพอุปกรณ์ |
| `/admin/maintenance` | จัดการซ่อมบำรุง | บันทึกแจ้งซ่อมและอัปเดตสถานะการซ่อมบำรุง |
| `/admin/reports` | รายงานและสถิติ | สรุปภาพรวมการใช้งานและส่งออกรายงาน PDF ภาษาไทย |

---

## 🧰 เทคโนโลยีที่ใช้ (Tech Stack)

### ฝั่งหน้าบ้าน — Frontend (`client`)
| หมวดหมู่ | เทคโนโลยีที่ใช้ |
| :--- | :--- |
| **เฟรมเวิร์กหลัก** | Angular 21 (Standalone Components, Signals, Lazy-loaded Routes, SSR ด้วย Express) |
| **ภาษา** | TypeScript 5.9 |
| **UI และการจัดสไตล์** | Angular Material 21, Tailwind CSS v4, คู่มือ Design System ([`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)) |
| **จัดการ State และข้อมูล** | Angular Signals, RxJS |
| **ส่งออกเอกสารและรายงาน** | `jspdf`, `jspdf-autotable`, `html2canvas` (รองรับ PDF ภาษาไทย), `xlsx` (Excel `.xlsx`) |
| **ทดสอบและจัดรูปแบบโค้ด** | Vitest, jsdom, Prettier |

### ฝั่งหลังบ้าน — Backend (`Core` / `Infrastructure` / `API`)
| หมวดหมู่ | เทคโนโลยีที่ใช้ |
| :--- | :--- |
| **เฟรมเวิร์ก** | ASP.NET Core Web API (.NET 9) |
| **สถาปัตยกรรม** | Layered / Clean Architecture (`Core`, `Infrastructure`, `API`) |
| **ฐานข้อมูลและ ORM** | Microsoft SQL Server, Entity Framework Core 9.0.7 (Migrations และ Seed ข้อมูลอัตโนมัติ) |
| **รูปแบบการเข้าถึงข้อมูล** | Repository Pattern, Unit of Work, Specification Pattern |
| **ความปลอดภัยและสิทธิ์** | Custom Bearer Token (HMAC-SHA256), เข้ารหัสรหัสผ่านด้วย PBKDF2-SHA256 (100,000 รอบ), ตรวจสอบสิทธิ์ตามบทบาท |
| **เรียลไทม์และเอกสาร API** | SignalR (`NotificationHub`), Swagger / OpenAPI (`Swashbuckle.AspNetCore`) |

---

## ✨ ฟีเจอร์หลักของระบบ

### 👤 ผู้ใช้งานทั่วไป (`User`)
- **ระบบบัญชีผู้ใช้:** สมัครสมาชิกและเข้าสู่ระบบด้วย Bearer Token
- **ค้นหาและดูอุปกรณ์:** ค้นหา กรองตามหมวดหมู่หรือสถานะ และเปิดดูรายละเอียดพร้อมเอกสารประกอบของอุปกรณ์แต่ละชิ้น
- **ยืมอุปกรณ์หลายรายการ:** เพิ่มและตรวจสอบรายการอุปกรณ์ที่ต้องการยืมหลายชิ้นก่อนยืนยันส่งคำขอ
- **ติดตามสถานะและโปรไฟล์:** ตรวจสอบสถานะคำขอยืมย้อนหลังอย่างละเอียด และดูข้อมูลส่วนตัว

### 🛡️ ผู้ดูแลระบบ (`Admin`)
- **แดชบอร์ดและรายงาน:** สรุปสถิติอุปกรณ์และการยืม-คืน พร้อมส่งออกรายงานเป็นไฟล์ **PDF** ภาษาไทยหรือสั่งพิมพ์ได้ทันที
- **คลังครุภัณฑ์และไฟล์แนบ:** เพิ่ม/แก้ไข/ลบอุปกรณ์ พร้อมอัปโหลดรูปภาพ (`.jpg`, `.jpeg`, `.png`, `.webp` ไม่เกิน 5MB) และเอกสารแนบ (`.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.jpg`, `.png` ไม่เกิน 10MB)
- **ข้อมูลพื้นฐาน:** จัดการหมวดหมู่อุปกรณ์ (`Categories`) และแหล่งที่มาของทรัพย์สิน/งบประมาณ (`Asset Sources`)
- **อนุมัติและรับคืนอุปกรณ์:** อนุมัติ/ปฏิเสธคำขอยืม ส่งออกตารางคำขอยืมเป็น **Excel (`.xlsx`)** / **PDF**, บันทึกการรับคืน ตรวจสภาพอุปกรณ์ และติดตามรายการเกินกำหนด
- **ซ่อมบำรุงและประวัติการตรวจสอบ:** บันทึกงานซ่อมบำรุงและตรวจสอบประวัติการเปลี่ยนสถานะคำขอยืมย้อนหลัง

---

## 🏗️ จุดเด่นด้านสถาปัตยกรรมโค้ด

### ฝั่ง Frontend
- **แยกโครงสร้างตามสิทธิ์ผู้ใช้:** แยก Layout ตามบทบาท (`PublicLayout`, `UserLayout`, `AdminLayout`) พร้อมป้องกันการเข้าถึงด้วย `authGuard` และ `adminGuard`
- **จัดการ HTTP แบบรวมศูนย์:** ใช้ Functional Interceptors (`authInterceptor`, `loadingInterceptor`, `errorInterceptor`) เพื่อแนบ Token แสดงสถานะโหลด และจัดการ Error จากจุดเดียว
- **เพิ่มประสิทธิภาพการโหลด:** โหลด Component แบบ Lazy-loading ทุกเส้นทาง พร้อมรองรับ Hydration (`provideClientHydration(withEventReplay())`)
- **มาตรฐาน UI เดียวกันทั้งระบบ:** คุมโทนสี ระยะห่าง และสไตล์ Component ตามคู่มือ [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)

### ฝั่ง Backend
- **แบ่งชั้นการทำงานชัดเจน (Clean Separation of Concerns):**
  - `Core`: เก็บ Entities (`User`, `Role`, `Equipment`, `BorrowRequest`, `ReturnRecord`, `MaintenanceRecord`, `AssetSource` ฯลฯ), Enums, Exceptions, Specifications และ Interfaces
  - `Infrastructure`: จัดการฐานข้อมูล (`StoreContext`), Fluent Configurations, Migrations, `GenericRepository`, `SpecificationEvaluator`, `UnitOfWork`, `StoreContextSeed`, Workflow Services, `PasswordHasher` และ `TokenService`
  - `API`: ให้บริการ RESTful Controllers, DTOs, `ExceptionMiddleware`, `TokenAuthenticationHandler`, SignalR Hub (`/hub/notifications`) และ Swagger UI
- **แยก Business Logic ออกจาก Controller:** ประมวลผล Workflow การยืม-คืน (`BorrowRequestWorkflowService`) และการรับเข้า/ตรวจสภาพ/ซ่อมบำรุง (`EquipmentWorkflowService`) พร้อมบันทึกประวัติสถานะทุกครั้ง
- **จัดการ Error เป็นมาตรฐานเดียว:** แปลง `DomainException`, `NotFoundException`, `UnauthorizedAccessException` และ Validation Error เป็น JSON Response รูปแบบเดียวกันผ่าน Global Middleware
- **รองรับการ Deploy แบบไฟล์เดียว:** `API.csproj` รองรับการรัน `dotnet publish` เพื่อ Build Angular Production เข้าไปอยู่ใน `wwwroot` ของ API ได้โดยตรง

---

## 🔌 ภาพรวม Backend API

| Controller / Hub | เส้นทางหลัก (Base Route) | หน้าที่หลัก |
| :--- | :--- | :--- |
| `AccountController` | `/api/account` | สมัครสมาชิก (`register`), เข้าสู่ระบบ (`login`), ออกจากระบบ (`logout`), ดึงข้อมูลผู้ใช้ (`user-info`) |
| `EquipmentsController` | `/api/equipments` | จัดการข้อมูลอุปกรณ์ ค้นหา/แบ่งหน้า และอัปโหลดรูปภาพ/เอกสารแนบ |
| `CategoriesController` | `/api/categories` | จัดการหมวดหมู่อุปกรณ์ |
| `AssetSourcesController` | `/api/asset-sources` | จัดการแหล่งที่มาของครุภัณฑ์และงบประมาณ |
| `BorrowRequestsController` | `/api/borrow-requests` | สร้างคำขอยืม อนุมัติ/ปฏิเสธ และดูรายละเอียดคำขอ |
| `ReturnRecordsController` | `/api/return-records` | บันทึกการรับคืนและตรวจสภาพอุปกรณ์ |
| `MaintenanceRecordsController` | `/api/maintenance-records` | บันทึกและติดตามสถานะการซ่อมบำรุง |
| `AdminController` | `/api/admin` | ดึงข้อมูล Dashboard, รายการเกินกำหนด (`overdue`), และประวัติสถานะ (`audit-status-history`) |
| `NotificationHub` | `/hub/notifications` | SignalR Hub สำหรับส่งแจ้งเตือนเหตุการณ์ยืม/อนุมัติ/รับคืนแบบเรียลไทม์ |

---

## 🚀 วิธีติดตั้งและรันโปรเจกต์

### สิ่งที่ต้องมีก่อนเริ่ม
- **Node.js** และ **npm** (`npm@11.9.0` ขึ้นไป)
- **.NET 9 SDK** (`net9.0`)
- **Microsoft SQL Server**

### 1. รันฝั่ง Backend (`API`)
1. ตั้งค่า Connection String ในไฟล์ `API/appsettings.Development.json` (หรือใช้ User Secrets)
2. รันคำสั่งที่โฟลเดอร์หลักของโปรเจกต์ Backend:
   ```bash
   dotnet run --project API
   ```
   > ระบบจะรัน EF Core Migrations และเพิ่มข้อมูลตั้งต้น (Seed Data) ให้อัตโนมัติเมื่อเปิดเซิร์ฟเวอร์  
   > API จะทำงานที่ `http://localhost:5275` และเข้าดู Swagger UI ได้ที่ `http://localhost:5275/swagger`

### 2. รันฝั่ง Frontend (`client`)
1. ติดตั้ง Dependencies ในโฟลเดอร์ของโปรเจกต์ Frontend นี้:
   ```bash
   npm install
   ```
   *(หากโคลนแบบรวมทั้ง Full-Stack ให้เข้าไปที่ `cd client` ก่อน)*
2. รันเซิร์ฟเวอร์พัฒนา (เชื่อมต่อ Backend ผ่าน `proxy.conf.json`):
   ```bash
   npm start
   ```
   จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:4200`

### คำสั่งอื่นๆ ของฝั่ง Frontend
- `npm start` — รันเซิร์ฟเวอร์พัฒนาพร้อม `proxy.conf.json`
- `npm run build` — Build ไฟล์สำหรับ Production
- `npm test` — รัน Unit Tests ด้วย Vitest

---

## 🔐 บัญชีทดสอบระบบ (Seed Data)

> ข้อมูลจำลองสำหรับทดสอบในเครื่องพัฒนา (สร้างอัตโนมัติจาก `Infrastructure/Data/SeedData/users.json`)

| บทบาท | อีเมล | รหัสผ่าน |
| :--- | :--- | :--- |
| **ผู้ดูแลระบบ (System Admin)** | `admin@school.local` | `Pa$$w0rd123` |
| **ผู้ดูแลอุปกรณ์ (Equipment Admin)** | `equipment.admin@school.local` | `Pa$$w0rd123` |
| **ผู้ใช้งานทั่วไป (Student)** | `student@school.local` | `Pa$$w0rd123` |
