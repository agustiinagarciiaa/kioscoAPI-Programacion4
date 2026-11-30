import { useEffect, useState } from "react";

function Notificacion({ mensaje, tipo = "exito" }) {
    const [visible, setVisible] = useState(Boolean(mensaje));

    useEffect(() => {
        setVisible(Boolean(mensaje));
        if (!mensaje) return;
        const temporizador = window.setTimeout(() => setVisible(false), 3800);
        return () => window.clearTimeout(temporizador);
    }, [mensaje]);

    if (!mensaje || !visible) return null;

    return (
        <div className={`notificacion notificacion-${tipo}`} role={tipo === "error" ? "alert" : "status"} aria-live="polite">
            <span className="notificacion-icono">{tipo === "error" ? "!" : tipo === "advertencia" ? "⚠" : "✓"}</span>
            <span>{mensaje}</span>
            <button type="button" aria-label="Cerrar aviso" onClick={() => setVisible(false)}>×</button>
        </div>
    );
}

export default Notificacion;
