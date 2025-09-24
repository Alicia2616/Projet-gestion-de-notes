import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule, MatSelectChange } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { CourseService } from '../../../core/services/course.service';
import { GradeService } from '../../../core/services/grade.service';
import { Course } from '../../../core/models/course.model';
import { Grade } from '../../../core/models/grade.model';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-grade-management',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MatTableModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule
    ],
    template: `
        <div class="container">
            <h2>Gestion des notes</h2>
            
            <!-- Sélection du cours -->
            <mat-form-field class="full-width">
                <mat-label>Sélectionner un cours</mat-label>
                <mat-select [(ngModel)]="selectedCourse" (selectionChange)="onCourseSelection($event)">
                    <mat-option *ngFor="let course of courses" [value]="course">
                        {{course.name}}
                    </mat-option>
                </mat-select>
            </mat-form-field>

            <!-- Liste des étudiants et leurs notes -->
            <div *ngIf="selectedCourse" class="grades-table">
                <table mat-table [dataSource]="grades" class="mat-elevation-z8">
                    <!-- Nom de l'étudiant -->
                    <ng-container matColumnDef="studentName">
                        <th mat-header-cell *matHeaderCellDef>Étudiant</th>
                        <td mat-cell *matCellDef="let grade">{{grade.studentName}}</td>
                    </ng-container>

                    <!-- Note -->
                    <ng-container matColumnDef="value">
                        <th mat-header-cell *matHeaderCellDef>Note</th>
                        <td mat-cell *matCellDef="let grade">
                            <mat-form-field class="grade-input">
                                <input matInput type="number" 
                                       [formControl]="getValueControl(grade.id)"
                                       min="0" max="20" step="0.5"
                                       (blur)="onGradeChange(grade)">
                            </mat-form-field>
                        </td>
                    </ng-container>

                    <!-- Commentaire -->
                    <ng-container matColumnDef="comment">
                        <th mat-header-cell *matHeaderCellDef>Commentaire</th>
                        <td mat-cell *matCellDef="let grade">
                            <mat-form-field class="comment-input">
                                <input matInput 
                                       [formControl]="getCommentControl(grade.id)"
                                       placeholder="Commentaire"
                                       (blur)="onGradeChange(grade)">
                            </mat-form-field>
                        </td>
                    </ng-container>

                    <!-- Actions -->
                    <ng-container matColumnDef="actions">
                        <th mat-header-cell *matHeaderCellDef>Actions</th>
                        <td mat-cell *matCellDef="let grade">
                            <button mat-icon-button color="primary" 
                                    (click)="updateGrade(grade)"
                                    [disabled]="!gradeForms[grade.id]?.valid || gradeForms[grade.id]?.pristine">
                                <mat-icon>save</mat-icon>
                            </button>
                            <button mat-icon-button color="warn" (click)="deleteGrade(grade)">
                                <mat-icon>delete</mat-icon>
                            </button>
                        </td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                    <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                </table>
            </div>
        </div>
    `,
    styles: [`
        .container {
            padding: 20px;
        }
        .full-width {
            width: 100%;
            margin-bottom: 20px;
        }
        .grades-table {
            margin-top: 20px;
        }
        .grade-input {
            width: 80px;
        }
        .comment-input {
            width: 200px;
        }
        table {
            width: 100%;
        }
        .mat-column-actions {
            width: 100px;
            text-align: center;
        }
        .mat-form-field {
            margin: 0;
        }
    `]
})
export class GradeManagementComponent implements OnInit {
    courses: Course[] = [];
    selectedCourse: Course | null = null;
    grades: Grade[] = [];
    gradeForms: { [key: number]: FormGroup } = {};
    displayedColumns = ['studentName', 'value', 'comment', 'actions'];

    constructor(
        private courseService: CourseService,
        private gradeService: GradeService,
        private authService: AuthService,
        private fb: FormBuilder,
        private snackBar: MatSnackBar,
        private router: Router
    ) {
        console.log('=== GradeManagementComponent constructor ===');
        const user = this.authService.getCurrentUser();
        console.log('Current user in constructor:', user);
        
        if (!user) {
            console.error('No user found in constructor, redirecting to login');
            this.snackBar.open('Session expirée, veuillez vous reconnecter', 'Fermer', {
                duration: 3000
            });
            this.router.navigate(['/auth/login']);
            return;
        }

        if (!this.authService.isTeacher()) {
            console.error('User is not a teacher, redirecting to dashboard');
            this.snackBar.open('Accès non autorisé', 'Fermer', {
                duration: 3000
            });
            this.router.navigate(['/dashboard']);
            return;
        }

        console.log('User is authenticated and is a teacher');
    }

    ngOnInit() {
        console.log('=== GradeManagementComponent ngOnInit ===');
        const user = this.authService.getCurrentUser();
        console.log('Current user in ngOnInit:', user);
        
        if (!user) {
            console.error('No user found in ngOnInit');
            this.snackBar.open('Session expirée, veuillez vous reconnecter', 'Fermer', {
                duration: 3000
            });
            this.router.navigate(['/auth/login']);
            return;
        }

        this.loadCourses();
    }

