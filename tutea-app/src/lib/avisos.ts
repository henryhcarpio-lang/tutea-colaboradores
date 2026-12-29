/** Avisos de escritorio: tipos y preferencias, compartidos por servidor y navegador. */
export type TipoAviso = "eventos" | "cumpleanos" | "contratos";

export type Aviso = {
  /** Único por aviso y día: evita mostrar dos veces lo mismo. */
  id: string;
  tipo: TipoAviso;
  titulo: string;
  cuerpo: string;
  href: string;
};

export type PreferenciasAvisos = { activo: boolean } & Record<TipoAviso, boolean>;

export const PREFERENCIAS_INICIALES: PreferenciasAvisos = {
  activo: false,
  eventos: true,
  cumpleanos: true,
  contratos: true,
};

const CLAVE = "tutea-avisos";
const EVENTO = "tutea-avisos";

/** Texto crudo, para que useSyncExternalStore compare por valor. */
export function leerCrudo(): string {
  try {
    return localStorage.getItem(CLAVE) ?? "";
  } catch {
    return "";
  }
}

export function interpretar(crudo: string): PreferenciasAvisos {
  try {
    return { ...PREFERENCIAS_INICIALES, ...(JSON.parse(crudo) as Partial<PreferenciasAvisos>) };
  } catch {
    return PREFERENCIAS_INICIALES;
  }
}

export function guardarPreferencias(p: PreferenciasAvisos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

export function suscribir(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener("storage", aviso);
  };
}

/** Muestra una notificación del sistema. Devuelve false si el equipo no la admite
 * (Chrome en Android, por ejemplo, no acepta avisos creados desde la página). */
export function mostrarAviso(a: Pick<Aviso, "id" | "titulo" | "cuerpo" | "href">): boolean {
  try {
    const n = new Notification(a.titulo, { body: a.cuerpo, icon: "/tutea-logo.png", tag: a.id });
    n.onclick = () => {
      window.focus();
      window.location.assign(a.href);
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}
