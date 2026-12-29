import { createHmac, timingSafeEqual } from "node:crypto";

// Sesión de quien entra por el CAT (el portal de sistemas de Tutea). Va aparte
// de auth.ts porque también la lee proxy.ts, que no usa cookies() de Next.

export const COOKIE_SESION = "tutea_sesion";
export const DURACION_SESION_S = 60 * 60 * 12; // 12 h: una jornada de trabajo

/** Identificador de este sistema en el CAT. */
export const APP_CAT = "talento-humano";

export type Sesion = {
  email: string;
  nombre: string;
  /** Foto de perfil del CAT, si tiene. */
  foto?: string;
  /** Rol "admin" en este sistema o administrador del CAT: puede crear y editar. */
  admin: boolean;
  expiraEn: number;
};

/**
 * Con CAT_SSO_SECRET configurada, el CAT es la única puerta de entrada. Sin
 * ella el sistema funciona como antes (vista pública + clave de gerencia).
 */
export function catActivo(): boolean {
  return Boolean(process.env.CAT_SSO_SECRET);
}

export function urlDelCat(volver = "/"): string {
  const base = process.env.CAT_URL || "https://cat-tutea.vercel.app";
  const url = new URL(`/go/${APP_CAT}`, base);
  if (volver !== "/") url.searchParams.set("volver", volver);
  return url.toString();
}

/** Solo rutas de este mismo sitio; cualquier otra cosa lleva al inicio. */
export function rutaInterna(valor: string | null | undefined): string {
  if (!valor || !valor.startsWith("/")) return "/";
  try {
    const base = "http://interno.invalid";
    const url = new URL(valor, base);
    if (url.origin !== base) return "/";
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}

/** Comparación en tiempo constante; evita filtrar claves por temporización. */
export function igualSeguro(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function firmar(cuerpo: string): string {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto) throw new Error("Falta SESSION_SECRET en las variables de entorno.");
  return createHmac("sha256", secreto).update(`cat.${cuerpo}`).digest("hex");
}

export function sellarSesion(sesion: Sesion): string {
  const cuerpo = Buffer.from(JSON.stringify(sesion)).toString("base64url");
  return `${cuerpo}.${firmar(cuerpo)}`;
}

export function abrirSesion(cookie: string | undefined): Sesion | null {
  if (!cookie) return null;
  const [cuerpo, firma] = cookie.split(".");
  if (!cuerpo || !firma) return null;
  try {
    if (!igualSeguro(firma, firmar(cuerpo))) return null;
    const sesion = JSON.parse(Buffer.from(cuerpo, "base64url").toString()) as Sesion;
    return sesion.expiraEn > Date.now() ? sesion : null;
  } catch {
    return null;
  }
}
