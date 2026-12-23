import { FileText, Images, LayoutGrid, MessageCircle, Moon, NotebookPen, Plus, Settings, Sun, Trash2 } from "lucide-react";
import { tituloDe, type Conversacion } from "./chats";

export const VISTAS = [
  { id: "chat", nombre: "Chat", Icono: MessageCircle },
  { id: "cotizacion", nombre: "Cotización", Icono: FileText },
  { id: "demos", nombre: "Demos", Icono: LayoutGrid },
  { id: "fotos", nombre: "Mis fotos", Icono: Images },
  { id: "datos", nombre: "Datos importantes", Icono: NotebookPen },
  { id: "ajustes", nombre: "Ajustes", Icono: Settings },
] as const;

export type Vista = (typeof VISTAS)[number]["id"];

type Props = {
  abierta: boolean;
  vista: Vista;
  chats: Conversacion[];
  activo: string;
  ocupado: boolean;
  oscuro: boolean;
  alCerrar: () => void;
  alIr: (vista: Vista) => void;
  alCrear: () => void;
  alAbrir: (id: string) => void;
  alBorrar: (id: string) => void;
  alCambiarTema: () => void;
};

export default function Lateral({ abierta, vista, chats, activo, ocupado, oscuro, alCerrar, alIr, alCrear, alAbrir, alBorrar, alCambiarTema }: Props) {
  return (
    <>
      {abierta && <div className="velo" onClick={alCerrar} />}
      <aside className={abierta ? "lateral abierta" : "lateral"}>
        <div className="marca">
          <img src="/favicon.svg" alt="" />
          <span>Jzet Labs</span>
        </div>
        <button type="button" className="principal" onClick={alCrear} disabled={ocupado}>
          <Plus size={18} /> Chat nuevo
        </button>
        <nav>
          {VISTAS.map(({ id, nombre, Icono }) => (
            <button key={id} type="button" aria-current={vista === id ? "page" : undefined} onClick={() => alIr(id)}>
              <Icono size={18} strokeWidth={1.75} /> {nombre}
            </button>
          ))}
        </nav>
        <p className="rotulo">Chats</p>
        <ul>
          {chats.filter((c) => c.mensajes.length).map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === activo} onClick={() => alAbrir(c.id)} disabled={ocupado}>
                <span>{tituloDe(c)}</span>
              </button>
              <button type="button" aria-label="Borrar chat" onClick={() => confirm("¿Borrar este chat y sus fotos?") && alBorrar(c.id)} disabled={ocupado}>
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="tema" onClick={alCambiarTema}>
          {oscuro ? <Sun size={18} /> : <Moon size={18} />} {oscuro ? "Modo claro" : "Modo oscuro"}
        </button>
      </aside>
    </>
  );
}
