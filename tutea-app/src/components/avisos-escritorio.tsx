"use client";

import { useEffect, useSyncExternalStore } from "react";
import { interpretar, leerCrudo, mostrarAviso, suscribir, type Aviso } from "@/lib/avisos";

const CADA_MS = 15 * 60 * 1000;
const CLAVE_VISTOS = "tutea-avisos-vistos";

function vistos(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_VISTOS) ?? "[]") as string[];
  } catch {
    return [];
  }
}

/** Revisa cada 15 minutos si hay algo que avisar, mientras el sistema esté
 * abierto en alguna pestaña (aunque no sea la que se está mirando). */
export function AvisosEscritorio() {
  const crudo = useSyncExternalStore(suscribir, leerCrudo, () => "");

  useEffect(() => {
    const pref = interpretar(crudo);
    if (!pref.activo || !("Notification" in window)) return;
    let vivo = true;

    async function revisar() {
      if (Notification.permission !== "granted") return;
      try {
        const r = await fetch("/api/avisos", { cache: "no-store" });
        // Sin sesión o sin red se reintenta en la próxima vuelta.
        if (!r.ok || !vivo) return;
        const avisos = (await r.json()) as Aviso[];
        // Se relee acá: otra pestaña pudo haberlos mostrado mientras tanto.
        const ya = vistos();
        const nuevos = avisos.filter((a) => pref[a.tipo] && !ya.includes(a.id));
        if (nuevos.length === 0) return;
        // Se recuerdan los últimos 200, de sobra para lo que sigue vigente.
        localStorage.setItem(
          CLAVE_VISTOS,
          JSON.stringify([...ya, ...nuevos.map((a) => a.id)].slice(-200)),
        );
        nuevos.forEach(mostrarAviso);
      } catch {}
    }

    revisar();
    const reloj = setInterval(revisar, CADA_MS);
    return () => {
      vivo = false;
      clearInterval(reloj);
    };
  }, [crudo]);

  return null;
}
