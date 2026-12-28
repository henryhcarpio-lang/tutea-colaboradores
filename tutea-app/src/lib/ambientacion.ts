import type { EscenaId, FiguraId } from "@/components/ambientacion/tipos";

/**
 * La ambientación del calendario: cada mes viste el motivo que lo representa.
 *
 * Vive en código y no en la base: depende solo del mes que se mira, así que se
 * repite todos los años sin que nadie tenga que cargar nada.
 */
export type Ambientacion = {
  id: EscenaId;
  /** Nombre corto, para el selector de los meses con dos motivos. */
  corto: string;
  titulo: string;
  frase: string;
  /** Degradado de la portada, de izquierda a derecha. */
  fondo: [string, string];
  /** Color del texto sobre ese degradado. */
  tinta: string;
  /** Color y tinte para la grilla. */
  color: string;
  suave: string;
  /** Lo que cae (o sube) por la portada. */
  figuras: FiguraId[];
  colores: string[];
  sube?: boolean;
  /**
   * Qué eventos del mes son "el día" del motivo. Se busca en el título y no
   * por fecha porque varios se mueven cada año (compadres, comadres).
   */
  destaca: RegExp;
  /** Último día del mes en que rige, si el mes tiene más de un motivo. */
  hastaDia?: number;
};

