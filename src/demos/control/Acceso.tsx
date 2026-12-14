import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { EMPRESA } from "./catalogo";
import { Inicial } from "./Piezas";
import type { Rol, Usuario } from "./tipos";

const TEXTOS: Record<Rol, { titulo: string; detalle: string }> = {
  tecnico: {
    titulo: "Acceso del personal técnico",
    detalle: "Seleccione su usuario e ingrese su PIN para marcar entrada, registrar su actividad y cerrar la jornada.",
  },
  admin: {
    titulo: "Acceso de administración",
    detalle: "Seleccione su usuario e ingrese su PIN para ver al personal en vivo, la flota y las alertas.",
  },
};

export function Acceso({ rol, usuarios, etiquetas, alEntrar }: { rol: Rol; usuarios: readonly Usuario[]; etiquetas: Record<string, string>; alEntrar: (id: string) => void }) {
  const [elegido, setElegido] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const listo = elegido !== null && pin.length === 4;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14" aria-labelledby="titulo-acceso">
      <div className="rn-tarjeta rn-entra p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[0.72rem] font-bold text-slate-600">
          <ShieldCheck size={14} strokeWidth={1.5} aria-hidden />
          {EMPRESA}
        </span>
        <h1 id="titulo-acceso" className="mt-4 text-[1.7rem] font-extrabold leading-tight sm:text-[2rem]">
          {TEXTOS[rol].titulo}
        </h1>
        <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-slate-600">{TEXTOS[rol].detalle}</p>

        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (listo) alEntrar(elegido);
          }}
        >
          <fieldset>
            <legend className="rn-etiqueta">1. Seleccione su usuario</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {usuarios.map((u) => {
                const activo = elegido === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setElegido(u.id)}
                    className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${activo ? "border-[#0E1A2B] bg-[#0E1A2B] text-white" : "border-slate-200 bg-white hover:border-slate-400"}`}
                  >
                    <span className={activo ? "rounded-full ring-2 ring-white/60" : ""}>
                      <Inicial nombre={u.nombre} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9rem] font-bold">{u.nombre}</span>
                      <span className={`block truncate text-[0.76rem] ${activo ? "text-slate-300" : "text-slate-500"}`}>{u.puesto}</span>
                    </span>
                    {etiquetas[u.id] && <span className={`rn-chip shrink-0 ${activo ? "bg-white/20 text-white" : "rn-ok"}`}>{etiquetas[u.id]}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,16rem)_auto] sm:items-end">
            <div>
              <label htmlFor="pin" className="rn-etiqueta">
                2. PIN de 4 dígitos
              </label>
              <div className="relative">
                <KeyRound size={17} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  disabled={elegido === null}
                  placeholder="••••"
                  className="rn-campo !pl-10 tracking-[0.5em] disabled:bg-slate-50"
                />
              </div>
            </div>
            <button type="submit" disabled={!listo} className="rn-boton rn-primario">
              Ingresar
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
