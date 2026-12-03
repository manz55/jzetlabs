import { useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { CABINAS, ESPECIALISTAS, EXPERIENCIAS, HORAS, PRODUCTOS, diaCorto, experiencia, hoyIso, momento, producto, proximasFechas, tonoDe, type ExperienciaId } from "./datos";
import { Pildoras } from "./Comunes";
import type { Controles } from "./estado";

type Props = { abierto: boolean; ambar: Controles; alCerrar: () => void };

export function NuevaCita({ abierto, alCrear, ...resto }: Props & { alCrear: () => void }) {
  return (
    <Modal abierto={abierto} alCerrar={resto.alCerrar} titulo="Nueva cita en salón">
      {abierto && <FormularioCita {...resto} alCrear={alCrear} />}
    </Modal>
  );
}

function FormularioCita({ ambar, alCerrar, alCrear }: Omit<Props, "abierto"> & { alCrear: () => void }) {
  const fechas = [hoyIso(), ...proximasFechas()];
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [experienciaId, setExperiencia] = useState<ExperienciaId>("social");
  const [dia, setDia] = useState(fechas[0]);
  const [horaCita, setHora] = useState("");
  const [cabina, setCabina] = useState(CABINAS[0]);
  const [especialista, setEspecialista] = useState(ESPECIALISTAS[0]);
  const [error, setError] = useState("");
  const turno = { fecha: dia, horaCita, cabina, especialista };
  const ocupado = horaCita !== "" && ambar.choque(turno);

  const crear = (e: FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 3) return setError("Escribe el nombre de la clienta.");
    if (whatsapp.replace(/\D/g, "").length !== 8) return setError("El WhatsApp debe tener 8 dígitos.");
    if (!horaCita) return setError("Elige una hora.");
    if (!ambar.crearCita({ nombre: nombre.trim(), whatsapp, experienciaId, ...turno })) return setError("Ese turno ya está ocupado.");
    alCerrar();
    alCrear();
  };

  return (
    <form onSubmit={crear} noValidate className="grid gap-4 px-6 py-8 sm:px-9">
      <h2 className="am-h3 pr-10">Nueva cita en salón</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="am-campo">
          Clienta
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre y apellido" />
        </label>
        <label className="am-campo">
          WhatsApp
          <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/[^\d ]/g, ""))} inputMode="tel" maxLength={9} placeholder="5555 5555" />
        </label>
      </div>
      <p className="am-rotulo">Servicio</p>
      <Pildoras nombre="Servicio" opciones={EXPERIENCIAS.map((x) => x.id)} actual={experienciaId} alElegir={setExperiencia} rotulo={(id) => experiencia(id).nombre} />
      <p className="am-rotulo">Fecha y hora</p>
      <Pildoras nombre="Fecha" opciones={fechas} actual={dia} alElegir={setDia} rotulo={diaCorto} />
      <Pildoras nombre="Hora" opciones={HORAS} actual={horaCita} alElegir={setHora} />
      <p className="am-rotulo">Cabina</p>
      <Pildoras nombre="Cabina" opciones={CABINAS} actual={cabina} alElegir={setCabina} />
      <p className="am-rotulo">Especialista</p>
      <Pildoras nombre="Especialista" opciones={ESPECIALISTAS} actual={especialista} alElegir={setEspecialista} />
      {(error || ocupado) && (
        <p role="alert" className="am-stock am-stock-bajo">
          {ocupado ? "Esa cabina o especialista ya tiene cita a esa hora." : error}
        </p>
      )}
      <button type="submit" disabled={ocupado} className="am-boton am-boton-grande">
        {horaCita ? `Agendar ${momento(horaCita, dia)}` : "Agendar cita"}
      </button>
    </form>
  );
}

export function IngresoStock({ abierto, alIngresar, ...resto }: Props & { alIngresar: () => void }) {
  return (
    <Modal abierto={abierto} alCerrar={resto.alCerrar} titulo="Registrar ingreso de stock">
      {abierto && <FormularioStock {...resto} alIngresar={alIngresar} />}
    </Modal>
  );
}

function FormularioStock({ ambar, alCerrar, alIngresar }: Omit<Props, "abierto"> & { alIngresar: () => void }) {
  const [productoId, setProducto] = useState(PRODUCTOS[0].id);
  const [tonoId, setTono] = useState(PRODUCTOS[0].tonos[0].id);
  const [cantidad, setCantidad] = useState("12");
  const unidades = Number(cantidad);

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    if (!unidades) return;
    ambar.ajustarStock(productoId, tonoId, unidades);
    alCerrar();
    alIngresar();
  };

  return (
    <form onSubmit={guardar} noValidate className="grid gap-4 px-6 py-8 sm:px-9">
      <h2 className="am-h3 pr-10">Registrar ingreso de stock</h2>
      <p className="am-rotulo">Producto</p>
      <Pildoras
        nombre="Producto"
        opciones={PRODUCTOS.map((p) => p.id)}
        actual={productoId}
        alElegir={(id) => {
          setProducto(id);
          setTono(producto(id).tonos[0].id);
        }}
        rotulo={(id) => producto(id).nombre}
      />
      <p className="am-rotulo">Tono</p>
      <Pildoras nombre="Tono" opciones={producto(productoId).tonos.map((t) => t.id)} actual={tonoId} alElegir={setTono} rotulo={(id) => tonoDe(productoId, id).nombre} />
      <label className="am-campo">
        Unidades que ingresan
        <input value={cantidad} onChange={(e) => setCantidad(e.target.value.replace(/\D/g, ""))} inputMode="numeric" maxLength={3} />
      </label>
      <p className="text-[0.9rem]">
        Hay {ambar.existencias(productoId, tonoId)}, quedarán <b className="text-[#1C1917]">{ambar.existencias(productoId, tonoId) + unidades}</b>.
      </p>
      <button type="submit" disabled={!unidades} className="am-boton am-boton-grande">
        Registrar ingreso
      </button>
    </form>
  );
}
