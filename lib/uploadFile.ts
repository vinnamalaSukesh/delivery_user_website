import axios from "axios";

export const uploadFile = async (file: File, setIsFileUploading: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>, type: string) => {
    setIsFileUploading(prev => ({ ...prev, [type]: true }));
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset",process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "");
    formData.append("resource_type", "auto");
    try {
    const response = await axios.post(
        process.env.NEXT_PUBLIC_CLOUDINARY_API_URL || "",
        formData
    );
    return response.data.secure_url;
    } catch (error) {
    console.error(`Error uploading file: ${file.name}`, error);
    throw new Error("File upload failed");
    }
};