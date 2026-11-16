"use client";

import { useMemo, useState } from "react";
import type { Area } from "@prisma/client";
import { Search, X } from "lucide-react";
import { AREAS, LISTA_AREAS } from "@/lib/areas";
import { InsigniaArea } from "@/components/insignia-area";
import { Avatar } from "@/components/avatar";
import {
  DIAS_POR_VENCER,
  ESTILO_HITO,
  duracionLegible,
  diasHasta,
  hitoDe,
  textoDiasRestantes,
} from "@/lib/contratos";

export type FilaContrato = {
  id: string;
  colaboradorId: string;
  nombre: string;
  /** URL corta de la foto (/api/fotos/...), o null para mostrar iniciales. */
  foto: string | null;
  area: Area;
  cargo: string | null;
  activo: boolean;
  /** YYYY-MM-DD */
  desde: string;
  hasta: string;
  vigente: boolean;
};

type Pestana = "vigentes" | "porVencer" | "historial";

const CLASE_CAMPO =
  "w-full rounded-xl border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-acento focus:ring-2 focus:ring-acento/15";

const fechaCorta = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const formatear = (iso: string) =>
  fechaCorta.format(new Date(`${iso}T00:00:00Z`));
const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function TablaContratos({
  filas,
  hoy,
}: {
  filas: FilaContrato[];
  hoy: string;
}) {
  const [pestana, setPestana] = useState<Pestana>("porVencer");
  const [busqueda, setBusqueda] = useState("");
  const [area, setArea] = useState<Area | "">("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const fechaHoy = aFecha(hoy);
  const dias = (f: FilaContrato) => diasHasta(fechaHoy, aFecha(f.hasta));

  const grupos = useMemo(() => {
    const vigentes = filas.filter((f) => f.vigente);
    return {
      vigentes,
      porVencer: vigentes.filter(
        (f) => diasHasta(fechaHoy, aFecha(f.hasta)) <= DIAS_POR_VENCER,
      ),
      // Todos los contratos de cada persona, el vigente incluido.
      historial: filas,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filas, hoy]);

  const texto = busqueda.trim().toLocaleLowerCase("es");
  const visibles = grupos[pestana]
    .filter((f) => !texto || f.nombre.toLocaleLowerCase("es").includes(texto))
    .filter((f) => !area || f.area === area)
    // Rango de fechas: contratos que estuvieron vigentes en algún momento del rango.
    .filter((f) => !desde || f.hasta >= desde)
    .filter((f) => !hasta || f.desde <= hasta)
    .sort((a, b) =>
      // Los próximos a vencer primero; en el historial, el más reciente arriba.
      pestana === "historial"
        ? b.hasta.localeCompare(a.hasta)
        : a.hasta.localeCompare(b.hasta),
    );

  const hayFiltros = Boolean(texto || area || desde || hasta);

  const PESTANAS: { clave: Pestana; etiqueta: string }[] = [
    { clave: "porVencer", etiqueta: `Por vencer (${DIAS_POR_VENCER} días)` },
    { clave: "vigentes", etiqueta: "Vigentes" },
    { clave: "historial", etiqueta: "Historial" },
  ];

  return (
    <div className="aparecer">
      {/* Pestañas */}
      <div
        role="tablist"
        className="flex flex-wrap gap-1 border-b border-borde"
      >
        {PESTANAS.map(({ clave, etiqueta }) => {
          const activa = pestana === clave;
          return (
            <button
              key={clave}
              role="tab"
              aria-selected={activa}
              onClick={() => setPestana(clave)}
              className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm ${
                activa
                  ? "border-acento font-semibold text-acento"
                  : "border-transparent text-texto-suave hover:text-texto"
              }`}
            >
              {etiqueta}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                  clave === "porVencer" && grupos.porVencer.length > 0
                    ? "bg-peligro text-white"
                    : "bg-fondo text-texto-suave"
                }`}
              >
                {grupos[clave].length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtros combinables */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
        <label className="block text-xs font-medium text-texto-suave">
          Colaborador
          <span className="relative mt-1 block">
            <Search
              aria-hidden
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texto-suave"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre"
              className={`${CLASE_CAMPO} pl-9`}
            />
          </span>
        </label>
        <label className="block text-xs font-medium text-texto-suave">
          Área
          <select
            value={area}
            onChange={(e) => setArea(e.target.value as Area | "")}
            className={`${CLASE_CAMPO} mt-1`}
          >
            <option value="">Todas</option>
            {LISTA_AREAS.map((a) => (
              <option key={a} value={a}>
                {AREAS[a].etiqueta}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-medium text-texto-suave">
          Desde
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className={`${CLASE_CAMPO} mt-1`}
          />
        </label>
        <label className="block text-xs font-medium text-texto-suave">
          Hasta
          <input
            type="date"
            value={hasta}
            min={desde || undefined}
            onChange={(e) => setHasta(e.target.value)}
            className={`${CLASE_CAMPO} mt-1`}
          />
        </label>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setArea("");
              setDesde("");
              setHasta("");
            }}
            className="flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm text-texto-suave hover:bg-fondo hover:text-texto"
          >
            <X aria-hidden size={15} strokeWidth={1.75} />
            Limpiar
          </button>
        )}
      </div>

      {/* Tabla */}
      {visibles.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-borde bg-superficie/60 px-5 py-10 text-center text-sm text-texto-suave">
          {hayFiltros
            ? "Ningún contrato coincide con los filtros."
            : pestana === "porVencer"
              ? `Ningún contrato vence en los próximos ${DIAS_POR_VENCER} días.`
              : pestana === "historial"
                ? "Todavía no hay contratos registrados."
                : "No hay contratos vigentes. Carga las fechas de contrato en Colaboradores."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-borde bg-superficie">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-borde text-xs uppercase tracking-wide text-texto-suave">
              <tr>
                <th className="px-4 py-3 font-medium">Colaborador</th>
                <th className="px-4 py-3 font-medium">Fecha de inicio</th>
                <th className="px-4 py-3 font-medium">Fecha de fin</th>
                <th className="px-4 py-3 font-medium">Tiempo de contrato</th>
                <th className="px-4 py-3 font-medium">Área</th>
                <th className="px-4 py-3 font-medium">Cargo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde/70">
              {visibles.map((f) => {
                const restantes = dias(f);
                const hito = f.vigente ? hitoDe(restantes) : null;
                return (
                  <tr key={f.id} className="hover:bg-fondo/60">
                    <td className="px-4 py-3">
                      <div className="flex min-w-[230px] items-center gap-3">
                        <Avatar
                          nombre={f.nombre}
                          foto={f.foto}
                          area={f.area}
                          tamano="sm"
                        />
                        <div>
                          <button
                            type="button"
                            title="Ver todos sus contratos"
                            onClick={() => {
                              setBusqueda(f.nombre);
                              setPestana("historial");
                            }}
                            className="text-left font-medium hover:text-acento hover:underline"
                          >
                            {f.nombre}
                          </button>
                          {!f.activo && (
                            <span className="ml-2 text-xs text-texto-suave">
                              (de baja)
                            </span>
                          )}
                          {pestana === "historial" && f.vigente && (
                            <span className="ml-2 rounded-full bg-exito-suave px-2 py-0.5 text-[11px] font-semibold text-exito">
                              Vigente
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatear(f.desde)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatear(f.hasta)}
                      {hito && (
                        <span
                          className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${ESTILO_HITO[hito]}`}
                        >
                          {textoDiasRestantes(restantes)}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {duracionLegible(f.desde, f.hasta)}
                    </td>
                    <td className="px-4 py-3">
                      <InsigniaArea area={f.area} />
                    </td>
                    <td className="px-4 py-3 text-texto-suave">
                      {f.cargo ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
