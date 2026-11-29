export const MARCA = "Jzet Labs";
export const WHATSAPP_NUMBER = "50239915890";
export const WHATSAPP_DISPLAY = "+502 3991-5890";
export const EMAIL = "jzetlabs@gmail.com";

export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const WA_HOLA = whatsappLink("Hola, Joshua. Vi la página de Jzet Labs y quiero platicar sobre un sistema para mi empresa.");

export const WA_DIAGNOSTICO = whatsappLink("Hola, Joshua. Quiero agendar un diagnóstico operativo sin costo para mi empresa.");
