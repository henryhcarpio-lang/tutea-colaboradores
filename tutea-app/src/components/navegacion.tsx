"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { MODULOS } from "@/lib/modulos";

/** Puntito rojo de aviso, mismo lenguaje visual en cualquier ícono del menú. */
function Aviso({ cantidad, flotante = false }: { cantidad: number; flotante?: boolean }) {
  if (cantidad === 0) return null;
  return (
    <span
      title={`${cantidad} ${cantidad === 1 ? "contrato vence" : "contratos vencen"} pronto`}
      className={`${
        flotante ? "absolute -right-1 -top-1" : "ml-auto"
      } grid h-4 min-w-4 place-items-center rounded-full bg-peligro px-1 text-[10px] font-semibold leading-none text-white`}
    >
      {cantidad}
    </span>
  );
}

/**
 * Menú lateral colapsado o no. Se recuerda en el navegador de cada persona
 * (localStorage) y se lee con useSyncExternalStore para que en el servidor
 * salga siempre expandido y no haya saltos al hidratar más que el propio.
 */
const CLAVE_MENU = "tutea-menu-colapsado";
const EVENTO_MENU = "tutea-menu-colapsado";
function suscribirMenu(aviso: () => void) {
  window.addEventListener(EVENTO_MENU, aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener(EVENTO_MENU, aviso);
    window.removeEventListener("storage", aviso);
  };
}
function leerMenu(): boolean {
  try {
    return localStorage.getItem(CLAVE_MENU) === "1";
  } catch {
    return false;
  }
}
function guardarMenu(colapsado: boolean) {
  try {
    localStorage.setItem(CLAVE_MENU, colapsado ? "1" : "0");
  } catch {}
  window.dispatchEvent(new Event(EVENTO_MENU));
}

function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <Link href="/" title="Inicio" className="flex shrink-0 items-center gap-2.5">
      <Image
        src="/tutea-logo.png"
        alt="Tutea"
        width={1597}
        height={1451}
        priority
        className="h-7 w-auto"
      />
      <span className={compacta ? "sr-only" : "leading-tight"}>
        <span className="block text-[15px] font-semibold tracking-tight">Tutea</span>
        <span className="block text-xs text-texto-suave">Sistema de TH</span>
      </span>
    </Link>
  );
}

function Sesion({
  admin,
  usuario,
  compacta = false,
}: {
  admin: boolean;
  /** Nombre de quien entró por el CAT, si entró por ahí. */
  usuario?: string;
  compacta?: boolean;
}) {
  const dentro = admin || Boolean(usuario);
  const rotulo = usuario ? usuario.split(/\s+/)[0] : "Admin";
  if (compacta) {
    return dentro ? (
      <form action="/api/sesion/salir" method="post">
        <button
          type="submit"
          title={`Salir (${rotulo})`}
          className="grid h-9 w-9 place-items-center rounded-lg text-texto-suave hover:bg-fondo hover:text-texto"
        >
          <LogOut aria-hidden size={17} strokeWidth={1.75} />
          <span className="sr-only">Salir</span>
        </button>
      </form>
    ) : (
      <Link
        href="/ingresar"
        title="Ingresar"
        className="grid h-9 w-9 place-items-center rounded-lg text-texto-suave hover:bg-fondo hover:text-texto"
      >
        <LogIn aria-hidden size={17} strokeWidth={1.75} />
        <span className="sr-only">Ingresar</span>
      </Link>
    );
  }
  if (!dentro) {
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
      <span
        title={usuario ? `${usuario}${admin ? " · administra" : ""}` : undefined}
        className="max-w-28 truncate rounded-full bg-acento-suave px-2.5 py-1 text-xs font-medium text-acento"
      >
        {rotulo}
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
  usuario,
  avisosContratos,
}: {
  admin: boolean;
  usuario?: string;
  /** Contratos que vencen en los próximos 60 días; se marca en Contratos. */
  avisosContratos: number;
}) {
  const ruta = usePathname();
  const esActivo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  const visibles = MODULOS.filter((m) => !m.soloAdmin || admin);
  const colapsado = useSyncExternalStore(suscribirMenu, leerMenu, () => false);

  const enlaces = (vertical: boolean, compacto = false) =>
    visibles.map(({ href, etiqueta, Icono }) => {
      const activo = esActivo(href);
      return (
        <Link
          key={href}
          href={href}
          aria-current={activo ? "page" : undefined}
          title={compacto ? etiqueta : undefined}
          className={`relative flex shrink-0 items-center gap-2.5 rounded-lg text-sm ${
            compacto ? "h-10 w-10 justify-center" : vertical ? "px-3 py-2" : "px-3 py-1.5"
          } ${
            activo
              ? "bg-acento-suave font-medium text-acento"
              : "text-texto-suave hover:bg-fondo hover:text-texto"
          }`}
        >
          <Icono aria-hidden size={17} strokeWidth={1.75} />
          <span className={compacto ? "sr-only" : undefined}>{etiqueta}</span>
          {href === "/contratos" && <Aviso cantidad={avisosContratos} flotante={compacto} />}
        </Link>
      );
    });

  return (
    <>
      {/* Celular */}
      <header className="border-b border-borde/70 bg-superficie/80 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Marca />
          <Sesion admin={admin} usuario={usuario} />
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-3 pb-2">{enlaces(false)}</nav>
      </header>

      {/* Escritorio: barra lateral */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-borde/70 bg-superficie/80 py-5 transition-[width] duration-200 md:flex ${
          colapsado ? "w-[72px] items-center px-2" : "w-60 px-4"
        }`}
      >
        <div className={colapsado ? "" : "px-1"}>
          <Marca compacta={colapsado} />
        </div>
        <nav
          className={`mt-8 flex flex-1 flex-col gap-0.5 overflow-y-auto ${colapsado ? "items-center" : ""}`}
        >
          {enlaces(true, colapsado)}
        </nav>
        <div
          className={`flex border-t border-borde/70 pt-3 ${
            colapsado ? "flex-col items-center gap-1" : "items-center justify-between gap-2 px-1"
          }`}
        >
          <Sesion admin={admin} usuario={usuario} compacta={colapsado} />
          <button
            type="button"
            onClick={() => guardarMenu(!colapsado)}
            title={colapsado ? "Expandir menú" : "Colapsar menú"}
            aria-label={colapsado ? "Expandir menú" : "Colapsar menú"}
            aria-expanded={!colapsado}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-texto-suave hover:bg-fondo hover:text-texto"
          >
            {colapsado ? (
              <PanelLeftOpen aria-hidden size={18} strokeWidth={1.75} />
            ) : (
              <PanelLeftClose aria-hidden size={18} strokeWidth={1.75} />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
