import { Routes } from '@angular/router';

export const boardRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./board-list/board-list.component').then(m => m.BoardListComponent)
  },
  {
    path: 'new',
    loadComponent: () => import('./board-create/board-create.component').then(m => m.BoardCreateComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./board-detail/board-detail.component').then(m => m.BoardDetailComponent)
  }
];