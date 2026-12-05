'use client';

import React from 'react';

export type AvatarId = 'explorador-1' | 'explorador-2' | 'robot-gauss';

interface AvatarProps {
  id: AvatarId;
  className?: string;
}

export function PersonajeAvatar({ id, className = 'h-16 w-16' }: AvatarProps) {
  if (id === 'explorador-1') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Aura / Fondo circular */}
        <circle cx="60" cy="60" r="56" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="48" fill="#1E293B" />

        {/* Cuello */}
        <rect x="52" y="68" width="16" height="14" rx="4" fill="#FDBA74" />

        {/* Buzo con capucha (Hoodie azul/celeste) */}
        <path
          d="M28 108C28 90 40 80 60 80C80 80 92 90 92 108H28Z"
          fill="#0284C7"
        />
        {/* Cuello de la capucha y cordones */}
        <path
          d="M44 80C48 88 72 88 76 80"
          stroke="#38BDF8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <line x1="52" y1="86" x2="52" y2="99" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="68" y1="86" x2="68" y2="99" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />

        {/* Orejas */}
        <circle cx="38" cy="52" r="5" fill="#FB923C" />
        <circle cx="82" cy="52" r="5" fill="#FB923C" />

        {/* Cabeza */}
        <rect x="40" y="30" width="40" height="44" rx="18" fill="#FDBA74" />

        {/* Pelo castaño despeinado */}
        <path
          d="M38 44C38 26 48 20 62 20C76 20 84 28 82 44C79 34 72 31 60 32C49 33 43 35 38 44Z"
          fill="#451A03"
        />
        <path
          d="M52 22C56 16 66 16 69 22"
          stroke="#451A03"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Ojos y sonrisa */}
        <circle cx="51" cy="50" r="3" fill="#0F172A" />
        <circle cx="69" cy="50" r="3" fill="#0F172A" />
        <circle cx="52" cy="49" r="1" fill="#FFFFFF" />
        <circle cx="70" cy="49" r="1" fill="#FFFFFF" />
        <path
          d="M54 60C57 63 63 63 66 60"
          stroke="#7C2D12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === 'explorador-2') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Aura / Fondo circular */}
        <circle cx="60" cy="60" r="56" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="48" fill="#1E293B" />

        {/* Pelo largo atrás */}
        <path
          d="M35 46C35 28 45 20 60 20C75 20 85 28 85 46L88 76H32L35 46Z"
          fill="#1E1B4B"
        />

        {/* Cuello */}
        <rect x="53" y="68" width="14" height="14" rx="4" fill="#FED7AA" />

        {/* Chaqueta deportiva / utilitaria verde oliva y camiseta amarilla */}
        <path
          d="M28 108C28 90 40 80 60 80C80 80 92 90 92 108H28Z"
          fill="#059669"
        />
        {/* Remera interna */}
        <path d="M52 80H68L64 108H56L52 80Z" fill="#FBBF24" />
        {/* Solapas de chaqueta */}
        <path d="M47 80L55 94L52 80H47Z" fill="#047857" />
        <path d="M73 80L65 94L68 80H73Z" fill="#047857" />

        {/* Cabeza */}
        <rect x="41" y="31" width="38" height="42" rx="17" fill="#FED7AA" />

        {/* Flequillo */}
        <path
          d="M39 45C40 28 50 22 61 22C72 22 80 29 81 45C75 35 66 33 58 36C49 39 43 40 39 45Z"
          fill="#1E1B4B"
        />

        {/* Lentes de exploradora / gafas */}
        <rect x="44" y="45" width="13" height="10" rx="3" stroke="#FBBF24" strokeWidth="2" fill="rgba(255,255,255,0.1)" />
        <rect x="63" y="45" width="13" height="10" rx="3" stroke="#FBBF24" strokeWidth="2" fill="rgba(255,255,255,0.1)" />
        <line x1="57" y1="50" x2="63" y2="50" stroke="#FBBF24" strokeWidth="2" />

        {/* Ojos y expresión */}
        <circle cx="50.5" cy="50" r="2.5" fill="#0F172A" />
        <circle cx="69.5" cy="50" r="2.5" fill="#0F172A" />
        <path
          d="M55 61C58 64 62 64 65 61"
          stroke="#9A3412"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Robot Gauss (B-01)
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Aura / Fondo circular */}
      <circle cx="60" cy="60" r="56" fill="#0F172A" stroke="#34D399" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="48" fill="#1E293B" />

      {/* Antena superior con luz */}
      <line x1="60" y1="15" x2="60" y2="27" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="13" r="4.5" fill="#34D399" />

      {/* Cuerpo metálico */}
      <path
        d="M32 108C32 92 42 82 60 82C78 82 88 92 88 108H32Z"
        fill="#475569"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      {/* Núcleo energético en el pecho */}
      <circle cx="60" cy="96" r="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
      <circle cx="60" cy="96" r="2.5" fill="#38BDF8" />

      {/* Orejas / Sensores laterales */}
      <rect x="29" y="45" width="6" height="16" rx="3" fill="#38BDF8" />
      <rect x="85" y="45" width="6" height="16" rx="3" fill="#38BDF8" />

      {/* Cabeza del robot */}
      <rect
        x="35"
        y="27"
        width="50"
        height="46"
        rx="14"
        fill="#CBD5E1"
        stroke="#64748B"
        strokeWidth="2.5"
      />

      {/* Visor digital oscuro */}
      <rect x="41" y="36" width="38" height="24" rx="8" fill="#090D16" />

      {/* Ojos LED expresivos */}
      <circle cx="51" cy="48" r="4.5" fill="#38BDF8" />
      <circle cx="69" cy="48" r="4.5" fill="#38BDF8" />
      <circle cx="52.5" cy="46.5" r="1.5" fill="#E0F2FE" />
      <circle cx="70.5" cy="46.5" r="1.5" fill="#E0F2FE" />

      {/* Boca / rejilla de voz */}
      <rect x="50" y="64" width="20" height="4" rx="2" fill="#475569" />
      <line x1="55" y1="64" x2="55" y2="68" stroke="#34D399" strokeWidth="1.5" />
      <line x1="60" y1="64" x2="60" y2="68" stroke="#34D399" strokeWidth="1.5" />
      <line x1="65" y1="64" x2="65" y2="68" stroke="#34D399" strokeWidth="1.5" />
    </svg>
  );
}