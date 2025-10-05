import { createFile,getUserFiles } from "../models/fileModel.js";

// Upload file controller

const uploadFile = async (req, res) => {
    try{
        const owner_id=req.user.userId;  // from auth middleware
        const file=await createFile(req.file.originalname,req.file.path,owner_id);
        res.status(201).json({message:"File uploaded successfully",file})  // 201-> HTTP status code for created

    }catch(error){
        res.status(500).json({message:"Error uploading file",error:error.message})
    }   
}

// List files controller

const listFiles=async(req,res)=>{
    try{
        const owner_id=req.user.userId;  // from auth middleware
        const files=await getUserFiles(owner_id);
        res.json({files});

    }catch(error){
        res.status(500).json({message:"Error fetching files",error:error.message})
    }   
}

// Delete file
const deleteFile = async (req, res) => {
  try {
    const owner_id = req.user.userId;
    const file_id = req.params.id;
    await deleteFileFromDB(owner_id, file_id);   // to be written in fileModel.js
    res.status(200).json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting file', error: error.message });
  }
};

// Rename file
const renameFile = async (req, res) => {
  try {
    const owner_id = req.user.userId;
    const file_id = req.params.id;
    const { newName } = req.body;
    await renameFileInDB(owner_id, file_id, newName);
    res.status(200).json({ message: 'File renamed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error renaming file', error: error.message });
  }
};

export {uploadFile,listFiles,deleteFile,renameFile};