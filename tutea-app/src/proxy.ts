import { NextResponse, type NextRequest } from "next/server";
import { abrirSesion, catActivo, COOKIE_SESION } from "@/lib/sesion";

/**
 * Con el CAT activo, nada del sistema se ve sin sesión: ni páginas ni fotos ni
 * documentos. No se redirige directo al CAT sino a /ingresar, que tiene el
 * botón: si el CAT devolviera a alguien sin identificarlo, una redirección
 * automática quedaría dando vueltas sin fin.
 */
export function proxy(peticion: NextRequest) {
  if (!catActivo()) return NextResponse.next();
  if (abrirSesion(peticion.cookies.get(COOKIE_SESION)?.value)) return NextResponse.next();

  const { pathname, search } = peticion.nextUrl;
  if (pathname.startsWith("/api/")) {
    return new NextResponse("No autorizado", { status: 401 });
  }
  const destino = new URL("/ingresar", peticion.url);
  if (pathname !== "/") destino.searchParams.set("volver", pathname + search);
  return NextResponse.redirect(destino, { status: 303 });
}

export const config = {
  matcher: [
    "/((?!_next/static|favicon\\.ico$|tutea-logo\\.png$|ingresar$|sso$|api/sesion/salir$).*)",
  ],
};
