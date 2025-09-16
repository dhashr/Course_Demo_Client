import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, Box, Typography } from "@mui/material";
import React, { useState, useRef } from "react";
import { IUser, UserRole } from "../../Interface/user";
import { useToast } from "../../context/toastContext";
import * as XLSX from "xlsx";


interface Props {
    open: boolean;
    handleDialogBox: () => void;
    onSubmit: (user: IUser[]) => void;
}

const UserBulkDialog: React.FC<Props> = ({ open, handleDialogBox, onSubmit }) => {
    const [uploading, setUploading] = useState<boolean>(false);
    const [fileName, setFileName] = useState<string>("")
    const [selectedFile, setSelectedFile] = useState<Array<IUser>>([]);
    const { showToast } = useToast();
    const inputRef = useRef<HTMLInputElement | null>(null);

    const handleSubmit = () => {
        onSubmit(selectedFile);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUploading(true);
        const file: File | undefined = e.target.files?.[0];
        if (!file) {
            showToast("Please select a file to upload.", "info")
            return;
        }
        console.log("file", file?.name)
        setFileName(file?.name)
        if (file && file.name.endsWith('.xlsx')) {
            const reader = new FileReader();
            reader.onload = (event: ProgressEvent<FileReader>) => {
                const result = event.target?.result;

                if (!result) {
                    showToast("File read failed.", "error");
                    return;
                }
                const data = new Uint8Array(result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0]; // Get first sheet
                const worksheet = workbook.Sheets[sheetName];
                const rawData: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

                const Users: IUser[] = rawData.map((row) => {
                    // Adjust these property‐names if your Excel headers are different.
                    return {
                        email: String(row.email ?? "").trim(),
                        username: String(row.username ?? "").trim(),
                        password: String(row.password ?? "").trim(),
                        role: row.role as UserRole,
                    };
                });
                setSelectedFile(Users);
            };
            setUploading(false);
            reader.readAsArrayBuffer(file);
        } else {
            showToast("Please upload a valid .xlsx file", "warning");
            setUploading(false);
        }
    }
    console.log("selectedFile", selectedFile)
    return (

        <Dialog open={open} onClose={handleDialogBox} fullWidth maxWidth="sm">
            <DialogTitle>User Bulk Upload</DialogTitle>
            <DialogContent>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography>Please upload a Excel file</Typography>
                    <Button variant="outlined" component="label" fullWidth>
                        Upload File
                        <input
                            ref={inputRef}
                            type="file"
                            name="upload"
                            accept=".xls, .xlsx,"
                            multiple
                            hidden
                            onChange={handleFileChange}
                        />
                    </Button>
                    {uploading ? "Uploading..." :
                        <Box mt={1}>
                            <Typography
                                variant="body2"
                                sx={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}
                            // onClick={() => handleFilePreview()}
                            >
                                {fileName}
                            </Typography>
                        </Box>
                    }
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleDialogBox}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit}>Add Users</Button>
            </DialogActions>
        </Dialog>
    );
};

export default UserBulkDialog;
