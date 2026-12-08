/* =========================================================
   Web interna: menú según el rol y funciones comunes
   ========================================================= */

const ROLES = {
  "recepcion": {
    nombre: "Rosa P.", texto: "Recepción",
    menu: [["registrar.html", "Registrar pedido"], ["entrega.html", "Entrega y cobro"], ["prendas.html", "Prendas sin dueño"]]
  },
  "lavado": {
    nombre: "Jorge S.", texto: "Lavado",
    menu: [["cola.html", "Cola de lavado"], ["prendas.html", "Prendas sin dueño"]]
  },
  "admin": {
    nombre: "Elena V.", texto: "Administración",
    menu: [["registrar.html", "Registrar pedido"], ["entrega.html", "Entrega y cobro"], ["cola.html", "Cola de lavado"],
           ["prendas.html", "Prendas sin dueño"], ["norecogidos.html", "No recogidos"], ["resumen.html", "Resumen del día"]]
  }
};

function rolActual() {
  try { return localStorage.getItem("espumon_rol"); } catch (e) { return null; }
}

// Dibuja el menú lateral y la barra superior. Si no hay sesión, vuelve al ingreso.
function iniciarPagina(archivo, titulo) {
  const rol = rolActual();
  if (!rol || !ROLES[rol]) { location.href = "index.html"; return null; }
  const r = ROLES[rol];

  // Si el rol no tiene este módulo, lo manda a su primer módulo
  if (!r.menu.some(m => m[0] === archivo)) { location.href = r.menu[0][0]; return null; }

  const enlaces = r.menu.map(m =>
    `<li class="nav-item"><a class="nav-link ${m[0] === archivo ? "active" : ""}" href="${m[0]}">${m[1]}</a></li>`).join("");

  document.getElementById("menuLateral").innerHTML = `
    <div class="p-3">
      <div class="fw-bold fs-5 text-white mb-3">El Espumón</div>
      <ul class="nav flex-column gap-1">${enlaces}</ul>
      <hr class="border-light">
      <button type="button" class="btn btn-sm btn-outline-light w-100" onclick="reiniciarPrueba()">Reiniciar datos de prueba</button>
    </div>`;

  document.getElementById("barraSuperior").innerHTML = `
    <h1 class="h4 fw-bold mb-0">${titulo}</h1>
    <div class="small text-secondary">${r.nombre} · ${r.texto} · <a href="#" onclick="salir()">Salir</a></div>`;
  return rol;
}

function salir() {
  try { localStorage.removeItem("espumon_rol"); } catch (e) { }
  location.href = "index.html";
}

// Vuelve a cargar los pedidos de ejemplo (útil entre una prueba y otra)
function reiniciarPrueba() {
  if (confirm("¿Volver a los pedidos de ejemplo? Se borrarán los cambios de esta prueba.")) {
    reiniciarDatos();
    location.reload();
  }
}

// Mensaje de confirmación que desaparece solo
function avisar(texto, tipo) {
  const caja = document.getElementById("mensajes");
  caja.innerHTML = `<div class="alert alert-${tipo || "success"} alert-dismissible fade show" role="status">
    ${texto}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>`;
  caja.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Ordena por día y turno de recojo
function ordenRecojo(a, b) {
  const orden = { "mañana": 1, "tarde": 2, "noche": 3 };
  if (a.recojo !== b.recojo) return a.recojo < b.recojo ? -1 : 1;
  return orden[a.turno] - orden[b.turno];
}

function unidad(p) {
  return PRECIOS[p.servicio].unidad === "kg" ? p.cantidad.toFixed(1) + " kg" : p.cantidad + " prendas";
}
