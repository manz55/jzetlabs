export const errorDeNombre = (nombre: string) =>
  nombre.trim().split(/\s+/).length < 2 || nombre.trim().length < 5 ? "Escriba nombre y apellido." : null;

export const errorDeDocumento = (documento: string) =>
  /^[a-z0-9]{6,15}$/i.test(documento.replace(/[\s-]/g, "")) ? null : "Revise el número de documento.";

export const errorDeEdad = (edad: string, minima = 0) => {
  const valor = Number(edad);
  if (!/^\d{1,3}$/.test(edad.trim()) || valor > 110) return "Escriba la edad en años.";
  return valor < minima ? `El titular debe tener ${minima} años o más.` : null;
};

export const validarTelefono = (telefono: string) =>
  /^\+?\d{8,15}$/.test(telefono.replace(/[\s-]/g, "")) ? null : "Escriba al menos 8 dígitos.";

export const validarCorreo = (correo: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim()) ? null : "Revise el correo.";

export const errorDeNit = (nit: string) =>
  /^(cf|\d{4,12}-?[\dk])$/i.test(nit.trim()) ? null : "Escriba su NIT con guion, o CF.";
