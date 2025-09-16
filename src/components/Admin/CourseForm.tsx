import React, { useEffect, useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem,
    IconButton, Grid, Box, Typography
} from '@mui/material';
import { AddCircle, Delete } from '@mui/icons-material';
import { ICourseFormData, Base64File, Question } from '../../Interface/admincourse';
import FileUpload from '../fileUpload';


interface Props {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: ICourseFormData) => void;
    initialData?: ICourseFormData | null;
}

const recurringOptions = ['yearly', 'monthly', 'weekly'];

const CourseForm: React.FC<Props> = ({ open, onClose, onSubmit, initialData }) => {
    const [formData, setFormData] = useState<ICourseFormData>({
        _id: '',
        courseCode: '',
        title: '',
        coursepdf: [],
        description: '',
        recurring: 'monthly',
        questionAnswer: [],
        totalMark: 0,
        completeWithin: 0,
        passMark: 0,
        isActive: true,
        fileUrl: ""
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAddQuestion = () => {
        setFormData({
            ...formData,
            questionAnswer: [
                ...formData.questionAnswer,
                { question: '', answer: [], correctAnswer: '', mark: 0 },
            ],
        });
    };

    const handleRemoveQuestion = (index: number) => {
        const updated = [...formData.questionAnswer];
        updated.splice(index, 1);
        setFormData({ ...formData, questionAnswer: updated });
    };

    const handleQuestionChange = (index: number, field: keyof Question, value: string | string[]) => {
        const updated = [...formData.questionAnswer];
        (updated[index] as any)[field] = value;
        setFormData({ ...formData, questionAnswer: updated });
    };

    const handleAnswerChange = (index: number, value: string) => {
        const answers = value.split(',').map((a) => a.trim());
        handleQuestionChange(index, 'answer', answers);
    };

    const handleFileStore = (fileUrl: string) => {
        setFormData((prev) => ({
            ...prev,
            fileUrl: fileUrl
        }));
    }
    // const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const files = e.target.files ? Array.from(e.target.files) : [];
    //     const base64Files: Base64File[] = await Promise.all(
    //         files.map((file) => {
    //             return new Promise<Base64File>((resolve, reject) => {
    //                 const reader = new FileReader();
    //                 reader.readAsDataURL(file);
    //                 reader.onload = () =>
    //                     resolve({ name: file.name, base64: reader.result as string });
    //                 reader.onerror = (error) => reject(error);
    //             });
    //         })
    //     );
    //     setFormData({ ...formData, coursepdf: base64Files });
    // };

    const handleSubmit = () => {
        onSubmit(formData);
    };

    // const handlePdfPreview = (file: { name: string; base64: string }) => {
    //     const byteCharacters = atob(file.base64.split(',')[1]);
    //     const byteNumbers = new Array(byteCharacters.length).fill(null).map((_, i) => byteCharacters.charCodeAt(i));
    //     const byteArray = new Uint8Array(byteNumbers);
    //     const blob = new Blob([byteArray], { type: 'application/pdf' });
    //     const blobUrl = URL.createObjectURL(blob);

    //     window.open(blobUrl, '_blank');
    // };

    console.log("formData", formData)
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{initialData ? 'Edit Course' : 'Add Course'}</DialogTitle>
            <DialogContent>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField fullWidth disabled={initialData ? true : false} label="Course Code" name="courseCode" value={formData.courseCode} onChange={handleChange} required />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField fullWidth disabled={initialData ? true : false} label="Title" name="title" value={formData.title} onChange={handleChange} required />
                    </Grid>
                    <FileUpload 
                        handleFileStore={handleFileStore} 
                        formData={formData} 
                        label = {"PDF"} />
                    {/* <Grid size={{ xs: 12, sm: 6 }}>
                        <Button variant="outlined" component="label" fullWidth>
                            Upload PDF(s)
                            <input
                                type="file"
                                name="coursepdf"
                                accept="application/pdf"
                                multiple
                                hidden
                                onChange={handleFileChange}
                            />
                        </Button>
                        {formData.coursepdf.length > 0 && (
                            <Box mt={1}>
                                {formData.coursepdf.map((file, index) => (
                                    <Typography
                                        key={index}
                                        variant="body2"
                                        sx={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}
                                        onClick={() => handlePdfPreview(file)}
                                    >
                                        {file.name}
                                    </Typography>
                                ))}
                            </Box>
                        )}
                    </Grid> */}
                    <Grid size={{ xs: 12 }}>
                        <TextField fullWidth label="Description" name="description" value={formData.description} onChange={handleChange} multiline rows={3} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            select
                            fullWidth
                            label="Recurring"
                            name="recurring"
                            value={formData.recurring}
                            onChange={handleChange}
                        >
                            {recurringOptions.map((option) => (
                                <MenuItem key={option} value={option}>
                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField fullWidth label="Total Marks" name="totalMark" type="number" value={formData.totalMark} onChange={handleChange} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField fullWidth label="Complete Within (Days)" name="completeWithin" type="number" value={formData.completeWithin} onChange={handleChange} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField fullWidth label="Pass Marks" name="passMark" type="number" value={formData.passMark} onChange={handleChange} />
                    </Grid>
                </Grid>

                <Box mt={3}>
                    <Typography variant="h6">Questions</Typography>
                    {formData.questionAnswer.map((qa, index) => (
                        <Box key={index} mt={2} p={2} border={1} borderColor="grey.300" borderRadius={2}>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        fullWidth
                                        label={`Question ${index + 1}`}
                                        value={qa.question}
                                        onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        fullWidth
                                        label="Answers (comma-separated)"
                                        value={qa.answer.join(', ')}
                                        onChange={(e) => handleAnswerChange(index, e.target.value)}
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Correct Answer"
                                        value={qa.correctAnswer}
                                        onChange={(e) => handleQuestionChange(index, 'correctAnswer', e.target.value)}
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Mark"
                                        type="number"
                                        value={qa.mark}
                                        onChange={(e) => handleQuestionChange(index, 'mark', e.target.value)}
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <IconButton onClick={() => handleRemoveQuestion(index)} color="error">
                                        <Delete />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        </Box>
                    ))}
                    <Button variant="outlined" startIcon={<AddCircle />} onClick={handleAddQuestion} sx={{ mt: 2 }}>
                        Add Question
                    </Button>
                </Box>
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

export default CourseForm;
