import { Routes } from '@angular/router';

export const contratosRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/contract-list/contract-list.component').then(m => m.ContractListComponent),
    title: 'Contratos · LegalContracts',
  },
  {
    path: 'nuevo',
    loadComponent: () =>
      import('./pages/create-contract/create-contract.component').then(m => m.CreateContractComponent),
    title: 'Nuevo Contrato · LegalContracts',
  },
  {
    path: ':id/editar',
    loadComponent: () =>
      import('./pages/edit-contract/edit-contract.component').then(m => m.EditContractComponent),
    title: 'Editar Borrador · LegalContracts',
  },
];
