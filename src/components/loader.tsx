import React from 'react';
import { Box, CircularProgress, Typography, useTheme } from '@mui/material';
import { keyframes } from '@emotion/react';

// Define a keyframe animation for a subtle pulsating effect
const pulse = keyframes`
  0% {
    transform: scale(0.9);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
  100% {
    transform: scale(0.9);
    opacity: 0.7;
  }
`;

interface LoaderProps {
    message?: string;
    fullScreen?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ message = 'Loading...', fullScreen = false }) => {
    const theme = useTheme();

    const loaderContainerStyles: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        height: "100vh",
        justifyContent: 'center',
        gap: theme.spacing(2),
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        zIndex: 9999,
    };

    if (fullScreen) {
        Object.assign(loaderContainerStyles, {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
        });
    }

    return (
        <Box sx={loaderContainerStyles}>
            <CircularProgress
                size={80}
                thickness={4}
                sx={{
                    color: theme.palette.primary.main,
                    animation: `${pulse} 1.5s infinite ease-in-out`,
                    boxShadow: `0 0 15px ${theme.palette.primary.light}`,
                    borderRadius: '50%',
                }}
            />
            <Typography
                variant="h6"
                sx={{
                    color: theme.palette.text.secondary,
                    animation: `${pulse} 1.8s infinite ease-in-out`,
                    fontWeight: 600,
                    textShadow: `1px 1px 2px ${theme.palette.grey[300]}`,
                }}
            >
                {message}
            </Typography>
        </Box>
    );
};

export default Loader;