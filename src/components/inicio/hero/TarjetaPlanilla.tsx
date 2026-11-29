import { useState } from "react";
import { calcularPlanilla } from "../codigo/calcularPlanilla";
import { quetzales } from "../formato";
import { Contador } from "../piezas";
import { BotonPaso, Cantidad, Cuerpo, Estado, Llamada } from "./Resultado";

const SALARIO = 4500;
const ESTADOS = ["Borrador", "Aprobada", "Pagada"];

export function TarjetaPlanilla() {
  const [horas, setHoras] = useState(6);
  const [paso, setPaso] = useState(0);
  const planilla = calcularPlanilla(SALARIO, horas);
  const renglones = [
    { nombre: "Salario del mes", monto: quetzales(SALARIO, 2) },
    { nombre: "Horas extra", monto: quetzales(planilla.extras, 2) },
    { nombre: "Bonificación Incentivo", monto: quetzales(planilla.bonificacion, 2) },
    { nombre: "IGSS laboral 4.83%", monto: `-${quetzales(planilla.igss, 2)}` },
  ];

  return (
    <>
      <Llamada funcion="calcularPlanilla" argumentos={`${SALARIO}, ${horas}`} />
      <Cuerpo titulo="Marta Gómez" subtitulo="Planilla del mes · Bodega, zona 12" estado={<Estado paso={paso} nombres={ESTADOS} />}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.84rem] font-bold text-slate-600">Horas extra marcadas</span>
          <Cantidad
            valor={horas}
            maximo={40}
            nombre="hora extra"
            alCambiar={(valor) => {
              setHoras(valor);
              setPaso(0);
            }}
          />
        </div>
        <dl className="grid gap-1.5 text-[0.84rem]">
          {renglones.map(({ nombre, monto }) => (
            <div key={nombre} className="flex justify-between gap-3">
              <dt className="text-slate-500">{nombre}</dt>
              <dd className="font-bold tabular-nums text-[#09090B]">{monto}</dd>
            </div>
          ))}
        </dl>
        <p className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3">
          <span className="text-[0.84rem] font-bold text-slate-600">Líquido a recibir</span>
          <span className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#047857]">
            <Contador valor={planilla.liquido} moneda decimales={2} />
          </span>
        </p>
        <BotonPaso paso={paso} acciones={["Aprobar planilla", "Registrar pago", "Volver a calcular"]} alAvanzar={() => setPaso((paso + 1) % ESTADOS.length)} />
      </Cuerpo>
    </>
  );
}
