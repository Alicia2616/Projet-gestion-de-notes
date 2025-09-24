import { UserRole } from './user-role.enum';

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    enabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface RegisterUser extends Omit<User, 'id' | 'enabled' | 'createdAt' | 'updatedAt'> {
    password: string;
} 