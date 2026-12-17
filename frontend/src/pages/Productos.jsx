import { useMemo, useState } from "react";
import { solicitar } from "../services/api";
import useProductos from "../hooks/useProductos";
import useFetch from "../hooks/useFetch";
import { obtenerImagenInventario } from "../utils/imagenesInventario";
import Notificacion from "../components/Notificacion";
import VentanaConfirmacion from "../components/VentanaConfirmacion";
import BannerInterno from "../components/BannerInterno";
import AlertaStockBajo from "../components/AlertaStockBajo";
import { filtrarStockBajo } from "../utils/alertasStock";
import imagenBanner from "../assets/productos/bebidas.jpg";

const FORM_INICIAL = { nombre: "", descripcion: "", precio: "", stock: "", stock_minimo: "5", id_categoria: "" };
const POR_PAGINA = 10;
const dinero = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

function Productos() {
    const { productos, cargando, error, cargarProductos } = useProductos();
    const productosBajo = useMemo(() => filtrarStockBajo(productos), [productos]);
    const { datos: categorias, cargando: cargandoCategorias, error: errorCategorias } = useFetch("/categorias");
    const [busqueda, setBusqueda] = useState("");
    const [filtroCategoria, setFiltroCategoria] = useState("todas");
    const [pagina, setPagina] = useState(1);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [idEditar, setIdEditar] = useState(null);
    const [formulario, setFormulario] = useState(FORM_INICIAL);
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState({ mensaje: "", tipo: "exito" });
    const [confirmacion, setConfirmacion] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    const filtrados = useMemo(() => productos.filter((p) => {
        const coincideNombre = p.nombre?.toLocaleLowerCase("es").includes(busqueda.toLocaleLowerCase("es"));
        const coincideCategoria = filtroCategoria === "todas" || String(p.id_categoria) === filtroCategoria;
        return coincideNombre && coincideCategoria;
    }), [productos, busqueda, filtroCategoria]);
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
    const paginaActual = Math.min(pagina, totalPaginas);
    const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

    const abrirNuevo = () => { setFormulario(FORM_INICIAL); setIdEditar(null); setModalAbierto(true); };
    const abrirEdicion = (p) => {
        setFormulario({ nombre: p.nombre || "", descripcion: p.descripcion || "", precio: String(p.precio), stock: String(p.stock), stock_minimo: String(p.stock_minimo), id_categoria: String(p.id_categoria) });
        setIdEditar(p.id_producto); setModalAbierto(true);
    };
    const cerrarModal = () => { if (!guardando) setModalAbierto(false); };
    const cambiar = (e) => setFormulario((actual) => ({ ...actual, [e.target.name]: e.target.value }));

    const guardar = async (e) => {
        e.preventDefault();
        const precio = Number(formulario.precio), stock = Number(formulario.stock), minimo = Number(formulario.stock_minimo);
        if (!formulario.nombre.trim() || formulario.nombre.trim().length > 150) return setAviso({ mensaje: "Ingresá un nombre de hasta 150 caracteres.", tipo: "error" });
        if (formulario.descripcion.trim().length > 255) return setAviso({ mensaje: "La descripción no puede superar los 255 caracteres.", tipo: "error" });
        if (!Number.isFinite(precio) || precio <= 0 || precio > 99999999.99) return setAviso({ mensaje: "Ingresá un precio válido mayor que cero.", tipo: "error" });
        if (!Number.isInteger(stock) || stock < 0 || !Number.isInteger(minimo) || minimo < 0) return setAviso({ mensaje: "El stock y el mínimo deben ser enteros mayores o iguales a cero.", tipo: "error" });
        if (!formulario.id_categoria) return setAviso({ mensaje: "Seleccioná una categoría.", tipo: "error" });
        setGuardando(true); setAviso({ mensaje: "", tipo: "exito" });
        try {
            const datos = { nombre: formulario.nombre.trim(), descripcion: formulario.descripcion.trim(), precio, stock, stock_minimo: minimo, id_categoria: Number(formulario.id_categoria) };
            await solicitar(idEditar ? `/productos/${idEditar}` : "/productos", { method: idEditar ? "PUT" : "POST", body: JSON.stringify(datos) });
            await cargarProductos();
            setModalAbierto(false);
            if (stock <= minimo) {
                setAviso({
                    mensaje: `Stock bajo: "${datos.nombre}" necesita reposición (stock ${stock} / mín. ${minimo}).`,
                    tipo: "advertencia"
                });
            } else {
                setAviso({
                    mensaje: idEditar ? "Producto modificado correctamente." : "Producto registrado correctamente.",
                    tipo: "exito"
                });
            }
        } catch (err) { setAviso({ mensaje: err.message, tipo: "error" }); }
        finally { setGuardando(false); }
    };

    const eliminar = async () => {
        if (!confirmacion) return;
        setEliminando(true);
        try {
            await solicitar(`/productos/${confirmacion.id}`, { method: "DELETE" });
            await cargarProductos();
            setAviso({ mensaje: "Producto eliminado correctamente.", tipo: "exito" });
            setConfirmacion(null);
        } catch (err) { setAviso({ mensaje: err.message, tipo: "error" }); }
        finally { setEliminando(false); }
    };

    return (
        <main className="pagina-inventario pagina-productos">
            <Notificacion mensaje={aviso.mensaje} tipo={aviso.tipo} />
            <BannerInterno etiqueta="URBAN MARKET / INVENTARIO" titulo="Gestioná tus productos" descripcion="Organizá tu catálogo, actualizá precios y mantené cada producto bajo control." imagen={imagenBanner} accion={<button className="boton-principal" type="button" onClick={abrirNuevo}>＋ Nuevo producto</button>} />
            <AlertaStockBajo productos={productosBajo} />
            <section className="seccion-inventario inventario-panel">
                <div className="panel-titulo"><div><h2>Productos registrados</h2><p>{filtrados.length} resultado(s) en tu inventario</p></div></div>
                <div className="filtros-inventario">
                    <label className="campo-busqueda"><svg className="icono-busqueda" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg><input aria-label="Buscar producto" type="search" placeholder="Buscar productos..." value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} /></label>
                    <select aria-label="Filtrar por categoría" value={filtroCategoria} onChange={(e) => { setFiltroCategoria(e.target.value); setPagina(1); }}><option value="todas">Todas las categorías</option>{categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}</select>
                </div>
                {error && <p className="mensaje-error">{error}</p>}{errorCategorias && <p className="mensaje-error">{errorCategorias}</p>}
                {cargando ? <div className="estado-vacio">Cargando productos...</div> : filtrados.length === 0 ? <div className="estado-vacio">{productos.length ? "No hay productos que coincidan con la búsqueda." : "Todavía no hay productos registrados."}</div> : <>
                    <div className="tabla-contenedor tabla-urban"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{visibles.map((p) => { const bajo = Number(p.stock) <= Number(p.stock_minimo); return <tr key={p.id_producto}><td><div className="producto-celda"><img src={obtenerImagenInventario(p.nombre, p.categoria)} alt="" loading="lazy" /><div><strong>{p.nombre}</strong><small>{p.descripcion || "Sin descripción"}</small></div></div></td><td>{p.categoria || p.nombre_categoria || "—"}</td><td className="precio-celda">{dinero.format(Number(p.precio))}</td><td><strong>{p.stock}</strong><small className="stock-minimo">Mín. {p.stock_minimo}</small></td><td><span className={`estado-stock ${bajo ? "estado-bajo" : "estado-ok"}`}>{bajo ? "Stock bajo" : "Disponible"}</span></td><td><div className="acciones-tabla"><button type="button" className="accion-editar" onClick={() => abrirEdicion(p)}>Editar</button><button type="button" className="accion-eliminar" onClick={() => setConfirmacion({ id: p.id_producto, nombre: p.nombre })}>Eliminar</button></div></td></tr>; })}</tbody></table></div>
                    <div className="paginacion-urban"><span>Mostrando {(paginaActual - 1) * POR_PAGINA + 1}–{Math.min(paginaActual * POR_PAGINA, filtrados.length)} de {filtrados.length}</span><div><button type="button" disabled={paginaActual === 1} onClick={() => setPagina((v) => v - 1)}>Anterior</button><strong>{paginaActual} / {totalPaginas}</strong><button type="button" disabled={paginaActual === totalPaginas} onClick={() => setPagina((v) => v + 1)}>Siguiente</button></div></div>
                </>}
            </section>
            {modalAbierto && <div className="modal-fondo" onMouseDown={(e) => { if (e.target === e.currentTarget) cerrarModal(); }}><section className="modal-ventana modal-formulario" role="dialog" aria-modal="true" aria-labelledby="titulo-producto"><header className="modal-cabecera"><div><span className="eyebrow-urban">URBAN MARKET</span><h2 id="titulo-producto">{idEditar ? "Modificar producto" : "Nuevo producto"}</h2><p>Completá los datos del inventario.</p></div><button type="button" className="modal-cerrar" onClick={cerrarModal} disabled={guardando} aria-label="Cerrar">×</button></header><form onSubmit={guardar} className="formulario-modal"><label>Nombre del producto<input name="nombre" value={formulario.nombre} onChange={cambiar} maxLength={150} required autoFocus /></label><label>Descripción<input name="descripcion" value={formulario.descripcion} onChange={cambiar} maxLength={255} /></label><div className="form-grid"><label>Precio ($)<input name="precio" type="number" min="0.01" step="0.01" value={formulario.precio} onChange={cambiar} required /></label><label>Stock actual<input name="stock" type="number" min="0" step="1" value={formulario.stock} onChange={cambiar} required /></label><label>Stock mínimo<input name="stock_minimo" type="number" min="0" step="1" value={formulario.stock_minimo} onChange={cambiar} required /></label><label>Categoría<select name="id_categoria" value={formulario.id_categoria} onChange={cambiar} required><option value="">Seleccioná...</option>{categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}</select></label></div><div className="acciones-modal"><button type="button" className="boton-secundario" onClick={cerrarModal} disabled={guardando}>Cancelar</button><button type="submit" className="boton-principal" disabled={guardando || cargandoCategorias}>{guardando ? "Guardando..." : idEditar ? "Guardar cambios" : "Registrar producto"}</button></div></form></section></div>}
            {confirmacion && <VentanaConfirmacion titulo="Eliminar producto" textoConfirmar="Sí, eliminar" procesando={eliminando} onCancelar={() => !eliminando && setConfirmacion(null)} onConfirmar={eliminar}>¿Querés eliminar <strong>{confirmacion.nombre}</strong>? Esta acción no se puede deshacer.</VentanaConfirmacion>}
        </main>
    );
}
export default Productos;
