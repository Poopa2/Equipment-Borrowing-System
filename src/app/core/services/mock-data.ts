import type { AssetSource } from '../models/asset-source.model';
import type { BorrowRequest } from '../models/borrow-request.model';
import type { Category } from '../models/category.model';
import type { DashboardSummary } from '../models/dashboard.model';
import type { Equipment } from '../models/equipment.model';
import type { MaintenanceRecord } from '../models/maintenance-record.model';
import type { ReturnRecord } from '../models/return-record.model';
import type { Role } from '../models/role.model';
import type { User } from '../models/user.model';

export const mockRoles: Role[] = [
  { id: 1, name: 'User', description: 'นักเรียน/นักศึกษา' },
  { id: 2, name: 'Admin', description: 'ผู้ดูแลระบบ' },
];

export const mockCurrentUser: User = {
  id: 1,
  fullName: 'นายธนวัฒน์ ใจดี',
  email: 'tanawat@example.com',
  studentCode: '65011001',
  phoneNumber: '081-234-5678',
  department: 'คณะวิทยาการคอมพิวเตอร์',
  role: 'Admin',
};

export const mockCategories: Category[] = [
  { id: 1, name: 'คอมพิวเตอร์', description: 'โน้ตบุ๊ก คอมพิวเตอร์ และอุปกรณ์สำนักงาน', icon: 'laptop', isActive: true },
  { id: 2, name: 'โสตทัศนูปกรณ์', description: 'โปรเจคเตอร์ จอภาพ และอุปกรณ์นำเสนอ', icon: 'videocam', isActive: true },
  { id: 3, name: 'อุปกรณ์เสียง', description: 'ไมโครโฟน ลำโพง และเครื่องขยายเสียง', icon: 'mic', isActive: true },
  { id: 4, name: 'อุปกรณ์เสริม', description: 'สายสัญญาณ ขาตั้ง และอุปกรณ์เชื่อมต่อ', icon: 'cable', isActive: true },
];

export const mockAssetSources: AssetSource[] = [
  {
    id: 1,
    code: 'AS-2025-0018',
    sourceName: 'งบประมาณแผ่นดิน ปี 2568',
    sourceType: 'Budget',
    acquisitionMethod: 'Purchase',
    fiscalYear: 2568,
    budgetAmount: 1500000,
    usedAmount: 1037450,
    status: 'Completed',
    supplierName: 'บริษัท เอ.เอส.คอมพิวเตอร์ จำกัด',
    documentNo: 'PO-2025-0018',
  },
  {
    id: 2,
    code: 'AS-2025-0017',
    sourceName: 'เงินรายได้สถานศึกษา',
    sourceType: 'Grant',
    acquisitionMethod: 'Purchase',
    fiscalYear: 2568,
    budgetAmount: 350000,
    usedAmount: 132800,
    status: 'Pending',
    supplierName: 'บจก. ดีคอม โซลูชั่น',
    documentNo: 'PO-2025-0017',
  },
];

export const mockEquipments: Equipment[] = [
  {
    id: 1,
    name: 'โปรเจคเตอร์ Epson EB-X51',
    serialNumber: 'PJ-2023-007',
    assetCode: 'AV-001-2566',
    brand: 'Epson',
    model: 'EB-X51',
    description: 'โปรเจคเตอร์คุณภาพสูง ความสว่าง 3,800 ลูเมน เหมาะสำหรับห้องเรียนและห้องประชุม',
    isAvailable: true,
    conditionStatus: 'Good',
    categoryId: 2,
    category: mockCategories[1],
    assetSourceId: 1,
    assetSource: mockAssetSources[0],
    location: 'ห้องปฏิบัติการคอมพิวเตอร์ 2',
    responsiblePerson: 'อาจารย์สมชาย ใจดี',
  },
  {
    id: 2,
    name: 'โน้ตบุ๊ก ASUS Vivobook 15',
    serialNumber: 'SN-LAP-2024-015',
    assetCode: 'AC-2024-0001',
    brand: 'ASUS',
    model: 'Vivobook 15 X1504VA',
    description: 'โน้ตบุ๊กสำหรับงานสำนักงาน Intel Core i5, RAM 16GB, SSD 512GB',
    isAvailable: true,
    conditionStatus: 'Good',
    categoryId: 1,
    category: mockCategories[0],
    assetSourceId: 1,
    assetSource: mockAssetSources[0],
    location: 'อาคารเรียน 3',
    responsiblePerson: 'นายธนวัฒน์ ใจดี',
  },
  {
    id: 3,
    name: 'ไมโครโฟนไร้สาย Shure BLX24',
    serialNumber: 'MIC-2023-0018',
    assetCode: 'AV-002-2566',
    brand: 'Shure',
    model: 'BLX24',
    description: 'ไมโครโฟนไร้สายสำหรับห้องประชุมและกิจกรรม',
    isAvailable: false,
    conditionStatus: 'Good',
    categoryId: 3,
    category: mockCategories[2],
    assetSourceId: 2,
    assetSource: mockAssetSources[1],
    location: 'ห้องประชุม 2',
    responsiblePerson: 'เจ้าหน้าที่โสตทัศนูปกรณ์',
  },
  {
    id: 4,
    name: 'สาย HDMI ความยาว 10 เมตร',
    serialNumber: 'AC-HDMI-005',
    assetCode: 'ACC-001-2566',
    brand: 'Ugreen',
    model: 'HDMI 10M',
    description: 'สายสัญญาณ HDMI สำหรับเชื่อมต่อโปรเจคเตอร์และจอภาพ',
    isAvailable: true,
    conditionStatus: 'Good',
    categoryId: 4,
    category: mockCategories[3],
    assetSourceId: 1,
    assetSource: mockAssetSources[0],
    location: 'คลังอุปกรณ์',
    responsiblePerson: 'นายธนวัฒน์ ใจดี',
  },
];

