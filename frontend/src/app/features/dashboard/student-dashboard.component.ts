import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
import { CourseService } from '@core/services/course.service';
import { GradeService } from '@core/services/grade.service';
import { Course } from '@core/models/course.model';
import { Grade } from '@core/models/grade.model';
import { ReportService } from '@core/services/report.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <button class="logout-btn" (click)="logout()">Déconnexion</button>
      <h1>Bienvenue sur votre espace étudiant !</h1>
      <p>Consultez vos cours, notes et actualités ici.</p>
      <div class="student-actions">
        <button [class.active]="view === 'courses'" (click)="showCourses()">Voir mes cours</button>
        <button [class.active]="view === 'grades'" (click)="showGrades()">Voir mes notes</button>
        <button class="report-btn" (click)="downloadPdf()">Télécharger mon relevé PDF</button>
        <button class="report-btn" [disabled]="isSending" (click)="sendPdfByEmail()">Envoyer par email</button>
      </div>
      <div *ngIf="view === 'courses'">
        <h2>Mes cours</h2>
        <table class="courses-table" *ngIf="courses.length; else noCourses">
          <thead>
            <tr>
              <th>Code</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Coefficient</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let course of courses">
              <td>{{ course.code }}</td>
              <td>{{ course.name }}</td>
              <td>{{ course.description }}</td>
              <td>{{ course.coefficient }}</td>
            </tr>
          </tbody>
        </table>
        <ng-template #noCourses><p>Aucun cours trouvé.</p></ng-template>
      </div>
      <div *ngIf="view === 'grades'">
        <h2>Mes notes</h2>
        <table class="grades-table" *ngIf="grades.length; else noGrades">
          <thead>
            <tr>
              <th>Cours</th>
              <th>Note</th>
              <th>Coefficient</th>
              <th>Commentaire</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let grade of grades">
              <td>{{ grade.courseName }}</td>
              <td>{{ grade.value }}</td>
              <td>{{ grade.courseCoefficient }}</td>
              <td>{{ grade.comment || '-' }}</td>
            </tr>
          </tbody>
        </table>
        <ng-template #noGrades><p>Aucune note trouvée.</p></ng-template>
        <p class="moyenne-display">Moyenne générale : {{ moyenne | number:'1.2-2' }}</p>
      </div>
    </div>
  `,
  styles: [
    `.dashboard-container { max-width: 700px; margin: 40px auto; padding: 32px; background: #fff; border-radius: 18px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); text-align: center; position: relative; }`,
    `.logout-btn { position: absolute; top: 24px; right: 24px; background: #e53935; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `.logout-btn:hover { background: #b71c1c; transform: translateY(-2px) scale(1.04); }`,
    `h1 { color: #3f51b5; margin-bottom: 18px; }`,
    `.student-actions { margin-top: 32px; display: flex; gap: 18px; justify-content: center; }`,
    `button:not(.logout-btn) { background: #3f51b5; color: #fff; border: none; border-radius: 8px; padding: 10px 18px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; }`,
    `button:not(.logout-btn):hover, button.active { background: #283593; transform: translateY(-2px) scale(1.04); }`,
    `ul { list-style: none; padding: 0; margin: 24px 0 0 0; }`,
    `li { background: #f5f7fa; margin-bottom: 16px; padding: 16px; border-radius: 8px; text-align: left; box-shadow: 0 1px 4px rgba(63,81,181,0.06); }`,
    `h2 { color: #3f51b5; margin-top: 32px; }`,
    `.courses-table { width: 100%; border-collapse: collapse; margin-top: 24px; background: #f5f7fa; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 4px rgba(63,81,181,0.06); }`,
    `.courses-table th, .courses-table td { padding: 12px 16px; text-align: left; }`,
    `.courses-table th { background: #3f51b5; color: #fff; font-weight: 600; }`,
    `.courses-table tr:nth-child(even) { background: #e3f0ff; }`,
    `.courses-table tr:hover { background: #c5cae9; }`,
    `.grades-table { width: 100%; border-collapse: collapse; margin-top: 24px; background: #f5f7fa; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 4px rgba(63,81,181,0.06); }`,
    `.grades-table th, .grades-table td { padding: 12px 16px; text-align: left; }`,
    `.grades-table th { background: #43a047; color: #fff; font-weight: 600; }`,
    `.grades-table tr:nth-child(even) { background: #e8f5e9; }`,
    `.grades-table tr:hover { background: #c8e6c9; }`,
    `.report-btn { background: #43a047; color: #fff; border: none; border-radius: 8px; padding: 10px 18px; font-size: 1rem; font-weight: 500; cursor: pointer; transition: background 0.2s, transform 0.2s; margin-left: 10px; }`,
    `.report-btn:hover { background: #2e7031; transform: translateY(-2px) scale(1.04); }`,
    `.moyenne-display { font-weight: bold; color: #43a047; margin-top: 20px; }`
  ]
})
export class StudentDashboardComponent {
  view: 'courses' | 'grades' = 'courses';
  courses: Course[] = [];
  grades: Grade[] = [];
  moyenne: number = 0;
  userId: number | null = null;
  userEmail: string = '';
  isSending: boolean = false;

