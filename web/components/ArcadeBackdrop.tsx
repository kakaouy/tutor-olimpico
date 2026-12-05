'use client';

import React from 'react';

export type BiomaTipo = 'espacio' | 'purpura' | 'magenta' | 'dia';
export type PersonajeId = 'tito' | 'mira' | 'lia' | 'gauss';

function NubePixel({
  x,
  y,
  scale = 1,
  tint = '#FFFFFF',
}: {
  x: number;
  y: number;
  scale?: number;
  tint?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className="pixel-art">
      <rect x="24" y="0" width="24" height="6" fill={tint} />
      <rect x="16" y="6" width="44" height="6" fill={tint} />
      <rect x="6" y="12" width="68" height="6" fill={tint} />
      <rect x="0" y="18" width="84" height="6" fill="#CBD5E1" />
      <rect x="10" y="24" width="64" height="4" fill="#94A3B8" />
    </g>
  );
}

function NaveCaza({
  x,
  y,
  color = 'violeta',
}: {
  x: number;
  y: number;
  color?: 'violeta' | 'celeste' | 'verde' | 'roja';
}) {
  const pal =
    color === 'celeste'
      ? { ala: '#0284C7', cuerpo: '#0EA5E9', punta: '#38BDF8', cabina: '#FEF08A' }
      : color === 'verde'
      ? { ala: '#15803D', cuerpo: '#22C55E', punta: '#4ADE80', cabina: '#E0F2FE' }
      : color === 'roja'
      ? { ala: '#B91C1C', cuerpo: '#EF4444', punta: '#F87171', cabina: '#FACC15' }
      : { ala: '#581C87', cuerpo: '#4C1D95', punta: '#6D28D9', cabina: '#38BDF8' };

  return (
    <g transform={`translate(${x}, ${y})`} className="pixel-art">
      <rect x="-18" y="8" width="12" height="4" fill="#FACC15" className="anim-thruster" />
      <rect x="-26" y="10" width="6" height="4" fill="#FDE047" className="anim-thruster" />
      <rect x="-18" y="28" width="12" height="4" fill="#FACC15" className="anim-thruster" />
      <rect x="-26" y="26" width="6" height="4" fill="#FDE047" className="anim-thruster" />
      <rect x="0" y="4" width="10" height="8" fill={pal.ala} />
      <rect x="0" y="28" width="10" height="8" fill={pal.ala} />
      <rect x="8" y="8" width="14" height="24" fill={pal.cuerpo} />
      <rect x="22" y="12" width="16" height="16" fill={pal.cuerpo} />
      <rect x="38" y="16" width="14" height="8" fill={pal.punta} />
      <rect x="52" y="18" width="8" height="4" fill="#F8FAFC" />
      <rect x="24" y="16" width="10" height="8" fill={pal.cabina} />
    </g>
  );
}

function NaveNaranjaAscendente({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pixel-art">
      <rect x="22" y="-14" width="4" height="4" fill="#FACC15" className="anim-star-1" />
      <rect x="22" y="-6" width="4" height="4" fill="#FACC15" className="anim-star-2" />
      <rect x="20" y="0" width="8" height="8" fill="#F59E0B" />
      <rect x="16" y="8" width="16" height="12" fill="#F97316" />
      <rect x="12" y="20" width="24" height="18" fill="#EA580C" />
      <rect x="4" y="24" width="8" height="18" fill="#F59E0B" />
      <rect x="36" y="24" width="8" height="18" fill="#F59E0B" />
      <rect x="20" y="12" width="8" height="4" fill="#FEF08A" />
      <rect x="16" y="24" width="4" height="8" fill="#FFF" />
      <rect x="28" y="24" width="4" height="8" fill="#FFF" />
      <rect x="18" y="38" width="12" height="6" fill="#FACC15" className="anim-thruster" />
      <rect x="20" y="44" width="8" height="6" fill="#EF4444" className="anim-thruster" />
    </g>
  );
}

function AlienMedusa({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pixel-art">
      <rect x="12" y="0" width="20" height="4" fill="#F8FAFC" />
      <rect x="8" y="4" width="28" height="20" fill="#0EA5E9" stroke="#F8FAFC" strokeWidth="3" />
      <rect x="14" y="10" width="8" height="8" fill="#E0F2FE" />
      <rect x="16" y="12" width="4" height="4" fill="#0F172A" />
      <rect x="12" y="26" width="4" height="10" fill="#38BDF8" />
      <rect x="20" y="26" width="4" height="12" fill="#38BDF8" />
      <rect x="28" y="26" width="4" height="10" fill="#38BDF8" />
    </g>
  );
}

