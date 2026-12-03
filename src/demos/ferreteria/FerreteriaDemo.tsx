import { useEffect, useState } from "react";
import { Clock, ShoppingCart, Truck } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import Bodega from "./Bodega";
import Calculadora from "./Calculadora";
import Catalogo, { type Filtro } from "./Catalogo";
import Contratistas from "./Contratistas";
import { TIENDA, esDeConstructora, fleteDe, lineasDe, porCobrar, qz, subtotalDe, type Pedido as Orden } from "./datos";
import { useFerreteria } from "./estado";
import { ESTILOS } from "./estilos";
import { Logo } from "./Marca";
import { NAV } from "./navegacion";
import Pedido from "./Pedido";
import { Cobertura, Empresas, Pie, Portada, SalaDeVentas } from "./Secciones";
import Selector, { VISTAS, vistaDelHash, type Vista } from "./Selector";

export default function FerreteriaDemo() {
  const controles = useFerreteria();
  const { carro, datos, existencias, pedidos } = controles.estado;
  const [vista, setVista] = useState(vistaDelHash);
  const [abierto, setAbierto] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>({ cat: "Todo", busca: "" });
  const lineas = lineasDe(carro, existencias);
  const total = subtotalDe(carro, existencias) + (lineas.length ? (fleteDe(datos) ?? 0) : 0);
  const enCatalogo = vista === "catalogo";

  useEffect(() => {
    const cambio = () => setVista(vistaDelHash());
    addEventListener("hashchange", cambio);
    addEventListener("popstate", cambio);
    return () => {
      removeEventListener("hashchange", cambio);
      removeEventListener("popstate", cambio);
    };
  }, []);

  useEffect(() => {
    const nombre = VISTAS.find((v) => v.id === vista)!.nombre;
    document.title = `${vista === "catalogo" ? TIENDA.nombre : `${nombre}, Industek`} | Demo de Jzet Labs`;
  }, [vista]);

  const ir = (destino: Vista, seccion?: string) => {
    history.pushState(null, "", VISTAS.find((v) => v.id === destino)!.hash || location.pathname);
    setVista(destino);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (seccion) requestAnimationFrame(() => document.getElementById(seccion)?.scrollIntoView({ behavior: "instant" }));
  };

  const buscar = (texto: string) => {
    setFiltro({ cat: "Todo", busca: texto });
    document.getElementById("catalogo")?.scrollIntoView();
  };

  const volverAPedir = (anterior: Orden) => {
    controles.repetir(anterior);
    setAbierto(true);
  };

  const contadores = {
    catalogo: { total: 0, detalle: "" },
    contratistas: { total: pedidos.filter((p) => esDeConstructora(p) && porCobrar(p)).length, detalle: "facturas por pagar" },
    bodega: { total: pedidos.filter((p) => p.estado !== "entregado").length, detalle: "pedidos pendientes" },
  };

  return (
    <div className="industek min-h-screen overflow-x-clip">
      <style>{ESTILOS}</style>
      <BandaDemos />
      <Selector actual={vista} contadores={contadores} ir={ir} />

      {enCatalogo && (
        <div className="border-b border-slate-200 bg-[#F8FAFC] text-[0.78rem] font-semibold">
          <div className="ik-ancho flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-2 sm:justify-between">
            <p className="flex items-center gap-1.5"><Truck size={14} aria-hidden className="text-[#C81E1E]" /> Despacho en 4 horas en Carretera a El Salvador</p>
            <p className="ik-gris hidden items-center gap-1.5 sm:flex"><Clock size={14} aria-hidden /> Lunes a viernes 7:00 a 17:30, Sábado 7:00 a 13:00</p>
          </div>
        </div>
      )}

      <header className="ik-oscuro sticky top-0 z-30 bg-[#0F172A] text-white">
        <div className="ik-ancho flex h-16 items-center justify-between gap-4">
          <button type="button" className="cursor-pointer text-left" aria-label="Grupo Ferretero Industek, ir al catálogo" onClick={() => ir("catalogo")}><Logo /></button>
          {enCatalogo ? (
            <>
              <nav className="hidden gap-6 text-[0.88rem] font-semibold text-slate-200 lg:flex">
                {NAV.map(([href, texto]) => <a key={href} href={href} className="py-2 hover:text-white hover:underline hover:underline-offset-8">{texto}</a>)}
              </nav>
              <button type="button" className="ik-btn ik-rojo shrink-0 whitespace-nowrap !min-h-11 !px-3.5" onClick={() => setAbierto(true)}>
                <ShoppingCart size={18} aria-hidden />
                <span className="hidden sm:inline">Mi pedido</span>
                <span className="sr-only sm:hidden">Mi pedido</span>
                {lineas.length > 0 && <span className="ik-num rounded bg-white px-1.5 py-0.5 text-[0.76rem] text-[#C81E1E]">{lineas.length}</span>}
              </button>
            </>
          ) : (
            <p className="truncate text-[0.86rem] font-semibold text-slate-300">
              <span className="sm:hidden">{VISTAS.find((v) => v.id === vista)!.corto}</span>
              <span className="hidden sm:inline">{VISTAS.find((v) => v.id === vista)!.nombre}</span>
            </p>
          )}
        </div>
      </header>

      <main>
        {enCatalogo && (
          <>
            <Portada buscar={buscar} />
            <Catalogo filtro={filtro} setFiltro={setFiltro} carro={carro} existencias={existencias} agregar={controles.agregar} />
            <Calculadora carro={carro} existencias={existencias} agregar={controles.agregarCalculo} verPedido={() => setAbierto(true)} />
            <Empresas verPortal={() => ir("contratistas")} />
            <Cobertura />
            <SalaDeVentas />
          </>
        )}
        {vista === "contratistas" && (
          <Contratistas pedidos={pedidos} enCarrito={lineas.length} volverAPedir={volverAPedir} verPedido={() => setAbierto(true)} irACatalogo={() => ir("catalogo", "catalogo")} />
        )}
        {vista === "bodega" && (
          <Bodega controles={controles} nuevoDeMostrador={() => { controles.cambiarDatos({ entrega: "tienda", nombre: "", nit: "", correo: "", pago: "Efectivo contra entrega" }); ir("catalogo", "catalogo"); }} />
        )}
      </main>
      {enCatalogo && <CierreJzet demo="ferretería" />}
      {enCatalogo && <Pie />}

      {enCatalogo && lineas.length > 0 && (
        <>
          <div className="h-[4.8rem] bg-[#0F172A] md:hidden" aria-hidden />
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-12px_30px_-18px_rgba(15,23,42,.45)] md:hidden">
            <p className="leading-tight">
              <span className="ik-gris block text-[0.76rem]">{lineas.length} {lineas.length === 1 ? "producto" : "productos"}</span>
              <span className="ik-num text-[1.25rem] font-bold">{qz(total)}</span>
            </p>
            <button type="button" className="ik-btn ik-rojo" onClick={() => setAbierto(true)}><ShoppingCart size={18} aria-hidden /> Ver pedido</button>
          </div>
        </>
      )}

      <Pedido
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        carro={carro}
        existencias={existencias}
        pedidos={pedidos}
        enviar={controles.enviar}
        verBodega={() => ir("bodega")}
        poner={controles.poner}
        datos={datos}
        cambiar={controles.cambiarDatos}
        vaciar={controles.vaciar}
      />
    </div>
  );
}
