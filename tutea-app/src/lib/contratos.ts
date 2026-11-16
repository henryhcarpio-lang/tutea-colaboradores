/**
 * Avisos de vencimiento de contrato. Gerencia recibe una alerta en el sistema
 * al llegar a cada uno de estos hitos antes de la fecha de fin: a los 60, 30,
 * 15 y 7 días. Sin cron: se calcula cada vez que un admin abre una página.
 */
export const HITOS_AVISO = [7, 15, 30, 60] as const;
export type Hito = (typeof HITOS_AVISO)[number];

/** Ventana de la pestaña "Por vencer" y del aviso más temprano. */
export const DIAS_POR_VENCER = 60;

const MS_DIA = 24 * 60 * 60 * 1000;

/** Días que faltan entre dos fechas `date` (medianoche UTC). */
export function diasHasta(hoy: Date, fin: Date): number {
  return Math.round((fin.getTime() - hoy.getTime()) / MS_DIA);
}

/** El hito más cercano que ya se alcanzó (≤7 → 7, ≤15 → 15...), o null si falta más de 60. */
export function hitoDe(diasRestantes: number): Hito | null {
  if (diasRestantes < 0) return null;
  return HITOS_AVISO.find((h) => diasRestantes <= h) ?? null;
}

/** Colores por urgencia, del más urgente al más tranquilo. */
export const ESTILO_HITO: Record<Hito, string> = {
  7: "bg-peligro text-white",
  15: "bg-peligro-suave text-peligro",
  30: "bg-amber-100 text-amber-800",
  60: "bg-acento-suave text-acento",
};

export function textoDiasRestantes(dias: number): string {
  if (dias === 0) return "Vence hoy";
  if (dias === 1) return "Vence mañana";
  return `Vence en ${dias} días`;
}

/** Duraciones típicas que gerencia elige al cargar un contrato. */
export const DURACIONES_RAPIDAS = [
  { meses: 3, etiqueta: "3 meses" },
  { meses: 6, etiqueta: "6 meses" },
  { meses: 12, etiqueta: "1 año" },
] as const;

/**
 * Fecha de fin para un contrato de N meses que empieza en `inicioISO`
 * (YYYY-MM-DD): el día anterior al mismo día N meses después
 * (1 ene + 6 meses → 30 jun).
 */
export function finPorDuracion(inicioISO: string, meses: number): string {
  const [a, m, d] = inicioISO.split("-").map(Number);
  const fin = new Date(Date.UTC(a, m - 1 + meses, d));
  // Si el día no existe en el mes destino (31 → 30 de junio), se ajusta al último.
  if (fin.getUTCDate() !== d) fin.setUTCDate(0);
  else fin.setUTCDate(fin.getUTCDate() - 1);
  return fin.toISOString().slice(0, 10);
}

/** "6 meses", "1 año", "1 año y 3 meses", "3 meses y 16 días", "20 días" (fin incluido). */
export function duracionLegible(desdeISO: string, hastaISO: string): string {
  const [a1, m1, d1] = desdeISO.split("-").map(Number);
  const finMasUno = new Date(`${hastaISO}T00:00:00Z`);
  finMasUno.setUTCDate(finMasUno.getUTCDate() + 1);

  let meses = (finMasUno.getUTCFullYear() - a1) * 12 + (finMasUno.getUTCMonth() + 1 - m1);
  if (finMasUno.getUTCDate() < d1) meses -= 1;
  // Días sueltos después de los meses completos.
  const base = new Date(Date.UTC(a1, m1 - 1 + Math.max(meses, 0), d1));
  const dias = Math.round((finMasUno.getTime() - base.getTime()) / 86400000);

  const anios = Math.floor(Math.max(meses, 0) / 12);
  const resto = Math.max(meses, 0) % 12;
  const partes = [
    anios ? `${anios} ${anios === 1 ? "año" : "años"}` : "",
    resto ? `${resto} ${resto === 1 ? "mes" : "meses"}` : "",
    dias > 0 ? `${dias} ${dias === 1 ? "día" : "días"}` : "",
  ].filter(Boolean);
  if (partes.length === 0) return "—";
  return partes.length === 1 ? partes[0] : `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;
}
