
const mysql = require("mysql2");

// ==========================================
// CONEXIÓN A MYSQL (POOL)
// ==========================================

// Usamos un "pool": un grupo de conexiones que se reutilizan.
// Si una conexión se cae, el pool abre otra y la API sigue funcionando.
// Los modelos lo usan igual que antes: conexion.query(sql, valores, callback).
const conexion = mysql.createPool({
    host: process.env.DB_HOST || process.env.MYSQLHOST,
    user: process.env.DB_USER || process.env.MYSQLUSER,
    password: process.env.DB_PASSWORD !== undefined
        ? process.env.DB_PASSWORD
        : process.env.MYSQLPASSWORD,
    database: process.env.DB_NAME || process.env.MYSQLDATABASE,
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10
});

// Probamos la conexión al iniciar para avisar por consola si algo falla.
conexion.getConnection((error, conexionPrueba) => {
    if (error) {
        console.error("ERROR COMPLETO DE MYSQL:");
        console.error(error);
        console.error("Código:", error.code);
        console.error("Mensaje:", error.message);
        console.error("Número:", error.errno);
        return;
    }

    console.log("Conexión a MySQL establecida correctamente");
    conexion.query(
        "SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'whatsapp'",
        (errCol, filas) => {
            if (!errCol && filas[0]?.total === 0) {
                conexion.query("ALTER TABLE usuarios ADD COLUMN whatsapp VARCHAR(30) NULL", () => {});
            }
            conexionPrueba.release();
        }
    );
});

module.exports = conexion;
