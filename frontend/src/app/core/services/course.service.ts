import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Course } from '../models/course.model';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class CourseService {
    private apiUrl = `${environment.apiUrl}/courses`;

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) {}

    getAllCourses(): Observable<Course[]> {
        console.log('=== Getting all courses ===');
        return this.http.get<Course[]>(this.apiUrl).pipe(
            tap(courses => console.log('Received courses:', courses)),
            catchError(this.handleError)
        );
    }

    getCourseById(id: number): Observable<Course> {
        console.log('=== Getting course by ID:', id);
        return this.http.get<Course>(`${this.apiUrl}/${id}`).pipe(
            tap(course => console.log('Received course:', course)),
            catchError(this.handleError)
        );
    }

    createCourse(course: Course): Observable<Course> {
        console.log('=== Creating new course ===');
        console.log('Course data:', course);
        const currentUser = this.authService.getCurrentUser();
        console.log('Current user:', currentUser);
        
        if (!currentUser?.id) {
            return throwError(() => new Error('Utilisateur non connecté'));
        }

        // Ajouter l'ID de l'enseignant au cours
        const courseWithTeacher = {
            ...course,
            teacherIds: [currentUser.id]
        };
        
        console.log('Course with teacher:', courseWithTeacher);
        return this.http.post<Course>(this.apiUrl, courseWithTeacher).pipe(
            tap({
                next: (newCourse) => {
                    console.log('Course created successfully:', newCourse);
                    console.log('Course ID:', newCourse.id);
                    console.log('Course code:', newCourse.code);
                    console.log('Course name:', newCourse.name);
                },
                error: (error) => console.error('Error creating course:', error)
            }),
            catchError(this.handleError)
        );
    }

    updateCourse(id: number, course: Course): Observable<Course> {
        console.log('=== Updating course ===');
        console.log('Course ID:', id);
        console.log('Course data:', course);
        return this.http.put<Course>(`${this.apiUrl}/${id}`, course).pipe(
            tap({
                next: (updatedCourse) => console.log('Course updated successfully:', updatedCourse),
                error: (error) => console.error('Error updating course:', error)
            }),
            catchError(this.handleError)
        );
    }

    deleteCourse(id: number): Observable<void> {
        console.log('=== Deleting course ===');
        console.log('Course ID:', id);
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            tap({
                next: () => console.log('Course deleted successfully:', id),
                error: (error) => console.error('Error deleting course:', error)
            }),
            catchError(this.handleError)
        );
    }

    getCoursesByTeacher(teacherId: number): Observable<Course[]> {
        console.log('=== Getting courses by teacher ===');
        console.log('Teacher ID:', teacherId);
        return this.http.get<Course[]>(`${this.apiUrl}/teacher/${teacherId}`).pipe(
            tap({
                next: (courses) => {
                    console.log('Received courses for teacher:', courses);
                    console.log('Number of courses:', courses.length);
                },
                error: (error) => console.error('Error getting teacher courses:', error)
            }),
            catchError(this.handleError)
        );
    }

    getCoursesByStudent(studentId: number): Observable<Course[]> {
        console.log('=== Getting courses by student ===');
        console.log('Student ID:', studentId);
        return this.http.get<Course[]>(`${this.apiUrl}/student/${studentId}`).pipe(
            tap({
                next: (courses) => {
                    console.log('Received courses for student:', courses);
                    console.log('Number of courses:', courses.length);
                },
                error: (error) => console.error('Error getting student courses:', error)
            }),
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse) {
        console.error('An error occurred:', error);
        let errorMessage = 'Une erreur est survenue';
        
        if (error.error instanceof ErrorEvent) {
            // Erreur côté client
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
            // Erreur côté serveur
            if (error.error?.message) {
                errorMessage = error.error.message;
            } else if (error.error?.error) {
                errorMessage = error.error.error;
            } else {
                errorMessage = `Erreur ${error.status}: ${error.message}`;
            }
        }
        
        return throwError(() => new Error(errorMessage));
    }
} 