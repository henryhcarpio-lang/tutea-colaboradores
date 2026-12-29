import { cookies } from "next/headers";
import { esAdmin } from "@/lib/auth";
import { COOKIE_MENU, ordenar } from "@/lib/menu";
import { EncabezadoSeccion } from "@/components/seccion";
import { OrdenMenu } from "./orden-menu";
import { PanelAvisos } from "./panel-avisos";

export const metadata = { title: "Configuración" };

export default async function Configuracion() {
  const admin = await esAdmin();
  const orden = ordenar((await cookies()).get(COOKIE_MENU)?.value);

  return (
    <>
      <EncabezadoSeccion
        titulo="Configuración"
        descripcion="Tus preferencias en este navegador. No cambian lo que ven los demás."
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <OrdenMenu inicial={orden} admin={admin} />
        <PanelAvisos admin={admin} />
      </div>
    </>
  );
}
