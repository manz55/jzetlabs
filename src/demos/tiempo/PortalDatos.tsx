import { useState, type FormEvent } from "react";
import { documentoCompleto, titularDe, type DatosEditables } from "./club";
import { Campo } from "./formulario";
import { Pildoras } from "./piezas";
import { errorDeNit, errorDeNombre, validarCorreo, validarTelefono } from "./validaciones";
import type { PropsPortal } from "./VistaPortal";

type Seccion = "contacto" | "facturacion" | "emergencia";

const SECCIONES: { id: Seccion; texto: string }[] = [
  { id: "contacto", texto: "Datos personales" },
  { id: "facturacion", texto: "Facturación (NIT)" },
  { id: "emergencia", texto: "Contacto de emergencia" },
];

const VINCULOS = ["Cónyuge", "Hijo o hija", "Padre o madre", "Hermano o hermana", "Amistad", "Otro familiar"];

const obligatorio = (texto: string, mensaje: string) => (texto.trim().length < 3 ? mensaje : null);

export default function PortalDatos({ socio, despachar, avisar }: Omit<PropsPortal, "club" | "onRecargar">) {
  const [seccion, setSeccion] = useState<Seccion>("contacto");
  const [contacto, setContacto] = useState({
    telefono: socio.telefono,
    correo: socio.correo,
    direccion: socio.direccion,
    ciudad: socio.ciudad,
  });
  const [facturacion, setFacturacion] = useState(socio.facturacion);
  const [emergencia, setEmergencia] = useState({
    ...socio.emergencia,
    parentesco: socio.emergencia.parentesco || VINCULOS[0],
  });
  const titular = titularDe(socio);

  const errores = {
    telefono: validarTelefono(contacto.telefono),
    correo: validarCorreo(contacto.correo),
    ciudad: obligatorio(contacto.ciudad, "Escriba su ciudad o municipio."),
    nit: errorDeNit(facturacion.nit),
    razonSocial: obligatorio(facturacion.razonSocial, "Escriba el nombre para la factura."),
    direccionFiscal: obligatorio(facturacion.direccion, "Escriba la dirección fiscal."),
    nombreEmergencia: errorDeNombre(emergencia.nombre),
    telefonoEmergencia: validarTelefono(emergencia.telefono),
  };

  const cambios: Record<Seccion, { datos: Partial<DatosEditables>; valido: boolean; sinCambios: boolean }> = {
    contacto: {
      datos: contacto,
      valido: !errores.telefono && !errores.correo && !errores.ciudad,
      sinCambios: Object.entries(contacto).every(([clave, valor]) => socio[clave as keyof typeof contacto] === valor),
    },
    facturacion: {
      datos: { facturacion: { ...facturacion, nit: facturacion.nit.trim().toUpperCase() } },
      valido: !errores.nit && !errores.razonSocial && !errores.direccionFiscal,
      sinCambios: JSON.stringify(facturacion) === JSON.stringify(socio.facturacion),
    },
    emergencia: {
      datos: { emergencia },
      valido: !errores.nombreEmergencia && !errores.telefonoEmergencia,
      sinCambios: JSON.stringify(emergencia) === JSON.stringify(socio.emergencia),
    },
  };
  const actual = cambios[seccion];

  function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!actual.valido) return;
    despachar({ tipo: "actualizarDatos", socioId: socio.id, cambios: actual.datos });
    avisar("Sus datos quedaron actualizados.");
  }

  return (
    <form noValidate onSubmit={guardar} className="c-tarjeta grid gap-4 p-5 sm:p-6">
      <div>
        <h2 className="c-serif text-[1.35rem]">Mis datos</h2>
        <p className="c-suave text-[0.8rem]">
          {titular.nombre} · {documentoCompleto(titular)} · {socio.pais}
        </p>
      </div>
      <Pildoras etiqueta="Sección de datos" activa={seccion} onElegir={setSeccion} opciones={SECCIONES} />

      {seccion === "contacto" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="Teléfono" error={errores.telefono}>
            <input
              className="c-campo"
              type="tel"
              value={contacto.telefono}
              onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Correo" error={errores.correo}>
            <input
              className="c-campo"
              type="email"
              value={contacto.correo}
              onChange={(e) => setContacto({ ...contacto, correo: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Dirección de casa">
            <input
              className="c-campo"
              autoComplete="street-address"
              value={contacto.direccion}
              onChange={(e) => setContacto({ ...contacto, direccion: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Ciudad o municipio" error={errores.ciudad}>
            <input className="c-campo" value={contacto.ciudad} onChange={(e) => setContacto({ ...contacto, ciudad: e.target.value })} />
          </Campo>
        </div>
      )}

      {seccion === "facturacion" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="NIT (o CF)" error={errores.nit}>
            <input className="c-campo" value={facturacion.nit} onChange={(e) => setFacturacion({ ...facturacion, nit: e.target.value })} />
          </Campo>
          <Campo etiqueta="Nombre o razón social" error={errores.razonSocial}>
            <input
              className="c-campo"
              value={facturacion.razonSocial}
              onChange={(e) => setFacturacion({ ...facturacion, razonSocial: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Dirección fiscal" error={errores.direccionFiscal} className="sm:col-span-2">
            <input
              className="c-campo"
              value={facturacion.direccion}
              onChange={(e) => setFacturacion({ ...facturacion, direccion: e.target.value })}
            />
          </Campo>
        </div>
      )}

      {seccion === "emergencia" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo etiqueta="Nombre completo" error={emergencia.nombre ? errores.nombreEmergencia : null}>
            <input className="c-campo" value={emergencia.nombre} onChange={(e) => setEmergencia({ ...emergencia, nombre: e.target.value })} />
          </Campo>
          <Campo etiqueta="Vínculo">
            <select
              className="c-campo"
              value={emergencia.parentesco}
              onChange={(e) => setEmergencia({ ...emergencia, parentesco: e.target.value })}
            >
              {VINCULOS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Teléfono" error={emergencia.telefono ? errores.telefonoEmergencia : null}>
            <input
              className="c-campo"
              type="tel"
              value={emergencia.telefono}
              onChange={(e) => setEmergencia({ ...emergencia, telefono: e.target.value })}
            />
          </Campo>
        </div>
      )}

      <button type="submit" className="c-btn c-btn-carbon sm:justify-self-start" disabled={actual.sinCambios || !actual.valido}>
        Guardar cambios
      </button>
    </form>
  );
}
