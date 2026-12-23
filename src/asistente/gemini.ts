import { SOBRE_JZET } from "./conocimiento";

const API = "https://generativelanguage.googleapis.com/v1beta";

export type Foto = { id?: string; tipo: string; datos: string };
export type Fuente = { titulo: string; url: string };
export type Mensaje = {
  autor: "yo" | "ia";
  texto: string;
  foto?: Foto;
  fuentes?: Fuente[];
  sugerencias?: string;
  modelo?: string;
  conInternet?: boolean;
};

type Modelo = { name: string; supportedGenerationMethods?: string[] };
type Metadatos = {
  groundingChunks?: { web?: { uri: string; title?: string } }[];
  searchEntryPoint?: { renderedContent?: string };
};
type Respuesta = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    groundingMetadata?: Metadatos;
  }[];
};

class ErrorDeApi extends Error {
  estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

const ESPERA_RAPIDA = 12_000;
const ESPERA_A_FONDO = 30_000;
const PAUSA_POR_SATURACION = 5 * 60_000;
const sinBusqueda = new Set<string>();
const saturadoHasta = new Map<string, number>();

async function pedir(ruta: string, clave: string, cuerpo?: unknown, senal?: AbortSignal) {
  const respuesta = await fetch(`${API}/${ruta}`, {
    method: cuerpo ? "POST" : "GET",
    headers: { "x-goog-api-key": clave, "Content-Type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: senal,
  });
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => ({}));
    throw new ErrorDeApi(respuesta.status, datos?.error?.message ?? `Error ${respuesta.status}`);
  }
  return respuesta;
}

async function responderPorPartes(modelo: string, clave: string, cuerpo: unknown, espera: number, alEscribir: (texto: string) => void) {
  const control = new AbortController();
  let reloj = setTimeout(() => control.abort(), espera);
  let texto = "";
  let meta: Metadatos | undefined;
  try {
    const respuesta = await pedir(`models/${modelo}:streamGenerateContent?alt=sse`, clave, cuerpo, control.signal);
    const lector = respuesta.body!.pipeThrough(new TextDecoderStream()).getReader();
    let pendiente = "";
    for (;;) {
      const { value, done } = await lector.read();
      if (done) break;
      clearTimeout(reloj);
      reloj = setTimeout(() => control.abort(), ESPERA_A_FONDO);
      const lineas = (pendiente + value).split("\n");
      pendiente = lineas.pop()!;
      for (const linea of lineas) {
        if (!linea.startsWith("data:")) continue;
        const candidato = (JSON.parse(linea.slice(5)) as Respuesta).candidates?.[0];
        meta = candidato?.groundingMetadata ?? meta;
        const nuevo = candidato?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
        if (nuevo) {
          texto += nuevo;
          alEscribir(texto);
        }
      }
    }
  } catch (error) {
    if (control.signal.aborted) throw new Error("Google tardó demasiado en responder. Vuelve a intentar.");
    throw error;
  } finally {
    clearTimeout(reloj);
  }
  return { texto: texto.trim(), meta };
}

const version = (nombre: string) => Number(/gemini-(\d+(\.\d+)?)/.exec(nombre)?.[1] ?? 0);
const penalizacion = (nombre: string) => (nombre.includes("preview") ? 2 : 0) + (nombre.includes("lite") ? 1 : 0);

export async function listarModelos(clave: string) {
  const respuesta = await pedir("models?pageSize=1000", clave);
  const { models = [] } = (await respuesta.json()) as { models?: Modelo[] };
  return models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace("models/", ""))
    .filter((n) => n.startsWith("gemini") && n.includes("flash") && !/image|tts|live|audio|embed|robotics|computer|latest/.test(n))
    .sort((a, b) => penalizacion(a) - penalizacion(b) || version(b) - version(a));
}

function instrucciones(propias: string) {
  return [
    SOBRE_JZET,
    "Ayudas con cualquier tema, no solo del negocio. Responde en español de Guatemala, claro y directo.",
    "Los precios van en quetzales (Q) salvo que se pida otra moneda.",
    "Escribe las matemáticas en texto plano con símbolos Unicode, sin LaTeX.",
    "Si no sabes algo o no puedes confirmarlo, dilo.",
    `Hoy es ${new Date().toLocaleDateString("es-GT", { dateStyle: "full" })}.`,
    propias,
  ]
    .filter(Boolean)
    .join("\n");
}

