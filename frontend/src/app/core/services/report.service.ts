import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Grade } from '../models/grade.model';
import { Course } from '../models/course.model';
import { User } from '../models/user.model';
import { tap, catchError } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = `${environment.apiUrl}/reports`;

    constructor(private http: HttpClient) {}

    generateStudentReport(studentId: number, academicYear: string): Observable<Blob> {
        const headers = new HttpHeaders({
            'Accept': 'application/pdf'
        });
        return this.http.get(`${this.apiUrl}/student/${studentId}`, {
            headers,
            responseType: 'blob',
            params: { academicYear }
        });
    }

    generateClassReport(classId: number, academicYear: string): Observable<Blob> {
        const headers = new HttpHeaders({
            'Accept': 'application/pdf'
        });
        return this.http.get(`${this.apiUrl}/class/${classId}`, {
            headers,
            responseType: 'blob',
            params: { academicYear }
        });
    }

    generateCourseReport(courseId: number, academicYear: string): Observable<Blob> {
        const headers = new HttpHeaders({
            'Accept': 'application/pdf'
        });
        return this.http.get(`${this.apiUrl}/course/${courseId}`, {
            headers,
            responseType: 'blob',
            params: { academicYear }
        });
    }

    sendReportByEmail(studentId: number, email: string, academicYear: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/send-email`, {
            studentId,
            email,
            academicYear
        });
    }

    getStudentStatistics(studentId: number, academicYear: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/statistics/student/${studentId}`, {
            params: { academicYear }
        });
    }

    getClassStatistics(classId: number, academicYear: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/statistics/class/${classId}`, {
            params: { academicYear }
        });
    }

    getCourseStatistics(courseId: number, academicYear: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/statistics/course/${courseId}`, {
            params: { academicYear }
        });
    }

    downloadReport(blob: Blob, filename: string): void {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
    }

    downloadStudentReportPdf(studentId: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/student/${studentId}/pdf`, { responseType: 'blob' });
    }

    sendStudentReportByEmail(studentId: number, email: string): Observable<{ message: string }> {
        console.log('Envoi du relevé par email à', email);
        return this.http.post<{ message: string }>(`${this.apiUrl}/student/${studentId}/send-email`, { email })
            .pipe(
                tap(response => console.log('Réponse du serveur:', response)),
                catchError(error => {
                    console.error('Erreur lors de l\'envoi:', error);
                    throw error;
                })
            );
    }
} 