import type { EscenaId } from "./tipos";

const giros = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);

function Flor({ x, y, r, petalo, centro }: { x: number; y: number; r: number; petalo: string; centro: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {giros(10).map((g) => (
        <ellipse key={g} cy={-r * 0.68} rx={r * 0.24} ry={r * 0.42} fill={petalo} transform={`rotate(${g})`} />
      ))}
      <circle r={r * 0.36} fill={centro} />
    </g>
  );
}

function Ramo({ petalo, centro }: { petalo: string; centro: string }) {
  return (
    <>
      <g fill="none" stroke="#2f7d3b" strokeWidth="4" strokeLinecap="round">
        <path d="M80 152C78 120 52 104 44 66M80 152c0-40 0-60 0-104M80 152c2-32 28-48 36-86" />
      </g>
      <path d="M66 118c-14-8-24-4-28 4 12 6 22 4 28-4zM94 118c14-8 24-4 28 4-12 6-22 4-28-4z" fill="#3f9a4d" />
      <g className="amb-mece"><Flor x={42} y={58} r={26} petalo={petalo} centro={centro} /></g>
      <g className="amb-mece amb-tarde"><Flor x={118} y={58} r={26} petalo={petalo} centro={centro} /></g>
      <g className="amb-mece"><Flor x={80} y={42} r={34} petalo={petalo} centro={centro} /></g>
      <path d="M58 128h44l-8 28H66z" fill="#ffffff" />
      <path d="M58 128h44l-2.5 8h-39z" fill={centro} opacity=".55" />
    </>
  );
}

function Fuego({ x, y, r, color, tarde }: { x: number; y: number; r: number; color: string; tarde?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`amb-estalla ${tarde ? "amb-tarde" : ""}`} stroke={color} strokeWidth="3.5" strokeLinecap="round">
        {giros(12).map((g) => (
          <path key={g} d={`M0 ${-r * 0.4}V${-r}`} transform={`rotate(${g})`} />
        ))}
      </g>
    </g>
  );
}

/** Persona de fiesta: cara, sombrero y mejillas. */
function Cara({ x, comadre = false }: { x: number; comadre?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-30 156c0-32 12-42 30-42s30 10 30 42z" fill={comadre ? "#0d9488" : "#1d4ed8"} />
      <path d="M-19 120L0 142l19-22" fill="none" stroke="#ffd54a" strokeWidth="6" strokeLinejoin="round" />
      {comadre && (
        <g stroke="#2a1710" strokeWidth="9" strokeLinecap="round">
          <path d="M-22 88v40M22 88v40" />
        </g>
      )}
      <circle cy="88" r="25" fill="#d99a6c" />
      <path d="M-25 82c0-20 50-20 50 0-12-7-38-7-50 0z" fill="#2a1710" />
      <circle cx="-9" cy="88" r="2.8" fill="#2a1710" />
      <circle cx="9" cy="88" r="2.8" fill="#2a1710" />
      <path d="M-9 97c4 7 14 7 18 0z" fill="#fff" />
      <circle cx="-16" cy="96" r="4" fill="#f472b6" opacity=".7" />
      <circle cx="16" cy="96" r="4" fill="#f472b6" opacity=".7" />
      {comadre ? (
        <>
          <ellipse cy="69" rx="31" ry="6" fill="#4a2c1a" />
          <path d="M-19 68c0-30 38-30 38 0z" fill="#5f3a22" />
          <path d="M-19 66h38" stroke="#ffd54a" strokeWidth="5" />
        </>
      ) : (
        <>
          <ellipse cy="70" rx="36" ry="7" fill="#f3e3bd" />
          <path d="M-18 69c0-28 4-26 18-22 14-4 18-6 18 22z" fill="#fbf0d3" />
          <path d="M-18 66h36" stroke="#1f2937" strokeWidth="6" />
        </>
      )}
    </g>
  );
}

