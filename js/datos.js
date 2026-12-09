/* =========================================================
   El Espumón - datos y funciones compartidas
   Como esta versión no tiene servidor, los pedidos se guardan
   en el navegador (localStorage). Al abrir la web por primera
   vez se cargan pedidos de ejemplo para poder probarla.
   ========================================================= */

const WHATSAPP_LOCAL = "51902848088";   // WhatsApp de la lavandería
const CLAVE = "espumon_datos";          // nombre del almacenamiento

// Parámetros del servicio (Anexo D del informe)
const PRECIOS = {
  "Lavado por kilo":           { precio: 3.50, unidad: "kg" },
  "Lavado al seco (camisa)":   { precio: 9.00, unidad: "prendas" },
  "Teñido polo o camisa":      { precio: 20.00, unidad: "prendas" },
  "Teñido pantalón o jean":    { precio: 25.00, unidad: "prendas" },
  "Teñido casaca o polera":    { precio: 30.00, unidad: "prendas" }
};
const RECARGO_TARJETA = 0.05;   // 5 % si paga con tarjeta desde S/ 20
const MARGEN_PESO = 0.07;       // 7 % de diferencia permitida al entregar
const DIAS_ALMACEN = 30;        // días sin recoger para pasar a almacén
const COBRO_ALMACEN = 0.10;     // 10 % del total por cada mes o fracción

// Turnos de recojo: hora en que termina cada uno
const TURNOS = {
  "mañana": { texto: "9:00 a. m. a 1:00 p. m.", fin: 13 },
  "tarde":  { texto: "1:00 p. m. a 5:00 p. m.", fin: 17 },
  "noche":  { texto: "5:00 p. m. a 8:00 p. m.", fin: 20 }
};

const ESTADOS = ["Recibido", "En proceso", "Listo para recoger", "Entregado"];

/* ---------- Fechas ---------- */
function hoyISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function sumarDias(iso, dias) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + dias);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function diasEntre(desde, hasta) {
  return Math.round((new Date(hasta + "T12:00:00") - new Date(desde + "T12:00:00")) / 86400000);
}
function fechaCorta(iso) {
  const dias = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const d = new Date(iso + "T12:00:00");
  return dias[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1);
}
function fechaLarga(iso) {
  const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
  const d = new Date(iso + "T12:00:00");
  return dias[d.getDay()] + " " + d.getDate() + " de " + meses[d.getMonth()];
}

/* ---------- Dinero ---------- */
function soles(monto) {
  return "S/ " + Number(monto).toFixed(2);
}

/* ---------- Guardar y leer ---------- */
function leerDatos() {
  let texto = null;
  try { texto = localStorage.getItem(CLAVE); } catch (e) { }
  if (texto) return JSON.parse(texto);
  const datos = datosDeEjemplo();
  guardarDatos(datos);
  return datos;
}
function guardarDatos(datos) {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { }
}
function reiniciarDatos() {
  try { localStorage.removeItem(CLAVE); } catch (e) { }
  return leerDatos();
}
function buscarPedido(datos, codigo) {
  codigo = codigo.trim().toUpperCase();
  return datos.pedidos.find(p => p.codigo === codigo);
}
function buscarCliente(datos, id) {
  return datos.clientes.find(c => c.id === id);
}

/* ---------- Código del pedido: ESP- y seis caracteres ---------- */
function nuevoCodigo(datos) {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0, O, 1, I para no confundir
  let codigo;
  do {
    codigo = "ESP-";
    for (let i = 0; i < 6; i++) codigo += letras[Math.floor(Math.random() * letras.length)];
  } while (buscarPedido(datos, codigo));
  return codigo;
}

/* ---------- Reglas del negocio ---------- */
// Un pedido está atrasado si su día y turno de recojo ya pasaron y no está listo
function estaAtrasado(p) {
  if (p.estado !== "Recibido" && p.estado !== "En proceso") return false;
  const hoy = hoyISO();
  if (p.recojo < hoy) return true;
  if (p.recojo > hoy) return false;
  return new Date().getHours() >= TURNOS[p.turno].fin;
}
// Semáforo del resumen del día
function semaforo(p) {
  if (estaAtrasado(p)) return "Atrasado";
  if (p.recojo === hoyISO()) return "Vence hoy";
  return "A tiempo";
}
// Recargo por tarjeta
function recargoTarjeta(monto, medio) {
  return (medio === "Tarjeta" && monto >= 20) ? monto * RECARGO_TARJETA : 0;
}
// Cobro de almacenamiento
function cobroAlmacen(p) {
  if (!p.fechaAlmacen) return 0;
  const meses = Math.max(1, Math.ceil(diasEntre(p.fechaAlmacen, hoyISO()) / 30));
  return p.total * COBRO_ALMACEN * meses;
}
function pagado(p) {
  return p.pagos.reduce((s, x) => s + x.monto, 0);
}

