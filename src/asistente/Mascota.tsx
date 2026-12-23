import { useEffect, useState } from "react";

const sentado = [
  ".O.......O.....",
  "ONO.....ONO....",
  "ONNOOOOONNO....",
  "ONNNNNNNNNO....",
  "ONNNNNNNNNO....",
  "ONNENNNENNO....",
  "ONNENNNENNO....",
  "ONCCCRCCCNO....",
  ".OCCCCCCCO.....",
  "..OOOOOOO......",
  "..ONCCCNO......",
  ".ONNCCCNNO.....",
  ".ONNCCCNNO.....",
  ".OCCO.OCCO.....",
  "..OO...OO......",
];

const conFilas = (base: string[], cambios: Record<number, string>) => base.map((fila, i) => cambios[i] ?? fila);

const ojosCerrados = conFilas(sentado, { 5: "ONNNNNNNNNO....", 6: "ONEENNNEENO...." });

const poses = {
  sentado,
  parpadeo: ojosCerrados,
  lamiendoArriba: conFilas(ojosCerrados, {
    8: ".OOOOPCCCO.....",
    9: ".OCCCOOOO......",
    10: ".OCCCOCNO......",
    11: ".ONOOOCNNO.....",
    13: ".ONNO.OCCO.....",
  }),
  lamiendoAbajo: conFilas(ojosCerrados, {
    8: ".OCCCPCCCO.....",
    9: ".OOOOPOOO......",
    10: ".OCCCOCNO......",
    11: ".OCCCOCNNO.....",
    12: ".ONOOOCNNO.....",
    13: ".ONNO.OCCO.....",
  }),
};

const colas = [
  { 8: ".............TT", 9: ".............NN", 10: ".............NN", 11: "............NN.", 12: "..........NNN..", 13: "..........NN..." },
  { 8: "............TT.", 9: ".............NN", 10: ".............NN", 11: "............NN.", 12: "..........NNN..", 13: "..........NN..." },
] as Record<number, string>[];

const colores: Record<string, string> = {
  O: "var(--color-marino)",
  N: "var(--color-mano)",
  C: "var(--color-crema)",
  E: "var(--color-marino)",
  T: "var(--color-marino)",
  R: "#f2878f",
  P: "#f2878f",
};

const PASO_MS = 150;
const PASOS_POR_COLETAZO = 6;
const PASOS_ENTRE_PARPADEOS = 24;
const INICIO_LAMIDA = 30;
const FIN_LAMIDA = 46;
const PASOS_DEL_CICLO = 50;
const PASOS_HASTA_DORMIR = 300;

function poseEn(paso: number, pensando: boolean): keyof typeof poses {
  const enCiclo = paso % PASOS_DEL_CICLO;
  if (!pensando && enCiclo >= INICIO_LAMIDA && enCiclo < FIN_LAMIDA) return Math.floor(enCiclo / 3) % 2 ? "lamiendoAbajo" : "lamiendoArriba";
  return paso % PASOS_ENTRE_PARPADEOS === PASOS_ENTRE_PARPADEOS - 1 ? "parpadeo" : "sentado";
}

export default function Mascota({ pensando = false }: { pensando?: boolean }) {
  const [paso, setPaso] = useState(0);
  const dormido = !pensando && paso >= PASOS_HASTA_DORMIR;
  const pose = dormido ? "parpadeo" : poseEn(paso, pensando);
  const cola = colas[dormido ? 0 : Math.floor(paso / PASOS_POR_COLETAZO) % colas.length];

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setInterval(() => setPaso((p) => p + 1), PASO_MS);
    return () => clearInterval(reloj);
  }, []);

  return (
    <span className={`mascota ${pensando ? "pensativa" : dormido ? "dormido" : pose}`} onClick={() => setPaso(INICIO_LAMIDA)} aria-hidden>
      <svg viewBox="0 0 15 15" shapeRendering="crispEdges">
        {poses[pose].flatMap((fila, y) =>
          [...fila].map((cuerpo, x) => {
            const pixel = cuerpo !== "." ? cuerpo : (cola[y]?.[x] ?? ".");
            return pixel === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colores[pixel]} />;
          }),
        )}
      </svg>
      {dormido && (
        <span className="sueno">
          <b>z</b>
          <b>z</b>
          <b>z</b>
        </span>
      )}
    </span>
  );
}
