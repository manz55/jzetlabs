import { useEffect, useRef, useState, type FormEvent } from "react";
import { fecha, hoyIso, sumarDias } from "./datos";
import { Pildoras } from "./Comunes";
import type { Controles, Promo } from "./estado";

const VIGENCIAS = ["7", "15", "30"] as const;
const FILTROS = ["Todos", "Activos", "En pausa"] as const;

export default function AdminPromos({ ambar, enfocar }: { ambar: Controles; enfocar: boolean }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Todos");
  const [titulo, setTitulo] = useState("");
  const [detalle, setDetalle] = useState("");
  const [codigo, setCodigo] = useState("");
  const [dias, setDias] = useState<(typeof VIGENCIAS)[number]>("15");
  const [mensaje, setMensaje] = useState({ texto: "", error: false });
  const primero = useRef<HTMLInputElement>(null);
  const hoy = hoyIso();
  const promos = ambar.promos.filter((p) => filtro === "Todos" || p.activa === (filtro === "Activos"));
  const estado = (p: Promo) => (p.vence < hoy ? "Vencido" : p.activa ? "Activo" : "En pausa");

  useEffect(() => {
    if (enfocar) primero.current?.focus({ preventScroll: true });
  }, [enfocar]);

  const crear = (e: FormEvent) => {
    e.preventDefault();
    const fallo = (texto: string) => setMensaje({ texto, error: true });
    if (titulo.trim().length < 5) return fallo("Escribe el beneficio.");
    if (codigo.length < 4) return fallo("El código necesita al menos 4 letras o números.");
    if (!ambar.crearPromo({ titulo: titulo.trim(), detalle: detalle.trim(), codigo, vence: sumarDias(hoy, Number(dias)) })) return fallo("Ese código ya existe.");
    setMensaje({ texto: `${codigo} ya aparece en Mi Perfil.`, error: false });
    setTitulo("");
    setDetalle("");
    setCodigo("");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      <section className="am-tarjeta min-w-0 p-5 sm:p-6 xl:col-span-8" aria-label="Códigos publicados">
        <h2 className="am-h3 mb-3">Códigos publicados</h2>
        <Pildoras nombre="Filtrar códigos" opciones={FILTROS} actual={filtro} alElegir={setFiltro} />
        <div className="am-tabla-caja mt-4">
          <table className="am-tabla">
            <thead>
              <tr>
                <th>Código y beneficio</th>
                <th className="hidden sm:table-cell">Vence</th>
                <th className="!text-right">Estado</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id}>
                  <td>
                    <b className="block text-[#1C1917]">{p.codigo}</b>
                    <span className="block text-[0.84rem]">{p.titulo}</span>
                    <span className="block text-[0.78rem] sm:hidden">Vence el {fecha(p.vence)}</span>
                  </td>
                  <td className="hidden sm:table-cell">{fecha(p.vence)}</td>
                  <td>
                    <div className="flex flex-col items-end gap-1">
                      <button type="button" role="switch" aria-checked={p.activa} aria-label={`Código ${p.codigo}`} onClick={() => ambar.alternarPromo(p.id)} className="am-interruptor">
                        <span />
                      </button>
                      <span className="text-[0.74rem] font-bold text-[#1C1917]">{estado(p)}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {!promos.length && (
                <tr>
                  <td colSpan={3} className="!py-8 text-center">
                    No hay códigos en esta lista.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <form onSubmit={crear} noValidate className="am-tarjeta grid min-w-0 gap-4 p-5 sm:p-6 xl:col-span-4">
        <h2 className="am-h3">Publicar beneficio</h2>
        <label className="am-campo">
          Beneficio
          <input ref={primero} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="20% en rubor este fin de semana" />
        </label>
        <label className="am-campo">
          Condición
          <input value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Al apartar desde tu perfil" />
        </label>
        <label className="am-campo">
          Código
          <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="RUBOR20" maxLength={14} />
        </label>
        <div>
          <p className="am-rotulo mb-2">Vigencia</p>
          <Pildoras nombre="Vigencia" opciones={VIGENCIAS} actual={dias} alElegir={setDias} rotulo={(v) => `${v} días`} />
        </div>
        {mensaje.texto && (
          <p role={mensaje.error ? "alert" : "status"} className={`am-stock ${mensaje.error ? "am-stock-bajo" : ""}`}>
            {mensaje.texto}
          </p>
        )}
        <button type="submit" className="am-boton">
          Publicar beneficio
        </button>
      </form>
    </div>
  );
}
