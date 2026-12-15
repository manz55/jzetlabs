import { Download, Printer } from "lucide-react";
import { km, q, stockTotal } from "./modelos";
import { descargarInforme } from "./Reporte";
import { estadoVehiculo, type Almacen } from "./store";

const imprimir = (id: string) => {
  document.body.dataset.imprimir = id;
  addEventListener("afterprint", () => delete document.body.dataset.imprimir, { once: true });
  window.print();
};

export default function FlotaInformes({ a }: { a: Almacen }) {
  const flota = a.vehiculos.map((v) => ({
    v,
    hoy: v.km - v.kmSalida,
    gasolina: v.cargas.reduce((s, c) => s + c.monto, 0),
    taller: v.historial.reduce((s, x) => s + x.costo, 0),
    incidentes: a.incidentes.filter((i) => i.vehiculoId === v.id),
  }));
  const materiales = a.inventario.map((m) => ({
    m,
    total: stockTotal(m),
    obras: m.ubicaciones.filter((u) => u.lugar.startsWith("En Obra")).reduce((s, u) => s + u.cantidad, 0),
    consumido: a.usos.filter((u) => u.materialId === m.id).reduce((s, u) => s + u.cantidad, 0),
    principal: [...m.ubicaciones].sort((x, y) => y.cantidad - x.cantidad)[0]?.lugar ?? "",
  }));

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta cl-informe" id="informe-flota" data-informe="flota">
        <div className="cl-titulo">
          <h2 className="cl-h2">Informe Ejecutivo de Flota, Gasolina e Incidentes</h2>
          <div className="cl-no-imprimir flex gap-2">
            <button type="button" onClick={() => descargarInforme("flota", a)} className="cl-boton cl-boton-chico"><Download size={14} strokeWidth={1.5} aria-hidden /> Descargar CSV</button>
            <button type="button" onClick={() => imprimir("flota")} className="cl-boton cl-boton-linea cl-boton-chico"><Printer size={14} strokeWidth={1.5} aria-hidden /> Imprimir</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Vehículo</th><th>Estado</th><th className="cl-num">Km hoy</th><th className="cl-num">Odómetro</th><th className="cl-num">Gasolina acumulada</th><th className="cl-num">Mantenimiento</th><th className="cl-num">Incidentes</th></tr></thead>
            <tbody>
              {flota.map((f) => (
                <tr key={f.v.id}>
                  <td className="font-semibold">{f.v.nombre}<span className="cl-sub cl-cifra">{f.v.placa}</span></td>
                  <td>{estadoVehiculo(a.incidentes, f.v)}</td>
                  <td className="cl-num cl-cifra">{km(f.hoy)}</td>
                  <td className="cl-num cl-cifra">{km(f.v.km)}</td>
                  <td className="cl-num cl-cifra">{q(f.gasolina)}</td>
                  <td className="cl-num cl-cifra">{q(f.taller)}</td>
                  <td className="cl-num cl-cifra">{f.incidentes.length}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={4} className="font-semibold">Totales</td><td className="cl-num cl-cifra font-semibold">{q(flota.reduce((s, f) => s + f.gasolina, 0))}</td><td className="cl-num cl-cifra font-semibold">{q(flota.reduce((s, f) => s + f.taller, 0))}</td><td className="cl-num cl-cifra font-semibold">{a.incidentes.length}</td></tr></tfoot>
          </table>
        </div>
      </section>

      <section className="cl-tarjeta cl-informe" id="informe-materiales" data-informe="materiales">
        <div className="cl-titulo">
          <h2 className="cl-h2">Informe de Materiales, Insumos y Ubicación en Obra</h2>
          <div className="cl-no-imprimir flex gap-2">
            <button type="button" onClick={() => descargarInforme("materiales", a)} className="cl-boton cl-boton-chico"><Download size={14} strokeWidth={1.5} aria-hidden /> Descargar CSV</button>
            <button type="button" onClick={() => imprimir("materiales")} className="cl-boton cl-boton-linea cl-boton-chico"><Printer size={14} strokeWidth={1.5} aria-hidden /> Imprimir</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Material</th><th className="cl-num">Stock total</th><th className="cl-num">En obras</th><th className="cl-num">Consumido hoy</th><th>Ubicación principal</th></tr></thead>
            <tbody>
              {materiales.map((r) => (
                <tr key={r.m.id}>
                  <td className="font-semibold">{r.m.nombre}</td>
                  <td className="cl-num cl-cifra">{r.total} {r.m.unidad}</td>
                  <td className="cl-num cl-cifra">{r.obras}</td>
                  <td className="cl-num cl-cifra">{r.consumido}</td>
                  <td>{r.principal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
