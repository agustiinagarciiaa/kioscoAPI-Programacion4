import { useState } from "react";
import { solicitar } from "../services/api";
import useFetch from "../hooks/useFetch";
import { obtenerImagenInventario } from "../utils/imagenesInventario";
import Notificacion from "../components/Notificacion";
import VentanaConfirmacion from "../components/VentanaConfirmacion";
import BannerInterno from "../components/BannerInterno";
import imagenBanner from "../assets/productos/almacen.jpg";

function Categorias() {
    const { datos: categorias, cargando, error, recargar: cargarCategorias } = useFetch("/categorias");
    const [busqueda, setBusqueda] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [idEditar, setIdEditar] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState({ mensaje: "", tipo: "exito" });
    const [confirmacion, setConfirmacion] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const filtradas = categorias.filter((c) => c.nombre?.toLocaleLowerCase("es").includes(busqueda.toLocaleLowerCase("es")));

    const nueva = () => { setNombre(""); setDescripcion(""); setIdEditar(null); setModalAbierto(true); };
    const editar = (c) => { setNombre(c.nombre || ""); setDescripcion(c.descripcion || ""); setIdEditar(c.id_categoria); setModalAbierto(true); };
    const cerrar = () => { if (!guardando) setModalAbierto(false); };
    const guardar = async (e) => {
        e.preventDefault();
        if (!nombre.trim() || nombre.trim().length > 100) return setAviso({ mensaje: "El nombre es obligatorio y admite hasta 100 caracteres.", tipo: "error" });
        if (descripcion.trim().length > 255) return setAviso({ mensaje: "La descripción no puede superar los 255 caracteres.", tipo: "error" });
        setGuardando(true);
        try {
            await solicitar(idEditar ? `/categorias/${idEditar}` : "/categorias", { method: idEditar ? "PUT" : "POST", body: JSON.stringify({ nombre: nombre.trim(), descripcion: descripcion.trim() }) });
            await cargarCategorias(); setModalAbierto(false);
            setAviso({ mensaje: idEditar ? "Categoría modificada correctamente." : "Categoría registrada correctamente.", tipo: "exito" });
        } catch (err) { setAviso({ mensaje: err.message, tipo: "error" }); }
        finally { setGuardando(false); }
    };
    const eliminar = async () => {
        if (!confirmacion) return;
        setEliminando(true);
        try {
            await solicitar(`/categorias/${confirmacion.id}`, { method: "DELETE" });
            await cargarCategorias(); setConfirmacion(null);
            setAviso({ mensaje: "Categoría eliminada correctamente.", tipo: "exito" });
        } catch (err) { setAviso({ mensaje: err.message, tipo: "error" }); }
        finally { setEliminando(false); }
    };

    return <main className="pagina-inventario pagina-categorias">
        <Notificacion mensaje={aviso.mensaje} tipo={aviso.tipo} />
        <BannerInterno etiqueta="URBAN MARKET / ORGANIZACIÓN" titulo="Organizá tu inventario" descripcion="Agrupá tus productos por categorías y encontrá todo más fácilmente." imagen={imagenBanner} accion={<button className="boton-principal" type="button" onClick={nueva}>＋ Nueva categoría</button>} />
        <section className="seccion-inventario inventario-panel"><div className="panel-titulo"><div><h2>Categorías registradas</h2><p>{filtradas.length} categoría(s)</p></div><label className="campo-busqueda"><span>⌕</span><input aria-label="Buscar categoría" placeholder="Buscar categoría..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} /></label></div>
            {error && <p className="mensaje-error">{error}</p>}
            {cargando ? <div className="estado-vacio">Cargando categorías...</div> : <div className="tabla-contenedor tabla-urban"><table><thead><tr><th>Categoría</th><th>Descripción</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{filtradas.map((c) => <tr key={c.id_categoria}><td><div className="producto-celda"><img src={obtenerImagenInventario("", c.nombre)} alt="" loading="lazy" /><strong>{c.nombre}</strong></div></td><td>{c.descripcion || "Sin descripción"}</td><td><span className="estado-stock estado-neutral">Activa</span></td><td><div className="acciones-tabla"><button type="button" className="accion-editar" onClick={() => editar(c)}>Editar</button><button type="button" className="accion-eliminar" onClick={() => setConfirmacion({ id: c.id_categoria, nombre: c.nombre })}>Eliminar</button></div></td></tr>)}{filtradas.length === 0 && <tr><td colSpan="4" className="tabla-vacia">No se encontraron categorías.</td></tr>}</tbody></table></div>}
        </section>
        {modalAbierto && <div className="modal-fondo" onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar(); }}><section className="modal-ventana modal-formulario modal-categoria" role="dialog" aria-modal="true" aria-labelledby="titulo-categoria"><header className="modal-cabecera"><div><span className="eyebrow-urban">URBAN MARKET</span><h2 id="titulo-categoria">{idEditar ? "Modificar categoría" : "Nueva categoría"}</h2><p>Completá la información de la categoría.</p></div><button type="button" className="modal-cerrar" onClick={cerrar} disabled={guardando} aria-label="Cerrar">×</button></header><form onSubmit={guardar} className="formulario-modal"><label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={100} required autoFocus /></label><label>Descripción<input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={255} /></label><div className="acciones-modal"><button type="button" className="boton-secundario" onClick={cerrar} disabled={guardando}>Cancelar</button><button type="submit" className="boton-principal" disabled={guardando}>{guardando ? "Guardando..." : idEditar ? "Guardar cambios" : "Registrar categoría"}</button></div></form></section></div>}
        {confirmacion && <VentanaConfirmacion titulo="Eliminar categoría" textoConfirmar="Sí, eliminar" procesando={eliminando} onCancelar={() => !eliminando && setConfirmacion(null)} onConfirmar={eliminar}>¿Querés eliminar <strong>{confirmacion.nombre}</strong>? Solo se podrá eliminar si no tiene productos asociados.</VentanaConfirmacion>}
    </main>;
}
export default Categorias;
