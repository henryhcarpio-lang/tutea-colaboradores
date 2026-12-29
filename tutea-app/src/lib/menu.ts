import { MODULOS, type Modulo } from "@/lib/modulos";

/**
 * El orden del menú que eligió cada persona. Va en una cookie y no en la base:
 * es un gusto de cada navegador, y así el servidor ya dibuja el menú ordenado,
 * sin que las pestañas salten al cargar.
 */
export const COOKIE_MENU = "tutea_menu";

/** "Inicio" queda siempre primero; el resto se puede mover. */
export const MOVIBLES = MODULOS.filter((m) => m.href !== "/");

/** Orden completo a partir de lo guardado. Ignora lo que no exista y agrega al
 * final los módulos nuevos, para que ninguno desaparezca del menú. */
export function ordenar(guardado: string | undefined): string[] {
  const validos = MOVIBLES.map((m) => m.href);
  const elegidos = (guardado ?? "")
    .split(".")
    .map((c) => `/${c}`)
    .filter((h, i, lista) => validos.includes(h) && lista.indexOf(h) === i);
  return [...elegidos, ...validos.filter((h) => !elegidos.includes(h))];
}

export function valorCookie(orden: string[]): string {
  return orden.map((h) => h.slice(1)).join(".");
}

export function modulosEnOrden(orden: string[]): Modulo[] {
  return orden.flatMap((h) => MOVIBLES.find((m) => m.href === h) ?? []);
}