function AlienCangrejo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pixel-art">
      <rect x="0" y="4" width="6" height="10" fill="#C084FC" />
      <rect x="38" y="4" width="6" height="10" fill="#C084FC" />
      <rect x="10" y="6" width="24" height="18" fill="#A855F7" />
      <rect x="14" y="10" width="4" height="6" fill="#FFF" />
      <rect x="26" y="10" width="4" height="6" fill="#FFF" />
      <rect x="10" y="24" width="24" height="4" fill="#FACC15" />
      <rect x="12" y="28" width="4" height="6" fill="#FACC15" />
      <rect x="28" y="28" width="4" height="6" fill="#FACC15" />
    </g>
  );
}

function AlienOvni({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pixel-art">
      <rect x="16" y="0" width="16" height="8" fill="#A855F7" />
      <rect x="8" y="8" width="32" height="6" fill="#FACC15" />
      <rect x="2" y="14" width="44" height="10" fill="#3B0764" stroke="#F8FAFC" strokeWidth="2" />
      <rect x="14" y="16" width="6" height="6" fill="#E9D5FF" />
      <rect x="28" y="16" width="6" height="6" fill="#E9D5FF" />
      <rect x="12" y="24" width="24" height="6" fill="#9333EA" />
    </g>
  );
}

/* EQUIPO BASE: TITO, MIRA, LÍA Y GAUSS */
function PersonajeEquipoCaminante({ personaje }: { personaje: PersonajeId }) {
  if (personaje === 'tito') {
    return (
      <g className="pixel-art">
        <rect x="12" y="0" width="24" height="6" fill="#F97316" />
        <rect x="8" y="6" width="32" height="10" fill="#F97316" />
        <rect x="12" y="14" width="24" height="16" fill="#FDBA74" />
        <rect x="16" y="18" width="4" height="6" fill="#0284C7" />
        <rect x="28" y="18" width="4" height="6" fill="#0284C7" />
        <rect x="20" y="26" width="8" height="3" fill="#E11D48" />
        <rect x="12" y="30" width="24" height="16" fill="#14B8A6" />
        <rect x="6" y="32" width="6" height="10" fill="#14B8A6" />
        <rect x="36" y="32" width="6" height="10" fill="#14B8A6" />
        <rect x="18" y="34" width="5" height="8" fill="#E0F2FE" />
        <rect x="26" y="34" width="4" height="8" fill="#E0F2FE" />
        <rect x="14" y="46" width="20" height="10" fill="#115E59" />
        <rect x="15" y="56" width="7" height="10" fill="#FDBA74" />
        <rect x="26" y="56" width="7" height="10" fill="#FDBA74" />
        <rect x="14" y="66" width="9" height="5" fill="#0F172A" />
        <rect x="26" y="66" width="9" height="5" fill="#134E4A" />
      </g>
    );
  }
  if (personaje === 'mira') {
    return (
      <g className="pixel-art">
        <rect x="10" y="0" width="28" height="22" fill="#9333EA" />
        <rect x="14" y="12" width="20" height="16" fill="#FDBA74" />
        <rect x="16" y="16" width="4" height="5" fill="#4C1D95" />
        <rect x="28" y="16" width="4" height="5" fill="#4C1D95" />
        <rect x="12" y="28" width="24" height="18" fill="#7E22CE" />
        <rect x="18" y="32" width="12" height="8" fill="#F3E8FF" />
        <rect x="14" y="46" width="20" height="12" fill="#3B0764" />
        <rect x="15" y="58" width="7" height="12" fill="#C084FC" />
        <rect x="26" y="58" width="7" height="12" fill="#C084FC" />
      </g>
    );
  }
  if (personaje === 'lia') {
    return (
      <g className="pixel-art">
        <rect x="12" y="0" width="24" height="12" fill="#78350F" />
        <rect x="12" y="12" width="24" height="16" fill="#FDE68A" />
        <rect x="16" y="16" width="4" height="5" fill="#1E293B" />
        <rect x="28" y="16" width="4" height="5" fill="#1E293B" />
        <rect x="12" y="28" width="24" height="18" fill="#F43F5E" />
        <rect x="18" y="32" width="12" height="8" fill="#FFE4E6" />
        <rect x="14" y="46" width="20" height="12" fill="#1E293B" />
        <rect x="15" y="58" width="7" height="12" fill="#FB7185" />
        <rect x="26" y="58" width="7" height="12" fill="#FB7185" />
      </g>
    );
  }
  return (
    <g className="pixel-art">
      <rect x="22" y="0" width="4" height="8" fill="#38BDF8" />
      <rect x="18" y="0" width="12" height="4" fill="#67E8F9" />
      <rect x="10" y="8" width="28" height="22" fill="#F8FAFC" />
      <rect x="14" y="12" width="20" height="14" fill="#0F172A" />
      <rect x="16" y="16" width="5" height="5" fill="#38BDF8" />
      <rect x="27" y="16" width="5" height="5" fill="#38BDF8" />
      <rect x="14" y="32" width="20" height="16" fill="#0284C7" />
      <rect x="18" y="48" width="12" height="6" fill="#FACC15" className="anim-thruster" />
    </g>
  );
}

