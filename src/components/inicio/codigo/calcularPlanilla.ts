const IGSS = 0.0483;
const BONIFICACION = 250;

export function calcularPlanilla(
  salario: number,
  horasExtra: number,
) {
  const extras =
    (salario / 240) * 1.5 * horasExtra;
  const igss = (salario + extras) * IGSS;
  const liquido =
    salario + extras + BONIFICACION - igss;

  return {
    extras,
    bonificacion: BONIFICACION,
    igss,
    liquido,
  };
}
