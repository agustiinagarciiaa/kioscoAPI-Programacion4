import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContextBase";
import {
    crearUrlGmail,
    crearUrlWhatsapp,
    limpiarNumeroWhatsapp
} from "../utils/alertasStock";

function AlertaStockBajo({
    productos = [],
    mostrarConfigSiempre = false,
    mostrarLinkStock = true
}) {
    const { usuario, actualizarWhatsapp } = useAuth();
    const [whatsappEditado, setWhatsappEditado] = useState(null);
    const [gmailEditado, setGmailEditado] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [mensajeEstado, setMensajeEstado] = useState({ texto: "", tipo: "" });
    const inputWhatsappRef = useRef(null);

    const whatsappInput = whatsappEditado ?? (usuario?.whatsapp || "");
    const gmailInput = gmailEditado ?? (usuario?.email || "");

    const cantidad = productos.length;

    if (cantidad === 0 && !mostrarConfigSiempre) {
        return null;
    }

    const guardarNumero = async () => {
        const limpio = whatsappInput.trim();
        const digitos = limpiarNumeroWhatsapp(limpio);

        if (limpio && (digitos.length < 8 || digitos.length > 15)) {
            setMensajeEstado({
                texto: "Ingresá un WhatsApp válido con código de país y área (ej: 5491122334455).",
                tipo: "error"
            });
            inputWhatsappRef.current?.focus();
            return null;
        }

        try {
            setGuardando(true);
            setMensajeEstado({ texto: "", tipo: "" });
            const res = await actualizarWhatsapp(limpio);
            setWhatsappEditado(null);
            setMensajeEstado({
                texto: res.whatsapp
                    ? "WhatsApp guardado en tu cuenta."
                    : "WhatsApp eliminado.",
                tipo: "ok"
            });
            return res.whatsapp || "";
        } catch (err) {
            setMensajeEstado({
                texto: err.message || "No se pudo guardar el WhatsApp.",
                tipo: "error"
            });
            return null;
        } finally {
            setGuardando(false);
        }
    };

    const enviarWhatsapp = async () => {
        const digitos = limpiarNumeroWhatsapp(whatsappInput);
        if (digitos.length < 8 || digitos.length > 15) {
            setMensajeEstado({
                texto: "Escribí tu número de WhatsApp (ej: 5491122334455) antes de enviar.",
                tipo: "error"
            });
            inputWhatsappRef.current?.focus();
            return;
        }

        if (digitos !== (usuario?.whatsapp || "")) {
            await guardarNumero();
        }

        const url = crearUrlWhatsapp(digitos, productos, usuario?.nombre);
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    const enviarGmail = () => {
        if (!gmailInput.trim()) {
            setMensajeEstado({
                texto: "Ingresá un correo de Gmail destino.",
                tipo: "error"
            });
            return;
        }

        const url = crearUrlGmail(gmailInput, productos, usuario?.nombre);
        window.open(url, "_blank", "noopener,noreferrer");
    };

    return (
        <section
            className={`alerta-stock-bajo ${cantidad === 0 ? "alerta-stock-ok" : ""}`}
            role={cantidad > 0 ? "alert" : "region"}
            aria-label="Alerta de stock bajo"
        >
            <div className="alerta-stock-cabecera">
                <div className="alerta-stock-titulo">
                    <span className="alerta-stock-icono" aria-hidden="true">
                        {cantidad > 0 ? "⚠" : "✓"}
                    </span>
                    <div>
                        <div className="alerta-stock-etiquetas">
                            <span className="alerta-badge">
                                {cantidad > 0 ? "Stock bajo" : "Stock al día"}
                            </span>
                            {cantidad > 0 && (
                                <span className="alerta-conteo">
                                    {cantidad} producto(s) necesitan reposición
                                </span>
                            )}
                        </div>
                        <h3>
                            {cantidad > 0
                                ? "Stock bajo: hay productos para reponer"
                                : "Configurá tu WhatsApp para alertas de reposición"}
                        </h3>
                    </div>
                </div>

                {cantidad > 0 && mostrarLinkStock && (
                    <Link className="alerta-link-ver" to="/stock-bajo">
                        Ver listado →
                    </Link>
                )}
            </div>

            {cantidad > 0 && (
                <ul className="alerta-stock-lista">
                    {productos.slice(0, 5).map((p) => (
                        <li key={p.id_producto}>
                            <strong>{p.nombre}</strong>
                            <span>
                                Stock: {p.stock} / Mín: {p.stock_minimo}
                            </span>
                        </li>
                    ))}
                    {cantidad > 5 && (
                        <li className="alerta-stock-mas">
                            y {cantidad - 5} producto(s) más...
                        </li>
                    )}
                </ul>
            )}

            <div className="alerta-stock-envio">
                <div className="alerta-campo">
                    <label htmlFor="alerta-whatsapp">Tu WhatsApp (cód. país + área)</label>
                    <div className="alerta-input-grupo">
                        <input
                            ref={inputWhatsappRef}
                            id="alerta-whatsapp"
                            type="tel"
                            placeholder="Ej: 5491122334455"
                            value={whatsappInput}
                            onChange={(e) => setWhatsappEditado(e.target.value)}
                        />
                        <button
                            type="button"
                            className="boton-guardar-wsp"
                            onClick={guardarNumero}
                            disabled={guardando}
                        >
                            {guardando ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </div>

                <div className="alerta-campo">
                    <label htmlFor="alerta-gmail">Gmail destino</label>
                    <input
                        id="alerta-gmail"
                        type="email"
                        placeholder="tucorreo@gmail.com"
                        value={gmailInput}
                        onChange={(e) => setGmailEditado(e.target.value)}
                    />
                </div>

                {cantidad > 0 && (
                    <div className="alerta-botones-envio">
                        <button
                            type="button"
                            className="boton-whatsapp"
                            onClick={enviarWhatsapp}
                        >
                            Enviar alerta por WhatsApp
                        </button>
                        <button
                            type="button"
                            className="boton-gmail"
                            onClick={enviarGmail}
                        >
                            Enviar por Gmail
                        </button>
                    </div>
                )}
            </div>

            {mensajeEstado.texto && (
                <p
                    className={`alerta-estado ${
                        mensajeEstado.tipo === "error"
                            ? "alerta-estado-error"
                            : "alerta-estado-ok"
                    }`}
                >
                    {mensajeEstado.texto}
                </p>
            )}
        </section>
    );
}

export default AlertaStockBajo;
