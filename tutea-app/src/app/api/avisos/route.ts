import { NextResponse } from "next/server";
import { esAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hoyEnLima } from "@/lib/fecha";
import { calcularCumple } from "@/lib/cumpleanos";
import { diasHasta, hitoDe, textoDiasRestantes } from "@/lib/contratos";
import { colaboradoresConContratoPorVencer } from "@/lib/vacaciones-servidor";
import type { Aviso } from "@/lib/avisos";

/** Lo que vale la pena avisar hoy: eventos y cumpleaños de hoy y mañana, y para
 * gerencia los contratos por vencer. Solo lee. */
export async function GET() {
  const admin = await esAdmin();
  const hoy = hoyEnLima();
  const manana = new Date(hoy);
  manana.setUTCDate(manana.getUTCDate() + 1);
  const dia = hoy.toISOString().slice(0, 10);

  const [eventos, colaboradores, contratos] = await Promise.all([
    prisma.calendarEvent.findMany({
      where: { fecha: { gte: hoy, lte: manana } },
      orderBy: { fecha: "asc" },
      select: { id: true, titulo: true, fecha: true },
    }),
    prisma.collaborator.findMany({
      where: { activo: true, fechaNacimiento: { not: null } },
      select: { id: true, nombre: true, fechaNacimiento: true },
    }),
    admin ? colaboradoresConContratoPorVencer() : Promise.resolve([]),
  ]);

  const avisos: Aviso[] = eventos.map((e) => ({
    id: `evento:${e.id}:${dia}`,
    tipo: "eventos",
    titulo: e.fecha.getTime() === hoy.getTime() ? "Hoy en Tutea" : "Mañana en Tutea",
    cuerpo: e.titulo,
    href: `/calendario?mes=${e.fecha.toISOString().slice(0, 7)}`,
  }));

  for (const c of colaboradores) {
    const { faltan } = calcularCumple(c.fechaNacimiento!);
    if (faltan > 1) continue;
    avisos.push({
      id: `cumple:${c.id}:${dia}`,
      tipo: "cumpleanos",
      titulo: faltan === 0 ? "¡Hoy hay cumpleaños!" : "Mañana hay cumpleaños",
      cuerpo: c.nombre,
      href: "/cumpleanos",
    });
  }

  for (const c of contratos) {
    const dias = diasHasta(hoy, new Date(c.fechaFinContrato));
    const hito = hitoDe(dias);
    if (!hito) continue;
    avisos.push({
      // Por hito y no por día: avisa a los 60, 30, 15 y 7, no todos los días.
      id: `contrato:${c.id}:${c.fechaFinContrato.slice(0, 10)}:${hito}`,
      tipo: "contratos",
      titulo: "Contrato por vencer",
      cuerpo: `${c.nombre}: ${textoDiasRestantes(dias).toLowerCase()}`,
      href: "/contratos",
    });
  }

  return NextResponse.json(avisos, { headers: { "Cache-Control": "no-store" } });
}
