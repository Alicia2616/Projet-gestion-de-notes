import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, HTTP_INTERCEPTORS, HttpRequest, HttpHandlerFn, HttpHeaders } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { JwtModule } from '@auth0/angular-jwt';
import { tap } from 'rxjs';

import { routes } from '@app/app.routes';
import { environment } from '@environments/environment';

export function tokenGetter() {
    console.log('=== Token Getter ===');
    const token = localStorage.getItem('token');
    console.log('Token from storage:', token ? token.substring(0, 20) + '...' : 'null');
    return token;
}

function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
    console.log('\n=== HTTP Request Interceptor ===');
    console.log('Request URL:', req.url);
    console.log('Request method:', req.method);
    console.log('Original headers:', req.headers.keys());
    
    // Ne pas intercepter les requêtes de login/register
    if (req.url.includes('/auth/login') || req.url.includes('/auth/register')) {
        console.log('Skipping auth for login/register request');
        return next(req);
    }

    const token = tokenGetter();
    if (!token) {
        console.error('No token found for authenticated request:', req.url);
        return next(req);
    }

    // Créer un nouveau header avec le token
    const headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    });

    console.log('Adding auth token to request');
    const authReq = req.clone({
        headers: headers,
        withCredentials: true // Important pour CORS
    });

    console.log('Modified request headers:', authReq.headers.keys());
    console.log('Authorization header:', authReq.headers.get('Authorization')?.substring(0, 20) + '...');
    console.log('Content-Type:', authReq.headers.get('Content-Type'));
    console.log('Accept:', authReq.headers.get('Accept'));

    return next(authReq).pipe(
        tap({
            next: (event) => {
                console.log('Request successful:', req.url);
            },
            error: (error) => {
                console.error('Request failed:', req.url);
                console.error('Error details:', {
                    status: error.status,
                    statusText: error.statusText,
                    message: error.message,
                    error: error.error,
                    headers: error.headers?.keys()
                });
            }
        })
    );
}

export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(routes),
        provideHttpClient(
            withInterceptors([authInterceptor])
        ),
        provideAnimations(),
        importProvidersFrom(
            JwtModule.forRoot({
                config: {
                    tokenGetter: tokenGetter,
                    allowedDomains: ['localhost:8080'],
                    disallowedRoutes: [
                        `${environment.apiUrl}/auth/login`,
                        `${environment.apiUrl}/auth/register`
                    ]
                }
            })
        )
    ]
};
