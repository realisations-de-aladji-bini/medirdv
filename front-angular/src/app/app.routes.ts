import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Routes publiques
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent)
  },

  // Routes protégées - Interface Médecin
  {
    path: '',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['medecin', 'admin'] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'rendez-vous',
        loadComponent: () => import('./components/rdv-list/rdv-list.component').then(m => m.RdvListComponent)
      },
      {
        path: 'rendez-vous/nouveau',
        loadComponent: () => import('./components/rdv-create/rdv-create.component').then(m => m.RdvCreateComponent)
      },
      {
        path: 'rendez-vous/:id',
        loadComponent: () => import('./components/rdv-detail/rdv-detail.component').then(m => m.RdvDetailComponent)
      }
    ]
  },

  // Routes protégées - Interface Patient
  {
    path: 'patient',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['patient'] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/patient-dashboard/patient-dashboard.component').then(m => m.PatientDashboardComponent)
      },
      {
        path: 'rendez-vous',
        loadComponent: () => import('./components/patient-rdv-list/patient-rdv-list.component').then(m => m.PatientRdvListComponent)
      },
      {
        path: 'rendez-vous/nouveau',
        loadComponent: () => import('./components/patient-rdv-create/patient-rdv-create.component').then(m => m.PatientRdvCreateComponent)
      },
      {
        path: 'rendez-vous/:id',
        loadComponent: () => import('./components/rdv-detail/rdv-detail.component').then(m => m.RdvDetailComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./components/patient-profile/patient-profile.component').then(m => m.PatientProfileComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./components/patient-settings/patient-settings.component').then(m => m.PatientSettingsComponent)
      }
    ]
  },

  // Redirection par défaut
  {
    path: '**',
    redirectTo: 'login'
  }
];
