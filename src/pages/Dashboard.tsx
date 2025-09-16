import { Routes, Route } from "react-router-dom";
import { FC } from "react";
import Layout from "../components/Layout";
import CourseList from "./Course/courseList";
import UserList from "./Users/userList"
import AdminCourseList from "./Admin/courseList";
import AdminAssignedCourseList from "./Admin/assignedcourselist";
import CourseEnrollmentList from "./Certificate/certificateList";


const Dashboard: FC = () => {
    return (
        <Layout>
            <Routes>
                <Route path="/courses" element={<CourseList />} />
                <Route path="/users" element={<UserList />} />
                <Route path="/courses-list" element={<AdminCourseList />} />
                <Route path="/assigned-course-list" element={<AdminAssignedCourseList />} />
                <Route path="/certificate" element={<CourseEnrollmentList />} />
            </Routes>
        </Layout>
    );
};

export default Dashboard;
