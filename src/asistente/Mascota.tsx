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
  ".OCCCCCCCO...TT",
  "..OOOOOOO....TN",
  "..ONCCCNO....NN",
  ".ONNCCCNNO..NN.",
  ".ONNCCCNNONNN..",
  ".OCCONOCCONN...",
  "..OO.O.OO......",
];

const conFilas = (cambios: Record<number, string>) => sentado.map((fila, i) => cambios[i] ?? fila);

const ojosCerrados = { 5: "ONNNNNNNNNO....", 6: "ONEENNNEENO...." };

const cuadros = {
  sentado,
  dormido: conFilas(ojosCerrados),
  lamiendoArriba: conFilas({
    ...ojosCerrados,
    7: "ONCCPRCCCNO....",
    8: ".OOOPCCCCO...TT",
    9: ".OCCOOOOO....TN",
    10: ".OCCOCCNO....NN",
    11: ".ONNOCCNNO..NN.",
  }),
  lamiendoAbajo: conFilas({
    ...ojosCerrados,
    8: ".OCCPCCCCO...TT",
    9: ".OOOPOOOO....TN",
    10: ".OCCOCCNO....NN",
    11: ".OCCOCCNNO..NN.",
  }),
};

const lamida = ["lamiendoArriba", "lamiendoAbajo", "lamiendoArriba", "lamiendoAbajo", "lamiendoArriba", "lamiendoAbajo"] as const;

const colores: Record<string, string> = {
  O: "var(--color-marino)",
  N: "var(--color-mano)",
  C: "var(--color-crema)",
  E: "var(--color-marino)",
  R: "var(--color-acento-2)",
  T: "var(--color-marino)",
  P: "#f2878f",
};

const clases: Record<string, string> = { E: "ojo", T: "punta-cola" };

const PASO = 260;
const ENTRE_LAMIDAS = 7_000;
const HASTA_DORMIR = 45_000;

export default function Mascota({ pensando = false }: { pensando?: boolean }) {
  const [cuadro, setCuadro] = useState<keyof typeof cuadros>("sentado");
  const [toques, setToques] = useState(0);

  useEffect(() => {
    if (pensando || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const relojes: number[] = [];
    let dormido = false;
    const lamer = () => {
      lamida.forEach((paso, i) => relojes.push(window.setTimeout(() => !dormido && setCuadro(paso), i * PASO)));
      relojes.push(window.setTimeout(() => !dormido && setCuadro("sentado"), lamida.length * PASO));
    };
    if (toques) lamer();
    const repetir = window.setInterval(lamer, ENTRE_LAMIDAS);
    relojes.push(
      window.setTimeout(() => {
        dormido = true;
        clearInterval(repetir);
        setCuadro("dormido");
      }, HASTA_DORMIR),
    );
    return () => {
      clearInterval(repetir);
      relojes.forEach(clearTimeout);
      setCuadro("sentado");
    };
  }, [pensando, toques]);

  return (
    <span className={`mascota ${pensando ? "pensativa" : cuadro}`} onClick={() => setToques((t) => t + 1)} aria-hidden>
      <svg viewBox="0 0 15 15" shapeRendering="crispEdges">
        {cuadros[cuadro].flatMap((fila, y) =>
          [...fila].map((pixel, x) =>
            pixel === "." ? null : <rect key={`${x}-${y}`} className={clases[pixel]} x={x} y={y} width="1" height="1" fill={colores[pixel]} />,
          ),
        )}
      </svg>
      {cuadro === "dormido" && !pensando && (
        <span className="sueno">
          <b>z</b>
          <b>z</b>
          <b>z</b>
        </span>
      )}
    </span>
  );
}