  constructor(
    private authService: AuthService,
    private courseService: CourseService,
    private gradeService: GradeService,
    private reportService: ReportService
  ) {
    const user = this.authService.getCurrentUser();
    console.log('Utilisateur connecté:', user);
    if (user) {
      this.userId = user.id;
      this.userEmail = user.email;
      console.log('Tentative de récupération des cours pour l\'étudiant:', this.userId);
      this.courseService.getCoursesByStudent(this.userId).subscribe({
        next: (courses) => {
          console.log('Cours récupérés avec succès:', courses);
          this.courses = courses;
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des cours:', error);
        }
      });
      this.gradeService.getGradesByStudent(this.userId).subscribe({
        next: (grades) => {
          console.log('Notes récupérées avec succès:', grades);
          this.grades = grades;
          this.calculerMoyenne();
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des notes:', error);
        }
      });
    } else {
      console.error('Aucun utilisateur connecté');
    }
  }

  calculerMoyenne() {
    this.moyenne = this.calculateAverage(this.grades);
  }

  calculateAverage(grades: Grade[]): number {
    if (!grades || grades.length === 0) return 0;
    
    let total = 0;
    let totalCoeff = 0;
    
    grades.forEach(g => {
      const coeff = g.courseCoefficient ?? 1.0;
      total += (g.value * coeff);
      totalCoeff += coeff;
    });
    
    return totalCoeff > 0 ? total / totalCoeff : 0;
  }

  showCourses() {
    console.log('Affichage des cours demandé');
    this.view = 'courses';
    if (this.userId) {
      console.log('Tentative de récupération des cours pour l\'étudiant:', this.userId);
      this.courseService.getCoursesByStudent(this.userId).subscribe({
        next: (courses) => {
          console.log('Cours récupérés avec succès:', courses);
          this.courses = courses;
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des cours:', error);
        }
      });
    } else {
      console.error('Aucun ID utilisateur disponible');
    }
  }

  showGrades() {
    this.view = 'grades';
    if (this.userId) {
      this.gradeService.getGradesByStudent(this.userId).subscribe(grades => {
        console.log('Notes récupérées (clic):', grades);
        this.grades = grades;
        this.calculerMoyenne();
      });
    }
  }

  logout() { this.authService.logout(); }

  downloadPdf() {
    if (this.userId) {
      this.reportService.downloadStudentReportPdf(this.userId).subscribe(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'releve-notes.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      });
    }
  }

  sendPdfByEmail() {
    if (this.userId && this.userEmail) {
      this.isSending = true;
      this.reportService.sendStudentReportByEmail(this.userId, this.userEmail).subscribe({
        next: () => {
          alert('Relevé envoyé avec succès sur votre adresse email !');
          this.isSending = false;
        },
        error: () => {
          alert('Erreur lors de l\'envoi du relevé.');
          this.isSending = false;
        }
      });
    }
  }
} 