
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ==========================================
// CONFIGURACIÓN DE CORS
// ==========================================

const origenesPermitidos = [
    "http://localhost:5173",
    "https://urban-market-one.vercel.app",
    ...(process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",").map((u) => u.trim()).filter(Boolean)
        : [])
];

const corsOptions = {
    origin: (origin, callback) => {
        if (
            !origin ||
            origenesPermitidos.includes(origin) ||
            /^https:\/\/urban-market-[a-z0-9-]+\.vercel\.app$/i.test(origin)
        ) {
            return callback(null, true);
        }
        return callback(new Error("Origen no permitido por CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

// CORS debe ejecutarse antes de las rutas
app.use(cors(corsOptions));

// ==========================================
// CONFIGURACIÓN GENERAL
// ==========================================

app.use(express.json());

// ==========================================
// RUTAS
// ==========================================

const authRoutes = require("./routes/authRoutes");
const categoriaRoutes = require("./routes/categoriaRoutes");
const productoRoutes = require("./routes/productoRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);

// ==========================================
// RUTA DE PRUEBA
// ==========================================

app.get("/", (req, res) => {
    res.status(200).json({
        mensaje: "API del Kiosco funcionando correctamente"
    });
});

// ==========================================
// MANEJO DE RUTAS INEXISTENTES
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        mensaje: "La ruta solicitada no existe"
    });
});

// ==========================================
// MANEJO DE ERRORES INESPERADOS
// ==========================================

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            mensaje: "El cuerpo de la solicitud no es un JSON válido"
        });
    }

    console.error("Error inesperado:", error);

    res.status(500).json({
        mensaje: "Ocurrió un error inesperado en el servidor"
    });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});