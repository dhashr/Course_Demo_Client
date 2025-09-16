import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    CircularProgress,
    Alert,
} from '@mui/material';
import apiService from '../../services/apiService';
import { Course } from '../../Interface/course';


interface CourseListPageProps {
    onSelectCourse: (course: Course) => void;
}
interface Response {
    status: boolean;
    data: any[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number | null;
        totalPage: number | null;
    };
}


const CourseListPage: React.FC<CourseListPageProps> = ({ onSelectCourse }) => {
    const userInfoString = localStorage.getItem("userInfo");
    const userInfo = userInfoString ? JSON.parse(userInfoString) : null;
    const userId = userInfo?.id;
    console.log(userId, "userId")
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState('');
    const [totalCount, setTotalCount] = useState(0);

    // Function to fetch courses
    const fetchCourses = async () => {
        setLoading(true);
        setError(null);
        try {
            const body = { page, limit, search, userId };
            const response = await apiService.post<Response>('/assigned-courses/by-user', body);
            if (response.status) {
                setCourses(response?.data);
                setTotalCount(response.paginationData?.totalLength || 0);
            } else {
                setError(response.message || 'Failed to fetch courses.');
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred while fetching courses.');
            console.error('Error fetching courses:', err);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchCourses();
    }, [])

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>Loading Courses...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom align="center" sx={{ mb: 4 }}>
                Course List
            </Typography>


            {courses.length === 0 ? (
                <Alert severity="info">No courses found.</Alert>
            ) : (
                <Grid container spacing={3}>
                    {courses.map((course) => (
                        <Grid key={course._id} className="w-100">
                            <Card className="d-flex flex-wrap justify-content-between w-100 p-3">
                                <img className="col-4" style={{ height: "200px", width: "250px", borderRadius: "8px" }} src="https://th.bing.com/th/id/OIP.GvntOdvz80txbfbW4rz2kAHaEo?rs=1&pid=ImgDetMain" />
                                <div className='col-8'>
                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Typography gutterBottom variant="h6" component="div">
                                            {course?.courseData?.title} ({course?.courseData?.courseCode})
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {course.courseData?.description.substring(0, 150)}... {/* Truncate description */}
                                        </Typography>
                                    </CardContent>
                                    <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => onSelectCourse(course)}
                                        >
                                            Study Course
                                        </Button>
                                    </CardActions>
                                </div>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
                {pagination && (
                    <Pagination
                        count={pagination.totalPage}
                        page={currentPage}
                        onChange={handlePageChange}
                        color="primary"
                        siblingCount={1}
                        boundaryCount={1}
                    />
                )}
                <TextField
                    select
                    label="Items per page"
                    value={limit}
                    onChange={handleLimitChange}
                    variant="outlined"
                    size="small"
                    sx={{ width: 150 }}
                >
                    <MenuItem value={5}>5</MenuItem>
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={15}>15</MenuItem>
                </TextField>
            </Box> */}
        </Box>
    );
};

export default CourseListPage;