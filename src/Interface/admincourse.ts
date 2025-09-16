export interface Base64File {
    name: string;
    base64: string;
}

export interface Question {
    question: string;
    answer: string[];
    correctAnswer: string;
    mark: number;
}

export interface ICourseFormData {
    _id?: string;
    courseCode: string;
    title: string;
    coursepdf: Base64File[];
    description: string;
    recurring: 'yearly' | 'monthly' | 'weekly';
    questionAnswer: Question[];
    completeWithin: number,
    totalMark: number;
    passMark: number;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    fileUrl: string
}
