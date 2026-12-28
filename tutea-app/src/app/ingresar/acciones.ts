"use server";

import { redirect } from "next/navigation";
import { claveEsValida, iniciarSesionAdmin } from "@/lib/auth";
import { catActivo } from "@/lib/sesion";

export type EstadoIngreso = { error?: string };

export async function ingresar(
  _estadoPrevio: EstadoIngreso,
  datos: FormData,
): Promise<EstadoIngreso> {
  // Con el CAT activo la clave compartida deja de servir.
  if (catActivo()) return { error: "Ingresa con tu cuenta del CAT." };

  const clave = String(datos.get("clave") ?? "");

  if (!clave) return { error: "Escribe la clave para continuar." };
  if (!claveEsValida(clave)) return { error: "La clave no es correcta." };

  await iniciarSesionAdmin();
  redirect("/");
}
