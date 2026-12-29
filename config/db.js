const { Pool } = require("pg");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: String(process.env.DB_PASSWORD || ""),
    port: Number(process.env.DB_PORT) || 5432
});

pool.connect((err, client, release) => {

    if (err) {

        console.error(
            "Database Connection Error ❌:",
            err.message
        );

    } else {

        console.log(
            "PostgreSQL Connected Successfully! ✅"
        );

        release();
    }
});

module.exports = pool;