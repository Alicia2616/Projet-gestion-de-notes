import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CourseManagementComponent } from './course-management/course-management.component';
import { CourseDialogComponent } from './course-dialog/course-dialog.component';

const routes: Routes = [
    {
        path: '',
        component: CourseManagementComponent
    }
];

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        CourseManagementComponent,
        CourseDialogComponent
    ]
})
export class CoursesModule { }
