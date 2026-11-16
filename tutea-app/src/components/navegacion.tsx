"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, LogOut } from "lucide-react";
import { MODULOS } from "@/lib/modulos";

/** Puntito rojo de aviso, mismo lenguaje visual en cualquier ícono del menú. */
function Aviso({ cantidad }: { cantidad: number }) {
  if (cantidad === 0) return null;
  return (
    <span
      title={`${cantidad} ${cantidad === 1 ? "contrato vence" : "contratos vencen"} pronto`}
      className="ml-auto grid h-4 min-w-4 place-items-center rounded-full bg-peligro px-1 text-[10px] font-semibold leading-none text-white"
    >
      {cantidad}
    </span>
  );
}

function Marca() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <Image
        src="/tutea-logo.png"
        alt="Tutea"
        width={1597}
        height={1451}
        priority
        className="h-7 w-auto"
      />
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight">Tutea</span>
        <span className="block text-xs text-texto-suave">Sistema de TH</span>
      </span>
    </Link>
  );
}

function Sesion({ admin }: { admin: boolean }) {
  if (!admin) {
    // Discreto a propósito: la puerta de entrada del sistema es la vista
    // pública, no el login.
    return (
      <Link
        href="/ingresar"
        className="flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"
      >
        <LogIn aria-hidden size={16} strokeWidth={1.75} />
        Ingresar
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <span className="rounded-full bg-acento-suave px-2.5 py-1 text-xs font-medium text-acento">
        Admin
      </span>
      <form action="/api/sesion/salir" method="post">
        <button
          type="submit"
          className="flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"
        >
          <LogOut aria-hidden size={16} strokeWidth={1.75} />
          Salir
        </button>
      </form>
    </div>
  );
}

/**
 * Barra lateral fija en pantallas medianas y grandes; en el celular se
 * convierte en una cabecera con el menú en una fila deslizable, porque una
 * columna de 9 módulos se comería media pantalla.
 */
export function Navegacion({
  admin,
  avisosContratos,
}: {
  admin: boolean;
  /** Contratos que vencen en los próximos 60 días; se marca en Contratos. */
  avisosContratos: number;
}) {
  const ruta = usePathname();
  const esActivo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  const visibles = MODULOS.filter((m) => !m.soloAdmin || admin);

  const enlaces = (vertical: boolean) =>
    visibles.map(({ href, etiqueta, Icono }) => {
      const activo = esActivo(href);
      return (
        <Link
          key={href}
          href={href}
          aria-current={activo ? "page" : undefined}
          className={`flex shrink-0 items-center gap-2.5 rounded-lg text-sm ${
            vertical ? "px-3 py-2" : "px-3 py-1.5"
          } ${
            activo
              ? "bg-acento-suave font-medium text-acento"
              : "text-texto-suave hover:bg-fondo hover:text-texto"
          }`}
        >
          <Icono aria-hidden size={17} strokeWidth={1.75} />
          {etiqueta}
          {href === "/contratos" && <Aviso cantidad={avisosContratos} />}
        </Link>
      );
    });

  return (
    <>
      {/* Celular */}
      <header className="border-b border-borde/70 bg-superficie/80 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Marca />
          <Sesion admin={admin} />
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-3 pb-2">{enlaces(false)}</nav>
      </header>

      {/* Escritorio: barra lateral */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-borde/70 bg-superficie/80 px-4 py-5 md:flex">
        <div className="px-1">
          <Marca />
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-0.5 overflow-y-auto">{enlaces(true)}</nav>
        <div className="border-t border-borde/70 px-1 pt-4">
          <Sesion admin={admin} />
        </div>
      </aside>
    </>
  );
}
