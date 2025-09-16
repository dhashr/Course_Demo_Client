import React, { useCallback, useEffect, useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField,
    MenuItem, Grid, Select, InputLabel, FormControl, Checkbox, ListItemText,
    SelectChangeEvent,
} from '@mui/material';
import apiService from '../../services/apiService';
import USER_API from '../../APIRoutes/user';
import ADMIN_COURSE_API from '../../APIRoutes/admincourse';
import { ICourseFormData } from '../../Interface/admincourse';
import { IUser } from '../../Interface/user';

interface IAssignedCourseForm {
    userId: string;
    courseIds: string[];
}


interface Props {
    onClose: () => void;
    onSubmit: (data: IAssignedCourseForm) => void;
}
interface UserResponse {
    status: boolean;
    data: IUser[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number | null;
        totalPage: number | null;
    };
}
interface CourseResponse {
    status: boolean;
    data: ICourseFormData[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number;
        totalPage: number;
    };
}


const AssignCourseForm: React.FC<Props> = ({ onClose, onSubmit }) => {
    const [users, setUsers] = useState<IUser[]>([]);
    const [courses, setCourses] = useState<ICourseFormData[]>([]);
    const [formData, setFormData] = useState<IAssignedCourseForm>({
        userId: '',
        courseIds: [],
    });

    const fetchUsers = useCallback(async () => {
        try {
            const body = {
                page: "",
                limit: "",
                search: "",
            }
            const userresponse = await apiService.post<UserResponse>(USER_API.GET_ALL_USER, body);
            const courseresponse = await apiService.post<CourseResponse>(ADMIN_COURSE_API.GET_ALL_COURSES, body);

            if (userresponse.status) {
                setUsers(userresponse?.data || []);
            }
            if (courseresponse.status) {
                setCourses(courseresponse?.data || []);
            }
        } catch (err) {
            console.log(err instanceof Error ? err.message : 'An unexpected error occurred');
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            await fetchUsers();
        };

        fetchData();
    }, [fetchUsers]);

    const handleTextFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    const handleSelectChange = (e: SelectChangeEvent<string[]>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: typeof value === 'string' ? value.split(',') : value,
        }));
    };

    const handleSubmit = () => {
        onSubmit(formData);
    };

    return (
        <Dialog open={true} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Assign Course</DialogTitle>
            <DialogContent>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            select
                            fullWidth
                            label="User"
                            name="userId"
                            value={formData.userId}
                            onChange={handleTextFieldChange}
                            required
                        >
                            {users?.map((user) => (
                                <MenuItem key={user._id} value={user._id}>
                                    {user.username}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth>
                            <InputLabel id="course-label">Courses</InputLabel>
                            <Select
                                labelId="course-label"
                                multiple
                                name="courseIds"
                                value={formData.courseIds}
                                onChange={handleSelectChange}
                                renderValue={(selected) =>
                                    (selected as string[])
                                        .map((id) => courses.find((c) => c._id === id)?.title)
                                        .filter(Boolean)
                                        .join(', ')
                                }
                            >
                                {courses.map((course) => (
                                    <MenuItem key={course._id} value={course._id}>
                                        <Checkbox checked={formData.courseIds.includes(course._id)} />
                                        <ListItemText primary={course.title} />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant="contained" color="primary">
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AssignCourseForm;
