import { useState, FC, ChangeEvent } from 'react';
import { Box, TextField, Button, Typography, Grid, Paper, Avatar } from '@mui/material'; // Import Paper for a cleaner card-like effect
import { useNavigate } from 'react-router-dom';
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { FormValidate, FormData } from '../Interface/login';
import { EMAIL_VALIDATION_ERROR, EMAILREGEX, PASSWORDREGEX, PASSWORD_ERROR } from '../constants/login';
import apiService from '../services/apiService';
import LOGIN_API from '../APIRoutes/login';
import { ILogin } from '../../src/Interface/login';
import { useToast } from '../context/toastContext';

const Login: FC = () => {
    type FormErrorMsg = Partial<Omit<FormValidate, 'name'>>
    const [formData, setFormData] = useState<Partial<FormData>>({ email: '', password: '' }); // Initialize with empty strings
    const [errorMsg, setErrorMsg] = useState<Partial<FormValidate>>({});
    const navigate = useNavigate()
    const {showToast} = useToast();

    const validateForm = (): boolean => {
        let valid: boolean = true;
        const newErrors: FormErrorMsg = {};

        // Email validation
        if (!formData.email) {
            newErrors.email = "Email is required.";
            valid = false;
        } else if (!EMAILREGEX.test(formData.email)) {
            newErrors.email = EMAIL_VALIDATION_ERROR;
            valid = false;
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required.";
            valid = false;
        } else if (!PASSWORDREGEX.test(formData.password)) {
            newErrors.password = PASSWORD_ERROR;
            valid = false;
        }

        setErrorMsg(newErrors);
        return valid;
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (validateForm()) {
            try {
                const payload = {
                    email: formData.email,
                    password: formData.password
                };

                const res: ILogin = await apiService.post(LOGIN_API.USERLOGIN, payload);
                if(res.status === true){
                    localStorage.setItem('userInfo', JSON.stringify(res));
                    showToast("Login successful", "success")
                    if (res?.role === "Doctor") {
                        navigate("/dashboard/courses");
                    } else if (res?.role === "Admin") {
                        navigate("/dashboard/users");
                    } else {
                        showToast("Login successful, but no specific navigation for this role.", "info")
                    }
                } else {
                    showToast(res?.message, "error")
                }
            } catch (error: any) {
                let errorMessage = 'Login failed. Please check your credentials.';
                if (error.response && error.response.data && error.response.data.message) {
                    errorMessage = error.response.data.message;
                }
                showToast(errorMessage, "error")
                console.error('Login error:', error);
            }
        } else {
            showToast('Please correct the form errors.', "warning")
        }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "100vh",
                padding: 2,
                backgroundColor: '#e0e7ee',
            }}
        >
            <Paper
                elevation={10}
                sx={{
                    borderRadius: '16px',
                    overflow: 'hidden',
                    width: '100%',
                    maxWidth: '1150px',
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    height: { xs: 'auto', md: '90vh' },
                }}
            >
                {/* Image Section (7 columns) */}
                <Grid
                    className="col-md-8 col-12"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: { xs: '250px', md: 'auto' },
                        flexGrow: 1,
                    }}
                >
                    <Box
                        component="img"
                        src="Images/loginpage.jpg"
                        alt="Login Page"
                        sx={{
                            width: '70%',
                            maxWidth: '70%',
                            height: 'auto',
                            objectFit: 'cover',
                        }}
                    />
                </Grid>

                {/* divider  */}
                <Box
                    sx={{
                        width: '2px',
                        height: 'calc(100% - 100px)',
                        backgroundColor: '#ccc',
                        display: { xs: 'none', md: 'block' },
                        alignSelf: 'center',
                    }}
                />

                {/* Login Form Section (5 columns) */}
                <Grid className="col-md-4 col-12" component={Box} sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'white',
                    padding: 4,
                    flexGrow: 1,
                }}>
                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        sx={{
                            width: '100%',
                            maxWidth: '400px',
                        }}
                    >
                        <Avatar sx={{ m: 1, bgcolor: "secondary.main", mx: "auto" }}>
                            <LockOutlinedIcon />
                        </Avatar>
                        <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, color: '#2c3e50', fontWeight: 'bold' }}>
                            Demo Sign In
                        </Typography>
                        <TextField
                            fullWidth
                            label='Email'
                            name='email'
                            type='email'
                            value={formData.email}
                            onChange={handleChange}
                            error={Boolean(errorMsg.email)}
                            helperText={errorMsg.email}
                            margin='normal'
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            fullWidth
                            label='Password'
                            name='password'
                            type='password'
                            value={formData.password}
                            onChange={handleChange}
                            error={Boolean(errorMsg.password)}
                            helperText={errorMsg.password}
                            margin='normal'
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            size="large"
                            sx={{ mt: 3, mb: 2, borderRadius: '8px', textTransform: 'none', fontSize: '1.1rem' }}
                        >
                            Login
                        </Button>
                    </Box>
                </Grid>
            </Paper>
        </Box>
    );
};

export default Login;