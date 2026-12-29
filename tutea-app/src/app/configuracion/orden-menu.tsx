"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, GripVertical, RotateCcw } from "lucide-react";
import { COOKIE_MENU, modulosEnOrden, ordenar, valorCookie } from "@/lib/menu";

const UN_ANIO_S = 60 * 60 * 24 * 365;

function guardarCookie(orden: string[]) {
  document.cookie = `${COOKIE_MENU}=${valorCookie(orden)}; path=/; max-age=${UN_ANIO_S}; samesite=lax`;
}

export function OrdenMenu({ inicial, admin }: { inicial: string[]; admin: boolean }) {
  const router = useRouter();
  const [orden, setOrden] = useState(inicial);
  const [arrastrado, setArrastrado] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState("");
  const visibles = modulosEnOrden(orden).filter((m) => !m.soloAdmin || admin);

  function guardar(nuevo: string[]) {
    guardarCookie(nuevo);
    router.refresh();
  }

  /** Mueve un módulo al lugar de otro; así los ocultos conservan su posición. */
  function mover(href: string, destino: string): string[] {
    const nuevo = [...orden];
    const desde = nuevo.indexOf(href);
    const hasta = nuevo.indexOf(destino);
    nuevo.splice(desde, 1);
    nuevo.splice(hasta, 0, href);
    setOrden(nuevo);
    return nuevo;
  }

  function paso(i: number, delta: -1 | 1) {
    guardar(mover(visibles[i].href, visibles[i + delta].href));
    setAnuncio(`${visibles[i].etiqueta} pasó al puesto ${i + delta + 1}.`);
  }

  function restablecer() {
    const nuevo = ordenar(undefined);
    setOrden(nuevo);
    guardar(nuevo);
    setAnuncio("Se restableció el orden original.");
  }

  const boton =
    "grid h-9 w-9 place-items-center rounded-lg text-texto-suave hover:bg-fondo hover:text-acento disabled:opacity-25 disabled:hover:bg-transparent";

  return (
    <section className="rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-semibold">Orden del menú</h2>
        <button
          type="button"
          onClick={restablecer}
          className="flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"
        >
          <RotateCcw aria-hidden size={14} strokeWidth={1.75} />
          Restablecer
        </button>
      </div>
      <p className="mt-1 text-sm text-texto-suave">
        Arrastra una pestaña o usa las flechas. Se guarda solo; Inicio queda siempre primero.
      </p>

      <ol className="mt-4 space-y-1.5">
        {visibles.map(({ href, etiqueta, Icono }, i) => (
          <li
            key={href}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", href);
              setArrastrado(href);
            }}
            onDragEnter={() => {
              if (arrastrado && arrastrado !== href) mover(arrastrado, href);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={() => {
              setArrastrado(null);
              guardar(orden);
            }}
            className={`flex cursor-grab items-center gap-3 rounded-xl border py-1 pl-3 pr-1 active:cursor-grabbing ${
              arrastrado === href ? "border-acento bg-acento-suave" : "border-borde"
            }`}
          >
            <GripVertical aria-hidden size={16} className="shrink-0 text-texto-suave/60" />
            <Icono aria-hidden size={17} strokeWidth={1.75} className="shrink-0 text-acento" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{etiqueta}</span>
            <button type="button" className={boton} disabled={i === 0} onClick={() => paso(i, -1)} aria-label={`Subir ${etiqueta}`}>
              <ArrowUp aria-hidden size={17} strokeWidth={1.75} />
            </button>
            <button type="button" className={boton} disabled={i === visibles.length - 1} onClick={() => paso(i, 1)} aria-label={`Bajar ${etiqueta}`}>
              <ArrowDown aria-hidden size={17} strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">{anuncio}</p>
    </section>
  );
}
