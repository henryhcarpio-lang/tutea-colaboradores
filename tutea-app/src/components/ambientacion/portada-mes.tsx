"use client";

import { useEffect, useRef } from "react";
import type { Ambientacion } from "@/lib/ambientacion";
import { lanzarConfeti } from "@/lib/celebracion";
import { Escena } from "./escenas";
import { Figura } from "./figuras";

/**
 * Posición, tamaño y ritmo de cada figura. Van escritos a mano y no al azar:
 * con Math.random el servidor y el navegador dibujarían cosas distintas.
 */
const LLUVIA = [
  { x: 3, t: 14, d: 9, r: 0 }, { x: 11, t: 20, d: 12, r: 4 },
  { x: 19, t: 12, d: 8, r: 6.5 }, { x: 27, t: 18, d: 11, r: 2 },
  { x: 35, t: 13, d: 10, r: 8 }, { x: 43, t: 22, d: 13, r: 5.5 },
  { x: 51, t: 14, d: 9, r: 1 }, { x: 58, t: 19, d: 12, r: 9 },
  { x: 66, t: 24, d: 10, r: 3 }, { x: 74, t: 15, d: 11, r: 7 },
  { x: 81, t: 21, d: 9, r: 0.5 }, { x: 88, t: 14, d: 12, r: 10 },
  { x: 95, t: 19, d: 10, r: 4.5 },
];

/** Portada animada del mes. Tocar el dibujo lanza confeti con sus colores. */
export function PortadaMes({
  ambientaciones,
  activa,
  onElegir,
}: {
  ambientaciones: Ambientacion[];
  activa: number;
  onElegir: (i: number) => void;
}) {
  const a = ambientaciones[activa];
  const cortar = useRef<(() => void) | null>(null);
  useEffect(() => () => cortar.current?.(), []);

  return (
    <section
      aria-label={`Ambientación del mes: ${a.titulo}`}
      className="relative isolate overflow-hidden rounded-2xl"
      style={{
        color: a.tinta,
        background: `linear-gradient(100deg, ${a.fondo[0]}, ${a.fondo[1]})`,
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {LLUVIA.map((g, i) => (
          <span
            key={`${a.id}-${i}`}
            className={`absolute opacity-0 ${a.sube ? "amb-sube" : "amb-cae"}`}
            style={{
              left: `${g.x}%`,
              top: `${(i * 37) % 85}%`,
              animationDuration: `${g.d}s`,
              // Negativo: la lluvia ya está en marcha al abrir la página.
              animationDelay: `-${g.r}s`,
            }}
          >
            <Figura
              id={a.figuras[i % a.figuras.length]}
              tamano={g.t}
              color={a.colores[i % a.colores.length]}
            />
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
        <div key={a.id} className="aparecer min-w-0 flex-1">
          <h2 className="text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            {a.titulo}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed sm:text-base">{a.frase}</p>

          {ambientaciones.length > 1 && (
            <div role="group" aria-label="Motivos de este mes" className="mt-4 flex flex-wrap gap-2">
              {ambientaciones.map((op, i) => (
                <button
                  key={op.id}
                  type="button"
                  aria-pressed={i === activa}
                  onClick={() => onElegir(i)}
                  className="rounded-full border border-current px-3 py-1.5 text-xs font-semibold"
                  style={i === activa ? { background: a.tinta, color: a.fondo[0] === "#fbbf24" ? "#fff" : a.fondo[0] } : undefined}
                >
                  {op.corto}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            cortar.current = lanzarConfeti(1400, [a.color, ...a.colores]);
          }}
          title="¡Toca para celebrar!"
          aria-label={`Celebrar: ${a.titulo}`}
          className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl transition-transform hover:scale-105 active:scale-95 sm:h-40 sm:w-40"
        >
          <Escena id={a.id} />
        </button>
      </div>
    </section>
  );
}
