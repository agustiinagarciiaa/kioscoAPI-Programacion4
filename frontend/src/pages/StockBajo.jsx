
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { obtenerImagenInventario } from "../utils/imagenesInventario";
import BannerInterno from "../components/BannerInterno";
import AlertaStockBajo from "../components/AlertaStockBajo";
import imagenBanner from "../assets/productos/galletitas.jpg";

function StockBajo() {
    // Pedimos solo los productos con stock bajo.
    const {
        datos: productos,
        cargando,
        error,
        recargar: cargarStockBajo
    } = useFetch("/productos/stock-bajo");

    return (
        <main className="pagina-inventario pagina-stock">
            <BannerInterno etiqueta="URBAN MARKET / CONTROL" titulo="Controlá tus existencias" descripcion="Detectá a tiempo los productos que necesitan reposición y mantené tu kiosco abastecido." imagen={imagenBanner} accion={<Link className="boton-principal" to="/dashboard">Volver al inicio</Link>} />

            {!cargando && !error && (
                <AlertaStockBajo
                    productos={productos}
                    mostrarConfigSiempre={true}
                    mostrarLinkStock={false}
                />
            )}

            <section className="seccion-inventario">
                <h2>Productos que necesitan reposición</h2>

                {cargando ? (
                    <p>Cargando inventario...</p>
                ) : error ? (
                    <p className="mensaje-error">{error}</p>
                ) : productos.length === 0 ? (
                    <p>
                        ¡Excelente! No hay productos con stock bajo.
                    </p>
                ) : (
                    <>
                        <p>
                            Hay {productos.length} producto(s) que necesitan
                            reposición.
                        </p>

                        <div className="tabla-contenedor">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Foto</th>
                                        <th>Producto</th>
                                        <th>Stock actual</th>
                                        <th>Stock mínimo</th>
                                        <th>Categoría</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {productos.map((producto) => (
                                        <tr key={producto.id_producto}>
                                            <td>
                                                <img
                                                    className="foto-inventario-tabla"
                                                    src={obtenerImagenInventario(producto.nombre, producto.categoria)}
                                                    alt={`Imagen ilustrativa de ${producto.nombre}`}
                                                    loading="lazy"
                                                />
                                            </td>
                                            <td>{producto.nombre}</td>
                                            <td>{producto.stock}</td>
                                            <td>{producto.stock_minimo}</td>
                                            <td>
                                                {producto.categoria ||
                                                    producto.nombre_categoria ||
                                                    "Sin categoría"}
                                            </td>
                                            <td>
                                                <strong>
                                                    Necesita reposición
                                                </strong>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                <button
                    type="button"
                    onClick={cargarStockBajo}
                    disabled={cargando}
                    style={{ marginTop: "20px" }}
                >
                    Actualizar inventario
                </button>
            </section>
        </main>
    );
}

export default StockBajo;
