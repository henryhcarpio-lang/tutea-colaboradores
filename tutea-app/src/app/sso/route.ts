import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import {
  APP_CAT,
  catActivo,
  COOKIE_SESION,
  DURACION_SESION_S,
  rutaInterna,
  sellarSesion,
} from "@/lib/sesion";

/** Solo direcciones https y cortas: va dentro de la cookie de sesión. */
function fotoDelCat(valor: unknown): string | undefined {
  return typeof valor === "string" && /^https:\/\//.test(valor) && valor.length <= 1000
    ? valor
    : undefined;
}

/**
 * Llegada desde el CAT: trae un pase firmado que dura 60 segundos. Se verifica
 * y se cambia por la sesión propia. El rol lo decide el CAT; acá no hay tabla
 * de usuarios.
 */
export async function GET(peticion: NextRequest) {
  const ir = (ruta: string) => {
    const respuesta = NextResponse.redirect(new URL(ruta, peticion.url), { status: 303 });
    // El pase viaja en la URL: que no se filtre ni quede guardado.
    respuesta.headers.set("Referrer-Policy", "no-referrer");
    respuesta.headers.set("Cache-Control", "no-store");
    return respuesta;
  };
  if (!catActivo()) return ir("/");

  const parametros = peticion.nextUrl.searchParams;
  try {
    const { payload } = await jwtVerify(
      parametros.get("token") ?? "",
      new TextEncoder().encode(process.env.CAT_SSO_SECRET),
      { algorithms: ["HS256"], audience: APP_CAT, requiredClaims: ["exp", "email", "role"] },
    );
    const email = String(payload.email).toLowerCase();
    const respuesta = ir(rutaInterna(parametros.get("volver")));
    respuesta.cookies.set(
      COOKIE_SESION,
      sellarSesion({
        email,
        nombre: String(payload.name || email),
        foto: fotoDelCat(payload.picture),
        // Administra quien tiene el rol en este sistema o es administrador del
        // CAT: ahí una fila "usuario" le gana al permiso general de gerencia.
        admin: payload.role === "admin" || payload.cat_admin === true,
        expiraEn: Date.now() + DURACION_SESION_S * 1000,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: DURACION_SESION_S,
      },
    );
    return respuesta;
  } catch {
    return ir("/ingresar?error=pase");
  }
}
