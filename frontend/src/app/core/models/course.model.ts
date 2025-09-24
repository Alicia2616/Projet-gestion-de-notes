import { User } from './user.model';

export interface Course {
    id?: number;
    code: string;
    name: string;
    description: string;
    coefficient: number;
    teacherIds?: number[];
    createdAt?: Date;
    updatedAt?: Date;
} 