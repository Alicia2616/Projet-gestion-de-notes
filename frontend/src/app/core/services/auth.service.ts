import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { RegisterUser } from '../models/register-user.model';
import { LoginRequest } from '../models/login-request.model';
import { AuthResponse } from '../models/auth-response.model';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();
    private jwtHelper = new JwtHelperService();

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        console.log('=== AuthService Constructor ===');
        const storedUser = localStorage.getItem('currentUser');
        const token = localStorage.getItem('token');
        
        console.log('Stored user:', storedUser);
        console.log('Stored token:', token ? token.substring(0, 20) + '...' : 'null');
        
        if (token) {
            try {
                const decodedToken = this.jwtHelper.decodeToken(token);
                console.log('Decoded token:', decodedToken);
                console.log('Token expiration:', this.jwtHelper.getTokenExpirationDate(token));
                console.log('Is token expired:', this.jwtHelper.isTokenExpired(token));
            } catch (error) {
                console.error('Error decoding token:', error);
            }
        }

        if (storedUser) {
            this.currentUserSubject.next(JSON.parse(storedUser));
        }
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        console.log('=== Login attempt ===');
        console.log('Credentials:', { ...credentials, password: '***' });
        
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials)
            .pipe(
                tap(response => {
                    console.log('Login response received:', {
                        user: response.user,
                        tokenLength: response.token?.length
                    });
                    
                    if (response.token) {
                        try {
                            const decodedToken = this.jwtHelper.decodeToken(response.token);
                            console.log('Decoded token from login:', decodedToken);
                            console.log('Token expiration:', this.jwtHelper.getTokenExpirationDate(response.token));
                        } catch (error) {
                            console.error('Error decoding token from login:', error);
                        }
                    }
                    
                    console.log('Storing token in localStorage');
                    localStorage.setItem('token', response.token);
                    
                    console.log('Storing user in localStorage and subject');
                    this.currentUserSubject.next(response.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.user));
                    
                    console.log('Verification after storage:');
                    console.log('Token in storage:', localStorage.getItem('token')?.substring(0, 20) + '...');
                    console.log('User in storage:', localStorage.getItem('currentUser'));
                    console.log('Current user in subject:', this.currentUserSubject.value);
                })
            );
    }

    register(userData: RegisterUser): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData)
            .pipe(
                tap(response => {
                    localStorage.setItem('token', response.token);
                    this.currentUserSubject.next(response.user);
                    localStorage.setItem('currentUser', JSON.stringify(response.user));
                })
            );
    }

    logout(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
    }

    isAuthenticated(): boolean {
        const token = this.getToken();
        const isAuth = !!token && !this.jwtHelper.isTokenExpired(token);
        console.log('=== Checking authentication ===');
        console.log('Has token:', !!token);
        console.log('Is token expired:', token ? this.jwtHelper.isTokenExpired(token) : true);
        console.log('Is authenticated:', isAuth);
        return isAuth;
    }

    getToken(): string | null {
        const token = localStorage.getItem('token');
        console.log('=== Getting token ===');
        console.log('Token from storage:', token ? token.substring(0, 20) + '...' : 'null');
        
        if (token) {
            try {
                const decodedToken = this.jwtHelper.decodeToken(token);
                console.log('Decoded token:', decodedToken);
                console.log('Token expiration:', this.jwtHelper.getTokenExpirationDate(token));
                console.log('Is token expired:', this.jwtHelper.isTokenExpired(token));
            } catch (error) {
                console.error('Error decoding token:', error);
            }
        }
        
        return token;
    }

    getCurrentUser(): User | null {
        const user = this.currentUserSubject.value;
        console.log('=== Getting current user ===');
        console.log('User from subject:', user);
        return user;
    }

    hasRole(role: string): boolean {
        const user = this.getCurrentUser();
        return user?.role === role;
    }

    isAdmin(): boolean {
        return this.hasRole('ADMIN');
    }

    isTeacher(): boolean {
        return this.hasRole('TEACHER');
    }

    isStudent(): boolean {
        return this.hasRole('STUDENT');
    }
} 