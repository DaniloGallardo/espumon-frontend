# El Espumón – Frontend (Trabajo final de Diseño y Tecnologías UX)

Prototipo funcional de la solución para la Lavandería El Espumón (Pueblo Libre).
Hecho con **HTML5, CSS3, Bootstrap 5.3 y JavaScript**, sin servidor: los pedidos se guardan
en el navegador (localStorage) y al abrir la web por primera vez se cargan pedidos de ejemplo.

## Estructura

```
index.html          W01 Inicio (web pública, primero para celular)
servicios.html      W02 Servicios y precios          (HU02)
horario.html        W03 Horario y contacto           (HU02)
consultar.html      W04–W05 Consultar mi pedido      (HU01)
cotizar.html        W06 Cotizar teñido por WhatsApp  (HU07)
gestion/index.html  Ingreso por puesto (Recepción, Lavado, Administración)
gestion/registrar.html   W08–W09 Registrar pedido y nota de venta  (HU03)
gestion/cola.html        W10–W11 Cola de lavado y aviso de listo   (HU04, HU06)
gestion/entrega.html     W12 Entrega y cobro                       (HU08)
gestion/prendas.html     W13 Prendas sin dueño                     (HU09)
gestion/norecogidos.html W14 Pedidos no recogidos                  (HU05)
gestion/resumen.html     W15 Resumen del día                       (HU10)
css/estilos.css     Colores de la marca y ajustes de accesibilidad
js/datos.js         Precios, reglas del negocio y pedidos de ejemplo
gestion/js/interno.js  Menú según el puesto
```

## Códigos de prueba

| Código | Estado |
|---|---|
| ESP-7KQ2XM | Listo para recoger (Alberto Ramos, 6 kg, estante B-3) |
| ESP-H4T9QA | En proceso y atrasado |
| ESP-Q2WN7P | Recibido |
| ESP-R6PZ8D | Listo, no recogido (Ana Ríos, celular 998341450) |
| ESP-B7KD2R | Listo, más de 30 días sin recoger |

Entre una prueba y otra, usar **“Reiniciar datos de prueba”** en la web interna.

## Publicar en GitHub Pages (para abrirla desde el celular)

1. Crear una cuenta en github.com (si no tienen) y un repositorio público, por ejemplo `espumon-frontend`.
2. En el repositorio: **Add file → Upload files**, arrastrar todo el contenido de esta carpeta
   (no la carpeta, su contenido) y presionar **Commit changes**.
3. Ir a **Settings → Pages**. En *Branch* elegir `main` y la carpeta `/ (root)`, y presionar **Save**.
4. En uno o dos minutos aparece el enlace: `https://USUARIO.github.io/espumon-frontend/`.
5. Cada cambio que suban queda registrado con su fecha en **Commits** (evidencia del avance semanal).