function contenidos(historial: Mensaje[]) {
  const recientes = historial.slice(-16);
  const desde = recientes.findIndex((m) => m.autor === "yo");
  return recientes.slice(desde).map((m) => ({
    role: m.autor === "yo" ? "user" : "model",
    parts: [
      ...(m.foto?.datos ? [{ inlineData: { mimeType: m.foto.tipo, data: m.foto.datos } }] : []),
      { text: m.texto },
    ],
  }));
}

// Palabras que delatan una pregunta sobre actualidad; los límites usan \p{L} porque \b falla con tildes.
const PIDE_ACTUALIDAD =
  /(?<!\p{L})(hoy|actual(es|mente|idad)?|noticias?|últim[oa]s?|reciente(s|mente)?|este (año|mes)|20(2[5-9]|3\d)|clima|tipo de cambio|dólar|gasolina|quién (ganó|gana|es el|es la)|busca(me)?|internet|investiga)(?!\p{L})/iu;

export const necesitaInternet = (texto: string) => PIDE_ACTUALIDAD.test(texto);

type Consulta = {
  clave: string;
  modelos: string[];
  historial: Mensaje[];
  aFondo: boolean;
  propias: string;
  alEscribir: (texto: string) => void;
};

export async function preguntar({ clave, modelos, historial, aFondo, propias, alEscribir }: Consulta): Promise<Mensaje> {
  // La búsqueda de Google no está en el plan gratis de todos los modelos: se prueban varios y al final se responde sin ella.
  const conBusqueda = [...modelos.slice(0, 2), ...modelos.filter((m) => version(m) < 3).slice(0, 2)];
  const buscar = necesitaInternet(historial.at(-1)?.texto ?? "");
  const ligeros = modelos.filter((m) => m.includes("lite"));
  const completos = modelos.filter((m) => !m.includes("lite"));
  const enOrden = aFondo ? [...completos.slice(0, 3), ...ligeros.slice(0, 2)] : [...ligeros.slice(0, 2), ...completos.slice(0, 3)];
  const libres = enOrden.filter((m) => (saturadoHasta.get(m) ?? 0) < Date.now());
  const intentos = [
    ...(buscar ? [...new Set(conBusqueda)].filter((m) => !sinBusqueda.has(m)).map((modelo) => ({ modelo, internet: true })) : []),
    ...(libres.length ? libres : enOrden).map((modelo) => ({ modelo, internet: false })),
  ];
  let ultimo: unknown = new Error("Tu clave no tiene modelos disponibles.");

  for (const { modelo, internet } of intentos) {
    try {
      const { texto, meta } = await responderPorPartes(
        modelo,
        clave,
        {
          systemInstruction: { parts: [{ text: instrucciones(propias) }] },
          contents: contenidos(historial),
          ...(internet ? { tools: [{ google_search: {} }] } : {}),
        },
        aFondo || internet ? ESPERA_A_FONDO : ESPERA_RAPIDA,
        alEscribir,
      );
      if (!texto) throw new Error("No llegó respuesta. Prueba a preguntarlo de otra forma.");
      return {
        autor: "ia",
        texto,
        modelo,
        conInternet: buscar ? internet : undefined,
        fuentes: meta?.groundingChunks?.flatMap((c) => (c.web ? [{ titulo: c.web.title ?? c.web.uri, url: c.web.uri }] : [])),
        sugerencias: meta?.searchEntryPoint?.renderedContent,
      };
    } catch (error) {
      if (error instanceof ErrorDeApi && (error.estado === 401 || /api key/i.test(error.message))) throw error;
      if (internet && error instanceof ErrorDeApi && [400, 403, 429].includes(error.estado)) sinBusqueda.add(modelo);
      if (!(error instanceof ErrorDeApi) || error.estado >= 500 || error.estado === 429) saturadoHasta.set(modelo, Date.now() + PAUSA_POR_SATURACION);
      ultimo = error;
    }
  }
  if (ultimo instanceof ErrorDeApi && ultimo.estado === 429) {
    throw new Error("Llegaste al límite gratis. Espera un minuto o vuelve a intentar mañana.");
  }
  if (ultimo instanceof ErrorDeApi && ultimo.estado >= 500) {
    throw new Error("Google está saturado en este momento. Espera un minuto y vuelve a enviar.");
  }
  throw ultimo;
}

export async function prepararFoto(archivo: File): Promise<Foto> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return { tipo: "image/jpeg", datos: lienzo.toDataURL("image/jpeg", 0.85).split(",")[1] };
}
