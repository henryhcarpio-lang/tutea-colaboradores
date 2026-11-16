import { redirect } from "next/navigation";
import { esAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hoyEnLima } from "@/lib/fecha";
import { asegurarPeriodosVacacion } from "@/lib/vacaciones-servidor";
import { urlFoto } from "@/lib/foto";
import { EncabezadoSeccion } from "@/components/seccion";
import { TablaContratos, type FilaContrato } from "./tabla-contratos";

export const metadata = { title: "Contratos" };

/**
 * Cada contrato es un `VacationPeriod`: un colaborador tiene muchos (uno por
 * cada renovación), y el que está abierto es el vigente. Así el historial de
 * contratos y el de vacaciones son la misma fuente y no se desincronizan.
 */
export default async function Contratos() {
  if (!(await esAdmin())) redirect("/ingresar");

  // Cierra los contratos que vencieron y abre los renovados antes de listar.
  await asegurarPeriodosVacacion();
  const hoy = hoyEnLima();

  const periodos = await prisma.vacationPeriod.findMany({
    orderBy: { hasta: "asc" },
    select: {
      id: true,
      desde: true,
      hasta: true,
      cerradoEn: true,
      colaborador: {
        select: {
          id: true,
          nombre: true,
          area: true,
          cargo: true,
          activo: true,
          foto: true,
          actualizadoEn: true,
        },
      },
    },
  });

  const filas: FilaContrato[] = periodos.map((p) => ({
    id: p.id,
    colaboradorId: p.colaborador.id,
    nombre: p.colaborador.nombre,
    foto: urlFoto(p.colaborador.id, p.colaborador.foto, p.colaborador.actualizadoEn),
    area: p.colaborador.area,
    cargo: p.colaborador.cargo,
    activo: p.colaborador.activo,
    desde: p.desde.toISOString().slice(0, 10),
    hasta: p.hasta.toISOString().slice(0, 10),
    vigente: p.cerradoEn === null,
  }));

  return (
    <>
      <EncabezadoSeccion
        titulo="Contratos"
        descripcion="Todos los contratos del equipo: los vigentes, los que están por vencer y el historial de cada persona. Para renovar un contrato, cambia sus fechas en Colaboradores; el anterior queda en el historial."
      />
      <TablaContratos filas={filas} hoy={hoy.toISOString().slice(0, 10)} />
    </>
  );
}
