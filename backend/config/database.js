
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
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10
});

const TABLAS_SQL = [
    `CREATE TABLE IF NOT EXISTS usuarios (
        id_usuario INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        whatsapp VARCHAR(30) NULL,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS categorias (
        id_categoria INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion VARCHAR(255),
        id_usuario INT NOT NULL,
        CONSTRAINT uq_categorias_usuario_nombre UNIQUE (id_usuario, nombre),
        CONSTRAINT uq_categorias_id_usuario UNIQUE (id_categoria, id_usuario),
        CONSTRAINT fk_categorias_usuarios
            FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
            ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS productos (
        id_producto INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        descripcion VARCHAR(255),
        precio DECIMAL(10,2) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        stock_minimo INT NOT NULL DEFAULT 5,
        id_categoria INT NOT NULL,
        id_usuario INT NOT NULL,
        CONSTRAINT fk_productos_categorias_usuarios
            FOREIGN KEY (id_categoria, id_usuario)
            REFERENCES categorias(id_categoria, id_usuario)
            ON DELETE RESTRICT,
        CONSTRAINT fk_productos_usuarios
            FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
            ON DELETE CASCADE,
        CONSTRAINT chk_precio CHECK (precio > 0),
        CONSTRAINT chk_stock CHECK (stock >= 0),
        CONSTRAINT chk_stock_minimo CHECK (stock_minimo >= 0),
        INDEX idx_productos_usuario (id_usuario)
    ) ENGINE=InnoDB`
];

const ejecutarEnOrden = (consultas, indice, alFinalizar) => {
    if (indice >= consultas.length) {
        return alFinalizar();
    }

    conexion.query(consultas[indice], (err) => {
        if (err) {
            console.error("Error al inicializar tabla MySQL:", err.message);
        }
        ejecutarEnOrden(consultas, indice + 1, alFinalizar);
    });
};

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
    ejecutarEnOrden(TABLAS_SQL, 0, () => {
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
});

module.exports = conexion;