export const mockBorrowRequests: BorrowRequest[] = [
  {
    id: 1,
    requestNo: 'BR-2025-0008',
    borrowerName: 'นายประทักษ์ แสงดี',
    borrowerEmail: 'pratak@example.com',
    borrowerPhone: '081-234-5678',
    purpose: 'ใช้ในการเรียนวิชาคอมพิวเตอร์เบื้องต้น',
    location: 'ห้องเรียน 301 อาคาร 1',
    requestedAt: '2025-05-25T09:15:00Z',
    borrowedAt: '2025-05-25T10:30:00Z',
    dueDate: '2025-05-28T09:00:00Z',
    returnedAt: '2025-05-28T16:20:00Z',
    status: 'Returned',
    equipmentId: 2,
    equipmentName: 'โน้ตบุ๊ก ASUS Vivobook 15',
    equipmentIsAvailable: true,
  },
  {
    id: 2,
    requestNo: 'BR-2025-0007',
    borrowerName: 'นางสาวกมลทิพย์ แสงดี',
    borrowerEmail: 'kamontip@example.com',
    purpose: 'จัดทำสื่อการเรียนการสอน',
    location: 'ห้องประชุม 2',
    requestedAt: '2025-05-24T09:10:00Z',
    dueDate: '2025-05-27T09:00:00Z',
    status: 'Approved',
    equipmentId: 3,
    equipmentName: 'ไมโครโฟนไร้สาย Shure BLX24',
    equipmentIsAvailable: false,
  },
  {
    id: 3,
    requestNo: 'BR-2025-0006',
    borrowerName: 'นายพีรพัฒน์ พลเดช',
    borrowerEmail: 'peeraphat@example.com',
    purpose: 'ใช้ในการนำเสนอโครงงาน',
    location: 'ห้องประชุม 1',
    requestedAt: '2025-05-23T08:45:00Z',
    dueDate: '2025-05-24T16:00:00Z',
    status: 'Pending',
    equipmentId: 1,
    equipmentName: 'โปรเจคเตอร์ Epson EB-X51',
    equipmentIsAvailable: true,
  },
];

export const mockReturnRecords: ReturnRecord[] = [
  {
    id: 1,
    returnNo: 'RT-2025-0001',
    returnedAt: '2025-05-28T16:20:00Z',
    notes: 'อุปกรณ์สมบูรณ์',
    borrowRequestId: 1,
    borrowerName: 'นายประทักษ์ แสงดี',
    equipmentId: 2,
    equipmentName: 'โน้ตบุ๊ก ASUS Vivobook 15',
    conditionStatus: 'Good',
    receivedBy: 'นายธนวัฒน์ ใจดี',
  },
];

export const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: 1,
    maintenanceNo: 'MT-2025-0028',
    equipmentId: 2,
    equipmentName: 'โน้ตบุ๊ก ASUS Vivobook 15',
    issue: 'เปิดไม่ติด',
    maintenanceType: 'Corrective',
    status: 'InProgress',
    requestedAt: '2025-05-29T09:30:00Z',
    cost: 0,
    technicianName: 'นายสมชาย ใจดี',
  },
  {
    id: 2,
    maintenanceNo: 'MT-2025-0027',
    equipmentId: 1,
    equipmentName: 'โปรเจคเตอร์ Epson EB-X51',
    issue: 'ภาพไม่ชัด มีเส้นรบกวน',
    maintenanceType: 'Inspection',
    status: 'Completed',
    requestedAt: '2025-05-28T10:15:00Z',
    completedAt: '2025-05-30T14:20:00Z',
    cost: 6800,
    technicianName: 'นายวิทยา ทองดี',
  },
];

export const mockDashboardSummary: DashboardSummary = {
  totalEquipments: 256,
  availableEquipments: 186,
  borrowedEquipments: 42,
  maintenanceEquipments: 18,
  totalBorrowRequests: 26,
  pendingBorrowRequests: 4,
  approvedBorrowRequests: 20,
  returnedBorrowRequests: 18,
};
