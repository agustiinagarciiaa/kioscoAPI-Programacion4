import "./BannerInterno.css";

function BannerInterno({ etiqueta, titulo, descripcion, imagen, accion }) {
    return (
        <section className="banner-interno">
            <div className="banner-interno-contenido">
                <span className="banner-interno-etiqueta">{etiqueta}</span>
                <h1>{titulo}</h1>
                <p>{descripcion}</p>
                {accion && <div className="banner-interno-accion">{accion}</div>}
            </div>
            <div className="banner-interno-visual" aria-hidden="true"><img src={imagen} alt="" /></div>
            <span className="banner-interno-destello" aria-hidden="true" />
        </section>
    );
}
export default BannerInterno;
