import axios from "axios";
import api from "@/components/request";
import { uuid } from '@/lib/uuid';

export const uploadFile = async (file: File, setIsFileUploading?: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>, type?: string) => {
    if (setIsFileUploading && type) {
        setIsFileUploading(prev => ({ ...prev, [type]: true }));
    }
    const uniqueFilename = `${uuid()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    try {
        const { data } = await api.post('/files/upload', {
            filename: uniqueFilename,
            content_type: file.type || 'application/octet-stream'
        });
        const { upload_url } = data;

        if (upload_url.includes('/files/local-upload/')) {
            const formData = new FormData();
            formData.append('file', file);
            await axios.put(upload_url, formData);
        } else {
            await axios.put(upload_url, file, {
                headers: { 'Content-Type': file.type || 'application/octet-stream' }
            });
        }

        const { data: urlData } = await api.get(`/files/url/${encodeURIComponent(uniqueFilename)}`);
        return urlData.url.startsWith('/')
            ? `${process.env.NEXT_PUBLIC_API_URL}${urlData.url}`
            : urlData.url;
    } catch (error) {
        console.error(`Error uploading file: ${file.name}`, error);
        throw new Error("File upload failed");
    }
};