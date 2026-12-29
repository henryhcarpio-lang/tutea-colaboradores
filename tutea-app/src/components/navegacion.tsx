"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, PanelLeftClose, PanelLeftOpen, Settings } from "lucide-react";
import { FotoUsuario } from "@/components/foto-usuario";
import { modulosEnOrden } from "@/lib/menu";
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

export type Usuario = { nombre: string; fotos: string[] };

function Sesion({
  admin,
  usuario,
  compacta = false,
}: {
  admin: boolean;
  /** Quien entró por el CAT, si entró por ahí. */
  usuario?: Usuario;
  compacta?: boolean;
}) {
  if (!admin && !usuario) {
    // Discreto a propósito: sin el CAT, la puerta de entrada es la vista
    // pública, no el login.
    return (
      <Link
        href="/ingresar"
        title="Ingresar"
        className={`flex items-center gap-1.5 rounded-lg text-sm text-texto-suave hover:text-texto ${compacta ? "h-9 w-9 justify-center" : ""}`}
      >
        <LogIn aria-hidden size={16} strokeWidth={1.75} />
        <span className={compacta ? "sr-only" : undefined}>Ingresar</span>
      </Link>
    );
  }

  const nombre = usuario?.nombre ?? "Admin";
  return (
    <div className={`flex min-w-0 items-center gap-2 ${compacta ? "flex-col" : ""}`}>
      <span title={nombre} className="shrink-0">
        <FotoUsuario nombre={nombre} fotos={usuario?.fotos ?? []} />
      </span>
      <span className={compacta ? "sr-only" : "min-w-0 leading-tight"}>
        <span className="block max-w-24 truncate text-sm font-semibold">
          {nombre.split(/\s+/)[0]}
        </span>
        {admin && usuario && (
          <span className="block text-[11px] text-texto-suave">Administra</span>
        )}
      </span>
      <form action="/api/sesion/salir" method="post" className="shrink-0">
        <button
          type="submit"
          title="Salir"
          className="grid h-9 w-9 place-items-center rounded-lg text-texto-suave hover:bg-fondo hover:text-texto"
        >
          <LogOut aria-hidden size={17} strokeWidth={1.75} />
          <span className="sr-only">Salir</span>
        </button>
      </form>
    </div>
  );
}

/** Acceso a la configuración: abajo en la barra, arriba en el celular. */
function Ajustes({ activo, conTexto = false }: { activo: boolean; conTexto?: boolean }) {
  return (
    <Link
      href="/configuracion"
      title="Configuración"
      aria-current={activo ? "page" : undefined}
      className={`flex h-9 shrink-0 items-center gap-2.5 rounded-lg text-sm ${
        conTexto ? "px-3" : "w-9 justify-center"
      } ${
        activo ? "bg-acento-suave text-acento" : "text-texto-suave hover:bg-fondo hover:text-texto"
      }`}
    >
      <Settings aria-hidden size={17} strokeWidth={1.75} />
      <span className={conTexto ? undefined : "sr-only"}>Configuración</span>
    </Link>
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
  orden,
  avisosContratos,
}: {
  admin: boolean;
  usuario?: Usuario;
  /** Rutas en el orden que eligió la persona en Configuración. */
  orden: string[];
  /** Contratos que vencen en los próximos 60 días; se marca en Contratos. */
  avisosContratos: number;
}) {
  const ruta = usePathname();
  const esActivo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  const visibles = [...MODULOS.filter((m) => m.href === "/"), ...modulosEnOrden(orden)].filter(
    (m) => !m.soloAdmin || admin,
  );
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
          <div className="flex min-w-0 items-center gap-1">
            <Ajustes activo={esActivo("/configuracion")} />
            <Sesion admin={admin} usuario={usuario} />
          </div>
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
            colapsado ? "flex-col items-center gap-1" : "flex-col gap-2"
          }`}
        >
          <Sesion admin={admin} usuario={usuario} compacta={colapsado} />
          <div className={`flex items-center ${colapsado ? "flex-col" : "justify-between"}`}>
          <Ajustes activo={esActivo("/configuracion")} conTexto={!colapsado} />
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
        </div>
      </aside>
    </>
  );
}
