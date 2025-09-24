import { User } from './user.model';
import { Course } from './course.model';

export interface Grade {
    id: number;
    studentId: number;
    studentName: string;
    courseId: number;
    courseName: string;
    value: number;
    comment?: string;
    courseCoefficient?: number;
} 