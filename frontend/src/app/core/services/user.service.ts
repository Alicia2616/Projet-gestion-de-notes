import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) {}

    getAllUsers(): Observable<User[]> {
        return this.http.get<User[]>(this.apiUrl);
    }

    getUserById(id: number): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`);
    }

    createUser(user: User): Observable<User> {
        return this.http.post<User>(this.apiUrl, user);
    }

    updateUser(id: number, user: User): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/${id}`, user);
    }

    deleteUser(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getUsersByRole(role: UserRole): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/role/${role}`);
    }

    getTeachers(): Observable<User[]> {
        return this.getUsersByRole(UserRole.TEACHER);
    }

    getStudents(): Observable<User[]> {
        return this.getUsersByRole(UserRole.STUDENT);
    }

    updateUserStatus(id: number, enabled: boolean): Observable<User> {
        return this.http.patch<User>(`${this.apiUrl}/${id}/status`, { enabled });
    }

    changePassword(id: number, oldPassword: string, newPassword: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/change-password`, {
            oldPassword,
            newPassword
        });
    }

    resetPassword(id: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/reset-password`, {});
    }
} 