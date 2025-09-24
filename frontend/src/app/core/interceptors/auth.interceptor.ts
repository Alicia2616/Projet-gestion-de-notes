import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor,
    HttpErrorResponse
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        console.log('=== Auth Interceptor ===');
        console.log('Request URL:', request.url);
        
        const token = this.authService.getToken();
        console.log('Token from storage:', token);
        
        if (token) {
            console.log('Adding auth token to request headers');
            request = request.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log('Request headers after adding token:', request.headers.keys());
        } else {
            console.error('No auth token found in storage');
            console.log('Current user:', this.authService.getCurrentUser());
        }

        return next.handle(request).pipe(
            tap({
                next: (event) => {
                    console.log('Request successful:', request.url);
                },
                error: (error: HttpErrorResponse) => {
                    console.error('Request failed:', request.url);
                    console.error('Error status:', error.status);
                    console.error('Error message:', error.message);
                    console.error('Error details:', error.error);
                    
                    if (error.status === 401) {
                        console.log('Unauthorized access, redirecting to login');
                        this.authService.logout();
                        this.router.navigate(['/auth/login']);
                    }
                }
            })
        );
    }
} 