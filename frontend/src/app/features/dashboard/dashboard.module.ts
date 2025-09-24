import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardRedirectComponent } from './dashboard-redirect.component';
import { StudentDashboardComponent } from './student-dashboard.component';
import { TeacherDashboardComponent } from './teacher-dashboard.component';
import { AdminDashboardComponent } from './admin-dashboard.component';

const routes: Routes = [
  { path: '', component: DashboardRedirectComponent },
  { path: 'student', component: StudentDashboardComponent },
  { path: 'teacher', component: TeacherDashboardComponent },
  { path: 'admin', component: AdminDashboardComponent }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes),
    DashboardRedirectComponent,
    StudentDashboardComponent,
    TeacherDashboardComponent,
    AdminDashboardComponent
  ]
})
export class DashboardModule { }
