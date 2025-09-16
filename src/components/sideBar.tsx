import React from 'react';
import {
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Box
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate, useLocation } from 'react-router-dom';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import HotelClassIcon from '@mui/icons-material/HotelClass';

interface NavigationItem {
    name: string;
    link: string;
    roles: string;
    icon: React.ReactNode;
}

const navigationItems: NavigationItem[] = [
    { name: 'Course List', link: '/dashboard/courses', roles: 'Doctor', icon: <MenuBookIcon /> },
    { name: 'Certificate List', link: '/dashboard/certificate', roles: 'Doctor', icon: <WorkspacePremiumIcon /> },

    { name: 'User List', link: '/dashboard/users', roles: 'Admin', icon: <PeopleIcon /> },
    { name: 'Course List', link: '/dashboard/courses-list', roles: 'Admin', icon: <MenuBookIcon /> },
    { name: 'Assign Course', link: '/dashboard/assigned-course-list', roles: 'Admin', icon: <HotelClassIcon /> },
    { name: 'Certificate List', link: '/dashboard/certificate', roles: 'Admin', icon: <WorkspacePremiumIcon /> },

];

interface Props {
    userRole: string;
    collapsed: boolean;
}

const RoleBasedNavigationList: React.FC<Props> = ({ userRole, collapsed }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const filteredItems = navigationItems.filter((item) =>
        item.roles.includes(userRole)
    );

    return (
        <List>
            {filteredItems.map((item) => {
                const isActive = location.pathname === item.link;

                return (
                    <ListItem key={item.name} disablePadding sx={{ display: 'block' }}>
                        <ListItemButton
                            onClick={() => navigate(item.link)}
                            selected={isActive}
                            sx={{
                                justifyContent: collapsed ? 'center' : 'flex-start',
                                px: 2.5,
                                my: 0.5,
                                bgcolor: isActive ? "#0f5fdc !important" : "inherit",
                                color: isActive ? "white" : "inherit",
                                '&:hover': {
                                    bgcolor: isActive ? 'primary.dark' : 'grey.100',
                                },
                                borderRadius: '8px',
                            }}
                        >
                            <Box sx={{ mr: collapsed ? 0 : 2 }}>{item.icon}</Box>
                            {!collapsed && <ListItemText primary={item.name} />}
                        </ListItemButton>
                    </ListItem>
                );
            })}
        </List>
    );
};

export default RoleBasedNavigationList;