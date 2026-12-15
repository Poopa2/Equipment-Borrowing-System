import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout.component').then((component) => component.AdminLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/dashboard/dashboard.component').then((component) => component.DashboardComponent),
      },
      {
        path: 'equipments',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/equipment-management/equipment-management.component').then(
            (component) => component.EquipmentManagementComponent
          ),
      },
      {
        path: 'equipments/new',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/add-edit-equipment/add-edit-equipment.component').then(
            (component) => component.AddEditEquipmentComponent
          ),
      },
      {
        path: 'equipments/:id/edit',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/add-edit-equipment/add-edit-equipment.component').then(
            (component) => component.AddEditEquipmentComponent
          ),
      },
      {
        path: 'categories',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/category-management/category-management.component').then(
            (component) => component.CategoryManagementComponent
          ),
      },
      {
        path: 'asset-sources',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/asset-source-management/asset-source-management.component').then(
            (component) => component.AssetSourceManagementComponent
          ),
      },
      {
        path: 'borrow-requests',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/borrow-management/borrow-management.component').then(
            (component) => component.BorrowManagementComponent
          ),
      },
      {
        path: 'returns',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/return-management/return-management.component').then(
            (component) => component.ReturnManagementComponent
          ),
      },
      {
        path: 'maintenance',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/maintenance-management/maintenance-management.component').then(
            (component) => component.MaintenanceManagementComponent
          ),
      },
      {
        path: 'reports',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/reports-dashboard/reports-dashboard.component').then(
            (component) => component.ReportsDashboardComponent
          ),
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public-layout/public-layout.component').then((component) => component.PublicLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/landing/landing.component').then((component) => component.LandingComponent),
      },
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then((component) => component.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then((component) => component.RegisterComponent),
      },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layouts/user-layout/user-layout.component').then((component) => component.UserLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'equipments',
        loadComponent: () =>
          import('./features/equipments/equipment-list/equipment-list.component').then(
            (component) => component.EquipmentListComponent
          ),
      },
      {
        path: 'equipments/:id',
        loadComponent: () =>
          import('./features/equipments/equipment-detail/equipment-detail.component').then(
            (component) => component.EquipmentDetailComponent
          ),
      },
      {
        path: 'borrow/review',
        loadComponent: () =>
          import('./features/borrow/borrow-review/borrow-review.component').then((component) => component.BorrowReviewComponent),
      },
      {
        path: 'borrow/:equipmentId',
        loadComponent: () =>
          import('./features/borrow/borrow-form/borrow-form.component').then((component) => component.BorrowFormComponent),
      },
      {
        path: 'my-requests',
        loadComponent: () =>
          import('./features/borrow/my-borrow-requests/my-borrow-requests.component').then(
            (component) => component.MyBorrowRequestsComponent
          ),
      },
      {
        path: 'my-requests/:id',
        loadComponent: () =>
          import('./features/borrow/borrow-request-detail/borrow-request-detail.component').then(
            (component) => component.BorrowRequestDetailComponent
          ),
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then((component) => component.ProfileComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
