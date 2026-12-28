import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { esAdmin, sesionActual } from "@/lib/auth";
import { catActivo, rutaInterna, urlDelCat } from "@/lib/sesion";
import { FormularioIngreso } from "./formulario";

export const metadata = { title: "Ingresar" };

export default async function Ingresar({
  searchParams,
}: {
  searchParams: Promise<{ volver?: string | string[]; error?: string }>;
}) {
  if (catActivo()) {
    const { volver, error } = await searchParams;
    const destino = rutaInterna(typeof volver === "string" ? volver : "/");
    if (await sesionActual()) redirect(destino);

    return (
      <div className="aparecer mx-auto max-w-sm py-16 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo local */}
        <img src="/tutea-logo.png" alt="Tutea" className="mx-auto h-14 w-auto" />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Sistema de TH</h1>
        <p className="mt-2 text-sm leading-relaxed text-texto-suave">
          Ingresa con tu cuenta del CAT, la misma de todos los sistemas de Tutea.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-peligro-suave px-4 py-3 text-sm text-peligro">
            El pase del CAT venció o no es válido. Vuelve a intentarlo.
          </p>
        )}
        <a
          href={urlDelCat(destino)}
          className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-acento px-4 py-3 text-sm font-semibold text-white hover:bg-acento-fuerte"
        >
          <LogIn aria-hidden size={17} strokeWidth={1.75} />
          Ingresar con el CAT
        </a>
      </div>
    );
  }

  if (await esAdmin()) redirect("/");

  return (
    <div className="aparecer mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Acceso de gerencia
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-texto-suave">
        Consultar horarios, vidas y cumpleaños no requiere clave. Esto es solo
        para crear y editar.
      </p>
      <FormularioIngreso />
    </div>
  );
}