const MESES: Record<number, Ambientacion[]> = {
  1: [
    {
      id: "exito",
      corto: "Tutea, un éxito",
      titulo: "Tutea, un éxito",
      frase: "Arranca un año de metas cumplidas y tesis sustentadas.",
      fondo: ["#002a66", "#154db2"],
      tinta: "#ffffff",
      color: "#154db2",
      suave: "#eaf1fd",
      figuras: ["papel", "estrella"],
      colores: ["#22d166", "#ffd54a", "#ffffff"],
      destaca: /a[ñn]o nuevo/i,
      hastaDia: 20,
    },
    {
      id: "compadres",
      corto: "Compadres y comadres",
      titulo: "Compadres y comadres",
      frase: "Serpentina, talco y buena compañía: se viene el carnaval.",
      fondo: ["#a3125f", "#c2410c"],
      tinta: "#ffffff",
      color: "#b5175f",
      suave: "#fdeaf3",
      figuras: ["serpentina", "papel"],
      colores: ["#ffd54a", "#5eead4", "#ffffff", "#f9a8d4"],
      destaca: /compadres|comadres/i,
    },
  ],
  2: [
    {
      id: "valentin",
      corto: "San Valentín",
      titulo: "San Valentín",
      frase: "Mes del amor y la amistad: celebremos al equipo.",
      fondo: ["#9f1239", "#db2777"],
      tinta: "#ffffff",
      color: "#be185d",
      suave: "#fdeaf2",
      figuras: ["corazon"],
      colores: ["#fecdd3", "#fda4af", "#ffffff"],
      sube: true,
      destaca: /amor|amistad|valent[ií]n/i,
    },
  ],
  3: [
    {
      id: "mujer",
      corto: "Día de la Mujer",
      titulo: "Día de la Mujer",
      frase: "Por las mujeres que investigan, lideran y hacen Tutea.",
      fondo: ["#4c1d95", "#8b3fc4"],
      tinta: "#ffffff",
      color: "#6d28d9",
      suave: "#f1ebfe",
      figuras: ["petalo", "flor"],
      colores: ["#e9d5ff", "#fde68a", "#f5d0fe"],
      destaca: /mujer/i,
    },
  ],
  4: [
    {
      id: "tutea",
      corto: "Tutea Tesis",
      titulo: "Tutea Tesis",
      frase: "Asesoría e investigación científica, todos los días.",
      fondo: ["#002a66", "#0b6b52"],
      tinta: "#ffffff",
      color: "#154db2",
      suave: "#eaf1fd",
      figuras: ["birrete", "hoja"],
      colores: ["#22d166", "#ffffff", "#9cc2ff"],
      destaca: /tutea/i,
    },
  ],
  5: [
    {
      id: "trabajador",
      corto: "Día del Trabajador",
      titulo: "Día del Trabajador",
      frase: "Gracias a cada persona que hace posible el trabajo de todos.",
      fondo: ["#1e3a5f", "#b45309"],
      tinta: "#ffffff",
      color: "#b45309",
      suave: "#fef3e2",
      figuras: ["engranaje"],
      colores: ["#fcd34d", "#fdba74", "#ffffff"],
      destaca: /trabaj/i,
    },
  ],
  6: [
    {
      id: "bandera",
      corto: "Arica y la Bandera",
      titulo: "Batalla de Arica y Día de la Bandera",
      frase: "Hasta quemar el último cartucho.",
      fondo: ["#7f1022", "#c8102e"],
      tinta: "#ffffff",
      color: "#c8102e",
      suave: "#fdeaed",
      figuras: ["cinta"],
      colores: ["#ffffff", "#ffb3bf"],
      destaca: /arica|bandera/i,
      hastaDia: 7,
    },
    {
      id: "inti",
      corto: "Inti Raymi",
      titulo: "Inti Raymi",
      frase: "La fiesta del Sol ilumina el Cusco.",
      fondo: ["#fbbf24", "#f59e0b"],
      tinta: "#4a1d03",
      color: "#b45309",
      suave: "#fef5da",
      figuras: ["destello", "chacana"],
      colores: ["#fff7d6", "#b91c1c", "#ffffff"],
      sube: true,
      destaca: /inti raymi/i,
    },
  ],
  7: [
    {
      id: "patrias",
      corto: "Fiestas Patrias",
      titulo: "Independencia del Perú",
      frase: "¡Felices Fiestas Patrias! Somos libres, seámoslo siempre.",
      fondo: ["#c8102e", "#8f0f24"],
      tinta: "#ffffff",
      color: "#c8102e",
      suave: "#fdeaed",
      figuras: ["papel", "cinta"],
      colores: ["#ffffff", "#ffb3bf", "#ffe08a"],
      destaca: /independencia|parada/i,
    },
  ],
  8: [
    {
      id: "aniversario",
      corto: "Aniversario",
      titulo: "Aniversario de Tutea Tesis",
      frase: "Un año más creciendo juntos. ¡Feliz aniversario!",
      fondo: ["#154db2", "#02703a"],
      tinta: "#ffffff",
      color: "#027a2d",
      suave: "#e6f8ee",
      figuras: ["globo"],
      colores: ["#22d166", "#ffd54a", "#9cc2ff", "#ffffff"],
      sube: true,
      destaca: /aniversario/i,
    },
  ],
  9: [
    {
      id: "flores",
      corto: "Flores amarillas",
      titulo: "Flores amarillas",
      frase: "Que a nadie le falte una flor este 21.",
      fondo: ["#fde047", "#facc15"],
      tinta: "#3f2d04",
      color: "#8a5a00",
      suave: "#fef9d7",
      figuras: ["petalo", "flor"],
      colores: ["#ffffff", "#f59e0b", "#fff3b0"],
      destaca: /flores/i,
    },
  ],
  10: [
    {
      id: "halloween",
      corto: "Halloween",
      titulo: "Halloween Tutea",
      frase: "Lo único que da miedo es dejar la tesis para el final.",
      fondo: ["#1e1033", "#5b2183"],
      tinta: "#ffffff",
      color: "#c2410c",
      suave: "#fff0e5",
      figuras: ["murcielago"],
      colores: ["#0d0618", "#fb923c"],
      sube: true,
      destaca: /halloween/i,
    },
  ],
  11: [
    {
      id: "hombre",
      corto: "Día del Hombre",
      titulo: "Día del Hombre",
      frase: "Reconocemos a los hombres que suman en el equipo.",
      fondo: ["#0f2a43", "#0e6a86"],
      tinta: "#ffffff",
      color: "#0e6a86",
      suave: "#e4f4f8",
      figuras: ["bigote", "corbatin"],
      colores: ["#a5e3f2", "#ffffff", "#fcd34d"],
      destaca: /hombre/i,
    },
  ],
  12: [
    {
      id: "navidad",
      corto: "Navidad",
      titulo: "Feliz Navidad",
      frase: "Tiempo de compartir, agradecer y descansar en familia.",
      fondo: ["#0b4d32", "#a3152c"],
      tinta: "#ffffff",
      color: "#b01c34",
      suave: "#fdecee",
      figuras: ["copo", "punto"],
      colores: ["#ffffff"],
      destaca: /navidad/i,
      hastaDia: 25,
    },
    {
      id: "anionuevo",
      corto: "Año Nuevo",
      titulo: "¡Feliz Año Nuevo!",
      frase: "Cerramos el año juntos y brindamos por el que viene.",
      fondo: ["#0b1030", "#3b2a78"],
      tinta: "#ffffff",
      color: "#8a5a00",
      suave: "#fdf5dc",
      figuras: ["destello", "papel"],
      colores: ["#ffd54a", "#ffffff", "#f0abfc"],
      destaca: /a[ñn]o nuevo|fin de a[ñn]o/i,
    },
  ],
};

export function ambientacionesDelMes(mes: number): Ambientacion[] {
  return MESES[mes] ?? MESES[4];
}

/**
 * Cuál motivo mostrar primero en un mes con más de uno. Manda la fecha de hoy
 * en Lima: un mes futuro abre con el primero y uno pasado con el último.
 */
export function indiceVigente(anio: number, mes: number, hoyISO: string): number {
  const lista = ambientacionesDelMes(mes);
  const periodo = `${anio}-${String(mes).padStart(2, "0")}`;
  const periodoHoy = hoyISO.slice(0, 7);
  if (periodoHoy < periodo) return 0;
  if (periodoHoy > periodo) return lista.length - 1;
  const dia = Number(hoyISO.slice(8, 10));
  const i = lista.findIndex((a) => dia <= (a.hastaDia ?? 31));
  return i === -1 ? lista.length - 1 : i;
}
