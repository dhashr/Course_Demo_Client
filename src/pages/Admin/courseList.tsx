import React, { useState, useEffect, useCallback } from 'react';
import {
    Container,
    Typography,
    TextField,
    Button,
    Box
} from '@mui/material';
import CommonTable, { ActionConfig, ColumnConfig } from '../../components/CommonTable';
import apiService from '../../services/apiService';
import * as XLSX from 'xlsx';
import { ICourseFormData } from '../../Interface/admincourse';
import CourseForm from '../../components/Admin/CourseForm';
import ADMIN_COURSE_API from '../../APIRoutes/admincourse';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

interface Response {
    status: boolean;
    data: ICourseFormData[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number;
        totalPage: number;
    };
}


const AdminCourseList: React.FC = () => {
    const [courses, setCourses] = useState<ICourseFormData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [editingCourse, setEditingCourse] = useState<ICourseFormData | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        try {
            const body = { page, limit, search };
            const response: Response = await apiService.post(ADMIN_COURSE_API.GET_ALL_COURSES, body);
            if (response.status) {
                setCourses(response.data);
                setTotalCount(response.paginationData?.totalLength || 0);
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
        setDialogOpen(true);
    };

    const handleOpenEdit = (course: ICourseFormData) => {
        setEditingCourse(course);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setEditingCourse(null);
        setDialogOpen(false);
    };
    const handleSaveCourse = async (formData: ICourseFormData) => {
        setLoading(true);
        try {
            const endpoint = formData._id ? ADMIN_COURSE_API.UPDATE_COURSE : ADMIN_COURSE_API.CREATE_COURSE;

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

    const handleDeleteCourse = async (course: ICourseFormData) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        setLoading(true);
        try {
            const response: Response = await apiService.post(ADMIN_COURSE_API.DELETE_COURSE, { _id: course._id });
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

    const handleDownloadExcel = () => {
        const wb = XLSX.utils.book_new();
        const wsData = courses.map(({ courseCode, title, recurring, isActive, createdAt }) => ({
            CourseCode: courseCode,
            Title: title,
            Recurring: recurring,
            Active: isActive ? 'Yes' : 'No',
            CreatedAt: createdAt ? new Date(createdAt).toLocaleString() : '',
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, 'Courses');
        XLSX.writeFile(wb, 'courses.xlsx');
    };

    const handlePageChange = (newPage: number) => setPage(newPage);

    const handleRowsPerPageChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const rowActions: ActionConfig<ICourseFormData>[] = [
        {
            label: 'Edit',
            icon: EditIcon,
            color: 'info',
            onClick: handleOpenEdit,
            variant: 'outlined',
        },
        {
            label: 'Delete',
            icon: DeleteIcon,
            color: 'error',
            onClick: handleDeleteCourse,
            variant: 'outlined',
        }
    ];

    const columns: ColumnConfig<ICourseFormData>[] = [
        { field: 'courseCode', headerName: 'Course Code' },
        { field: 'title', headerName: 'Title' },
        { field: 'recurring', headerName: 'Recurring' },
        {
            field: 'createdAt',
            headerName: 'Created At',
            render: (row) => new Date(row?.createdAt || '').toLocaleString(),
        },
    ];

    if (loading) return <div>Loading courses...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <Container>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="h4">Course Management</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField label="Search Courses" value={search} size="small" onChange={handleSearchChange} />
                    <Button variant="contained" onClick={handleOpenAdd}>Add Course</Button>
                    <Button variant="contained" color="success" onClick={handleDownloadExcel}>Download Excel</Button>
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

            {dialogOpen && (
                <CourseForm
                    open={dialogOpen}
                    onClose={handleCloseDialog}
                    onSubmit={handleSaveCourse}
                    initialData={editingCourse}
                />
            )}
        </Container>
    );
};

export default AdminCourseList;
