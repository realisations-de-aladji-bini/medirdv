import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated) {
    return true;
  }

  // Rediriger vers la page de login en conservant l'URL demandée
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated) {
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  const allowedRoles = route.data['roles'] as string[];
  const userRole = authService.userRole;

  if (allowedRoles && userRole && allowedRoles.includes(userRole)) {
    return true;
  }

  // Rediriger vers la page appropriée selon le rôle
  if (authService.isPatient()) {
    router.navigate(['/patient/dashboard']);
  } else if (authService.isMedecin()) {
    router.navigate(['/dashboard']);
  } else {
    router.navigate(['/']);
  }

  return false;
};
