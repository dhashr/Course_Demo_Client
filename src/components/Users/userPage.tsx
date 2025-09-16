import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, MenuItem, FormControlLabel, Switch, Box } from "@mui/material";
import React, { useState, useEffect } from "react";
import { IUser, UserRole } from "../../Interface/user";


interface Props {
    open: boolean;
    onClose: () => void;
    handleDialogBox: () => void;
    onSubmit: (user: IUser) => void;
    initialData?: IUser | null;
}

const roles = ["Admin", "Doctor", "HR", "Nurse"];

const UserFormDialog: React.FC<Props> = ({ open, onClose, handleDialogBox, onSubmit, initialData }) => {
    const [user, setUser] = useState<IUser>({
        username: "",
        email: "",
        password: "",
        role: UserRole.Admin,
        isActive: true,
    });
    const [password, setPassword] = useState("");;

    useEffect(() => {
        if (initialData) {
            setUser(initialData);
            setPassword("");
        } else {
            setUser({ username: "", email: "", password: "", role: UserRole.Admin, isActive: true });
            setPassword("");
        }
    }, [initialData]);

    useEffect(() => {
        if (initialData) setUser(initialData);
        else setUser({ username: "", email: "", password: "", role: UserRole.Admin, isActive: true });
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setUser(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = () => {
        const userToSubmit = {
            ...user,
            ...(password && { password })
        };
        onSubmit(userToSubmit as IUser);
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <Box sx={{ display: 'flex', justifyContent: "space-between", '& button': { m: 1.5 } }}>
                <DialogTitle>{user._id ? "Edit User" : "Add User"}</DialogTitle>
                {user._id ? <></>
                    : <Button variant="contained" size="small" onClick={handleDialogBox}>
                        Bulk Upload
                    </Button>
                }
            </Box>
            <DialogContent>
                <TextField fullWidth margin="normal" label="Name" name="username" value={user.username} onChange={handleChange} />
                <TextField fullWidth margin="normal" label="Email" name="email" disabled={initialData ? true : false} value={user.email} onChange={handleChange} />
                {/* <TextField fullWidth margin="normal" label="Password" type="text" name="password" value={initialData ? "" : user.password} onChange={handleChange} /> */}
                <TextField
                    fullWidth
                    margin="normal"
                    label="Password"
                    type="text"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <TextField fullWidth margin="normal" label="Role" name="role" select value={user.role} onChange={handleChange}>
                    {roles.map(role => <MenuItem key={role} value={role}>{role}</MenuItem>)}
                </TextField>
                {/* <FormControlLabel control={<Switch name="isActive" checked={user.isActive} onChange={handleChange} />} label="Active" /> */}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit}>{user._id ? "Update" : "Add"}</Button>
            </DialogActions>

        </Dialog>
    );
};

export default UserFormDialog;
