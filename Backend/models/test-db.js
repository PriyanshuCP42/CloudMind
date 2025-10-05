import pool from './db.js';

const check= async()=>{
try{
    const res= await pool.query('SELECT NOW()')
    console.log('✅ Connected to DB. Current time:', res.rows[0].now);
}catch(err){
    console.log('Databse is not connected', err.message)
}
};

check()