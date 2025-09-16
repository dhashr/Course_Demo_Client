import React, { useCallback, useEffect, useState } from "react";
import {
    TextField,
    MenuItem,
    FormControlLabel,
    Switch,
    Button,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
} from "@mui/material";
import { IUser } from "../../Interface/user";
import { ICourseFormData } from "../../Interface/admincourse";
import apiService from "../../services/apiService";
import ADMIN_COURSE_API from "../../APIRoutes/admincourse";
import USER_API from "../../APIRoutes/user";

interface AssignmentData {
    _id: string;
    userData: { _id: string };
    courseData: { _id: string };
    endDate: string;
    isEndDate: boolean;
    isActive: boolean;
    status: string;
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

interface Props {
    initialData: AssignmentData;
    onClose: () => void;
    onSubmit: (updated: any) => void;
}

const AdminAssignmentEditForm: React.FC<Props> = ({
    initialData,
    onClose,
    onSubmit,
}) => {
    const [users, setUsers] = useState<IUser[]>([]);
    const [courses, setCourses] = useState<ICourseFormData[]>([]);
    const [form, setForm] = useState({
        _id: initialData._id,
        userId: initialData.userData._id,
        courseId: initialData.courseData._id,
        endDate: initialData.endDate,
        isEndDate: initialData.isEndDate,
        isActive: initialData.isActive,
        status: initialData.status,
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(form);
    };

    return (
        <Dialog open={true} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Edit Assign Course</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                select
                                label="User"
                                fullWidth
                                name="userId"
                                value={form.userId}
                                disabled
                                onChange={handleChange}
                            >
                                {users?.map((user) => (
                                    <MenuItem key={user._id} value={user._id}>
                                        {user.username}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                select
                                label="Course"
                                fullWidth
                                name="courseId"
                                value={form.courseId}
                                onChange={handleChange}
                            >
                                {courses?.map((course) => (
                                    <MenuItem key={course._id} value={course._id}>
                                        {course.courseCode}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                type="date"
                                name="endDate"
                                label="End Date"
                                disabled
                                InputLabelProps={{ shrink: true }}
                                value={form.endDate ? form.endDate.split("T")[0] : ""}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, endDate: e.target.value }))
                                }
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                select
                                label="Status"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                fullWidth
                            >
                                {["pending", "completed", "expired"].map((s) => (
                                    <MenuItem key={s} value={s}>
                                        {s}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={form.isEndDate}
                                        onChange={handleChange}
                                        name="isEndDate"
                                    />
                                }
                                label="Is End Date Enabled"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={form.isActive}
                                        onChange={handleChange}
                                        name="isActive"
                                    />
                                }
                                label="Is Active"
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }} className="d-flex justify-content-end">
                            <Button variant="contained" type="submit" color="primary">
                                Update Assignment
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </DialogContent>
        </Dialog>

    );
};

export default AdminAssignmentEditForm;
