import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    TextField,
    Button,
    Box
} from '@mui/material';
import { IUser } from '../../Interface/user';
import CommonTable, { ActionConfig, ColumnConfig } from '../../components/CommonTable';
import apiService from '../../services/apiService';
import USER_API from '../../APIRoutes/user';
import * as XLSX from 'xlsx';
import UserFormDialog from '../../components/Users/userPage';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useDebounce } from '../../hooks/useDebounce';
import UserBulkDialog from '../../components/Users/userBulkUpload';

interface Response {
    status: boolean;
    data: IUser[];
    message: string;
    paginationData: {
        totalLength: number;
        currentPage: number | null;
        totalPage: number | null;
    };
}

const UserList: React.FC = () => {
    const [users, setUsers] = useState<IUser[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(10);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [search, setSearch] = useState<string>('');
    const [editingUser, setEditingUser] = useState<IUser | null>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [dateSort, setDateSort] = useState<number>(-1);
    const [bulkDialogOpen, setBulkDialogOpen] = useState<boolean>(false);
    const debouncedSearch = useDebounce(search, 1000);

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        const body = { page, limit, search: debouncedSearch, dateSort };
        try {
            const response = await apiService.post<Response>(USER_API.GET_ALL_USER, body);
            if (response.status) {
                setUsers(response.data || []);
                setTotalCount(response.paginationData?.totalLength || 0);
            } else {
                setError(response.message || 'Failed to fetch users');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, limit, debouncedSearch, dateSort]);

    const handleOpenAdd = () => {
        setEditingUser(null);
        setDialogOpen(true);
    };

    const handleOpenEdit = (user: IUser) => {
        setEditingUser(user);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setEditingUser(null);
        setDialogOpen(false);
    };

    const handleSaveUser = async (user: IUser) => {
        setLoading(true);
        setError(null);
        try {
            const endpoint = user._id ? USER_API.UPDATE_USER : USER_API.CREATE_USER;
            const response = await apiService.post<Response>(endpoint, user);
            if (response.status) {
                await fetchUsers();
                handleCloseDialog();
            } else {
                setError(response.message || 'Failed to save user');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

     const handleBulkSaveUser = async (user: IUser[]) => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiService.post<Response>(USER_API.CREATE_BULK_USER, user);
            if (response.status) {
                await fetchUsers();
                handleDialogBox();
            } else {
                setError(response.message || 'Failed to save user');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (user: IUser) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        setLoading(true);
        setError(null);
        try {
            const response = await apiService.post<Response>(USER_API.DELETE_USER, { _id: user._id });
            if (response.status) {
                await fetchUsers();
            } else {
                setError(response.message || 'Failed to delete user');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadExcel = () => {
        const wb = XLSX.utils.book_new();
        const wsData = users.map(({ username, email, role, isActive, createdAt }) => ({
            Name: username,
            Email: email,
            Role: role,
            Active: isActive ? 'Yes' : 'No',
            CreatedAt: createdAt ? new Date(createdAt).toLocaleString() : '',
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, 'Users');
        XLSX.writeFile(wb, 'users.xlsx');
    };

    const handlePageChange = (newPage: number) => setPage(newPage);

    const handleRowsPerPageChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleSort = () => {
        setDateSort(dateSort === -1 ? 1 : -1);
        setPage(1);
    }

    const handleDialogBox = () => {
        setDialogOpen(false);
        setBulkDialogOpen(!bulkDialogOpen)
    }

    const rowActions: ActionConfig<IUser>[] = [
        {
            label: 'Edit',
            icon: EditIcon,
            color: 'info',
            onClick: handleOpenEdit,
            variant: 'outlined',
        },
        {
            label: 'Delete',
            icon: DeleteIcon,
            color: 'error',
            onClick: handleDeleteUser,
            variant: 'outlined',
        }
    ];

    const columns: ColumnConfig<IUser>[] = [
        { field: 'username', headerName: 'Name' },
        { field: 'email', headerName: 'Email' },
        { field: 'role', headerName: 'Role' },
        {
            field: 'createdAt',
            headerName: 'Created At',
            render: (row) => new Date(row.createdAt || '').toLocaleString(),
        },
    ];

    if (loading) return <div>Loading users...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <Container>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="h4">User Management</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField label="Search Users" value={search} size="small" onChange={handleSearchChange} />
                    <Button variant="contained" onClick={handleOpenAdd}>Add User</Button>
                    <Button variant="contained" color="success" onClick={handleDownloadExcel}>Download Excel</Button>
                </Box>
            </Box>

            <CommonTable
                columns={columns}
                data={users}
                actions={rowActions}
                totalCount={totalCount}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
                handleSort={handleSort}
            />

            {dialogOpen && (
                <UserFormDialog
                    open={dialogOpen}
                    handleDialogBox={handleDialogBox}
                    onClose={handleCloseDialog}
                    onSubmit={handleSaveUser}
                    initialData={editingUser}
                />
            )}
            {bulkDialogOpen && (
                <UserBulkDialog
                    open={bulkDialogOpen}
                    handleDialogBox={handleDialogBox}
                    onSubmit={handleBulkSaveUser}
                />
            )}

        </Container>
    );
};

export default UserList;
