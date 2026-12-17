// Utilidades para detectar stock bajo y armar alertas de WhatsApp / Gmail.

export const filtrarStockBajo = (productos = []) =>
    (Array.isArray(productos) ? productos : []).filter(
        (p) => Number(p.stock) <= Number(p.stock_minimo)
    );

export const limpiarNumeroWhatsapp = (valor = "") =>
    String(valor).replace(/\D/g, "");

export const construirMensajeStockBajo = (productos = [], nombreUsuario = "") => {
    const saludo = nombreUsuario ? ` (${nombreUsuario})` : "";
    const lineas = productos.map(
        (p) => `• ${p.nombre}: stock actual ${p.stock} (mínimo ${p.stock_minimo})`
    );

    return [
        `⚠️ *Stock bajo* — Reposición necesaria${saludo}`,
        "",
        `Hay ${productos.length} producto(s) para reponer:`,
        ...lineas,
        "",
        "Enviado desde Urban Market · KioscoAPI"
    ].join("\n");
};

export const crearUrlWhatsapp = (numero, productos, nombreUsuario = "") => {
    const digitos = limpiarNumeroWhatsapp(numero);
    if (!digitos) return "";
    const mensaje = construirMensajeStockBajo(productos, nombreUsuario);
    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
};

export const crearUrlGmail = (correo, productos, nombreUsuario = "") => {
    const asunto = `Stock bajo - ${productos.length} producto(s) necesitan reposición`;
    const cuerpo = construirMensajeStockBajo(productos, nombreUsuario).replace(/\*/g, "");
    const destino = (correo || "").trim();
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(destino)}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
};
