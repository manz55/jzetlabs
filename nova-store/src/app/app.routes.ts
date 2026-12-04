import { Routes } from '@angular/router';
import { Catalog } from './pages/catalog/catalog';
import { Detail } from './pages/detail/detail';

export const routes: Routes = [
  { path: '', component: Catalog, title: 'NOVA Store | Catálogo' },
  { path: 'producto/:id', component: Detail, title: 'NOVA Store | Producto' },
  { path: '**', redirectTo: '' },
];
