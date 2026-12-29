"use client";

import { useState } from "react";
import { iniciales } from "@/components/avatar";

/** Foto de quien inició sesión. Prueba cada dirección en orden y, si ninguna
 * carga, muestra las iniciales. */
export function FotoUsuario({
  nombre,
  fotos,
  tamano = 36,
}: {
  nombre: string;
  fotos: string[];
  tamano?: number;
}) {
  const [fallidas, setFallidas] = useState<string[]>([]);
  const foto = fotos.find((f) => !fallidas.includes(f));
  const descartar = (url: string) =>
    setFallidas((f) => (f.includes(url) ? f : [...f, url]));
  const caja = { width: tamano, height: tamano };

  if (!foto) {
    return (
      <span
        aria-hidden
        style={caja}
        className="grid shrink-0 place-items-center rounded-full bg-acento text-xs font-semibold text-white"
      >
        {iniciales(nombre)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- viene del CAT o de /api/fotos
    <img
      key={foto}
      // Si falló antes de que React tomara la página, onError ya no llega.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) descartar(foto);
      }}
      src={foto}
      alt=""
      style={caja}
      referrerPolicy="no-referrer"
      onError={() => descartar(foto)}
      className="shrink-0 rounded-full border border-borde object-cover"
    />
  );
}
