import "server-only";
import { prisma } from "@/lib/prisma";
import { urlFoto } from "@/lib/foto";
import type { Sesion } from "@/lib/sesion";

const palabras = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

/**
 * Fotos posibles de quien entró, en orden: la de su perfil del CAT y la de su
 * ficha de colaborador. La ficha no tiene correo, así que se busca por nombre y
 * solo se usa si coincide con UNA persona: ante la duda, mejor iniciales que
 * la cara de otro.
 */
export async function fotosDeUsuario(sesion: Sesion): Promise<string[]> {
  const fotos = sesion.foto ? [sesion.foto] : [];
  const buscadas = palabras(sesion.nombre);
  if (buscadas.length === 0) return fotos;

  const personas = await prisma.collaborator.findMany({
    where: { activo: true },
    select: { id: true, nombre: true, actualizadoEn: true },
  });
  const iguales = personas.filter((p) => {
    const suyas = palabras(p.nombre);
    return buscadas.every((b) => suyas.includes(b));
  });
  if (iguales.length !== 1) return fotos;
  // Si no tuviera foto, la ruta responde 404 y el navegador pasa a iniciales.
  const [p] = iguales;
  return [...fotos, urlFoto(p.id, "si", p.actualizadoEn)!];
}
