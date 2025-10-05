// // db.js
// import pkg from 'pg';           // ESM import for pg
// import 'dotenv/config';         // automatically loads .env

// const { Pool } = pkg;

// const pool = new Pool({
//   user: process.env.DB_USER,
//   host: process.env.DB_HOST,
//   database: process.env.DB_NAME,
//   password: process.env.DB_PASSWORD,
//   port: process.env.DB_PORT,
// });

// export default pool;


// db.js
import dotenv from 'dotenv';
import pkg from 'pg';
import path from 'path';

const { Pool } = pkg;

// ✅ Always load .env from project root (Backend/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

console.log('Loaded DB config:', {
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
});

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

export default pool;


