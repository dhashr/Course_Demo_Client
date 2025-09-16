import React, { useState } from 'react';
import { Course } from '../../Interface/course';
import { Box } from '@mui/material';
import StudyCoursePage from '../../components/Course/StudyCoursePage';
import CourseListPage from '../../components/Course/CourseListPage';


const CourseList: React.FC = () => {
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

    const handleSelectCourse = (course: Course) => {
        setSelectedCourse(course);
    };

    const handleBackToList = () => {
        setSelectedCourse(null);
    };

    return (
        <Box>
            {selectedCourse ? (
                <StudyCoursePage course={selectedCourse} onBack={handleBackToList} />
            ) : (
                <CourseListPage onSelectCourse={handleSelectCourse} />
            )}
        </Box>
    );
}

export default CourseList;
