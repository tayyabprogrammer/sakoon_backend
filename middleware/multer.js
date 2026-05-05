import multer from "multer";

const storage = multer.memoryStorage(); 
export const singleUpload = multer({ storage }).single("file");
export const MultipleUpload = multer({ storage }).array("files",5);