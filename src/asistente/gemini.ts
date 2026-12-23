const API = "https://generativelanguage.googleapis.com/v1beta";

export type Foto = { tipo: string; datos: string };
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
type Respuesta = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    groundingMetadata?: {
      groundingChunks?: { web?: { uri: string; title?: string } }[];
      searchEntryPoint?: { renderedContent?: string };
    };
  }[];
};

class ErrorDeApi extends Error {
  estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

async function pedir<T>(ruta: string, clave: string, cuerpo?: unknown): Promise<T> {
  const respuesta = await fetch(`${API}/${ruta}`, {
    method: cuerpo ? "POST" : "GET",
    headers: { "x-goog-api-key": clave, "Content-Type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new ErrorDeApi(respuesta.status, datos?.error?.message ?? `Error ${respuesta.status}`);
  return datos as T;
}

const version = (nombre: string) => Number(/gemini-(\d+(\.\d+)?)/.exec(nombre)?.[1] ?? 0);
const penalizacion = (nombre: string) => (nombre.includes("preview") ? 2 : 0) + (nombre.includes("lite") ? 1 : 0);

export async function listarModelos(clave: string) {
  const { models = [] } = await pedir<{ models?: Modelo[] }>("models?pageSize=1000", clave);
  return models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace("models/", ""))
    .filter((n) => n.startsWith("gemini") && n.includes("flash") && !/image|tts|live|audio|embed|robotics|computer|latest/.test(n))
    .sort((a, b) => penalizacion(a) - penalizacion(b) || version(b) - version(a));
}

function instrucciones(propias: string) {
  return [
    "Eres un asistente personal en español de Guatemala. Responde claro y directo.",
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
      ...(m.foto ? [{ inlineData: { mimeType: m.foto.tipo, data: m.foto.datos } }] : []),
      { text: m.texto },
    ],
  }));
}

type Consulta = {
  clave: string;
  modelos: string[];
  historial: Mensaje[];
  buscar: boolean;
  propias: string;
};

export async function preguntar({ clave, modelos, historial, buscar, propias }: Consulta): Promise<Mensaje> {
  // La búsqueda de Google no está en el plan gratis de todos los modelos: se prueban varios y al final se responde sin ella.
  const conBusqueda = [...modelos.slice(0, 2), ...modelos.filter((m) => version(m) < 3).slice(0, 2)];
  const intentos = [
    ...(buscar ? [...new Set(conBusqueda)].map((modelo) => ({ modelo, internet: true })) : []),
    ...modelos.slice(0, 4).map((modelo) => ({ modelo, internet: false })),
  ];
  let ultimo: unknown = new Error("Tu clave no tiene modelos disponibles.");

  for (const { modelo, internet } of intentos) {
    try {
      const datos = await pedir<Respuesta>(`models/${modelo}:generateContent`, clave, {
        systemInstruction: { parts: [{ text: instrucciones(propias) }] },
        contents: contenidos(historial),
        ...(internet ? { tools: [{ google_search: {} }] } : {}),
      });
      const candidato = datos.candidates?.[0];
      const texto = candidato?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();
      if (!texto) throw new Error("No llegó respuesta. Prueba a preguntarlo de otra forma.");
      const meta = candidato?.groundingMetadata;
      return {
        autor: "ia",
        texto,
        modelo,
        conInternet: internet,
        fuentes: meta?.groundingChunks?.flatMap((c) => (c.web ? [{ titulo: c.web.title ?? c.web.uri, url: c.web.uri }] : [])),
        sugerencias: meta?.searchEntryPoint?.renderedContent,
      };
    } catch (error) {
      if (error instanceof ErrorDeApi && (error.estado === 401 || /api key/i.test(error.message))) throw error;
      ultimo = error;
    }
  }
  if (ultimo instanceof ErrorDeApi && ultimo.estado === 429) {
    throw new Error("Llegaste al límite gratis. Espera un minuto o vuelve a intentar mañana.");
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
