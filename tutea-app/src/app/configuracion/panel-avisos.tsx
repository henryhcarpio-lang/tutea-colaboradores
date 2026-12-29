"use client";

import { useState, useSyncExternalStore } from "react";
import { BellRing } from "lucide-react";
import {
  guardarPreferencias,
  interpretar,
  leerCrudo,
  mostrarAviso,
  suscribir,
  type TipoAviso,
} from "@/lib/avisos";

const TIPOS: { id: TipoAviso; etiqueta: string; detalle: string; soloAdmin?: boolean }[] = [
  { id: "eventos", etiqueta: "Calendario", detalle: "Eventos de hoy y de mañana" },
  { id: "cumpleanos", etiqueta: "Cumpleaños", detalle: "El mismo día y el día anterior" },
  {
    id: "contratos",
    etiqueta: "Contratos por vencer",
    detalle: "A los 60, 30, 15 y 7 días",
    soloAdmin: true,
  },
];

function Interruptor({
  id,
  activo,
  onCambiar,
  disabled,
}: {
  id: string;
  activo: boolean;
  onCambiar: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-labelledby={id}
      disabled={disabled}
      onClick={onCambiar}
      className={`relative h-6 w-11 shrink-0 rounded-full disabled:opacity-40 ${activo ? "bg-acento" : "bg-texto-suave/40"}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${activo ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

const PRUEBA = {
  id: "prueba",
  titulo: "Avisos activados",
  cuerpo: "Así te avisará el Sistema de TH.",
  href: "/configuracion",
};

export function PanelAvisos({ admin }: { admin: boolean }) {
  const crudo = useSyncExternalStore(suscribir, leerCrudo, () => null);
  const [mensaje, setMensaje] = useState("");
  const pref = interpretar(crudo ?? "");
  // El permiso lo da el navegador y se puede quitar por fuera del sistema.
  const encendido =
    crudo !== null && pref.activo && "Notification" in window && Notification.permission === "granted";

  function probar(): boolean {
    const bien = mostrarAviso(PRUEBA);
    setMensaje(
      bien
        ? "Te enviamos un aviso de prueba. Si no lo ves, revisa que Windows o tu equipo permita las notificaciones de tu navegador."
        : "Este dispositivo no admite estos avisos. Actívalos desde el navegador de tu computadora.",
    );
    return bien;
  }

  async function alternar() {
    if (encendido) {
      guardarPreferencias({ ...pref, activo: false });
      setMensaje("");
      return;
    }
    if (!("Notification" in window)) {
      setMensaje("Este navegador no admite notificaciones de escritorio.");
      return;
    }
    const permiso = await Notification.requestPermission();
    if (permiso !== "granted") {
      setMensaje(
        permiso === "denied"
          ? "El navegador tiene bloqueados los avisos de este sitio. Toca el ícono a la izquierda de la dirección web, permite las notificaciones y vuelve a intentarlo."
          : "Falta que aceptes el permiso que muestra el navegador.",
      );
      return;
    }
    if (probar()) guardarPreferencias({ ...pref, activo: true });
  }

  return (
    <section className="rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="avisos-titulo" className="flex items-center gap-2 text-base font-semibold">
          <BellRing aria-hidden size={18} strokeWidth={1.75} className="text-acento" />
          Notificaciones de escritorio
        </h2>
        <Interruptor id="avisos-titulo" activo={encendido} disabled={crudo === null} onCambiar={alternar} />
      </div>
      <p className="mt-1 text-sm text-texto-suave">
        Llegan mientras el sistema esté abierto en alguna pestaña, aunque estés en otro programa.
      </p>

      {mensaje && (
        <p role="status" className="mt-4 rounded-xl bg-acento-suave px-4 py-3 text-sm">
          {mensaje}
        </p>
      )}

      <ul className="mt-4 divide-y divide-borde border-t border-borde">
        {TIPOS.filter((t) => !t.soloAdmin || admin).map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p id={`aviso-${t.id}`} className="text-sm font-medium">{t.etiqueta}</p>
              <p className="text-xs text-texto-suave">{t.detalle}</p>
            </div>
            <Interruptor
              id={`aviso-${t.id}`}
              activo={encendido && pref[t.id]}
              disabled={!encendido}
              onCambiar={() => guardarPreferencias({ ...pref, [t.id]: !pref[t.id] })}
            />
          </li>
        ))}
      </ul>

      {encendido && (
        <button type="button" onClick={probar} className="mt-2 text-sm font-medium text-acento hover:underline">
          Enviar un aviso de prueba
        </button>
      )}
    </section>
  );
}
