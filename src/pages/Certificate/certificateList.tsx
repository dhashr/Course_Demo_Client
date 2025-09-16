import React, { useState, useEffect, useCallback } from 'react';
import { Container, Typography, TextField, Button, Box, Dialog, DialogTitle, IconButton, DialogContent } from '@mui/material';
// Assuming CommonTable is in the same directory or adjust path
import * as XLSX from 'xlsx';
import CommonTable, { ActionConfig, ColumnConfig } from '../../components/CommonTable';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Certificate from '../../components/CertificatePdf';
import CloseIcon from '@mui/icons-material/Close';
import apiService from '../../services/apiService';
import { formatDate } from '../../utils/formatDate';

// Define the interface for your course enrollment data
interface CourseEnrollment {
    _id: string;
    userId: string;
    courseid: string;
    mark: number;
    courseData: {
        _id: string;
        courseCode: string;
        coursepdf: string;
        title: string;
        description: string;
        recurring: boolean;
        createdAt: string;
        isActive: boolean;
        updatedAt: string;
    };
    expiryDate: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

// Define the structure of your API response
interface ApiResponse {
    status: boolean;
    data: CourseEnrollment[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number | null;
        totalPage: number | null;
    };
}

const CourseEnrollmentList: React.FC = () => {
    const userInfoString = localStorage.getItem("userInfo");
    const userInfo = userInfoString ? JSON.parse(userInfoString) : null;
    const userId = userInfo?.id;
    const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [isCertificateDialogOpen, setIsCertificateDialogOpen] = useState<boolean>(false);
    const [selectedEnrollment, setSelectedEnrollment] = useState<CourseEnrollment | null>(null);

    // Mock API call to simulate fetching data
    const fetchEnrollments = async () => {
        setLoading(true);
        setError(null);
        try {
            // Replace this with your actual API call.
            // For now, we'll use a mocked response based on your JSON example.
            let body;
            if (userInfo.role === "Admin") {
                body = { page, limit, search };
            }
            else {
                body = { page, limit, search, userId };
            }

            const response = await apiService.post<Response>('/ceritificate', body);
            setEnrollments(response.data || []);
            setTotalCount(response.paginationData?.totalLength || 0);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollments();
    }, [page, limit]);

    const handlePageChange = (newPage: number) => setPage(newPage);

    const handleRowsPerPageChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleDownloadExcel = () => {
        const wb = XLSX.utils.book_new();
        const wsData = enrollments.map(enrollment => ({
            "User ID": enrollment.userId,
            "Course ID": enrollment.courseid,
            "Course Title": enrollment.courseData.title,
            "Course Code": enrollment.courseData.courseCode,
            "Expiry Date": new Date(enrollment.expiryDate).toLocaleDateString(),
            "Status": enrollment.status
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, 'Course Enrollments');
        XLSX.writeFile(wb, 'course_enrollments.xlsx');
    };

    const handleEditEnrollment = (enrollment: CourseEnrollment) => {
        setSelectedEnrollment(enrollment);
        setIsCertificateDialogOpen(true);
    };

    // Function to close the dialog
    const handleCloseCertificateDialog = () => {
        setIsCertificateDialogOpen(false);
        setSelectedEnrollment(null);
    };

    const rowActions: ActionConfig<CourseEnrollment>[] = [
        {
            label: 'View',
            icon: VisibilityIcon,
            color: 'info',
            onClick: handleEditEnrollment,
            variant: 'text',
        }
    ];

    // Define columns for the CommonTable based on your CourseEnrollment interface
    const columns: ColumnConfig<CourseEnrollment>[] = [
        { field: 'courseData.title', headerName: 'Course Title', render: (row) => row.courseData.title },
        { field: 'courseData.courseCode', headerName: 'Course Code', render: (row) => row.courseData.courseCode },
        { field: 'status', headerName: 'Status' },
        { field: 'expiryDate', headerName: 'Expiry Date', render: (row) => new Date(row.expiryDate).toLocaleDateString() },
    ];

    if (loading) return <div>Loading course enrollments...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <Container>
            <Box
                sx={{
                    mb: 2,
                    display: 'flex',
                    gap: 2,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Typography variant="h4" gutterBottom>
                    Certificate List
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* <TextField label="Search Enrollments" value={search} size="small" onChange={handleSearchChange} /> */}
                    <Button variant="contained" color="success" onClick={handleDownloadExcel}>
                        Download Excel
                    </Button>
                </Box>
            </Box>

            <CommonTable
                columns={columns}
                data={enrollments}
                actions={rowActions}
                totalCount={totalCount}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
            />
            <Dialog
                open={isCertificateDialogOpen}
                onClose={handleCloseCertificateDialog}
                maxWidth="lg"
                fullWidth
                aria-labelledby="certificate-dialog-title"
            >
                <DialogTitle id="certificate-dialog-title">
                    View Certificate
                    <IconButton
                        aria-label="close"
                        onClick={handleCloseCertificateDialog}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {selectedEnrollment && (
                        <Certificate
                            name={selectedEnrollment?.userData?.username}
                            courseName={selectedEnrollment?.courseData?.title}
                            credits={selectedEnrollment?.mark}
                            dateCompleted={formatDate(selectedEnrollment?.createdAt)}
                            expiryDate={formatDate(selectedEnrollment?.expiryDate)}
                        />
                    )}
                </DialogContent>
            </Dialog>


        </Container>
    );
};

export default CourseEnrollmentList;