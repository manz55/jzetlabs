const dibujo = [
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

const colores: Record<string, string> = {
  O: "var(--color-marino)",
  N: "var(--color-mano)",
  C: "var(--color-crema)",
  E: "var(--color-marino)",
  R: "var(--color-acento-2)",
  T: "var(--color-marino)",
};

const clases: Record<string, string> = { E: "ojo", T: "punta-cola" };

export default function Mascota({ pensando = false }: { pensando?: boolean }) {
  return (
    <svg className={pensando ? "mascota pensativa" : "mascota"} viewBox="0 0 15 15" shapeRendering="crispEdges" aria-hidden>
      {dibujo.flatMap((fila, y) =>
        [...fila].map((pixel, x) =>
          pixel === "." ? null : <rect key={`${x}-${y}`} className={clases[pixel]} x={x} y={y} width="1" height="1" fill={colores[pixel]} />,
        ),
      )}
    </svg>
  );
}
