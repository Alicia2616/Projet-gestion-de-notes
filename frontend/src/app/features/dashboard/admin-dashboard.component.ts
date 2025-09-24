import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <button class="logout-btn" (click)="logout()">Déconnexion</button>
      <h1>Bienvenue sur votre espace administrateur !</h1>
      <p>Gérez les utilisateurs, les cours et les paramètres de l'application.</p>
      <div class="admin-actions">
        <button>Gérer les utilisateurs</button>
        <button>Gérer les cours</button>
        <button>Paramètres</button>
      </div>
    </div>
  `,
  styles: [
    `.dashboard-container { max-width: 700px; margin: 40px auto; padding: 32px; background: #fff; border-radius: 18px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); text-align: center; position: relative; }`,
    `.logout-btn { position: absolute; top: 24px; right: 24px; background: #e53935; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `.logout-btn:hover { background: #b71c1c; transform: translateY(-2px) scale(1.04); }`,
    `h1 { color: #fbc02d; margin-bottom: 18px; }`,
    `.admin-actions { margin-top: 32px; display: flex; gap: 18px; justify-content: center; }`,
    `button:not(.logout-btn) { background: #fbc02d; color: #fff; border: none; border-radius: 8px; padding: 10px 18px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `button:not(.logout-btn):hover { background: #b28704; transform: translateY(-2px) scale(1.04); }`
  ]
})
export class AdminDashboardComponent {
  constructor(private authService: AuthService) {}
  logout() { this.authService.logout(); }
} 