/* PERSONAJES PROPIOS DEL NIÑO/A (BICHITOS Y NIÑOS CON PELOS Y COLORES DISTINTOS AL EQUIPO BASE) */
function AvatarNinoCaminante({ avatarId }: { avatarId: string }) {
  switch (avatarId) {
    case 'poli_bicho':
      // Bichito Geométrico celeste con antena dorada
      return (
        <g className="pixel-art">
          <rect x="21" y="4" width="6" height="8" fill="#FACC15" />
          <rect x="18" y="0" width="12" height="5" fill="#FEF08A" />
          <rect x="10" y="12" width="28" height="24" fill="#0284C7" />
          <rect x="14" y="16" width="20" height="16" fill="#38BDF8" />
          <rect x="16" y="20" width="5" height="6" fill="#FFFFFF" />
          <rect x="27" y="20" width="5" height="6" fill="#FFFFFF" />
          <rect x="18" y="22" width="2" height="3" fill="#0F172A" />
          <rect x="29" y="22" width="2" height="3" fill="#0F172A" />
          <rect x="12" y="36" width="24" height="18" fill="#0EA5E9" />
          <rect x="6" y="38" width="6" height="12" fill="#38BDF8" />
          <rect x="36" y="38" width="6" height="12" fill="#38BDF8" />
          <rect x="15" y="54" width="6" height="12" fill="#0284C7" />
          <rect x="27" y="54" width="6" height="12" fill="#0284C7" />
          <rect x="13" y="66" width="10" height="5" fill="#FACC15" />
          <rect x="25" y="66" width="10" height="5" fill="#FACC15" />
        </g>
      );

    case 'buho_sabio':
      // Bichito Búho violeta con pico amarillo
      return (
        <g className="pixel-art">
          <rect x="10" y="6" width="6" height="8" fill="#A78BFA" />
          <rect x="32" y="6" width="6" height="8" fill="#A78BFA" />
          <rect x="10" y="12" width="28" height="26" fill="#6D28D9" />
          <rect x="13" y="17" width="9" height="9" fill="#FFFFFF" />
          <rect x="26" y="17" width="9" height="9" fill="#FFFFFF" />
          <rect x="16" y="20" width="4" height="4" fill="#0F172A" />
          <rect x="29" y="20" width="4" height="4" fill="#0F172A" />
          <rect x="21" y="26" width="6" height="6" fill="#FACC15" />
          <rect x="8" y="38" width="32" height="20" fill="#5B21B6" />
          <rect x="16" y="40" width="16" height="14" fill="#DDD6FE" />
          <rect x="15" y="58" width="6" height="13" fill="#F59E0B" />
          <rect x="27" y="58" width="6" height="13" fill="#F59E0B" />
        </g>
      );

    case 'zorro_agil':
      // Bichito Zorro naranja con orejas y cola
      return (
        <g className="pixel-art">
          <rect x="10" y="4" width="6" height="10" fill="#EA580C" />
          <rect x="32" y="4" width="6" height="10" fill="#EA580C" />
          <rect x="10" y="14" width="28" height="18" fill="#F97316" />
          <rect x="12" y="24" width="24" height="8" fill="#FFF7ED" />
          <rect x="16" y="18" width="4" height="5" fill="#0F172A" />
          <rect x="28" y="18" width="4" height="5" fill="#0F172A" />
          <rect x="22" y="25" width="4" height="3" fill="#0F172A" />
          <rect x="2" y="44" width="10" height="12" fill="#FB923C" />
          <rect x="12" y="32" width="24" height="20" fill="#EA580C" />
          <rect x="18" y="34" width="12" height="14" fill="#FFEDD5" />
          <rect x="15" y="52" width="7" height="14" fill="#9A3412" />
          <rect x="26" y="52" width="7" height="14" fill="#9A3412" />
          <rect x="14" y="66" width="9" height="5" fill="#0F172A" />
          <rect x="26" y="66" width="9" height="5" fill="#0F172A" />
        </g>
      );

    case 'dragon_prisma':
      // Bichito Dragón fucsia/turquesa con cresta dorada
      return (
        <g className="pixel-art">
          <rect x="20" y="2" width="8" height="10" fill="#FACC15" />
          <rect x="10" y="12" width="28" height="20" fill="#DB2777" />
          <rect x="16" y="17" width="4" height="6" fill="#FEF08A" />
          <rect x="28" y="17" width="4" height="6" fill="#FEF08A" />
          <rect x="4" y="34" width="8" height="14" fill="#F472B6" />
          <rect x="36" y="34" width="8" height="14" fill="#F472B6" />
          <rect x="12" y="32" width="24" height="22" fill="#EC4899" />
          <rect x="18" y="35" width="12" height="15" fill="#FBCFE8" />
          <rect x="15" y="54" width="7" height="12" fill="#BE185D" />
          <rect x="26" y="54" width="7" height="12" fill="#BE185D" />
          <rect x="14" y="66" width="9" height="5" fill="#FACC15" />
          <rect x="26" y="66" width="9" height="5" fill="#FACC15" />
        </g>
      );

    case 'cubo_bot':
      // Bichito Cubo-Bot turquesa neón
      return (
        <g className="pixel-art">
          <rect x="22" y="0" width="4" height="8" fill="#FACC15" />
          <rect x="10" y="8" width="28" height="24" fill="#0D9488" />
          <rect x="13" y="11" width="22" height="18" fill="#14B8A6" />
          <rect x="16" y="16" width="5" height="5" fill="#FEF08A" />
          <rect x="27" y="16" width="5" height="5" fill="#FEF08A" />
          <rect x="19" y="24" width="10" height="3" fill="#0F172A" />
          <rect x="12" y="34" width="24" height="20" fill="#0F766E" />
          <rect x="16" y="38" width="16" height="12" fill="#2DD4BF" />
          <rect x="15" y="54" width="6" height="12" fill="#115E59" />
          <rect x="27" y="54" width="6" height="12" fill="#115E59" />
          <rect x="14" y="66" width="9" height="5" fill="#2DD4BF" />
          <rect x="26" y="66" width="9" height="5" fill="#2DD4BF" />
        </g>
      );

    case 'mini_gauss':
      // Mini-Bot Dorado con visor verde
      return (
        <g className="pixel-art">
          <rect x="20" y="0" width="8" height="8" fill="#34D399" />
          <rect x="10" y="8" width="28" height="22" fill="#F59E0B" />
          <rect x="14" y="12" width="20" height="14" fill="#064E3B" />
          <rect x="16" y="16" width="5" height="5" fill="#34D399" />
          <rect x="27" y="16" width="5" height="5" fill="#34D399" />
          <rect x="14" y="32" width="20" height="18" fill="#D97706" />
          <rect x="18" y="50" width="12" height="6" fill="#34D399" className="anim-thruster" />
        </g>
      );

    case 'cadete_tito':
      // Niño inventado: DANI (pelo rubio dorado, buzo azul rey y pantalón gris)
      return (
        <g className="pixel-art">
          <rect x="12" y="0" width="24" height="6" fill="#FACC15" />
          <rect x="8" y="6" width="32" height="10" fill="#EAB308" />
          <rect x="12" y="14" width="24" height="16" fill="#FDBA74" />
          <rect x="16" y="18" width="4" height="6" fill="#1E3A8A" />
          <rect x="28" y="18" width="4" height="6" fill="#1E3A8A" />
          <rect x="20" y="26" width="8" height="3" fill="#EA580C" />
          <rect x="12" y="30" width="24" height="16" fill="#2563EB" />
          <rect x="6" y="32" width="6" height="10" fill="#2563EB" />
          <rect x="36" y="32" width="6" height="10" fill="#2563EB" />
          <rect x="20" y="34" width="8" height="8" fill="#FACC15" />
          <rect x="14" y="46" width="20" height="10" fill="#1E293B" />
          <rect x="15" y="56" width="7" height="10" fill="#FDBA74" />
          <rect x="26" y="56" width="7" height="10" fill="#FDBA74" />
          <rect x="14" y="66" width="9" height="5" fill="#FACC15" />
          <rect x="26" y="66" width="9" height="5" fill="#FACC15" />
        </g>
      );

    case 'exploradora_mira':
      // Niña inventada: SOFI (pelo turquesa/verde con coletas, campera coral y calzas azules)
      return (
        <g className="pixel-art">
          <rect x="6" y="4" width="6" height="18" fill="#0D9488" />
          <rect x="36" y="4" width="6" height="18" fill="#0D9488" />
          <rect x="12" y="0" width="24" height="14" fill="#14B8A6" />
          <rect x="14" y="12" width="20" height="16" fill="#FDE68A" />
          <rect x="16" y="16" width="4" height="5" fill="#0F766E" />
          <rect x="28" y="16" width="4" height="5" fill="#0F766E" />
          <rect x="12" y="28" width="24" height="18" fill="#FB7185" />
          <rect x="18" y="32" width="12" height="8" fill="#FEF08A" />
          <rect x="14" y="46" width="20" height="12" fill="#1D4ED8" />
          <rect x="15" y="58" width="7" height="12" fill="#FDE68A" />
          <rect x="26" y="58" width="7" height="12" fill="#FDE68A" />
        </g>
      );

    case 'detective_lia':
      // Niña inventada: VALE (pelo negro con vincha amarilla, remera violeta claro y short verde)
      return (
        <g className="pixel-art">
          <rect x="10" y="0" width="28" height="20" fill="#0F172A" />
          <rect x="12" y="6" width="24" height="4" fill="#FACC15" />
          <rect x="14" y="12" width="20" height="16" fill="#FDBA74" />
          <rect x="16" y="16" width="4" height="5" fill="#0F172A" />
          <rect x="28" y="16" width="4" height="5" fill="#0F172A" />
          <rect x="12" y="28" width="24" height="18" fill="#A855F7" />
          <rect x="18" y="32" width="12" height="8" fill="#FACC15" />
          <rect x="14" y="46" width="20" height="12" fill="#15803D" />
          <rect x="15" y="58" width="7" height="12" fill="#FDBA74" />
          <rect x="26" y="58" width="7" height="12" fill="#FDBA74" />
        </g>
      );

    case 'guri_estelar':
    default:
      // Avatar por defecto (Guri / Federica): pelo rosa/fucsia con vincha blanca, traje espacial amarillo y botas celestes
      return (
        <g className="pixel-art">
          <rect x="10" y="0" width="28" height="16" fill="#EC4899" />
          <rect x="8" y="8" width="6" height="14" fill="#DB2777" />
          <rect x="34" y="8" width="6" height="14" fill="#DB2777" />
          <rect x="12" y="6" width="24" height="3" fill="#FFFFFF" />
          <rect x="14" y="13" width="20" height="16" fill="#FDE68A" />
          <rect x="16" y="17" width="4" height="5" fill="#1E293B" />
          <rect x="28" y="17" width="4" height="5" fill="#1E293B" />
          <rect x="20" y="25" width="8" height="3" fill="#F43F5E" />
          <rect x="12" y="29" width="24" height="17" fill="#FACC15" />
          <rect x="6" y="31" width="6" height="10" fill="#F59E0B" />
          <rect x="36" y="31" width="6" height="10" fill="#F59E0B" />
          <rect x="20" y="33" width="8" height="8" fill="#38BDF8" />
          <rect x="14" y="46" width="20" height="10" fill="#0284C7" />
          <rect x="15" y="56" width="7" height="10" fill="#FDE68A" />
          <rect x="26" y="56" width="7" height="10" fill="#FDE68A" />
          <rect x="14" y="66" width="9" height="5" fill="#38BDF8" />
          <rect x="26" y="66" width="9" height="5" fill="#38BDF8" />
        </g>
      );
  }
}

