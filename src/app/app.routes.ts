import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then(m => m.LoginComponent),
    title: 'Iniciar sesion LegalContracts'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Dashboard LegalContracts',
    children: [
      {
        path: 'contratos',
        loadChildren: () =>
          import('./contratos/contratos.routes').then(m => m.contratosRoutes),
      },
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