/* ---------- WhatsApp ---------- */
function enlaceWhatsApp(celular, mensaje) {
  return "https://wa.me/" + celular + "?text=" + encodeURIComponent(mensaje);
}
// Convierte el texto que escribe el personal en texto seguro antes de mostrarlo en la página
// (evita que un nombre u observación con etiquetas HTML se ejecute como código)
function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

function nombreCorto(cliente) {
  return cliente.nombre.split(" ")[0];
}

/* ---------- Pedidos de ejemplo (fechas según el día de hoy) ---------- */
function datosDeEjemplo() {
  const h = hoyISO();
  const clientes = [
    { id: 1, nombre: "Alberto Ramos", celular: "987654321" },
    { id: 2, nombre: "Alba Pérez", celular: "912345774" },
    { id: 3, nombre: "Lucía Campos", celular: "945112876" },
    { id: 4, nombre: "Pedro Quispe", celular: "923876104" },
    { id: 5, nombre: "Carmen Díaz", celular: "934220981" },
    { id: 6, nombre: "José Medina", celular: "976430215" },
    { id: 7, nombre: "María Torres", celular: "956712112" },
    { id: 8, nombre: "Ana Ríos", celular: "998341450" },
    { id: 9, nombre: "Rosa Huamán", celular: "951008732" },
    { id: 10, nombre: "Luis Chávez", celular: "987120456" }
  ];
  clientes.forEach(c => c.registro = sumarDias(h, -120));
  clientes[9].registro = h; // cliente nuevo de hoy

  function pedido(codigo, cliente, servicio, cantidad, recibido, recojo, turno, estado, extra) {
    const total = Math.round(PRECIOS[servicio].precio * cantidad * 100) / 100;
    return Object.assign({
      codigo, cliente, servicio, cantidad, total, recibido, recojo, turno, estado,
      avisos: true, observaciones: "", estante: "", pagos: [], avisosEnviados: [],
      fechaListo: null, fechaEntrega: null, fechaAlmacen: null, pesoEntrega: null
    }, extra || {});
  }

  const pedidos = [
    pedido("ESP-7KQ2XM", 1, "Lavado por kilo", 6, sumarDias(h, -2), h, "tarde", "Listo para recoger",
      { observaciones: "Camisa blanca: mancha previa en el cuello", estante: "B-3", fechaListo: h }),
    pedido("ESP-H4T9QA", 3, "Lavado por kilo", 12, sumarDias(h, -3), sumarDias(h, -1), "noche", "En proceso"),
    pedido("ESP-K3VB6N", 6, "Lavado por kilo", 4, sumarDias(h, -1), h, "noche", "En proceso", { avisos: false }),
    pedido("ESP-M8RX3C", 4, "Teñido polo o camisa", 2, sumarDias(h, -2), sumarDias(h, 2), "tarde", "Recibido",
      { pagos: [{ fecha: sumarDias(h, -2), monto: 20, medio: "Yape" }] }),
    pedido("ESP-Q2WN7P", 5, "Lavado por kilo", 6, sumarDias(h, -1), sumarDias(h, 1), "mañana", "Recibido"),
    pedido("ESP-B7KD2R", 7, "Lavado por kilo", 5, sumarDias(h, -35), sumarDias(h, -33), "tarde", "Listo para recoger",
      { estante: "C-1", fechaListo: sumarDias(h, -33), avisosEnviados: [sumarDias(h, -28)] }),
    pedido("ESP-R6PZ8D", 8, "Lavado al seco (camisa)", 3, sumarDias(h, -3), sumarDias(h, -1), "mañana", "Listo para recoger",
      { estante: "A-2", fechaListo: sumarDias(h, -2) }),
    // Pedidos de hoy (para el resumen del día)
    pedido("ESP-T5NF3W", 9, "Lavado por kilo", 8, h, sumarDias(h, 1), "tarde", "Recibido",
      { pagos: [{ fecha: h, monto: 28, medio: "Plin" }] }),
    pedido("ESP-W9CH4L", 10, "Lavado por kilo", 3.5, h, sumarDias(h, 1), "noche", "Recibido"),
    pedido("ESP-D2JX8P", 2, "Lavado por kilo", 7, sumarDias(h, -2), h, "mañana", "Entregado",
      { estante: "A-1", fechaListo: sumarDias(h, -1), fechaEntrega: h, pesoEntrega: 6.9,
        pagos: [{ fecha: h, monto: 24.5, medio: "Yape" }] }),
    pedido("ESP-G6MS2Y", 3, "Lavado al seco (camisa)", 2, sumarDias(h, -3), h, "mañana", "Entregado",
      { estante: "A-3", fechaListo: sumarDias(h, -1), fechaEntrega: h,
        pagos: [{ fecha: h, monto: 18, medio: "Efectivo" }] })
  ];

  const prendas = [
    { id: 1, descripcion: "Media azul de algodón", lugar: "Secadora 2", fecha: sumarDias(h, -1), pedido: null },
    { id: 2, descripcion: "Polo blanco talla M", lugar: "Canasta de doblado", fecha: sumarDias(h, -4), pedido: null }
  ];

  return { clientes, pedidos, prendas, siguienteCliente: 11, siguientePrenda: 3 };
}
