import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Grade } from '../models/grade.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class GradeService {
    private apiUrl = `${environment.apiUrl}/grades`;

    constructor(private http: HttpClient) {
        console.log('GradeService initialized with API URL:', this.apiUrl);
    }

    getAllGrades(): Observable<Grade[]> {
        return this.http.get<Grade[]>(this.apiUrl);
    }

    getGradeById(id: number): Observable<Grade> {
        return this.http.get<Grade>(`${this.apiUrl}/${id}`);
    }

    createGrade(grade: Grade): Observable<Grade> {
        return this.http.post<Grade>(this.apiUrl, grade);
    }

    updateGrade(id: number, grade: Grade): Observable<Grade> {
        return this.http.put<Grade>(`${this.apiUrl}/${id}`, grade);
    }

    deleteGrade(id: number): Observable<void> {
        console.log('Deleting grade:', id);
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            tap({
                next: () => console.log('Grade deleted successfully'),
                error: (error) => console.error('Error deleting grade:', error)
            })
        );
    }

    getGradesByStudent(studentId: number): Observable<Grade[]> {
        return this.http.get<Grade[]>(`${this.apiUrl}/student/${studentId}`);
    }

    getGradesByCourse(courseId: number): Observable<Grade[]> {
        console.log('Fetching grades for course:', courseId);
        return this.http.get<Grade[]>(`${this.apiUrl}/course/${courseId}/students`).pipe(
            tap({
                next: (grades) => console.log('Received grades:', grades),
                error: (error) => console.error('Error fetching grades:', error)
            })
        );
    }

    getGradesByTeacher(teacherId: number): Observable<Grade[]> {
        return this.http.get<Grade[]>(`${this.apiUrl}/teacher/${teacherId}`);
    }

    getGradesByStudentAndCourse(studentId: number, courseId: number): Observable<Grade[]> {
        return this.http.get<Grade[]>(`${this.apiUrl}/student/${studentId}/course/${courseId}`);
    }

    createOrUpdateGrade(courseId: number, studentId: number, value: number, comment?: string): Observable<Grade> {
        console.log('Creating/updating grade:', { courseId, studentId, value, comment });
        return this.http.post<Grade>(`${this.apiUrl}/course/${courseId}/student/${studentId}`, {
            value,
            comment
        }).pipe(
            tap({
                next: (grade) => console.log('Grade saved successfully:', grade),
                error: (error) => console.error('Error saving grade:', error)
            })
        );
    }
} 