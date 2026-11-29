import { EMAIL, WHATSAPP_DISPLAY } from "@/data/site";

export type DocumentoId = "terminos" | "privacidad" | "propiedad" | "garantia";

export type Documento = {
  id: DocumentoId;
  titulo: string;
  resumen: string;
  apartados: { titulo: string; parrafos: string[] }[];
};

export const VIGENCIA = "Vigente desde el 29 de noviembre de 2026";

export const DOCUMENTOS: Documento[] = [
  {
    id: "terminos",
    titulo: "Términos y Condiciones de Servicio",
    resumen: "Cómo se contrata, se entrega y se paga un proyecto con Jzet Labs.",
    apartados: [
      {
        titulo: "Quién presta el servicio",
        parrafos: [`Jzet Labs es el nombre comercial con el que Joshua Zet presta servicios de desarrollo web y software desde Ciudad de Guatemala. Contacto: ${EMAIL} y WhatsApp ${WHATSAPP_DISPLAY}.`],
      },
      {
        titulo: "Cotización y contratación",
        parrafos: [
          "El precio final, el alcance, la forma de pago y la fecha de entrega se acuerdan por escrito. El proyecto inicia cuando usted acepta la cotización y entrega lo que en ella se indique.",
          "Todo lo que no esté en la cotización aceptada se cotiza aparte. A los precios se les suma el 5% de factura.",
        ],
      },
      {
        titulo: "Plazos",
        parrafos: ["Los plazos se cuentan desde que recibo sus textos, fotos, accesos e información. Los atrasos en esa entrega o en sus aprobaciones mueven la fecha en la misma medida."],
      },
      {
        titulo: "Suscripción mensual",
        parrafos: ["El sistema se presta como servicio mientras la suscripción esté activa y al día. Puede cancelarla avisando con un mes de anticipación y le entrego su información en Excel."],
      },
      {
        titulo: "Sus responsabilidades",
        parrafos: ["Usted declara que tiene derecho a usar los textos, fotografías, marcas y datos que me entrega, y que son veraces. Es responsable de lo que venda, publique o facture con su página o sistema."],
      },
      {
        titulo: "Servicios de terceros y responsabilidad",
        parrafos: [
          "Pasarelas de pago, bancos, certificadores FEL, WhatsApp, dominios y servidores tienen sus propias condiciones, comisiones y disponibilidad. No respondo por interrupciones o cambios que ellos hagan.",
          "En la medida en que la ley lo permita, la responsabilidad de Jzet Labs por un proyecto no excede lo que usted pagó por ese proyecto y no cubre ganancias dejadas de percibir.",
        ],
      },
      {
        titulo: "Ley aplicable",
        parrafos: [
          "Estos términos se rigen por las leyes de la República de Guatemala. Cualquier diferencia se intenta resolver primero de forma directa y, si no es posible, ante los tribunales del departamento de Guatemala.",
          "Nada de lo aquí escrito limita los derechos que le reconoce la Ley de Protección al Consumidor y Usuario, Decreto 6-2003. Si su cotización o contrato dice algo distinto, prevalece lo firmado.",
        ],
      },
    ],
  },
  {
    id: "privacidad",
    titulo: "Política de Privacidad y Protección de Datos",
    resumen: "Qué datos recibo, para qué los uso y cómo pedir que se borren.",
    apartados: [
      {
        titulo: "Datos que recibo",
        parrafos: [
          "Los que usted me envía por WhatsApp o correo, como su nombre, negocio, teléfono y la descripción de su proyecto.",
          "El formulario para agendar una llamada no guarda sus datos en este sitio: arma un mensaje y abre WhatsApp. Solo me llega si usted lo envía.",
        ],
      },
      {
        titulo: "Para qué los uso",
        parrafos: ["Para responderle, cotizar, prestar el servicio contratado y cumplir obligaciones de facturación. No vendo ni alquilo sus datos."],
      },
      {
        titulo: "Servicios que intervienen",
        parrafos: ["WhatsApp, el correo de Google, el alojamiento en Vercel y las tipografías de Google Fonts operan con sus propias políticas y pueden registrar datos técnicos como su dirección IP."],
      },
      {
        titulo: "Muestras en vivo",
        parrafos: ["Lo que usted escribe en las muestras se guarda en su propio navegador para que pueda probarlas. Si una muestra abre WhatsApp, el mensaje se envía solo si usted lo confirma. No ingrese en ellas datos sensibles."],
      },
      {
        titulo: "Datos de los clientes de su negocio",
        parrafos: ["Los datos que su página o sistema reúna de sus clientes son responsabilidad suya y le pertenecen. Los consulto solo cuando hace falta para prestar el servicio y los mantengo en reserva."],
      },
      {
        titulo: "Sus solicitudes",
        parrafos: [`Puede pedir ver, corregir o borrar sus datos escribiendo a ${EMAIL}. Conservo lo necesario para atenderle y para cumplir obligaciones contables o legales.`],
      },
    ],
  },
  {
    id: "propiedad",
    titulo: "Propiedad Intelectual y Entrega de Código",
    resumen: "De quién es el código y cuándo se le entrega.",
    apartados: [
      {
        titulo: "Pago único",
        parrafos: ["Pagado el total, el código desarrollado para su proyecto y su contenido son suyos y se le entregan, sin rentas por usuario. La cesión queda por escrito en su cotización o contrato."],
      },
      {
        titulo: "Componentes de terceros y herramientas propias",
        parrafos: [
          "Las librerías de código abierto y los servicios de terceros conservan sus propias licencias.",
          "Las utilidades generales que reutilizo en varios proyectos siguen siendo mías; usted recibe permiso permanente para usarlas dentro de su sistema.",
        ],
      },
      {
        titulo: "Suscripción mensual",
        parrafos: ["El código sigue siendo de Jzet Labs y usted lo usa como servicio mientras la suscripción esté activa. Su información es suya."],
      },
      {
        titulo: "Su marca y este sitio",
        parrafos: [
          "Sus logos, textos y fotografías siguen siendo suyos. Muestro su proyecto en mi portafolio solo con su autorización.",
          "El diseño, los textos y las muestras de este sitio están protegidos por la Ley de Derecho de Autor y Derechos Conexos, Decreto 33-98, y no pueden copiarse sin permiso.",
        ],
      },
    ],
  },
  {
    id: "garantia",
    titulo: "Garantía y Alcance de Cotizaciones",
    resumen: "Qué significa un precio “desde” y qué cubre la garantía.",
    apartados: [
      {
        titulo: "Precios publicados",
        parrafos: ["Los precios y totales de este sitio, incluidos los del cotizador, son estimaciones base y no una oferta definitiva. Obliga la cotización formal por escrito, con la vigencia que ella indique."],
      },
      {
        titulo: "Qué cubre",
        parrafos: [
          "Corrijo sin costo las fallas de mi trabajo frente a lo cotizado, durante el plazo de garantía que indique su cotización.",
          "Con pago único, el primer mes corrijo textos y precios sin cobrarle.",
        ],
      },
      {
        titulo: "Qué no cubre",
        parrafos: ["Cambios hechos por otras personas, fallas de servicios externos, funciones nuevas ni resultados de ventas o posiciones en buscadores."],
      },
      {
        titulo: "Funciones que dependen de terceros",
        parrafos: [
          "El cobro con tarjeta y las cuotas requieren que el banco o procesador apruebe la afiliación de su negocio. La factura electrónica FEL requiere su registro en la SAT y un certificador autorizado. La API de WhatsApp requiere la aprobación de Meta.",
          "Las comisiones y cuotas de esos proveedores se pagan aparte.",
        ],
      },
    ],
  },
];
