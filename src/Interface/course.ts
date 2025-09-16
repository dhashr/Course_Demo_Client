import { ICourseFormData } from "./admincourse";

export interface Course {
    _id: string;
    courseData: ICourseFormData;
    courseCode: string;
    coursepdf: string;
    title: string;
    description: string;
    recurring: boolean;
    createdAt: string;
    isActive: boolean;
    updatedAt: string;
}

export interface PaginationData {
    totalLength: number;
    currentPage: number;
    totalPage: number;
}

export interface ApiResponse {
    status: boolean;
    data: Course[];
    message: string;
    paginationData: PaginationData;
}