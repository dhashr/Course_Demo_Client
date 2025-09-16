import React, { useState, useRef } from "react";
import { Button, Grid, Box, Typography } from '@mui/material';
import { ICourseFormData } from "../Interface/admincourse";
import { useToast } from "../context/toastContext";

interface Props {
    formData: ICourseFormData;
    handleFileStore: (fileUrl: string) => void;
    label: string;
}
const FileUpload: React.FC<Props> = ({ handleFileStore, formData, label }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState<boolean>(false);
    const { showToast } = useToast();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const baseURL = import.meta.env.VITE_API_ENDPOINT;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            showToast("Please select a file to upload.", "info")
            return;
        }

        setSelectedFile(file || null);
        const formDatas = new FormData();
        formDatas.append("file", file);

        try {
            setUploading(true);
            const response = await fetch(`${baseURL}/api/upload`, {
                method: "POST",
                body: formDatas,
            });

            const result = await response.json();
            console.log("result", result)
            handleFileStore(result.fileUrl)
            showToast(response.ok ? 'Upload success' : 'Upload failed', response.ok ? 'success' : 'error')
        } catch (error) {
            showToast("Upload failed: Network error.", 'error');
        } finally {
            setUploading(false);
        }
    };

    const handleFilePreview = () => {
        const previewUrl = `${baseURL}${formData?.fileUrl}`;
        window.open(previewUrl, '_blank');
    };

    return (
        <Grid size={{ xs: 12, sm: 6 }}>
            <Button variant="outlined" component="label" fullWidth>
                {`Upload ${label}`}
                <input
                    ref={inputRef}
                    type="file"
                    name="upload"
                    accept={label === "PDF" ? "application/pdf" : label === "Image" ? "image/*" : ""}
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
                        onClick={() => handleFilePreview()}
                    >
                        {formData.fileUrl ? formData.fileUrl : selectedFile?.name}
                    </Typography>
                </Box>
            }
        </Grid>
    );
};

export default FileUpload;
