# Reglas del Proyecto — Jzet Labs

## Contrato de arquitectura (obligatorio en `/`, `/demos/*` y `/muestras/*`)
Cada entrega es un sistema de venta y operación que le muestre a un dueño de negocio en Guatemala cómo recupera su inversión. Antes de escribir código, defina los requisitos: rubro, problema operativo, acciones del cliente, decisiones del dueño y datos que pasan de uno a otro.

### 1. Estándar visual `unslop-ui`
- Cero comentarios en el código generado.
- Cero franjas laterales de acento (`border-l-4`), cero flechas decorativas (`→`, `↗`, íconos de flecha) en botones y enlaces, y cero ilustraciones SVG inventadas en lugar de fotos de productos.
- Titulares editoriales en un solo tono: sin degradados de texto ni palabras resaltadas con otro color.
- Cifras, precios en Quetzales (`Q`), porcentajes y contadores con `tabular-nums`.
- Fecha y hora separadas por coma: `16:30, 03/12/2026`.

### 2. Navegación sin saltos
- Barra global del portafolio en `z-50`; cabeceras `sticky` internas en `z-30`, sin tapar nunca el menú "Ver otras demos". Las ventanas modales van por encima de `z-50` o en `<dialog>`.
- Header interno en grid de 3 columnas (`grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center`) desde escritorio, con el selector tipo píldora (`rounded-full p-1.5`, botón activo oscuro redondeado, íconos finos de Lucide y contador circular) fijo al centro en todas las vistas.
- Los enlaces de ancla de la portada van en una segunda fila, para no mover el selector.
- Se comprueba midiendo el centro del selector en cada vista a 1280 px y 1024 px.

### 3. Datos vivos
- Toda demo o muestra arranca precargada con datos realistas de Guatemala (nombres, precios en Quetzales, estados activos y solicitudes pendientes). Ningún indicador de panel arranca en `0`, a cualquier hora y día: los datos sembrados se calculan desde la fecha actual.
- Toda acción de la vista pública (apartar, cotizar, agendar o pedir) actualiza al instante los contadores de la píldora, el perfil del cliente y las bandejas de administración.
- Si cambian los datos sembrados, suba la versión de la clave de `localStorage`.

### 4. Jerarquía de los paneles de administración
1. 4 KPIs críticos en una sola fila (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`).
2. Barra de 3 a 4 atajos de acción directa.
3. Módulos operativos separados en pestañas internas, sin bloques amontonados.

Use `Kpis`, `Atajos` y `Modulos` de `src/demos/panel.tsx`.

### 5. Cierre de conversión único
- Al final de cada demo o muestra, un solo botón principal centrado **`¡Escríbeme!`** a WhatsApp (`https://wa.me/50239915890`), sin botones secundarios. Use `CierreJzet` de `src/demos/comun.tsx`.

### 6. Portada de Jzet Labs
- En los primeros 5 segundos: titular con el dolor del dueño, subtítulo con lo que se entrega, botón `¡Escríbeme!` y botón secundario a las demos.
- Las demos se presentan por rubro (`src/components/inicio/rubros.ts`), cada una con el problema que resuelve y enlaces a la vista del cliente y al panel del dueño. Toda demo nueva se agrega ahí.
- El retorno de inversión se explica con cuentas condicionales sobre precios publicados; nunca se promete un resultado.

## Estilo de Código y Comentarios (Estricto)
- **Cero comentarios de contexto o meta-explicaciones:** Nunca escribas comentarios encabezando archivos para describir de qué trata el proyecto, si es una demo, el origen de las imágenes o cómo funciona la arquitectura general.
- **Cero rastros de iteración:** Nunca dejes comentarios explicando cambios respecto a versiones anteriores (ej. `"es el enlace de la versión anterior"`, `"movido aquí"`, `"agregado para..."`, `"ajuste..."`).
- **Cero separadores obvios en JSX:** No escribas comentarios marcando secciones visuales evidentes como `{/* Navbar */}`, `{/* Hero */}`, `{/* Cards */}` o `{/* Footer */}`.
- **Código autoexplicativo:** No comentes líneas obvias ni bloques de CSS, constantes o estados. Usa nombres de variables, tipos y funciones tan claros que hagan innecesario comentar.
- **Excepción única:** Solo escribe comentarios técnicos muy breves cuando exista una regla de negocio no evidente, un *workaround* de librería o una expresión regular compleja.
- **Estilos limpios:** Evita agrupar clases de Tailwind en strings gigantes en `UPPER_SNAKE_CASE` dentro de componentes `.tsx`; usa clases utilitarias directas o CSS dedicado.

## Estándares Visuales y de Producto (Guatemala)
- **Logos limpios:** Prohibido dibujar SVGs complejos, rombos o barras inclinadas para logos. Usa tipografía editorial (`Playfair Display` / `Plus Jakarta Sans`) o formas geométricas mínimas en CSS puro. Iconos únicamente de `lucide-react`.
- **Números y moneda:** Usa `font-variant-numeric: tabular-nums` para precios en Quetzales (`Q`), cantidades y totales. Prohibido usar fuentes `monospace` con ceros tachados en precios o métricas.
- **Contexto real sin disclaimers:** Nunca pongas textos dentro de la interfaz diciendo que los datos son ficticios o de ejemplo (salvo la barra superior global de `Demo de Jzet Labs`). Usa bancos, métodos de pago y ubicaciones reales de Guatemala (BI, BAC, Visanet, NeoNet, zonas y municipios reales).
- **Navbar contextual:** Muestra los enlaces de ancla de la landing y el CTA principal únicamente cuando la vista activa sea la portada; ocúltalos cuando el usuario entre a vistas internas de cliente o administración.
- **Dashboards sin scroll pesado:** En vistas administrativas, usa KPIs superiores puramente informativos (no cliqueables), atajos rápidos arriba y layouts en 2 columnas (`grid-cols-1 xl:grid-cols-12`) con filtros explícitos tipo píldora.
- **Responsive y aire visual:** Usa `overflow-x-clip` (no `overflow-x-hidden`, que rompe los elementos `sticky`), `min-w-0` en controles dentro de flex/grid, y espaciado generoso (`p-6`, `gap-6`) para evitar textos amontonados.

## Estándar anti AI slop: `unslop-ui` (Obligatorio en todas las demos)
- **Sin franjas laterales:** Prohibido `border-l-4` o cualquier borde lateral grueso de color en tarjetas. Bordes uniformes y jerarquía con tipografía.
- **Botones sin flechas decorativas:** Nada de `→`, `↗`, `ArrowRight` ni `ArrowUpRight` dentro de botones o enlaces de acción.
- **Titulares en un solo tono:** Un H1 o H2 nunca lleva palabras sueltas de otro color. Prohibido el relleno (`"Potencia tu..."`, `"Descubre..."`, `"Accede a..."`).
- **Fecha y hora:** Se separan con coma, nunca con guion: `14:30, 03/12/2026`.
- **Copy humano de Guatemala:** Precios en Quetzales, referencias locales reales y cero clichés de IA. Tampoco el punto medio como separador.

## Flujo de Entrega
- Antes de cerrar cualquier tarea, actualiza el menú global de `"Ver otras demos"` si se creó una ruta nueva, verifica que `npm run build` compile sin errores, haz `commit` limpio y `git push`.
