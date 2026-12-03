import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import { irA, useVista } from "./animar";
import { CatalogoView } from "./CatalogoView";
import { LETRAS, SECCIONES, TEMA, calcularLineas, useDistribuidora } from "./datos";
import { PanelBodega } from "./PanelBodega";
import { Nav, Pie, type Vista } from "./Piezas";
import { PortalTiendas } from "./PortalTiendas";

const leerVistaDeHash = (): Vista => {
  if (["#portal", "#tiendas", "#piloto"].includes(location.hash)) return "portal";
  if (["#bodega", "#oficina", "#panel"].includes(location.hash)) return "bodega";
  return "catalogo";
};

const seccionDeHash = () => SECCIONES.find((s) => `#${s.id}` === location.hash)?.id ?? "";

const TITULOS: Record<Vista, string> = {
  catalogo: "Distribuidora El Progreso | Demo de Jzet Labs",
  portal: "Portal de Tiendas, Distribuidora El Progreso",
  bodega: "Panel Bodega y Rutas, Distribuidora El Progreso",
};

export default function DistribuidoraDemo() {
  const store = useDistribuidora();
  const [vista, setVista] = useState<Vista>(leerVistaDeHash);
  const [carrito, setCarrito] = useState<Record<string, number>>({});
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [comercioPortalId, setComercioPortalId] = useState("la-bendicion");
  const mainRef = useRef<HTMLElement>(null);
  const seccionPendiente = useRef(seccionDeHash());

  useVista(mainRef, vista);

  useLayoutEffect(() => {
    if (document.querySelector(`link[href="${LETRAS}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = LETRAS;
    document.head.appendChild(link);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [vista]);

  useEffect(() => {
    const alCambio = () => {
      setDrawerAbierto(false);
      seccionPendiente.current = seccionDeHash() || seccionPendiente.current;
      setVista(leerVistaDeHash());
    };
    addEventListener("hashchange", alCambio);
    addEventListener("popstate", alCambio);
    return () => {
      removeEventListener("hashchange", alCambio);
      removeEventListener("popstate", alCambio);
    };
  }, []);

  useEffect(() => {
    document.title = TITULOS[vista];
    const id = seccionPendiente.current;
    if (!id || vista !== "catalogo") return;
    const t = window.setTimeout(() => {
      seccionPendiente.current = "";
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [vista]);

  function irAVista(nueva: Vista, extraComercioId?: string) {
    setDrawerAbierto(false);
    if (extraComercioId) setComercioPortalId(extraComercioId);
    const hash = nueva === "catalogo" ? location.pathname : nueva === "portal" ? "#portal" : "#bodega";
    if (nueva === vista) {
      history.replaceState(null, "", hash);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    history.pushState(null, "", hash);
    setVista(nueva);
  }

  function irASeccion(id: string) {
    if (vista === "catalogo") {
      irA(id);
      return;
    }
    seccionPendiente.current = id;
    irAVista("catalogo");
  }

  function ponerEnCarrito(productoId: string, cantidad: number) {
    setCarrito((prev) => {
      const siguiente = { ...prev };
      if (cantidad <= 0) delete siguiente[productoId];
      else siguiente[productoId] = cantidad;
      return siguiente;
    });
  }

  function repetirPedido(lineas: { productoId: string; cajas: number }[]) {
    const nuevoCarrito: Record<string, number> = {};
    for (const l of lineas) {
      const prod = store.productos.find((p) => p.id === l.productoId);
      if (prod && prod.stock > 0) {
        nuevoCarrito[l.productoId] = Math.min(prod.stock, l.cajas);
      }
    }
    setCarrito(nuevoCarrito);
    irAVista("catalogo");
    window.setTimeout(() => setDrawerAbierto(true), 80);
  }

  const resumenCarrito = calcularLineas(carrito, store.productos);

  return (
    <>
      <div className="relative z-50">
        <BandaDemos />
      </div>
      <div
        style={TEMA}
        className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#FAFAFA] text-[#0F172A]"
      >
        <Nav
          vista={vista}
          cajasPedido={resumenCarrito.totalCajas}
          totalPedido={resumenCarrito.total}
          alVista={irAVista}
          alSeccion={irASeccion}
          alAbrirPedido={() => setDrawerAbierto(true)}
        />

        <main ref={mainRef} className="flex-1">
          {vista === "catalogo" && (
            <CatalogoView
              store={store}
              carrito={carrito}
              alPoner={ponerEnCarrito}
              alVaciar={() => setCarrito({})}
              drawerAbierto={drawerAbierto}
              alCerrarDrawer={() => setDrawerAbierto(false)}
              alIrVista={irAVista}
            />
          )}
          {vista === "portal" && (
            <PortalTiendas
              store={store}
              comercioActivoId={comercioPortalId}
              alCambiarComercio={setComercioPortalId}
              alRepetirPedido={repetirPedido}
              alIrCatalogo={() => irAVista("catalogo")}
            />
          )}
          {vista === "bodega" && <PanelBodega store={store} />}
        </main>

        {vista !== "bodega" && <CierreJzet demo="distribuidora" />}
        <Pie />
      </div>
    </>
  );
}
