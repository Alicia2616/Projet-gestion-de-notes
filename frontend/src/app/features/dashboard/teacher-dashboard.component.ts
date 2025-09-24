import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <button class="logout-btn" (click)="logout()">Déconnexion</button>
      <h1>Bienvenue sur votre espace enseignant !</h1>
      <p>Gérez vos cours, notes et suivez la progression de vos étudiants.</p>
      <div class="teacher-actions">
        <button routerLink="/courses">Gérer mes cours</button>
        <button routerLink="/teacher/grades">Attribuer des notes</button>
      </div>
    </div>
  `,
  styles: [
    `.dashboard-container { max-width: 700px; margin: 40px auto; padding: 32px; background: #fff; border-radius: 18px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); text-align: center; position: relative; }`,
    `.logout-btn { position: absolute; top: 24px; right: 24px; background: #e53935; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `.logout-btn:hover { background: #b71c1c; transform: translateY(-2px) scale(1.04); }`,
    `h1 { color: #43a047; margin-bottom: 18px; }`,
    `.teacher-actions { margin-top: 32px; display: flex; gap: 18px; justify-content: center; }`,
    `button:not(.logout-btn) { background: #43a047; color: #fff; border: none; border-radius: 8px; padding: 10px 18px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `button:not(.logout-btn):hover { background: #2e7031; transform: translateY(-2px) scale(1.04); }`
  ]
})
export class TeacherDashboardComponent {
  constructor(private authService: AuthService) {}
  logout() { this.authService.logout(); }
} 