import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { Router } from '@angular/router';
import { GradeManagementComponent } from './features/teacher/grade-management/grade-management.component';

const authGuard = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isAuthenticated()) {
        return true;
    }

    return router.parseUrl('/auth/login');
};

const roleGuard = (allowedRoles: string[]) => {
    return () => {
        const authService = inject(AuthService);
        const router = inject(Router);
        const user = authService.getCurrentUser();

        if (user && allowedRoles.includes(user.role)) {
            return true;
        }

        return router.parseUrl('/dashboard');
    };
};

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'auth',
        loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
    },
    {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule),
        canActivate: [() => authGuard()]
    },
    {
        path: 'teacher',
        children: [
            {
                path: 'grades',
                component: GradeManagementComponent,
                canActivate: [() => roleGuard(['TEACHER'])]
            }
        ]
    },
    {
        path: 'courses',
        loadChildren: () => import('./features/courses/courses.module').then(m => m.CoursesModule),
        canActivate: [() => roleGuard(['ADMIN', 'TEACHER'])]
    },
    {
        path: 'reports',
        loadChildren: () => import('./features/reports/reports.module').then(m => m.ReportsModule),
        canActivate: [() => authGuard()]
    },
    {
        path: '**',
        redirectTo: 'dashboard'
    }
];
