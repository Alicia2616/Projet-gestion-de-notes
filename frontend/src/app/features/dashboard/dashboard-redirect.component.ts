import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-dashboard-redirect',
  standalone: true,
  template: '',
})
export class DashboardRedirectComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  constructor() {
    const user = this.authService.getCurrentUser();
    if (user) {
      switch (user.role) {
        case 'ADMIN':
          this.router.navigate(['/dashboard/admin']);
          break;
        case 'TEACHER':
          this.router.navigate(['/dashboard/teacher']);
          break;
        case 'STUDENT':
          this.router.navigate(['/dashboard/student']);
          break;
        default:
          this.router.navigate(['/auth/login']);
      }
    } else {
      this.router.navigate(['/auth/login']);
    }
  }
} 