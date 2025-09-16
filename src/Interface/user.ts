export enum UserRole {
    Admin = "Admin",
    HR = "HR",
    Manager = "Manager",
    Doctor = "Doctor",
    Nurse = "Nurse",
}

export interface IUser {
    _id?: string;
    email: string;
    username: string;
    password: string;
    role: UserRole,
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
