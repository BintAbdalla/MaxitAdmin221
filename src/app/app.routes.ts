import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import {ComptesComponent} from './compte/compte.component';
import { AnnullationComponent } from './annullation/annullation.component';
import { TransactionComponent } from './transaction/transaction.component';
import { CodeComponent } from './code/code.component';

export const routes: Routes = [
  { 
    path: '', 
    component: DashboardComponent,
    data: { title: 'Dashboard' }
  },
  { 
    path: 'dashboard', 
    redirectTo: '', 
    pathMatch: 'full' 
  },
  { 
    path: 'comptes', 
    loadComponent: () => import('./compte/compte.component').then(m => m.ComptesComponent),
    data: { title: 'Comptes' }
  },
  { 
    path: 'transactions', 
    loadComponent: () => import('./transaction/transaction.component').then(m => m.TransactionComponent),
    data: { title: 'Transactions' }
  },
   { 
    path: 'demandes', 
    loadComponent: () => import('./annullation/annullation.component').then(m => m.AnnullationComponent),
    data: { title: 'Demandes' }
  },
  { 
    path: 'codes', 
    loadComponent: () => import('./code/code.component').then(m => m.CodeComponent),
    data: { title: 'Achat De Code' }
  },
  // { 
  //   path: 'rapports', 
  //   loadComponent: () => import('./rapports/rapports.component').then(m => m.RapportsComponent),
  //   data: { title: 'Rapports' }
  // },
  // { 
  //   path: 'parametres', 
  //   loadComponent: () => import('./parametres/parametres.component').then(m => m.ParametresComponent),
  //   data: { title: 'Paramètres' }
  // },
  // // Route pour les erreurs 404
  { 
    path: '**', 
    redirectTo: '' 
  }
];