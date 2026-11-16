"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BellRing, X } from "lucide-react";
import { ESTILO_HITO, textoDiasRestantes, type Hito } from "@/lib/contratos";

export type AlertaContrato = {
  id: string;
  nombre: string;
  fechaFin: string;
  dias: number;
  hito: Hito;
};

const CLAVE = "tutea-alertas-contratos-vistas";

/** Una alerta se identifica por persona + fecha de fin + hito: vista la de 60 días, vuelve a aparecer al llegar a 30, 15 y 7. */
const claveDe = (a: AlertaContrato) => `${a.id}:${a.fechaFin}:${a.hito}`;

function leerCrudo(): string {
  try {
    return localStorage.getItem(CLAVE) ?? "[]";
  } catch {
    return "[]";
  }
}
const sinSuscripcion = () => () => {};

/**
 * Notificación en el sistema para gerencia cuando un contrato llega a 60,
 * 30, 15 o 7 días de vencer. Aparece en cualquier página; al cerrarla no
 * vuelve hasta el siguiente hito.
 */
export function AlertasContratos({ alertas }: { alertas: AlertaContrato[] }) {
  // En el servidor no hay localStorage: null, y no se pinta nada hasta
  // hidratar, para no mostrar y esconder de golpe.
  const crudo = useSyncExternalStore(sinSuscripcion, leerCrudo, () => null);
  const [cerradas, setCerradas] = useState<string[]>([]);

  if (crudo === null) return null;
  let guardadas: string[] = [];
  try {
    guardadas = JSON.parse(crudo) as string[];
  } catch {}
  const vistas = new Set([...guardadas, ...cerradas]);
  const pendientes = alertas.filter((a) => !vistas.has(claveDe(a)));
  if (pendientes.length === 0) return null;

  function cerrar() {
    const nuevas = new Set(vistas);
    for (const a of pendientes) nuevas.add(claveDe(a));
    // Se guardan solo las alertas que siguen activas, para no acumular basura.
    const activas = new Set(alertas.map(claveDe));
    try {
      localStorage.setItem(CLAVE, JSON.stringify([...nuevas].filter((k) => activas.has(k))));
    } catch {}
    setCerradas([...nuevas]);
  }

  return (
    <section
      role="status"
      className="aparecer mb-8 rounded-2xl border border-peligro/25 bg-peligro-suave p-4"
    >
      <div className="flex items-start gap-3">
        <BellRing aria-hidden size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-peligro" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-peligro">
            {pendientes.length === 1
              ? "Un contrato está por vencer"
              : `${pendientes.length} contratos están por vencer`}
          </p>
          <ul className="mt-2 space-y-1.5">
            {pendientes.map((a) => (
              <li key={claveDe(a)} className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{a.nombre}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ESTILO_HITO[a.hito]}`}>
                  {textoDiasRestantes(a.dias)}
                </span>
              </li>
            ))}
          </ul>
          <Link href="/contratos" className="mt-3 inline-block text-sm font-medium text-acento hover:underline">
            Ver contratos
          </Link>
        </div>
        <button
          type="button"
          onClick={cerrar}
          title="Marcar como visto"
          className="rounded-lg p-1 text-texto-suave hover:bg-superficie hover:text-texto"
        >
          <X aria-hidden size={16} strokeWidth={1.75} />
        </button>
      </div>
    </section>
  );
}
