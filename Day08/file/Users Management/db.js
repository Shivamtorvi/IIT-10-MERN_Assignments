const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: __dirname + '/.env' });

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_APPDB
});

console.log("MySQL Database Pool Created Successfully!");

module.exports = db;