    getValueControl(gradeId: number): FormControl {
        return this.gradeForms[gradeId]?.get('value') as FormControl;
    }

    getCommentControl(gradeId: number): FormControl {
        return this.gradeForms[gradeId]?.get('comment') as FormControl;
    }

    loadCourses() {
        console.log('=== Loading courses ===');
        const user = this.authService.getCurrentUser();
        console.log('Current user in loadCourses:', user);
        
        if (!user) {
            console.error('No user found in loadCourses');
            this.snackBar.open('Session expirée, veuillez vous reconnecter', 'Fermer', {
                duration: 3000
            });
            this.router.navigate(['/auth/login']);
            return;
        }

        if (!user.id) {
            console.error('User ID is missing in loadCourses');
            this.snackBar.open('Erreur: ID utilisateur manquant', 'Fermer', {
                duration: 3000
            });
            return;
        }

        console.log('Calling getCoursesByTeacher with user ID:', user.id);
        this.courseService.getCoursesByTeacher(user.id).subscribe({
            next: (courses) => {
                console.log('Courses loaded successfully:', courses);
                console.log('Number of courses:', courses.length);
                this.courses = courses;
            },
            error: (error) => {
                console.error('Error loading courses:', error);
                console.error('Error details:', {
                    status: error.status,
                    statusText: error.statusText,
                    message: error.message,
                    error: error.error
                });
                this.snackBar.open('Erreur lors du chargement des cours', 'Fermer', {
                    duration: 3000
                });
            }
        });
    }

    onCourseSelection(event: MatSelectChange<Course>) {
        console.log('Course selection event:', event);
        const course = event.value;
        if (course) {
            console.log('Course selected:', course);
            this.selectedCourse = course;
            this.loadGrades();
        } else {
            console.error('No course selected in event');
        }
    }

    loadGrades() {
        if (!this.selectedCourse?.id) {
            console.error('No course selected or course ID is missing');
            return;
        }

        console.log('Loading grades for course:', this.selectedCourse.id);
        this.gradeService.getGradesByCourse(this.selectedCourse.id).subscribe({
            next: (grades) => {
                console.log('Grades loaded:', grades);
                this.grades = grades;
                // Initialiser les formulaires pour chaque note
                grades.forEach(grade => {
                    this.gradeForms[grade.id] = this.fb.group({
                        value: [grade.value || 0, [Validators.required, Validators.min(0), Validators.max(20)]],
                        comment: [grade.comment || '']
                    });
                });
            },
            error: (error) => {
                console.error('Error loading grades:', error);
                this.snackBar.open('Erreur lors du chargement des notes', 'Fermer', {
                    duration: 3000
                });
            }
        });
    }

    onGradeChange(grade: Grade) {
        console.log('Grade changed:', grade);
        if (this.gradeForms[grade.id]) {
            this.gradeForms[grade.id].markAsTouched();
        }
    }

    updateGrade(grade: Grade) {
        console.log('Updating grade:', grade);
        if (!this.selectedCourse?.id || !this.gradeForms[grade.id]?.valid) {
            console.error('Invalid form or no course selected');
            this.snackBar.open('Veuillez entrer une note valide (entre 0 et 20)', 'Fermer', {
                duration: 3000
            });
            return;
        }

        const formValue = this.gradeForms[grade.id].value;
        const value = formValue.value || 0;
        const comment = formValue.comment || '';

        console.log('Sending update request:', {
            courseId: this.selectedCourse.id,
            studentId: grade.studentId,
            value,
            comment
        });

        this.gradeService.createOrUpdateGrade(
            this.selectedCourse.id,
            grade.studentId,
            value,
            comment
        ).subscribe({
            next: (updatedGrade) => {
                console.log('Grade updated successfully:', updatedGrade);
                this.snackBar.open('Note mise à jour avec succès', 'Fermer', {
                    duration: 3000
                });
                this.loadGrades();
            },
            error: (error) => {
                console.error('Error updating grade:', error);
                this.snackBar.open('Erreur lors de la mise à jour de la note', 'Fermer', {
                    duration: 3000
                });
            }
        });
    }

    deleteGrade(grade: Grade) {
        console.log('Deleting grade:', grade);
        if (!grade.id) {
            console.error('No grade ID provided');
            this.snackBar.open('Erreur: ID de note manquant', 'Fermer', {
                duration: 3000
            });
            return;
        }

        if (confirm('Êtes-vous sûr de vouloir supprimer cette note ?')) {
            this.gradeService.deleteGrade(grade.id).subscribe({
                next: () => {
                    console.log('Grade deleted successfully');
                    this.snackBar.open('Note supprimée avec succès', 'Fermer', {
                        duration: 3000
                    });
                    this.loadGrades();
                },
                error: (error) => {
                    console.error('Error deleting grade:', error);
                    this.snackBar.open('Erreur lors de la suppression de la note', 'Fermer', {
                        duration: 3000
                    });
                }
            });
        }
    }
} 