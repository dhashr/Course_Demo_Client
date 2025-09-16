// AdminAssignedCourseList.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
    Container,
    Typography,
    Button,
    Box
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CommonTable, { ColumnConfig } from '../../components/CommonTable';
import apiService from '../../services/apiService';
import ASSIGNED_COURSE_API from '../../APIRoutes/assignedcourse';
import AssignCourseForm from '../../components/Admin/assignCourseForm';
import { IAssignedCourseForm } from '../../Interface/adminassigncourse';
import AdminAssignmentEditForm from '../../components/Admin/EditAssignCourseForm';
import { IUser } from '../../Interface/user';
import { ICourseFormData } from '../../Interface/admincourse';
import { ActionConfig } from '../../components/CommonTable';
interface AdminAssignedCourse {
    _id: string,
    userId: string,
    courseId: string,
    endDate: Date,
    isEndDate: boolean,
    isActive: boolean,
    status: string,
    createdAt: boolean,
    updatedAt: boolean,
    userData?: IUser,
    courseData?: ICourseFormData
}

interface Response {
    status: boolean;
    data: AdminAssignedCourse[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number;
        totalPage: number;
    };
}

const AdminAssignedCourseList: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [editingCourse, setEditingCourse] = useState<any | null>(null);
    const [dialogOpen, setDialogOpen] = useState("noview");

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        try {
            const body = { page, limit, search };
            const response: Response = await apiService.post(ASSIGNED_COURSE_API.GET_ALL_ASSIGNED_COURSES, body);
            if (response.status) {
                setCourses(response.data);
                setTotalCount(response.paginationData?.totalLength || 0);
                setError(null);
            } else {
                setError(response.message || 'Failed to fetch courses');
            }
        }
        catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred');
            }
        }
        finally {
            setLoading(false);
        }
    }, [page, limit, search]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchCourses();
        }, 300);
        return () => clearTimeout(timeout);
    }, [fetchCourses]);

    const handleOpenAdd = () => {
        setEditingCourse(null);
        setDialogOpen("Add");
    };

    const handleOpenEdit = (course: any) => {
        setEditingCourse(course);
        setDialogOpen("Edit");
    };

    const handleCloseDialog = () => {
        setEditingCourse(null);
        setDialogOpen("noview");
    };

    const handleaddAssignedcourse = async (formData: IAssignedCourseForm) => {
        setLoading(true);
        try {
            // const endpoint = ASSIGNED_COURSE_API.CREATE_ASSIGNED_COURSE;
            const endpoint = ASSIGNED_COURSE_API.CREATE_ASSIGNED_COURSE;
            const response: Response = await apiService.post<Response>(endpoint, formData);

            if (response.status) {
                await fetchCourses();
                handleCloseDialog();
            } else {
                setError(response.message || 'Failed to save course');
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError('Unexpected error occurred');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEditAssignedcourse = async (formData: AdminAssignedCourse) => {
        setLoading(true);
        try {
            const endpoint = ASSIGNED_COURSE_API.UPDATE_ASSIGNED_COURSE;
            const response: Response = await apiService.post<Response>(endpoint, formData);

            if (response.status) {
                await fetchCourses();
                handleCloseDialog();
            } else {
                setError(response.message || 'Failed to save course');
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError('Unexpected error occurred');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (course: any) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        setLoading(true);
        try {
            const response: Response = await apiService.post(ASSIGNED_COURSE_API.DELETE_ASSIGNED_COURSE, { _id: course._id });
            if (response.status) {
                await fetchCourses();
            } else {
                setError(response.message || 'Failed to delete course');
            }
        }
        catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred');
            }
        }
        finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage: number) => setPage(newPage);

    const handleRowsPerPageChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const rowActions: ActionConfig<ICourseFormData>[] = [
        {
            label: 'Edit',
            icon: EditIcon,
            color: 'info',
            onClick: handleOpenEdit,
            variant: "outlined",
        },
        {
            label: 'Delete',
            icon: DeleteIcon,
            color: 'error',
            onClick: handleDeleteCourse,
            variant: "outlined",
        },
    ]

    const columns: ColumnConfig<any>[] = [
        {
            field: 'userData.email',
            headerName: 'User Email',
            render: (row) => row.userData?.email || '-',
        },
        {
            field: 'userData.username',
            headerName: 'Username',
            render: (row) => row.userData?.username || '-',
        },
        {
            field: 'courseData.courseCode',
            headerName: 'Course Code',
            render: (row) => row.courseData?.courseCode || '-',
        },
        {
            field: 'courseData.title',
            headerName: 'Course Title',
            render: (row) => row.courseData?.title || '-',
        },
        {
            field: 'courseData.recurring',
            headerName: 'Recurring',
            render: (row) => row.courseData?.recurring || '-',
        },
        {
            field: 'status',
            headerName: 'Status',
            render: (row) => row.status || '-',
        },
        {
            field: 'isActive',
            headerName: 'Active',
            render: (row) => (row.isActive ? 'Yes' : 'No'),
        },
        {
            field: 'createdAt',
            headerName: 'Created At',
            render: (row) => new Date(row.createdAt).toLocaleString(),
        },
    ];

    if (loading) return <div>Loading courses...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <Container>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="h4">Assign Course Management</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="contained" onClick={handleOpenAdd}>Add Course for user</Button>
                </Box>
            </Box>

            <CommonTable
                columns={columns}
                data={courses}
                actions={rowActions}
                totalCount={totalCount}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
            />

            {dialogOpen === "Add" && (
                <AssignCourseForm
                    onClose={handleCloseDialog}
                    onSubmit={handleaddAssignedcourse}
                />
            )}
            {dialogOpen === "Edit" && (
                <AdminAssignmentEditForm
                    onClose={handleCloseDialog}
                    onSubmit={handleEditAssignedcourse}
                    initialData={editingCourse}
                />
            )}
        </Container>
    );
};

export default AdminAssignedCourseList;
