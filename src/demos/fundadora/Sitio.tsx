import { cuposLibres, fechaTaller, horaFecha, kitsDisponibles, quetzales, type Oficina } from "./agenda";
import { CASOS, CUPOS_TALLER, FOTOS, LOGROS, OFERTAS, ROLES, oferta, type OfertaId } from "./datos";

export default function Sitio({ oficina, alElegir }: { oficina: Oficina; alElegir: (id: OfertaId) => void }) {
  const taller = fechaTaller(oficina);
  const cupos = cuposLibres(oficina);
  const kits = kitsDisponibles(oficina);
  const estado = (id: OfertaId) => {
    if (id === "taller") return cupos ? `${horaFecha(taller.hora, taller.fecha)}. Quedan ${cupos} de ${CUPOS_TALLER} cupos.` : "Cupo lleno";
    if (id === "kit") return kits ? `${kits} kits disponibles` : "Agotado";
    return null;
  };

  return (
    <>
      <header className="cv-cabecera">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <a href="#inicio" className="cv-firma">Camila Villagrán</a>
          <nav className="hidden gap-8 md:flex">
            <a href="#trabajo">Cómo trabajamos</a>
            <a href="#trayectoria">Trayectoria</a>
            <a href="#casos">Empresarias</a>
          </nav>
          <button type="button" className="cv-boton" onClick={() => alElegir("diagnostico")}>Agendar sesión</button>
        </div>
      </header>

      <section id="inicio" className="cv-portada">
        <div className="mx-auto grid max-w-6xl items-end gap-10 px-6 pt-12 lg:grid-cols-[1.15fr_1fr] lg:pt-16">
          <div className="min-w-0 self-center pb-4 lg:pb-16">
            <h1 className="cv-h1">De autoempleada a directora general de su empresa</h1>
            <p className="cv-entrada">Soy Camila Villagrán. Acompaño a empresarias que ya venden y quieren dirigir: con gerencias que responden, números claros y semanas que no se van apagando fuegos.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="cv-boton cv-boton-grande" onClick={() => alElegir("diagnostico")}>Agendar diagnóstico, Q850</button>
              <a href="#trabajo" className="cv-boton cv-boton-linea cv-boton-grande">Ver cómo trabajamos</a>
            </div>
          </div>
          <div className="cv-retrato">
            <img src={FOTOS.retrato} alt="Camila Villagrán sonriendo, con blazer marfil" />
          </div>
        </div>
      </section>

      <dl className="cv-logros mx-auto grid max-w-6xl gap-6 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {LOGROS.map(([n, t]) => (
          <div key={t}>
            <dt>{n}</dt>
            <dd>{t}</dd>
          </div>
        ))}
        <div className="cv-libro">
          <dt>Dirigir sin apagar fuegos</dt>
          <dd>Autora del libro</dd>
        </div>
      </dl>

      <section id="trabajo" className="cv-seccion cv-blanco">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="cv-h2">Cómo trabajamos juntas</h2>
          <p className="cv-bajada">Cuatro formas de empezar, según dónde está hoy su empresa.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {OFERTAS.map((o) => {
              const agotado = (o.id === "taller" && !cupos) || (o.id === "kit" && !kits);
              return (
                <article key={o.id} className="cv-oferta">
                  <p className="cv-formato">{o.formato}</p>
                  <h3>{o.nombre}</h3>
                  <p>{o.paraQuien}</p>
                  <ul>
                    {o.incluye.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                  {estado(o.id) && <p className="cv-estado">{estado(o.id)}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                    <strong className="cv-cifra">{quetzales(o.precio)}</strong>
                    <button type="button" className="cv-boton" disabled={agotado} onClick={() => alElegir(o.id)}>{agotado ? "Agotado" : o.accion}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="trayectoria" className="cv-seccion cv-rosa">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1.25fr]">
          <img src={FOTOS.perfil} alt="Camila Villagrán de perfil, sonriendo" className="cv-arco" loading="lazy" />
          <div className="min-w-0">
            <h2 className="cv-h2">He estado en su silla y en la del consejo</h2>
            <div className="mt-8 grid gap-x-8 sm:grid-cols-2">
              {ROLES.map((r) => (
                <div key={r.cargo} className="cv-rol">
                  <h3>{r.cargo}</h3>
                  <p>{r.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="casos" className="cv-seccion">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="cv-h2">Empresarias que ya dirigen</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CASOS.map((c) => (
              <article key={c.nombre} className="cv-caso">
                <img src={c.foto} alt={c.empresa} loading="lazy" />
                <div className="flex flex-1 flex-col p-6">
                  <h3>{c.nombre}</h3>
                  <p className="cv-menor">{c.empresa}</p>
                  <dl>
                    <dt>Antes</dt>
                    <dd>{c.antes}</dd>
                    <dt>Hoy</dt>
                    <dd className="cv-hoy">{c.despues}</dd>
                  </dl>
                  <button type="button" className="cv-boton cv-boton-claro mt-auto" onClick={() => alElegir(c.oferta)}>Empezar con {oferta(c.oferta).corto}</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cv-seccion cv-vino">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
          <img src={FOTOS.mesa} alt="Empresarias conversando alrededor de una mesa" className="aspect-[3/2] w-full object-cover" loading="lazy" />
          <div>
            <h2 className="cv-h2">Su empresa puede funcionar un martes sin usted</h2>
            <p className="cv-bajada">Empecemos por saber qué lo impide. En 90 minutos sale con un plan por escrito.</p>
            <button type="button" className="cv-boton cv-boton-oro cv-boton-grande mt-8" onClick={() => alElegir("diagnostico")}>Elegir fecha</button>
          </div>
        </div>
      </section>

      <footer className="cv-legal">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-3">
          <div>
            <p className="cv-firma">Camila Villagrán</p>
            <p>Zona 10, Ciudad de Guatemala. Atención de lunes a viernes, de 08:00 a 18:00.</p>
          </div>
          <p>Puede reprogramar sin costo con 24 horas de anticipación. Los cupos del taller se pueden ceder a otra persona de su empresa.</p>
          <p>Emitimos factura FEL con su NIT o como consumidor final. Sus datos se usan solo para atender su reserva o pedido.</p>
        </div>
      </footer>
    </>
  );
}
