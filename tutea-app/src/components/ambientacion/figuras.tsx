import type { FiguraId } from "./tipos";

/** Doce puntas iguales alrededor del centro, para soles, engranajes y copos. */
function giros(n: number) {
  return Array.from({ length: n }, (_, i) => (360 / n) * i);
}

/** Dibujos chicos de una tinta (24×24): los que caen y los que marcan el día. */
const DIBUJOS: Record<FiguraId, React.ReactNode> = {
  papel: <rect x="7" y="4" width="10" height="16" rx="1.5" />,
  estrella: <path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z" />,
  serpentina: (
    <path d="M4 3c8 1 8 5 3 6s-4 5 3 5 7 5 2 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  ),
  corazon: <path d="M12 21S3 14.5 3 8.5A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.5C21 14.5 12 21 12 21z" />,
  petalo: <path d="M12 2c6 5 6 14 0 20-6-6-6-15 0-20z" />,
  flor: (
    <>
      {giros(6).map((g) => (
        <ellipse key={g} cx="12" cy="6" rx="3" ry="4.5" transform={`rotate(${g} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="3" fill="#7c4a03" />
    </>
  ),
  birrete: <path d="M12 4L1 9.5 12 15l8-4v6h2V9.5zM5 13.5V17c2 2.7 12 2.7 14 0v-3.5L12 17z" />,
  hoja: <path d="M5 2h9l5 5v15H5zM8 11h8v1.5H8zm0 4h8v1.5H8z" fillRule="evenodd" />,
  engranaje: (
    <>
      {giros(8).map((g) => (
        <rect key={g} x="10" y="1" width="4" height="6" rx="1" transform={`rotate(${g} 12 12)`} />
      ))}
      <path d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" fillRule="evenodd" />
    </>
  ),
  cinta: <path d="M3 6c5-4 7 4 18 0v9c-11 4-13-4-18 0z" />,
  destello: <path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" />,
  chacana: <path d="M9 2h6v3h3v4h4v6h-4v4h-3v3H9v-3H6v-4H2V9h4V5h3zm3 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" fillRule="evenodd" />,
  globo: (
    <>
      <path d="M12 1c4.5 0 7 3.3 7 7.2 0 4.3-4 8.3-7 8.3s-7-4-7-8.3C5 4.3 7.5 1 12 1zM10.5 18.5L12 16l1.5 2.5z" />
      <path d="M12 18c-2 2 2 3 0 5.5" fill="none" stroke="currentColor" strokeWidth="1" />
    </>
  ),
  murcielago: <path d="M12 9l1.5-3 1 3c2 0 4-2 8.5-2-2 2-2 5-2 7-2-1.5-4-1-5 1-1-1-3-1-4 2-1-3-3-3-4-2-1-2-3-2.5-5-1 0-2 0-5-2-7 4.5 0 6.5 2 8.5 2l1-3z" />,
  bigote: <path d="M12 10c-2-3-6-2-7 1-.6 1.8-2 2.5-4 2 1.5 4 8.5 5 11 1 2.5 4 9.5 3 11-1-2 .5-3.4-.2-4-2-1-3-5-4-7-1z" />,
  corbatin: <path d="M2 6l8 4h4l8-4v12l-8-4h-4l-8 4z" />,
  copo: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      {giros(6).map((g) => (
        <path key={g} d="M12 12V2M9 4.5l3 2.5 3-2.5" transform={`rotate(${g} 12 12)`} />
      ))}
    </g>
  ),
  punto: <circle cx="12" cy="12" r="5" />,
};

export function Figura({
  id,
  tamano = 20,
  color,
  className,
}: {
  id: FiguraId;
  tamano?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ color }}
      className={className}
    >
      {DIBUJOS[id]}
    </svg>
  );
}
