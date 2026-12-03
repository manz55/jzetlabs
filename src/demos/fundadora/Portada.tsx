import { cuposLibres, diaMes, diaSemana, fechaTaller, horaFecha, diasHabiles, horasLibres, quetzales, type Agenda } from "./agenda";
import { CASOS, FOTOS, PREGUNTAS, SERVICIOS, TRAYECTORIA, type ServicioId } from "./datos";

export default function Portada({ agenda, alReservar }: { agenda: Agenda; alReservar: (id?: ServicioId) => void }) {
  const sesiones = SERVICIOS.filter((s) => s.tipo === "sesion");
  const talleres = SERVICIOS.filter((s) => s.tipo === "taller");
  const siguiente = diasHabiles(agenda.sembrada, 12).find((d) => horasLibres(agenda, d).length > 0);

  return (
    <>
      <header className="vm-nav">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <a href="#inicio" className="vm-firma">Valeria Mendoza</a>
          <nav className="hidden gap-8 md:flex">
            <a href="#sesiones">Sesiones y talleres</a>
            <a href="#trayectoria">Trayectoria</a>
            <a href="#casos">Casos</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <button type="button" className="vm-boton" onClick={() => alReservar()}>Reservar</button>
        </div>
      </header>

      <section id="inicio" className="vm-noche">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div className="min-w-0">
            <h1 className="vm-h1">Vende con precios que sí te dejan ganancia</h1>
            <p className="vm-entrada">Soy Valeria Mendoza. Trabajo estrategia comercial y marca personal con dueñas de negocio en Guatemala, después de diez años vendiendo y dirigiendo equipos de venta.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="vm-boton vm-boton-grande" onClick={() => alReservar("diagnostico")}>Reservar diagnóstico, Q450</button>
              <a href="#sesiones" className="vm-boton vm-boton-linea vm-boton-grande">Ver sesiones y talleres</a>
            </div>
            {siguiente && <p className="vm-siguiente">Próximo espacio libre: {horaFecha(horasLibres(agenda, siguiente)[0], siguiente)}</p>}
          </div>
          <figure className="mx-auto w-full max-w-md">
            <img src={FOTOS.retrato} alt="Valeria Mendoza sentada, con saco azul marino" className="aspect-[4/5] w-full object-cover object-[50%_30%]" />
            <figcaption>Valeria Mendoza, Ciudad de Guatemala</figcaption>
          </figure>
        </div>
      </section>

      <section id="sesiones" className="vm-seccion mx-auto max-w-6xl px-6">
        <h2 className="vm-h2">Sesiones 1 a 1</h2>
        <p className="vm-bajada">De lunes a viernes, por videollamada o presencial en zona 10.</p>
        <ul className="vm-lista">
          {sesiones.map((s) => (
            <li key={s.id} className="vm-fila">
              <div className="min-w-0">
                <h3>{s.nombre}</h3>
                <p>{s.detalle}</p>
                <p className="vm-menor">{s.incluye.join(", ")}.</p>
              </div>
              <div className="vm-precio">
                <strong>{quetzales(s.precio)}</strong>
                <span>{s.duracion}</span>
              </div>
              <button type="button" className="vm-boton" onClick={() => alReservar(s.id)}>Elegir horario</button>
            </li>
          ))}
        </ul>

        <h2 className="vm-h2 mt-16">Talleres con cupo limitado</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {talleres.map((s) => {
            const libres = cuposLibres(agenda, s.id);
            const { fecha, hora } = fechaTaller(agenda, s.id);
            const cerrado = libres === 0 || agenda.bloqueadas.includes(fecha);
            return (
              <article key={s.id} className="vm-tarjeta flex flex-col">
                <p className="vm-cuando">{diaSemana(fecha)} {horaFecha(hora, fecha)}</p>
                <h3>{s.nombre}</h3>
                <p>{s.detalle}</p>
                <p className="vm-menor">{s.lugar}, {s.duracion}. {s.incluye.join(", ")}.</p>
                <div className="vm-cupos">
                  <div className="vm-barra" aria-hidden><span style={{ width: `${(1 - libres / s.cupos!) * 100}%` }} /></div>
                  <p>{cerrado ? "Inscripción cerrada" : `Quedan ${libres} de ${s.cupos} cupos`}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
                  <strong className="vm-monto">{quetzales(s.precio)}</strong>
                  <button type="button" className="vm-boton" disabled={cerrado} onClick={() => alReservar(s.id)}>{cerrado ? "Sin cupo" : "Apartar mi cupo"}</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="trayectoria" className="vm-seccion vm-gris">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[1fr_1.3fr]">
          <img src={FOTOS.retratoPie} alt="Valeria Mendoza de pie, pensativa" className="aspect-[4/5] w-full max-w-md object-cover object-[50%_25%]" loading="lazy" />
          <div className="min-w-0">
            <h2 className="vm-h2">Primero vendí, después enseñé</h2>
            <ol className="mt-8">
              {TRAYECTORIA.map((t) => (
                <li key={t.anio} className="vm-hito">
                  <time>{t.anio}</time>
                  <div>
                    <h3>{t.cargo}</h3>
                    <p>{t.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="casos" className="vm-seccion mx-auto max-w-6xl px-6">
        <h2 className="vm-h2">Lo que cambió para ellas</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {CASOS.map((c) => (
            <article key={c.nombre} className="vm-caso">
              <img src={c.foto} alt={c.negocio} loading="lazy" />
              <div className="p-6">
                <h3>{c.resultado}</h3>
                <p className="vm-menor">{c.plazo}</p>
                <blockquote>“{c.cita}”</blockquote>
                <p className="vm-autora">{c.nombre}</p>
                <p className="vm-menor">{c.negocio}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="preguntas" className="vm-seccion vm-gris">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="vm-h2">Preguntas frecuentes</h2>
          <div className="mt-8">
            {PREGUNTAS.map((q) => (
              <details key={q.p} className="vm-pregunta">
                <summary>{q.p}</summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="vm-seccion mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
        <img src={FOTOS.mesa} alt="Grupo de mujeres trabajando alrededor de una mesa" className="aspect-[3/2] w-full object-cover" loading="lazy" />
        <div>
          <h2 className="vm-h2">Dónde nos vemos</h2>
          <p className="vm-bajada">Sala de trabajo en zona 10, Ciudad de Guatemala. Atiendo de lunes a viernes de 09:00 a 17:00, y los talleres presenciales son en sábado.</p>
          <p className="vm-bajada">El taller del {diaMes(fechaTaller(agenda, "taller-precios").fecha)} incluye parqueo en el edificio.</p>
          <button type="button" className="vm-boton vm-boton-grande mt-8" onClick={() => alReservar()}>Reservar mi espacio</button>
        </div>
      </section>

      <footer className="vm-noche">
        <div className="vm-legal mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-3">
          <div>
            <p className="vm-firma">Valeria Mendoza</p>
            <p>Estrategia comercial y marca personal en Guatemala.</p>
          </div>
          <p>Cambios de horario sin costo con 24 horas de anticipación. Si cancelas un taller con cinco días o más, te devuelvo el pago completo.</p>
          <p>Tu nombre y tu WhatsApp se usan solo para coordinar tu reserva. Puedes pedir que los borre cuando quieras.</p>
        </div>
      </footer>
    </>
  );
}
