import pool from "./db.js";

// Insert file with owner_id, filename, filepath

const createFile=async(filename,filepath,owner_id)=>{
    const result =await pool.query(
        'insert into files (filename,filepath,owner_id) values ($1,$2,$3) returning *',
        [filename,filepath,owner_id]
    );
    return result.rows[0];
}

// Fetch only the file of the logged in user

const getUserFiles=async(owner_id)=>{
    const result=await pool.query(
        'select * from files where owner_id=$1',
        [owner_id]
    );
    return result.rows;
}

export {createFile,getUserFiles};