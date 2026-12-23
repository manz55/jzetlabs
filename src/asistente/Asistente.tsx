import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu } from "lucide-react";
import Ajustes, { type Cuenta, type Tema } from "./Ajustes";
import Chat from "./Chat";
import { useChats } from "./chats";
import Cotizacion from "./Cotizacion";
import Demos from "./Demos";
import Datos, { nuevoDato, type Dato } from "./Datos";
import Fotos from "./Fotos";
import { useGuardado } from "./guardado";
import Lateral, { VISTAS, type Vista } from "./Lateral";

const consultaOscuro = matchMedia("(prefers-color-scheme: dark)");

function seguirSistema(avisar: () => void) {
  consultaOscuro.addEventListener("change", avisar);
  return () => consultaOscuro.removeEventListener("change", avisar);
}

export default function Asistente() {
  const [cuenta, setCuenta] = useGuardado<Cuenta>("asistente.cuenta.v1", { clave: "", modelos: [], propias: "" });
  const [datos, setDatos] = useGuardado<Dato[]>("asistente.datos.v1", []);
  const [tema, setTema] = useGuardado<Tema>("asistente.tema.v1", "auto");
  const [vista, setVista] = useState<Vista>(cuenta.clave ? "chat" : "ajustes");
  const [menu, setMenu] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const chats = useChats();
  const sistemaOscuro = useSyncExternalStore(seguirSistema, () => consultaOscuro.matches);
  const oscuro = tema === "oscuro" || (tema === "auto" && sistemaOscuro);

  useEffect(() => {
    document.documentElement.classList.toggle("oscuro", oscuro);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", oscuro ? "#1c1714" : "#fff8f1");
  }, [oscuro]);

  const ir = (destino: Vista) => {
    setVista(destino);
    setMenu(false);
  };
  const abrirChat = (id: string) => {
    if (!ocupado) chats.abrir(id);
    ir("chat");
  };

  const propias = [
    cuenta.nombre && `La persona con la que hablas se llama ${cuenta.nombre}.`,
    cuenta.sobre && `Sobre nosotros:\n${cuenta.sobre}`,
    cuenta.propias,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="asistente">
      <Lateral
        abierta={menu}
        vista={vista}
        chats={chats.lista}
        activo={chats.actual.id}
        ocupado={ocupado}
        oscuro={oscuro}
        alCerrar={() => setMenu(false)}
        alIr={ir}
        alCrear={() => {
          chats.crear();
          ir("chat");
        }}
        alAbrir={abrirChat}
        alBorrar={chats.borrar}
        alCambiarTema={() => setTema(oscuro ? "claro" : "oscuro")}
      />

      <main>
        <header className="barra">
          <button type="button" aria-label="Abrir menú" onClick={() => setMenu(true)}><Menu size={22} /></button>
          <strong>{VISTAS.find((v) => v.id === vista)?.nombre}</strong>
        </header>

        {cuenta.clave ? (
          <Chat
            key={chats.actual.id}
            visible={vista === "chat"}
            clave={cuenta.clave}
            modelos={cuenta.modelos}
            propias={propias}
            nombre={cuenta.nombre}
            chat={chats.actual}
            alGuardar={chats.guardarMensajes}
            alOcupar={setOcupado}
            alAnotar={(texto) => setDatos((previos) => [nuevoDato(texto), ...previos])}
          />
        ) : (
          vista === "chat" && <p className="vacio">Conecta tu clave gratis en Ajustes para empezar a preguntar.</p>
        )}
        {vista === "cotizacion" && <Cotizacion />}
        {vista === "demos" && <Demos />}
        {vista === "fotos" && <Fotos chats={chats.lista} alAbrir={abrirChat} />}
        {vista === "datos" && <Datos datos={datos} alCambiar={setDatos} />}
        {vista === "ajustes" && <Ajustes cuenta={cuenta} tema={tema} alGuardar={setCuenta} alElegirTema={setTema} alConectar={() => setVista("chat")} />}
      </main>
    </div>
  );
}