function GloboDialogoSvg({
  linea1,
  linea2,
  borde,
  ancho = 260,
}: {
  linea1: string;
  linea2?: string;
  borde: string;
  ancho?: number;
}) {
  const alto = linea2 ? 42 : 28;
  return (
    <g transform={`translate(24, ${-36 - alto})`}>
      <rect
        x={-ancho / 2}
        y={0}
        width={ancho}
        height={alto}
        rx="8"
        fill="rgba(20, 12, 40, 0.94)"
        stroke={borde}
        strokeWidth="2"
      />
      <polygon
        points={`-6,${alto} 6,${alto} 0,${alto + 7}`}
        fill="rgba(20, 12, 40, 0.94)"
        stroke={borde}
        strokeWidth="1.5"
      />
      <text
        x="0"
        y={linea2 ? 16 : 18}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11"
        fontWeight="bold"
      >
        {linea1}
      </text>
      {linea2 && (
        <text x="0" y={31} textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="bold">
          {linea2}
        </text>
      )}
    </g>
  );
}

export default function ArcadeBackdrop({
  bioma = 'espacio',
  personaje = 'tito',
  nombreExplorador = '',
  esInicio = false,
  avatarNino = 'guri_estelar',
}: {
  bioma?: BiomaTipo;
  personaje?: PersonajeId;
  nombreExplorador?: string;
  esInicio?: boolean;
  avatarNino?: string;
}) {
  const etiquetaNino = (nombreExplorador || 'GURI').toUpperCase();

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none">
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full pixel-art"
      >
        {bioma === 'espacio' && (
          <g>
            <rect width="1600" height="900" fill="#140c28" />
            <rect y="280" width="1600" height="240" fill="#1c1038" />
            <rect y="520" width="1600" height="260" fill="#25154a" />
          </g>
        )}

        {bioma === 'purpura' && (
          <g>
            <rect width="1600" height="900" fill="#23124c" />
            <rect y="260" width="1600" height="240" fill="#2e1863" />
            <rect y="500" width="1600" height="280" fill="#3b1f7a" />
          </g>
        )}

        {bioma === 'magenta' && (
          <g>
            <rect width="1600" height="900" fill="#6b1d78" />
            <rect y="240" width="1600" height="220" fill="#862496" />
            <rect y="460" width="1600" height="220" fill="#9d2cb0" />
            <rect y="680" width="1600" height="140" fill="#b136c4" />
          </g>
        )}

        {bioma === 'dia' && (
          <g>
            <rect width="1600" height="900" fill="#6975e8" />
            <rect y="250" width="1600" height="230" fill="#7783f0" />
            <rect y="480" width="1600" height="240" fill="#8793f7" />
            <rect y="720" width="1600" height="120" fill="#98a3fc" />
          </g>
        )}

        {(bioma === 'espacio' || bioma === 'purpura') && (
          <g>
            <rect x="110" y="95" width="6" height="6" fill="#FFF" className="anim-star-1" />
            <rect x="290" y="165" width="6" height="6" fill="#FDE047" className="anim-star-2" />
            <rect x="480" y="80" width="6" height="6" fill="#FFF" className="anim-star-1" />
            <rect x="720" y="140" width="6" height="6" fill="#67E8F9" className="anim-star-2" />
            <rect x="960" y="70" width="6" height="6" fill="#FFF" className="anim-star-1" />
            <rect x="1180" y="155" width="6" height="6" fill="#FDE047" className="anim-star-2" />
            <rect x="1420" y="90" width="6" height="6" fill="#FFF" className="anim-star-1" />

            <g transform="translate(380, 120)" className="anim-star-1">
              <rect x="12" y="0" width="6" height="30" fill="#6D28D9" />
              <rect x="0" y="12" width="30" height="6" fill="#6D28D9" />
              <rect x="6" y="6" width="18" height="18" fill="#A855F7" />
              <rect x="12" y="12" width="6" height="6" fill="#FFF" />
            </g>
            <g transform="translate(1240, 110)" className="anim-star-2">
              <rect x="12" y="0" width="6" height="30" fill="#0284C7" />
              <rect x="0" y="12" width="30" height="6" fill="#0284C7" />
              <rect x="6" y="6" width="18" height="18" fill="#38BDF8" />
              <rect x="12" y="12" width="6" height="6" fill="#FFF" />
            </g>

            <g transform="translate(90, 210)">
              <rect x="20" y="0" width="40" height="8" fill="#4C1D95" />
              <rect x="8" y="8" width="64" height="12" fill="#5B21B6" />
              <rect x="0" y="20" width="80" height="40" fill="#4C1D95" />
              <rect x="8" y="60" width="64" height="12" fill="#3B0764" />
              <rect x="20" y="72" width="40" height="8" fill="#2E1065" />
              <rect x="18" y="22" width="14" height="14" fill="#3B0764" />
              <rect x="46" y="38" width="16" height="14" fill="#3B0764" />
            </g>

            <g transform="translate(1410, 180)">
              <rect x="16" y="0" width="32" height="6" fill="#FDE047" />
              <rect x="6" y="6" width="52" height="10" fill="#FACC15" />
              <rect x="0" y="16" width="64" height="32" fill="#EAB308" />
              <rect x="6" y="48" width="52" height="10" fill="#CA8A04" />
              <rect x="16" y="58" width="32" height="6" fill="#A16207" />
              <rect x="14" y="18" width="10" height="10" fill="#CA8A04" />
              <rect x="36" y="28" width="12" height="12" fill="#CA8A04" />
            </g>
          </g>
        )}

        {(bioma === 'purpura' || bioma === 'magenta' || bioma === 'dia') && (
          <g>
            <g className="anim-cloud-slow">
              <NubePixel x={0} y={135} scale={1.5} tint={bioma === 'dia' ? '#FFFFFF' : '#E9D5FF'} />
              <NubePixel
                x={540}
                y={210}
                scale={1.1}
                tint={bioma === 'dia' ? '#F8FAFC' : '#D8B4FE'}
              />
              <NubePixel
                x={1080}
                y={120}
                scale={1.4}
                tint={bioma === 'dia' ? '#FFFFFF' : '#E9D5FF'}
              />
            </g>
            <g className="anim-cloud-fast">
              <NubePixel
                x={120}
                y={310}
                scale={1.2}
                tint={bioma === 'dia' ? '#FFFFFF' : '#C084FC'}
              />
              <NubePixel
                x={760}
                y={270}
                scale={0.95}
                tint={bioma === 'dia' ? '#F1F5F9' : '#E9D5FF'}
              />
            </g>
          </g>
        )}

        {bioma === 'purpura' && (
          <g>
            <polygon points="0,815 240,560 480,815" fill="#1c0d3d" />
            <polygon points="360,815 660,520 960,815" fill="#23114d" />
            <polygon points="820,815 1140,550 1460,815" fill="#1c0d3d" />
            <polygon points="1220,815 1480,580 1600,700 1600,815" fill="#23114d" />
          </g>
        )}

        {bioma === 'magenta' && (
          <g>
            <polygon points="0,815 280,550 560,815" fill="#6b1a78" />
            <polygon points="400,815 740,580 1080,815" fill="#7a1f8a" />
            <polygon points="920,815 1280,530 1600,815" fill="#6b1a78" />
          </g>
        )}

        {/* Escuadrón de cazas patrullando el cielo */}
        <g className="anim-ship-right">
          <NaveCaza
            x={0}
            y={235}
            color={
              personaje === 'tito'
                ? 'celeste'
                : personaje === 'mira'
                ? 'violeta'
                : personaje === 'lia'
                ? 'roja'
                : 'verde'
            }
          />
          {bioma === 'magenta' && <NaveCaza x={-95} y={315} color="violeta" />}
        </g>

        {bioma === 'espacio' && (
          <>
            <g className="anim-alien-1">
              <AlienMedusa x={1440} y={390} />
            </g>
            <g className="anim-alien-2">
              <AlienCangrejo x={75} y={520} />
            </g>
          </>
        )}

        {bioma === 'dia' && (
          <>
            <g className="anim-alien-1">
              <AlienOvni x={110} y={220} />
            </g>
            <g className="anim-alien-2">
              <NaveNaranjaAscendente x={1430} y={450} />
            </g>
          </>
        )}

        {/* NAVE ESPACIAL SIN FONDO (nave.png) ESTACIONADA EN EL ESCENARIO */}
        <image
          href="/nave.png"
          x="1230"
          y="605"
          width="215"
          height="215"
          preserveAspectRatio="xMidYMax meet"
        />

        {/* Suelo ocre pixelado */}
        <g>
          <rect x="60" y="805" width="90" height="10" fill="#FBBF24" />
          <rect x="85" y="797" width="40" height="8" fill="#FDE047" />
          <rect x="380" y="803" width="120" height="12" fill="#FBBF24" />
          <rect x="415" y="795" width="50" height="8" fill="#FDE047" />
          <rect x="780" y="805" width="110" height="10" fill="#FBBF24" />
          <rect x="810" y="797" width="48" height="8" fill="#FDE047" />
          <rect x="1190" y="803" width="130" height="12" fill="#FBBF24" />
          <rect x="1225" y="795" width="55" height="8" fill="#FDE047" />
          <rect x="1480" y="806" width="90" height="9" fill="#FBBF24" />

          <rect x="0" y="815" width="1600" height="18" fill="#F59E0B" />
          <rect x="0" y="833" width="1600" height="32" fill="#D97706" />
          <rect x="0" y="865" width="1600" height="35" fill="#B45309" />

          <rect x="140" y="838" width="24" height="8" fill="#B45309" />
          <rect x="520" y="842" width="32" height="8" fill="#B45309" />
          <rect x="940" y="838" width="28" height="8" fill="#B45309" />
          <rect x="1340" y="844" width="36" height="8" fill="#B45309" />
        </g>

        {/* ========================================================================
            PERSONAJES CAMINANDO CON ANIMACIÓN ORIGINAL Y SIN SUPERPONERSE
            ======================================================================== */}
        {esInicio ? (
          <>
            {/* 1. PERSONAJE ELEGIDO POR EL NIÑO (FEDERICA / GURI) - ÚNICO Y DISTINTO A TITO/MIRA/LÍA */}
            <g className="anim-hero-walk" style={{ animationDelay: '0s' }}>
              <g transform="translate(0, 742)">
                <g transform="translate(24, -14)">
                  <rect
                    x="-46"
                    y="-14"
                    width="92"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#FACC15"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#FDE047"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {etiquetaNino}
                  </text>
                </g>
                <AvatarNinoCaminante avatarId={avatarNino} />
              </g>
            </g>

            {/* 2. TITO */}
            <g className="anim-hero-walk" style={{ animationDelay: '-5.5s' }}>
              <g transform="translate(0, 742)">
                <GloboDialogoSvg
                  linea1="¡Vamos a viajar por"
                  linea2="la Mate-Galaxia!"
                  borde="#38BDF8"
                  ancho={195}
                />
                <g transform="translate(24, -14)">
                  <rect
                    x="-34"
                    y="-14"
                    width="68"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#38BDF8"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#7DD3FC"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    TITO
                  </text>
                </g>
                <PersonajeEquipoCaminante personaje="tito" />
              </g>
            </g>

            {/* 3. MIRA */}
            <g className="anim-hero-walk" style={{ animationDelay: '-11s' }}>
              <g transform="translate(0, 742)">
                <GloboDialogoSvg
                  linea1="Conquistaremos mundos hasta"
                  linea2="la Estación Olímpica Omega."
                  borde="#C084FC"
                  ancho={235}
                />
                <g transform="translate(24, -14)">
                  <rect
                    x="-34"
                    y="-14"
                    width="68"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#C084FC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#E9D5FF"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    MIRA
                  </text>
                </g>
                <PersonajeEquipoCaminante personaje="mira" />
              </g>
            </g>

            {/* 4. LÍA */}
            <g className="anim-hero-walk" style={{ animationDelay: '-16.5s' }}>
              <g transform="translate(0, 742)">
                <GloboDialogoSvg
                  linea1="Somos tu equipo. ¿Por"
                  linea2="dónde empezamos hoy?"
                  borde="#FB7185"
                  ancho={210}
                />
                <g transform="translate(24, -14)">
                  <rect
                    x="-32"
                    y="-14"
                    width="64"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#FB7185"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#FECDD3"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    LÍA
                  </text>
                </g>
                <PersonajeEquipoCaminante personaje="lia" />
              </g>
            </g>

            {/* 5. GAUSS */}
            <g className="anim-hero-walk" style={{ animationDelay: '-22s' }}>
              <g transform="translate(0, 748)">
                <GloboDialogoSvg
                  linea1={`¡Hola ${etiquetaNino}! Soy Gauss,`}
                  linea2="tu ayudante robot."
                  borde="#34D399"
                  ancho={215}
                />
                <g transform="translate(24, -14)">
                  <rect
                    x="-38"
                    y="-14"
                    width="76"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#34D399"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#6EE7B7"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    GAUSS
                  </text>
                </g>
                <PersonajeEquipoCaminante personaje="gauss" />
              </g>
            </g>
          </>
        ) : (
          /* EN EL RESTO DE VISTAS: EL EXPLORADOR CAMINANDO CON SU AVATAR ELEGIDO */
          <g className="anim-hero-walk">
            <g transform="translate(0, 742)">
              {etiquetaNino && (
                <g transform="translate(24, -14)">
                  <rect
                    x="-46"
                    y="-14"
                    width="92"
                    height="18"
                    rx="4"
                    fill="rgba(20, 12, 40, 0.9)"
                    stroke="#FACC15"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#FDE047"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {etiquetaNino}
                  </text>
                </g>
              )}
              <AvatarNinoCaminante avatarId={avatarNino} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}