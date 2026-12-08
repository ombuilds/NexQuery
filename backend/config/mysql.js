const mysql = require("mysql2/promise");
const { getMysqlSslConfig } = require("./mysqlSsl");

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    port: Number(process.env.MYSQL_PORT) || 3306,
    ssl: getMysqlSslConfig(),

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const connectMySQL = async () => {
    try {
        const connection = await pool.getConnection();

        console.log("MySQL connected successfully!");

        connection.release();
    } catch (error) {
        console.error("MySQL connection failed:", error.message);
        throw error;
    }
};

module.exports = { pool, connectMySQL };