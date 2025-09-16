import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, RadioGroup,
    FormControlLabel, Radio, FormControl, FormLabel, Alert
} from '@mui/material';
import { Course } from '../../Interface/course';
import { formatDate } from '../../utils/formatDate';
import apiService from '../../services/apiService';

interface StudyCoursePageProps {
    course: Course;
    onBack: () => void;
}


const StudyCoursePage: React.FC<StudyCoursePageProps> = ({ course, onBack }) => {
    const isBrowser = typeof window !== 'undefined';

    const [testStarted, setTestStarted] = useState(false);
    const [answers, setAnswers] = useState<{ [questionId: string]: string }>({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const handleAnswerChange = (questionId: string, selectedAnswer: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: selectedAnswer }));
    };

    const handleSubmitTest = async () => {
        if (!course.courseData?.questionAnswer?.length) return;

        let totalScore = 0;
        course.courseData.questionAnswer.forEach(q => {
            if (answers[q?._id] === q.correctAnswer) {
                totalScore += q.mark;
            }
        });

        setScore(totalScore);
        setSubmitted(true);

        const passed = totalScore >= course.courseData.passMark;

        if (passed) {
            setStatusMessage(`✅ Passed! Your score: ${totalScore}/${course.courseData.totalMark}`);
            // Hit your API here:
            try {
                const body = {
                    userId: course?.userId,
                    courseId: course?.courseId,
                    mark: totalScore
                }
                const response = await apiService.post<Response>("/ceritificate/create", body);
            } catch (e) {
                setError('Error submitting your test results.');
            }
        } else {
            setStatusMessage(`❌ Failed! Your score: ${totalScore}/${course.courseData.totalMark}`);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Button variant="outlined" onClick={onBack} sx={{ mb: 3 }}>
                &larr; Back to Course List
            </Button>

            <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    {course.courseData?.title} ({course.courseData?.courseCode})
                </Typography>
                <Typography variant="h6" color="text.secondary" gutterBottom>Description:</Typography>
                <Typography variant="body1" paragraph>{course.courseData?.description}</Typography>
                <Typography variant="body2" color="text.secondary">
                    Recurring: {course?.courseData?.recurring}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Status: {course?.courseData?.isActive ? 'Active' : 'Inactive'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Created: {formatDate(course?.courseData?.createdAt || "")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Last Updated: {formatDate(course?.courseData?.updatedAt || "")}
                </Typography>
            </Paper>

            <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>Course PDF</Typography>
            <Paper elevation={3} sx={{ height: '70vh', width: '100%', overflow: 'hidden', mb: 2 }}>
                {isBrowser && course.courseData?.coursepdf?.[0]?.base64 ? (
                    <iframe
                        src={course.courseData.coursepdf[0].base64}
                        title={`${course.courseData?.title} PDF`}
                        width="100%"
                        height="100%"
                        style={{ border: 'none' }}
                    />
                ) : (
                    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <Typography variant="h6" color="text.secondary">No PDF available or browser not supported.</Typography>
                        {course.courseData?.coursepdf?.[0]?.name && (
                            <Button
                                variant="contained"
                                href={course.courseData.coursepdf[0].base64}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{ mt: 2 }}
                            >
                                Download PDF
                            </Button>
                        )}
                    </Box>
                )}
            </Paper>

            {!testStarted && (
                <Button variant="contained" onClick={() => setTestStarted(true)}>
                    Start Test
                </Button>
            )}

            {testStarted && course.courseData?.questionAnswer?.map(q => (
                <Box key={q?._id} sx={{ mt: 4 }}>
                    <FormControl component="fieldset">
                        <FormLabel component="legend">{q.question}</FormLabel>
                        <RadioGroup
                            name={`question-${q?._id}`}
                            value={answers[q?._id] || ''}
                            onChange={(e) => handleAnswerChange(q?._id, e.target.value)}
                        >
                            {q.answer.map((ans, idx) => (
                                <FormControlLabel key={idx} value={ans} control={<Radio />} label={ans} />
                            ))}
                        </RadioGroup>
                    </FormControl>
                </Box>
            ))}

            {testStarted && !submitted && (
                <Button
                    variant="contained"
                    color="success"
                    onClick={handleSubmitTest}
                    sx={{ mt: 4 }}
                >
                    Submit Test
                </Button>
            )}

            {submitted && statusMessage && (
                <Alert severity={score! >= course.courseData.passMark ? 'success' : 'error'} sx={{ mt: 4 }}>
                    {statusMessage}
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            )}
        </Box>
    );
};

export default StudyCoursePage;
