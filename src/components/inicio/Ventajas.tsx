import { Code2, GitBranch, MapPin, Wallet } from "lucide-react";

const VENTAJAS = [
  {
    Icono: Code2,
    titulo: "Trato directo con quien programa",
    texto: "Habla directamente con Joshua Zet, quien diseña, programa y despliega su sistema. Sin teléfonos descompuestos con vendedores.",
    frente: "Frente a una agencia con intermediarios",
  },
  {
    Icono: Wallet,
    titulo: "Sin pagos eternos por usuario",
    texto: "Su sistema se construye sobre la lógica exacta de su empresa. Con pago único no hay mensualidad por usuario: cada usuario adicional se paga una sola vez y después del primer año solo se renueva el servidor.",
    frente: "Frente a un software con licencia mensual",
  },
  {
    Icono: MapPin,
    titulo: "Adaptado a Guatemala",
    texto: "Listo para operar en quetzales y dólares, con validaciones de DPI y NIT, reglas de IGSS y cuotas, y flujos por WhatsApp.",
    frente: "Frente a un programa pensado para otro país",
  },
  {
    Icono: GitBranch,
    titulo: "Entrega por etapas funcionales",
    texto: "Ve avances reales cada semana desde un enlace en vivo, antes del lanzamiento final.",
    frente: "Frente a esperar meses sin ver nada",
  },
];

export function Ventajas() {
  return (
    <section id="ingenieria" className="bg-[#F5F5F4]" aria-labelledby="ingenieria-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <h2 id="ingenieria-titulo" className="max-w-3xl text-[2rem] font-bold leading-tight sm:text-[2.75rem]">
          Por qué las empresas trabajan con Jzet Labs
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {VENTAJAS.map(({ Icono, titulo, texto, frente }) => (
            <li key={titulo} className="flex min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <span aria-hidden className="grid h-12 w-12 place-items-center rounded-xl bg-[#18181B] text-white">
                <Icono size={22} />
              </span>
              <h3 className="mt-5 text-[1.4rem] font-bold">{titulo}</h3>
              <p className="mt-3 text-zinc-600">{texto}</p>
              <p className="mt-auto pt-5 text-[0.82rem] font-bold text-[#C2410C]">{frente}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
