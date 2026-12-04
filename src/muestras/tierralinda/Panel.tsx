import { useState } from "react";
import { Check, Copy, Inbox, Plus, Wallet } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "@/demos/panel";
import Agenda from "./Agenda";
import Pagos from "./Pagos";
import Instalaciones from "./Instalaciones";
import Solicitudes from "./Solicitudes";
import { HOY, OCUPADAS, falta, pagado, quetzales, saldo, textoPublicacion, type Jardin } from "./datos";

const TEMA = { tinta: "#1B2620", linea: "#ECE7DE", fondo: "#FFFFFF", radio: "0.9rem" };
const DIAS_VISTA = 90;

type IdModulo = "calendario" | "pagos" | "instalaciones" | "solicitudes";

export default function Panel({ jardin }: { jardin: Jardin }) {
  const [modulo, setModulo] = useState<IdModulo>("calendario");
  const [bloqueando, setBloqueando] = useState(false);
  const [copia, setCopia] = useState({ texto: "", fallo: false });
  const libres = jardin.con("libre");
  const publicacion = textoPublicacion(libres);
  const copiada = copia.texto === publicacion && !copia.fallo;
  const limite = new Date(Date.parse(HOY) + DIAS_VISTA * 86400000).toISOString().slice(0, 10);
  const porCobrar = jardin.eventos.reduce((suma, e) => suma + saldo(e), 0);
  const cobrado = jardin.eventos.reduce((suma, e) => suma + pagado(e), 0);
  const estimado = jardin.pendientes.reduce((suma, s) => suma + s.monto, 0);

  const abrir = (id: IdModulo) => {
    setModulo(id);
    mostrarModulos();
  };
  const copiar = () => {
    navigator.clipboard.writeText(publicacion).then(
      () => setCopia({ texto: publicacion, fallo: false }),
      () => setCopia({ texto: publicacion, fallo: true }),
    );
  };

  return (
    <main className="tl-seccion tl-panel">
      <h1>Panel del Dueño</h1>
      <p className="tl-direccion">Fechas, anticipos, personal y cotizaciones de Tierra Linda.</p>

      <Kpis tema={TEMA} items={[
        { etiqueta: "Fechas libres en 90 días", valor: libres.filter((f) => f <= limite).length, nota: `En todo el calendario: ${libres.length}` },
        { etiqueta: "Fechas apartadas y reservadas", valor: jardin.con(...OCUPADAS).length, nota: `Apartadas: ${jardin.con("apartada").length}, reservadas: ${jardin.con("reservada").length}` },
        { etiqueta: "Saldo por cobrar", valor: quetzales(porCobrar), nota: `Ya cobrado: ${quetzales(cobrado)}` },
        { etiqueta: "Cotizaciones por responder", valor: jardin.pendientes.length, nota: `Monto estimado: ${quetzales(estimado)}` },
      ]} />

      <Atajos tema={TEMA} items={[
        { texto: copiada ? "Lista copiada" : "Copiar lista para Facebook", Icono: copiada ? Check : Copy, alTocar: () => { copiar(); abrir("calendario"); } },
        { texto: "Registrar un abono", Icono: Wallet, alTocar: () => abrir("pagos") },
        { texto: "Bloquear fecha manual", Icono: Plus, alTocar: () => { setBloqueando(true); abrir("calendario"); } },
        { texto: "Responder cotizaciones", Icono: Inbox, alTocar: () => abrir("solicitudes") },
      ]} />

      <Modulos<IdModulo> tema={TEMA} actual={modulo} alCambiar={setModulo} items={[
        { id: "calendario", nombre: "Calendario y Facebook" },
        { id: "pagos", nombre: "Control de Pagos y Anticipos", cuenta: jardin.eventos.filter((e) => falta(e) > 0).length },
        { id: "instalaciones", nombre: "Instalaciones y Empleados" },
        { id: "solicitudes", nombre: "Solicitudes de Cotización", cuenta: jardin.pendientes.length },
      ]} />

      {modulo === "calendario" && <Agenda jardin={jardin} publicacion={publicacion} copia={copia} alCopiar={copiar} bloqueando={bloqueando} alBloquear={setBloqueando} />}
      {modulo === "pagos" && <Pagos jardin={jardin} />}
      {modulo === "instalaciones" && <Instalaciones jardin={jardin} />}
      {modulo === "solicitudes" && <Solicitudes jardin={jardin} alVerPagos={() => abrir("pagos")} />}
    </main>
  );
}
