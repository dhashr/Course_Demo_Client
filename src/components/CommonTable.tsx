import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    TablePagination,
    Typography,
    Box,
    useTheme,
    Button,
    SvgIcon,
} from "@mui/material";
import SwapVertIcon from '@mui/icons-material/SwapVert';
import React from "react";

export interface ColumnConfig<T> {
    field: string;
    headerName: string;
    render?: (row: T) => React.ReactNode;
}

export interface ActionConfig<T> {
    label: string;
    icon?: typeof SvgIcon;
    // icon?: OverridableComponent<SvgIconTypeMap<{}, "svg">>
    color?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
    onClick: (row: T) => void;
    variant?: "text" | "outlined" | "contained";
    sx?: object;
}

interface CommonTableProps<T> {
    columns: ColumnConfig<T>[];
    data: T[];
    actions?: ActionConfig<T>[];
    totalCount: number;
    page: number;
    limit: number;
    onPageChange: (newPage: number) => void;
    onRowsPerPageChange: (newLimit: number) => void;
    title?: string;
    handleSort?: () => void;
}

function CommonTable<T extends { _id?: string | number }>({
    columns,
    data,
    actions,
    totalCount,
    page,
    limit,
    onPageChange,
    onRowsPerPageChange,
    title,
    handleSort,
}: CommonTableProps<T>) {
    const theme = useTheme();
    const hasActions = actions && actions.length > 0;

    return (
        <Paper
            sx={{
                width: "100%",
                borderRadius: 2,
                boxShadow: 6,
                overflow: "hidden",
                border: `1px solid ${theme.palette.divider}`,
                transition: "box-shadow 0.3s ease-in-out",
                "&:hover": {
                    boxShadow: 8,
                },
            }}
        >
            {title && (
                <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <Typography variant="h6" component="div" color="primary">
                        {title}
                    </Typography>
                </Box>
            )}
            <TableContainer sx={{ maxHeight: 400, overflow: "auto" }}>
                <Table stickyHeader aria-label="common table">
                    <TableHead>
                        <TableRow>
                            {columns.map((col) => (
                                <TableCell
                                    key={col.field}
                                    sx={{
                                        fontWeight: "bold",
                                        backgroundColor: "#0f5fdc",
                                        color: theme.palette.primary.contrastText,
                                        py: 1.5,
                                    }}
                                >
                                    {col.headerName}
                                    {col.headerName === "Created At" ? <SwapVertIcon sx={{ cursor: "pointer", mx: 1 }} onClick={handleSort} /> : <></>}
                                </TableCell>
                            ))}
                            {hasActions && (
                                <TableCell
                                    sx={{
                                        fontWeight: "bold",
                                        backgroundColor: "#0f5fdc",
                                        color: theme.palette.primary.contrastText,
                                        py: 1.5,
                                        textAlign: "center",
                                    }}
                                >
                                    Actions
                                </TableCell>
                            )}

                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.length > 0 ? (
                            data.map((row) => (
                                <TableRow
                                    key={row._id}
                                    sx={{
                                        "&:hover": {
                                            backgroundColor: theme.palette.action.selected,
                                        },
                                        transition: "background-color 0.2s ease-in-out",
                                    }}
                                >
                                    {columns.map((col) => (
                                        <TableCell key={col.field} sx={{ py: 1.5 }}>
                                            {col.render
                                                ? col.render(row)
                                                : String(row[col.field as keyof typeof row])}
                                        </TableCell>
                                    ))}
                                    {hasActions && (
                                        <TableCell sx={{ textAlign: "center", py: 1.5, whiteSpace: 'nowrap' }}>
                                            {actions.map((action, index) => (
                                                <Button
                                                    key={action.label + index}
                                                    variant={action.variant || "outlined"}
                                                    color={action.color || "primary"}
                                                    size="small"
                                                    startIcon={action.icon ? <action.icon /> : undefined}
                                                    onClick={() => action.onClick(row)}
                                                    sx={{
                                                        mr: index < actions.length - 1 ? 1 : 0,
                                                        textTransform: 'none',
                                                        ...action.sx,
                                                        "&:hover": {
                                                            transform: "scale(1.05)",
                                                            transition: "transform 0.2s ease-in-out",
                                                        },
                                                    }}
                                                >
                                                    {action.label}
                                                </Button>
                                            ))}
                                        </TableCell>
                                    )}

                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length + 1} sx={{ textAlign: "center", py: 4 }}>
                                    <Typography variant="subtitle1" color="text.secondary">
                                        No Data Found
                                    </Typography>
                                    <Typography variant="body2" color="text.disabled">
                                        Try adjusting your filters or adding new entries.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={totalCount}
                rowsPerPage={limit}
                page={page - 1}
                onPageChange={(event, newPage) => onPageChange(newPage + 1)}
                onRowsPerPageChange={(event) =>
                    onRowsPerPageChange(parseInt(event.target.value, 10))
                }
                sx={{
                    borderTop: `1px solid ${theme.palette.divider}`,
                    "& .MuiTablePagination-toolbar": {
                        backgroundColor: theme.palette.action.hover,
                    },
                }}
            />
        </Paper>
    );
}

export default CommonTable;