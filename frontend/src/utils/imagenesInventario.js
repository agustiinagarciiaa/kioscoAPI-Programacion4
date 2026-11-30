import bebidas from "../assets/productos/bebidas.jpg";
import golosinas from "../assets/productos/golosinas.jpg";
import lacteos from "../assets/productos/lacteos.jpg";
import galletitas from "../assets/productos/galletitas.jpg";
import limpieza from "../assets/productos/limpieza.jpg";
import almacen from "../assets/productos/almacen.jpg";

const imagenes = { bebidas, golosinas, lacteos, galletitas, limpieza, almacen };

const grupos = {
    bebidas: ["bebida", "bebidas", "gaseosa", "gaseosas", "agua", "jugos", "cerveza"],
    golosinas: ["golosina", "golosinas", "caramelo", "caramelos", "chocolate", "chocolates", "alfajor", "alfajores", "chicle"],
    lacteos: ["lacteo", "lacteos", "leche", "yogur", "yogurt", "queso", "manteca"],
    galletitas: ["galletita", "galletitas", "galleta", "galletas", "snack", "snacks", "bizcocho", "bizcochos"],
    limpieza: ["limpieza", "detergente", "lavandina", "jabon", "esponja", "desinfectante"],
    almacen: ["almacen", "fideos", "arroz", "harina", "aceite", "legumbres", "conservas"]
};

const normalizar = (texto = "") =>
    texto.toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function obtenerImagenInventario(nombre = "", categoria = "") {
    const texto = `${normalizar(nombre)} ${normalizar(categoria)}`;
    for (const [grupo, palabras] of Object.entries(grupos)) {
        if (palabras.some((palabra) => texto.includes(palabra))) return imagenes[grupo];
    }
    return imagenes.almacen;
}
