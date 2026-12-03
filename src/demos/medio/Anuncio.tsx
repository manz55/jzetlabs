import { ANUNCIOS, useEdicion, type AnuncioId } from "./edicion";

export default function Anuncio({ id }: { id: AnuncioId }) {
  const { anuncios } = useEdicion();
  if (!anuncios[id]) return null;
  const { anunciante, mensaje, accion, destino, fondo } = ANUNCIOS.find((a) => a.id === id)!;
  return (
    <aside className="cc-anuncio" data-espacio={id} aria-label={`Publicidad de ${anunciante}`}>
      <p className="cc-anuncio-rotulo">Publicidad</p>
      <div className="cc-anuncio-caja" style={{ background: fondo }}>
        <div>
          <p className="cc-anuncio-marca">{anunciante}</p>
          <p>{mensaje}</p>
        </div>
        <a href={destino}>{accion}</a>
      </div>
    </aside>
  );
}