const ESCENAS: Record<Exclude<EscenaId, "tutea">, React.ReactNode> = {
  exito: (
    <>
      <g className="amb-gira" style={{ transformOrigin: "80px 66px" }} fill="#ffd54a" opacity=".28">
        {giros(10).map((g) => (
          <path key={g} d="M80 66L70-8h20z" transform={`rotate(${g} 80 66)`} />
        ))}
      </g>
      <path d="M44 38H22c0 30 12 42 32 44M116 38h22c0 30-12 42-32 44" fill="none" stroke="#e0a810" strokeWidth="8" />
      <path d="M42 24h76c0 46-10 74-38 74S42 70 42 24z" fill="#ffd54a" />
      <path d="M54 24h14c0 34 2 54 10 72-18-4-24-34-24-72z" fill="#fff2b8" />
      <path d="M72 96h16v22H72z" fill="#e0a810" />
      <path d="M54 118h52v12H54z" fill="#ffd54a" />
      <path d="M46 130h68v20H46z" fill="#22d166" />
      <path d="M80 40l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff" />
    </>
  ),
  compadres: (
    <>
      <g className="amb-salta"><Cara x={46} /></g>
      <g className="amb-salta amb-tarde"><Cara x={114} comadre /></g>
      <path d="M2 26c14-14 24 12 38-2s24 12 38-2 24 12 38-2 24 12 42-4" fill="none" stroke="#5eead4" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  valentin: (
    <>
      <g className="amb-late" style={{ transformOrigin: "72px 84px" }}>
        <path d="M72 144S14 104 14 62c0-34 42-44 58-14 16-30 58-20 58 14 0 42-58 82-58 82z" fill="#ff4d79" />
        <path d="M28 62c0-14 10-22 20-22" fill="none" stroke="#ffd0dc" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g className="amb-late amb-tarde" style={{ transformOrigin: "122px 116px" }}>
        <path d="M122 148s-28-19-28-39c0-16 20-21 28-7 8-14 28-9 28 7 0 20-28 39-28 39z" fill="#fff" />
      </g>
    </>
  ),
  mujer: <Ramo petalo="#d8b4fe" centro="#fbbf24" />,
  trabajador: (
    <>
      <g className="amb-gira" style={{ transformOrigin: "118px 48px" }} fill="#e2e8f0">
        {giros(8).map((g) => (
          <rect key={g} x="111" y="14" width="14" height="18" rx="3" transform={`rotate(${g} 118 48)`} />
        ))}
        <path d="M118 22a26 26 0 1 0 0 52 26 26 0 0 0 0-52zm0 15a11 11 0 1 1 0 22 11 11 0 0 1 0-22z" fillRule="evenodd" />
      </g>
      <path d="M22 116c0-40 22-62 52-62s52 22 52 62z" fill="#fbbf24" />
      <path d="M64 52c0-6 20-6 20 0v44H64z" fill="#fde68a" />
      <path d="M34 108c2-22 10-34 20-40" fill="none" stroke="#fff3c4" strokeWidth="6" strokeLinecap="round" />
      <rect x="8" y="112" width="132" height="15" rx="7.5" fill="#f59e0b" />
      <path d="M34 140h80" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".6" />
    </>
  ),
  bandera: (
    <>
      <path d="M0 156c20-6 30-40 62-44 30-4 30 20 52 24s30 8 46 20z" fill="#5b2c1c" />
      <path d="M22 156c14-14 24-32 42-36-6 14-4 26 4 36z" fill="#784029" />
      <path d="M62 14v106" stroke="#f1e2c4" strokeWidth="6" strokeLinecap="round" />
      <circle cx="62" cy="12" r="6" fill="#ffd54a" />
      <g className="amb-ondea" style={{ transformOrigin: "65px 50px" }}>
        <path d="M65 22c10-6 19-4 29 0v54c-10-4-19-6-29 0z" fill="#e11d38" />
        <path d="M94 22c10 4 19 4 29 0v54c-10 4-19 4-29 0z" fill="#fff" />
        <path d="M123 22c10-4 19-6 29 0v54c-10-6-19-4-29 0z" fill="#e11d38" />
      </g>
    </>
  ),
  inti: (
    <>
      <g className="amb-gira" style={{ transformOrigin: "80px 80px" }}>
        {giros(12).map((g, i) => (
          <path
            key={g}
            d={i % 2 ? "M72 40L80 4l8 36z" : "M73 40c-8-12 10-16 5-32 14 12 2 20 9 32z"}
            fill={i % 2 ? "#b91c1c" : "#ea580c"}
            transform={`rotate(${g} 80 80)`}
          />
        ))}
      </g>
      <circle cx="80" cy="80" r="42" fill="#fde047" stroke="#c2570c" strokeWidth="5" />
      <path d="M57 70h15M88 70h15" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" />
      <circle cx="65" cy="78" r="4" fill="#7c2d12" />
      <circle cx="95" cy="78" r="4" fill="#7c2d12" />
      <path d="M80 74l-6 16h12z" fill="#f59e0b" />
      <path d="M64 98c8 9 24 9 32 0" fill="none" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" />
      <path d="M48 88h10M102 88h10" stroke="#b91c1c" strokeWidth="5" />
    </>
  ),
  patrias: (
    <>
      <Fuego x={28} y={32} r={26} color="#ffe08a" />
      <Fuego x={136} y={42} r={22} color="#ffffff" tarde />
      <path d="M66 100l-18 54 18-8 10 12 8-54z" fill="#fff" />
      <path d="M94 100l18 54-18-8-10 12-8-54z" fill="#ffe4e8" />
      <g className="amb-mece" style={{ transformOrigin: "80px 78px" }}>
        {giros(16).map((g) => (
          <circle key={g} cx="80" cy="36" r="9.5" fill="#fff" transform={`rotate(${g} 80 78)`} />
        ))}
        <circle cx="80" cy="78" r="42" fill="#e11d38" />
        <circle cx="80" cy="78" r="28" fill="#fff" />
        <circle cx="80" cy="78" r="14" fill="#e11d38" />
      </g>
    </>
  ),
  aniversario: (
    <>
      {[56, 80, 104].map((x, i) => (
        <g key={x}>
          <rect x={x - 4} y="40" width="8" height="28" rx="2" fill={i === 1 ? "#ffd54a" : "#9cc2ff"} />
          <path className={`amb-llama ${i === 1 ? "amb-tarde" : ""}`} style={{ transformOrigin: `${x}px 38px` }} d={`M${x} 16c10 12 8 22 0 22s-10-10 0-22z`} fill="#ff9f1c" />
        </g>
      ))}
      <rect x="36" y="66" width="88" height="40" rx="8" fill="#fff" />
      <path d="M36 80V74a8 8 0 0 1 8-8h72a8 8 0 0 1 8 8v6c-7 12-15 12-22 0-7 12-15 12-22 0-7 12-15 12-22 0-7 12-15 12-22 0z" fill="#22d166" />
      <rect x="18" y="104" width="124" height="42" rx="8" fill="#eaf1fd" />
      <path d="M18 118v-6a8 8 0 0 1 8-8h108a8 8 0 0 1 8 8v6c-8 13-17 13-25 0-8 13-17 13-25 0-8 13-16 13-24 0-8 13-17 13-25 0-8 13-17 13-25 0z" fill="#5b93f5" />
      <rect x="6" y="146" width="148" height="9" rx="4.5" fill="#ffd54a" />
    </>
  ),
  flores: <Ramo petalo="#ffb300" centro="#7c4a03" />,
  halloween: (
    <>
      <circle cx="118" cy="40" r="32" fill="#fde9a9" />
      <circle cx="108" cy="32" r="5" fill="#ecd07c" />
      <circle cx="126" cy="50" r="7" fill="#ecd07c" />
      <path d="M72 60c-2-14 4-20 14-24l5 9c-7 3-8 8-7 15z" fill="#4d7c0f" />
      <ellipse cx="46" cy="104" rx="32" ry="42" fill="#ea6a12" />
      <ellipse cx="110" cy="104" rx="32" ry="42" fill="#ea6a12" />
      <ellipse cx="78" cy="104" rx="36" ry="47" fill="#fb8b24" />
      <g className="amb-brilla" fill="#fff3a3">
        <path d="M44 96l13-18 13 18zM86 96l13-18 13 18zM73 108l5-9 5 9z" />
        <path d="M38 114l12 6 7-6 8 9 13-7 13 7 8-9 7 6 12-6c-6 24-22 32-40 32s-34-8-40-32z" />
      </g>
    </>
  ),
  hombre: (
    <>
      <path d="M30 156V96l32-20 18 16 18-16 32 20v60z" fill="#fff" />
      <path d="M30 156V96l28-18 18 78zM130 156V96l-28-18-18 78z" fill="#173b5c" />
      <path d="M72 92h16l5 12-6 6 8 34-15 12-15-12 8-34-6-6z" fill="#f59e0b" />
      <path d="M71 122l18 10M69 136l18 10" stroke="#fde68a" strokeWidth="4" />
      <g className="amb-salta">
        <path d="M80 44c-10-16-32-10-37 5-3 9-10 12-20 9 8 21 43 26 57 4 14 22 49 17 57-4-10 3-17 0-20-9-5-15-27-21-37-5z" fill="#4a2c1a" />
      </g>
    </>
  ),
  navidad: (
    <>
      <rect x="70" y="130" width="20" height="24" fill="#7c4a2d" />
      <path d="M80 72l50 62H30z" fill="#17803f" />
      <path d="M80 46l42 56H38z" fill="#1f9a4d" />
      <path d="M80 20l32 48H48z" fill="#2bb35d" />
      <path d="M54 66c16 10 36 10 52 0M44 98c22 12 50 12 72 0M36 130c26 10 62 10 88 0" fill="none" stroke="#ffe08a" strokeWidth="4" />
      {[[66, 58, "#ff5470"], [92, 62, "#ffd54a"], [56, 88, "#7cc4ff"], [82, 92, "#ff5470"], [104, 90, "#ffd54a"], [48, 120, "#ff5470"], [74, 122, "#ffd54a"], [98, 120, "#7cc4ff"], [114, 124, "#ff5470"]].map(([x, y, c], i) => (
        <circle key={i} className={`amb-brilla ${i % 2 ? "amb-tarde" : ""}`} cx={x} cy={y} r="5.5" fill={String(c)} />
      ))}
      <path className="amb-late" style={{ transformOrigin: "80px 18px" }} d="M80 0l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="#ffd54a" />
    </>
  ),
  anionuevo: (
    <>
      <Fuego x={30} y={36} r={28} color="#ffd54a" />
      <Fuego x={132} y={30} r={24} color="#f0abfc" tarde />
      <g className="amb-choca-izq" style={{ transformOrigin: "50px 150px" }}>
        <path d="M38 58h30l-4 44c-2 12-20 12-22 0z" fill="#ffffff" opacity=".35" />
        <path d="M40 74h26l-2 28c-2 12-20 12-22 0z" fill="#ffd54a" />
        <path d="M53 110v36M39 149h28" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="amb-choca-der" style={{ transformOrigin: "110px 150px" }}>
        <path d="M92 58h30l-4 44c-2 12-20 12-22 0z" fill="#ffffff" opacity=".35" />
        <path d="M94 74h26l-2 28c-2 12-20 12-22 0z" fill="#ffd54a" />
        <path d="M107 110v36M93 149h28" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
};

/** El dibujo grande de la portada (160×160). */
export function Escena({ id }: { id: EscenaId }) {
  if (id === "tutea") {
    return (
      <span className="amb-salta grid h-[84%] w-[84%] place-items-center rounded-full bg-white shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo local, decorativo */}
        <img src="/tutea-logo.png" alt="" className="w-3/5" />
      </span>
    );
  }
  return (
    <svg aria-hidden viewBox="0 0 160 160" className="h-full w-full overflow-visible">
      {ESCENAS[id]}
    </svg>
  );
}
