export interface IAssignedCourse  {
    userId: string;
    courseId: string;
    endDate: Date;
    isEndDate: boolean;
    isActive: boolean;
    status: 'pending' | 'complete';
    createdAt: Date;
    updatedAt: Date;
}

export interface IAssignedCourseForm {
    userId: string;
    courseIds: string[];
}