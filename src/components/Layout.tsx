import React, { useState } from "react";
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Drawer,
    Box,
    CssBaseline,
    useTheme,
    useMediaQuery,
    Avatar,
    Menu,
    MenuItem,
    Divider,
    Tooltip
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import RoleBasedNavigationList from "./sideBar";
import LogoutIcon from '@mui/icons-material/Logout';

const collapsedWidth = 60;
const expandedWidth = 240;

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const [mobileOpen, setMobileOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false); // for desktop
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };


    const handleDrawerToggle = () => {
        if (isMobile) setMobileOpen(!mobileOpen);
        else setSidebarOpen(!sidebarOpen);
    };

    const Logout = () => {
        localStorage.clear();
        navigate("/login");
    };

    const userInfoString = localStorage.getItem("userInfo");
    const userInfo = userInfoString ? JSON.parse(userInfoString) : null;

    const drawerContent = (
        <Box>
            <Toolbar
                sx={{
                    justifyContent: sidebarOpen || isMobile ? "space-between" : "center",
                    px: 1
                }}
            >
                {isMobile ? (
                    <IconButton onClick={handleDrawerToggle}>
                        <CloseIcon />
                    </IconButton>
                ) : null}
            </Toolbar>
            <RoleBasedNavigationList userRole={userInfo?.role} collapsed={!sidebarOpen && !isMobile} />
        </Box>
    );

    return (
        <Box sx={{ display: "flex" }}>
            <CssBaseline />

            {/* AppBar */}
            <AppBar
                position="fixed"
                className="main-color-grandient"
                sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Welcome Back
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Tooltip title="Open settings">
                            <IconButton onClick={handleClick} size="small" sx={{ ml: 2 }}>
                                <Avatar
                                    src="/Images/user.png"
                                    alt="User settings"
                                />
                            </IconButton>
                        </Tooltip>
                        <Menu
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                            onClick={handleClose}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        >
                            <Box sx={{ px: 2, py: 1.5 }}>
                                <Typography variant="subtitle1">{userInfo.role}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {userInfo?.email}
                                </Typography>
                            </Box>
                            <Divider />
                            <MenuItem onClick={() => console.log('Dashboard clicked')}>Dashboard</MenuItem>
                            <Divider />
                            <MenuItem onClick={Logout}>Sign out <LogoutIcon sx={{width: "20px", ml: 1}} /></MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Drawer */}
            <Box component="nav">
                {isMobile ? (
                    <Drawer
                        variant="temporary"
                        open={mobileOpen}
                        onClose={handleDrawerToggle}
                        ModalProps={{ keepMounted: true }}
                        sx={{
                            "& .MuiDrawer-paper": {
                                width: expandedWidth,
                                boxSizing: "border-box"
                            }
                        }}
                    >
                        {drawerContent}
                    </Drawer>
                ) : (
                    <Drawer
                        variant="permanent"
                        sx={{
                            width: sidebarOpen ? expandedWidth : collapsedWidth,
                            flexShrink: 0,
                            whiteSpace: "nowrap",
                            boxSizing: "border-box",
                            "& .MuiDrawer-paper": {
                                width: sidebarOpen ? expandedWidth : collapsedWidth,
                                transition: theme.transitions.create("width", {
                                    easing: theme.transitions.easing.sharp,
                                    duration: theme.transitions.duration.enteringScreen
                                }),
                                overflowX: "hidden"
                            }
                        }}
                        open
                    >
                        {drawerContent}
                    </Drawer>
                )}
            </Box>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    mt: 8
                }}
            >
                {children}
            </Box>
        </Box>
    );
};

export default Layout;