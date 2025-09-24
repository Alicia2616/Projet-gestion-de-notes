import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { CourseService } from '../../../core/services/course.service';
import { Course } from '../../../core/models/course.model';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { CourseDialogComponent } from '../course-dialog/course-dialog.component';

@Component({
    selector: 'app-course-management',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatTableModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule,
        MatDialogModule,
        CourseDialogComponent
    ],
    template: `
        <div class="container">
            <div class="header">
                <h2>Gestion des cours</h2>
                <button mat-raised-button color="primary" (click)="openCourseDialog()">
                    <mat-icon>add</mat-icon>
                    Nouveau cours
                </button>
            </div>

            <table mat-table [dataSource]="courses" class="mat-elevation-z8">
                <!-- Code -->
                <ng-container matColumnDef="code">
                    <th mat-header-cell *matHeaderCellDef>Code</th>
                    <td mat-cell *matCellDef="let course">{{course.code}}</td>
                </ng-container>

                <!-- Nom -->
                <ng-container matColumnDef="name">
                    <th mat-header-cell *matHeaderCellDef>Nom</th>
                    <td mat-cell *matCellDef="let course">{{course.name}}</td>
                </ng-container>

                <!-- Description -->
                <ng-container matColumnDef="description">
                    <th mat-header-cell *matHeaderCellDef>Description</th>
                    <td mat-cell *matCellDef="let course">{{course.description}}</td>
                </ng-container>

                <!-- Coefficient -->
                <ng-container matColumnDef="coefficient">
                    <th mat-header-cell *matHeaderCellDef>Coefficient</th>
                    <td mat-cell *matCellDef="let course">{{course.coefficient}}</td>
                </ng-container>

                <!-- Actions -->
                <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef>Actions</th>
                    <td mat-cell *matCellDef="let course">
                        <button mat-icon-button color="primary" (click)="editCourse(course)">
                            <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button color="warn" (click)="deleteCourse(course)">
                            <mat-icon>delete</mat-icon>
                        </button>
                    </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
        </div>
    `,
    styles: [`
        .container {
            padding: 20px;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }
        table {
            width: 100%;
        }
        .mat-column-actions {
            width: 120px;
            text-align: center;
        }
        .mat-form-field {
            width: 100%;
            margin-bottom: 16px;
        }
    `]
})
export class CourseManagementComponent implements OnInit {
    courses: Course[] = [];
    displayedColumns = ['code', 'name', 'description', 'coefficient', 'actions'];
    courseForm: FormGroup;

    constructor(
        private courseService: CourseService,
        private authService: AuthService,
        private fb: FormBuilder,
        private snackBar: MatSnackBar,
        private router: Router,
        private dialog: MatDialog
    ) {
        this.courseForm = this.fb.group({
            code: ['', [Validators.required, Validators.minLength(2)]],
            name: ['', [Validators.required, Validators.minLength(3)]],
            description: [''],
            coefficient: [1, [Validators.required, Validators.min(0.1)]]
        });
    }

    ngOnInit() {
        this.loadCourses();
    }

    loadCourses() {
        console.log('=== Loading courses ===');
        const user = this.authService.getCurrentUser();
        console.log('Current user:', user);
        console.log('Is teacher?', this.authService.isTeacher());
        
        if (!user) {
            console.error('No user found');
            this.snackBar.open('Session expirée, veuillez vous reconnecter', 'Fermer', {
                duration: 3000
            });
            this.router.navigate(['/auth/login']);
            return;
        }

        if (this.authService.isTeacher()) {
            console.log('Loading courses for teacher:', user.id);
            this.courseService.getCoursesByTeacher(user.id!).subscribe({
                next: (courses) => {
                    console.log('Teacher courses received:', courses);
                    this.courses = courses;
                    console.log('Courses array updated:', this.courses);
                },
                error: (error) => {
                    console.error('Error loading teacher courses:', error);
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
        } else {
            console.log('Loading all courses (admin)');
            this.courseService.getAllCourses().subscribe({
                next: (courses) => {
                    console.log('All courses received:', courses);
                    this.courses = courses;
                    console.log('Courses array updated:', this.courses);
                },
                error: (error) => {
                    console.error('Error loading all courses:', error);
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
    }

    openCourseDialog(course?: Course) {
        if (course) {
            this.courseForm.patchValue(course);
        } else {
            this.courseForm.reset({ coefficient: 1 });
        }

        const dialogRef = this.dialog.open(CourseDialogComponent, {
            width: '500px',
            data: {
                form: this.courseForm,
                isEdit: !!course
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (course) {
                    this.updateCourse({ ...course, ...result });
                } else {
                    this.createCourse(result);
                }
            }
        });
    }

    createCourse(course: Course) {
        console.log('=== Creating new course ===');
        console.log('Course data:', course);
        console.log('Current user:', this.authService.getCurrentUser());
        console.log('Is teacher?', this.authService.isTeacher());
        
        this.courseService.createCourse(course).subscribe({
            next: (newCourse) => {
                console.log('Course created successfully:', newCourse);
                this.snackBar.open('Cours créé avec succès', 'Fermer', {
                    duration: 3000
                });
                this.loadCourses();
            },
            error: (error) => {
                console.error('Error creating course:', error);
                console.error('Error details:', {
                    status: error.status,
                    statusText: error.statusText,
                    message: error.message,
                    error: error.error
                });
                this.snackBar.open(
                    error.error?.message || 'Erreur lors de la création du cours',
                    'Fermer',
                    { duration: 3000 }
                );
            }
        });
    }

    editCourse(course: Course) {
        this.openCourseDialog(course);
    }

    updateCourse(course: Course) {
        if (!course.id) return;

        this.courseService.updateCourse(course.id, course).subscribe({
            next: () => {
                this.snackBar.open('Cours mis à jour avec succès', 'Fermer', {
                    duration: 3000
                });
                this.loadCourses();
            },
            error: (error) => {
                console.error('Error updating course:', error);
                this.snackBar.open('Erreur lors de la mise à jour du cours', 'Fermer', {
                    duration: 3000
                });
            }
        });
    }

    deleteCourse(course: Course) {
        if (!course.id) return;

        if (confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
            this.courseService.deleteCourse(course.id).subscribe({
                next: () => {
                    this.snackBar.open('Cours supprimé avec succès', 'Fermer', {
                        duration: 3000
                    });
                    this.loadCourses();
                },
                error: (error) => {
                    console.error('Error deleting course:', error);
                    this.snackBar.open('Erreur lors de la suppression du cours', 'Fermer', {
                        duration: 3000
                    });
                }
            });
        }
    }
} 