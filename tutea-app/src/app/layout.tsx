import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { esAdmin, sesionActual } from "@/lib/auth";
import { catActivo } from "@/lib/sesion";
import { cookies } from "next/headers";
import { COOKIE_MENU, ordenar } from "@/lib/menu";
import { fotosDeUsuario } from "@/lib/foto-usuario";
import { AvisosEscritorio } from "@/components/avisos-escritorio";
import { prisma } from "@/lib/prisma";
import { hoyEnLima } from "@/lib/fecha";
import { calcularCumple } from "@/lib/cumpleanos";
import { colaboradoresConContratoPorVencer } from "@/lib/vacaciones-servidor";
import { Navegacion } from "@/components/navegacion";
import { Confeti } from "@/components/confeti";
import { AlertasContratos, type AlertaContrato } from "@/components/alertas-contratos";
import { diasHasta, hitoDe } from "@/lib/contratos";

// Montserrat es una de las dos tipografías del brandbook y está en Google
// Fonts. La otra, Averta, es comercial: si Tutea tiene la licencia se suma
// después como fuente local sin tocar nada más.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "600", "800"],
});

export const metadata: Metadata = {
  // Cada sección aporta su nombre; sin esto todas las pestañas se llamaban
  // igual y era imposible distinguirlas con varias abiertas.
  title: {
    default: "Sistema de TH — Tutea",
    template: "%s — Sistema de TH",
  },
  description:
    "Sistema de Talento Humano de Tutea: horarios, vidas, vacaciones, cumpleaños y documentos del equipo.",
  icons: { icon: "/tutea-logo.png" },
};

/** Quiénes cumplen años hoy, en hora de Lima. */
async function cumpleanerosDeHoy(): Promise<string[]> {
  const colaboradores = await prisma.collaborator.findMany({
    where: { activo: true },
    select: { nombre: true, fechaNacimiento: true },
  });
  return colaboradores
    .filter((c) => c.fechaNacimiento !== null)
    .filter((c) => calcularCumple(c.fechaNacimiento!).esHoy)
    .map((c) => c.nombre.split(/\s+/)[0]);
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const sesion = await sesionActual();
  // Sin sesión del CAT solo se llega a /ingresar: ni menú ni nombres del equipo.
  if (catActivo() && !sesion) {
    return (
      <html lang="es" className={`${montserrat.variable} h-full antialiased`}>
        <body className="min-h-full px-4 font-sans">{children}</body>
      </html>
    );
  }

  const admin = await esAdmin();
  // El aviso de contratos por vencer solo importa —y solo se consulta— para
  // quien puede hacer algo al respecto. Se calcula acá, no solo en
  // /vacaciones, para que la alerta llegue a gerencia entre en la página que
  // entre, como el saludo de cumpleaños.
  const [cumpleaneros, contratosPorVencer, fotos, galletas] = await Promise.all([
    cumpleanerosDeHoy(),
    admin ? colaboradoresConContratoPorVencer() : Promise.resolve([]),
    sesion ? fotosDeUsuario(sesion) : Promise.resolve([]),
    cookies(),
  ]);

  const hoy = hoyEnLima();
  const alertas: AlertaContrato[] = contratosPorVencer.flatMap((c) => {
    const fin = new Date(c.fechaFinContrato);
    const dias = diasHasta(hoy, fin);
    const hito = hitoDe(dias);
    return hito ? [{ id: c.id, nombre: c.nombre, fechaFin: c.fechaFinContrato.slice(0, 10), dias, hito }] : [];
  });

  return (
    <html lang="es" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full font-sans md:flex">
        {/* El saludo vive en el layout, no en la sección de Cumpleaños: el spec
            pide que aparezca "al entrar a la plataforma", sea cual sea la
            página por la que se entra. */}
        <Confeti
          nombres={cumpleaneros}
          clave={hoyEnLima().toISOString().slice(0, 10)}
        />
        <AvisosEscritorio />
        <Navegacion
          admin={admin}
          usuario={sesion ? { nombre: sesion.nombre, fotos } : undefined}
          orden={ordenar(galletas.get(COOKIE_MENU)?.value)}
          avisosContratos={contratosPorVencer.length}
        />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:py-10">
            {admin && <AlertasContratos alertas={alertas} />}
            {children}
          </main>
          <footer className="border-t border-borde/70 py-6 text-center text-xs text-texto-suave">
            Tutea · Asesoría e investigación científica
          </footer>
        </div>
      </body>
    </html>
  );
}
