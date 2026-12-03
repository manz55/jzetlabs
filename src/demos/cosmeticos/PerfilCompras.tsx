import { useState } from "react";
import { momento, producto, quetzales, tonoDe } from "./datos";
import { Muestra, Sello } from "./Comunes";
import { resumenSolicitud, type Compra, type Controles } from "./estado";

export default function PerfilCompras({ ambar }: { ambar: Controles }) {
  const [aviso, setAviso] = useState("");
  const enCurso = ambar.apartados.filter((s) => s.propia && s.estado !== "Entregado");
  const pendiente = (c: Compra) => enCurso.some((s) => s.productoId === c.productoId && s.tonoId === c.tonoId);

  const repetir = (c: Compra) => {
    const codigo = ambar.solicitar({ tipo: "apartado", nombre: ambar.datos.nombre, whatsapp: ambar.datos.whatsapp, nota: "Reposición del mismo tono.", cupon: "", productoId: c.productoId, tonoId: c.tonoId });
    setAviso(`Solicitud ${codigo} enviada. El salón te confirma existencia.`);
  };

  return (
    <div className="grid gap-6">
      {enCurso.length > 0 && (
        <section className="am-tarjeta p-6">
          <h2 className="am-h3">Apartados en curso</h2>
          <ul className="mt-2 divide-y divide-[#EDE7DF]">
            {enCurso.map((s) => (
              <li key={s.codigo} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="font-bold text-[#1C1917]">{resumenSolicitud(s)}</p>
                  <p className="text-[0.82rem]">
                    {s.codigo}, {momento(s.hora, s.creada)}
                    {s.cupon && `, cupón ${s.cupon}`}
                  </p>
                </div>
                <Sello estado={s.estado} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="am-tarjeta p-6">
        <h2 className="am-h3">Historial de compras</h2>
        <p role="status" className="mt-1 text-[0.86rem] font-semibold">
          {aviso}
        </p>
        <ul className="divide-y divide-[#EDE7DF]">
          {ambar.compras.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-4 py-4">
              <img src={producto(c.productoId).foto} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-bold text-[#1C1917]">{producto(c.productoId).nombre}</p>
                <p className="flex items-center gap-2 text-[0.84rem]">
                  <Muestra color={tonoDe(c.productoId, c.tonoId).hex} /> {tonoDe(c.productoId, c.tonoId).nombre}
                </p>
                <p className="text-[0.8rem]">
                  {momento(c.hora, c.fecha)}, <b className="text-[#1C1917]">{quetzales(c.monto)}</b>
                </p>
              </div>
              <button type="button" disabled={pendiente(c)} onClick={() => repetir(c)} className="am-boton am-boton-chico">
                {pendiente(c) ? "Ya está en curso" : "Volver a apartar tono"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
