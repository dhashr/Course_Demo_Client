import { IUser } from "./user";

export interface IPatient {
    _id?: string;
    name: string;
    dob: string;
    gender: string;
    contactNumber: string;
    address: string;
    email: string;
    createdAt?: Date;
    updatedAt?: Date;
    isDelete?: boolean;
}

export interface response {
    status: boolean,
    data: IPatient[],
    message: string,
    paginationData: {
        totalLength: number,
        currentPage: number | null,
        totalPage: number | null
    }
}
export interface roleresponse {
    count: number;
    data: IUser[],
    status: boolean
}

export interface TestForm {
    stage: string;
    tissueType: string;
    submittingPhysician: string;
    assignedTechnician: string;
    isDelete?: boolean;
}

export interface SampleForm {
    _id?: string;
    patientId: string;
    receptionistId: string;
    collectionDate: Date;
    patientData?: IPatient,
    createdAt?: string;
    barcode?: string;
    isDelete?: boolean;
    updatedAt?: string | null;
    tests: TestForm[];
}

export interface PatientTestFormProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    onSave: (patient: Partial<SampleForm>) => void;
    initialData?: Partial<SampleForm>;
}