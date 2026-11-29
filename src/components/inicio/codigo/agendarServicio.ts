export const VISITA = {
  fuga: 250,
  destape: 325,
  calentador: 400,
};

export const TRASLADO = {
  zona10: 0,
  mixco: 50,
  villaNueva: 75,
};

export function agendarServicio(
  servicio: keyof typeof VISITA,
  zona: keyof typeof TRASLADO,
) {
  const total =
    VISITA[servicio] + TRASLADO[zona];

  return { total, estado: "Nueva" };
}
