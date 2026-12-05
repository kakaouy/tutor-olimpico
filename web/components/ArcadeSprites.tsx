'use client';

import React from 'react';

export type GuardianId = 'cangrejo' | 'medusa' | 'verde' | 'ovni' | 'amarillo' | 'bicefalo';
export type IconoCartaId = 'rayo' | 'estrella' | 'fuego' | 'pocion' | 'globo';
export type GaussMood = 'happy' | 'thinking' | 'alert';

export function SpriteTito({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-teal-400/70`}>
      <rect x="6" y="1" width="12" height="2" fill="#FF8C24" />
      <rect x="5" y="3" width="14" height="3" fill="#FF8C24" />
      <rect x="4" y="6" width="3" height="4" fill="#FF8C24" />
      <rect x="17" y="6" width="3" height="3" fill="#FF8C24" />
      <rect x="9" y="6" width="2" height="1" fill="#FF8C24" />
      <rect x="14" y="6" width="2" height="1" fill="#FF8C24" />
      <rect x="6" y="6" width="12" height="6" fill="#F9D5B8" />
      <rect x="5" y="9" width="1" height="2" fill="#F4B894" />
      <rect x="18" y="9" width="1" height="2" fill="#F4B894" />
      <rect x="8" y="8" width="2" height="1" fill="#1D70B8" />
      <rect x="8" y="9" width="2" height="1" fill="#3FA9F5" />
      <rect x="14" y="8" width="2" height="1" fill="#1D70B8" />
      <rect x="14" y="9" width="2" height="1" fill="#3FA9F5" />
      <rect x="11" y="11" width="2" height="1" fill="#E07A7A" />
      <rect x="10" y="12" width="4" height="1" fill="#F4B894" />
      <rect x="6" y="13" width="12" height="5" fill="#2ea889" />
      <rect x="5" y="14" width="1" height="2" fill="#2ea889" />
      <rect x="18" y="14" width="1" height="2" fill="#2ea889" />
      <rect x="8" y="14" width="3" height="3" fill="#E0F2FE" />
      <rect x="9" y="15" width="1" height="1" fill="#2ea889" />
      <rect x="13" y="14" width="2" height="3" fill="#E0F2FE" />
      <rect x="5" y="16" width="1" height="3" fill="#F9D5B8" />
      <rect x="18" y="16" width="1" height="3" fill="#F4B894" />
      <rect x="7" y="18" width="5" height="3" fill="#164a3c" />
      <rect x="12" y="18" width="5" height="3" fill="#0f352b" />
      <rect x="8" y="21" width="3" height="2" fill="#F9D5B8" />
      <rect x="13" y="21" width="3" height="2" fill="#F4B894" />
      <rect x="8" y="23" width="4" height="1" fill="#0f352b" />
      <rect x="13" y="23" width="4" height="1" fill="#164a3c" />
    </svg>
  );
}

export function SpriteMira({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-purple-400/70`}>
      <rect x="6" y="1" width="12" height="2" fill="#7E22CE" />
      <rect x="5" y="3" width="14" height="4" fill="#9333EA" />
      <rect x="4" y="6" width="2" height="6" fill="#7E22CE" />
      <rect x="18" y="6" width="2" height="6" fill="#7E22CE" />
      <rect x="6" y="4" width="5" height="2" fill="#F0ABFC" />
      <rect x="13" y="4" width="5" height="2" fill="#F0ABFC" />
      <rect x="11" y="4" width="2" height="1" fill="#E9D5FF" />
      <rect x="6" y="6" width="12" height="6" fill="#F9D5B8" />
      <rect x="8" y="8" width="2" height="2" fill="#581C87" />
      <rect x="14" y="8" width="2" height="2" fill="#581C87" />
      <rect x="11" y="11" width="2" height="1" fill="#E07A7A" />
      <rect x="10" y="12" width="4" height="1" fill="#F4B894" />
      <rect x="6" y="13" width="12" height="5" fill="#7E22CE" />
      <rect x="5" y="14" width="1" height="2" fill="#7E22CE" />
      <rect x="18" y="14" width="1" height="2" fill="#7E22CE" />
      <rect x="8" y="14" width="3" height="3" fill="#F3E8FF" />
      <rect x="9" y="15" width="1" height="1" fill="#7E22CE" />
      <rect x="13" y="14" width="3" height="1" fill="#F3E8FF" />
      <rect x="13" y="15" width="3" height="1" fill="#F3E8FF" />
      <rect x="13" y="16" width="3" height="1" fill="#F3E8FF" />
      <rect x="5" y="16" width="1" height="3" fill="#F9D5B8" />
      <rect x="18" y="16" width="1" height="3" fill="#F4B894" />
      <rect x="7" y="18" width="10" height="3" fill="#1E1B4B" />
      <rect x="8" y="21" width="3" height="2" fill="#312E81" />
      <rect x="13" y="21" width="3" height="2" fill="#1E1B4B" />
      <rect x="8" y="23" width="4" height="1" fill="#A855F7" />
      <rect x="13" y="23" width="4" height="1" fill="#A855F7" />
    </svg>
  );
}

export function SpriteLia({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-pink-400/70`}>
      <rect x="7" y="1" width="10" height="1" fill="#F472B6" />
      <rect x="4" y="7" width="2" height="3" fill="#EC4899" />
      <rect x="18" y="7" width="2" height="3" fill="#EC4899" />
      <rect x="6" y="2" width="12" height="4" fill="#5C3A21" />
      <rect x="5" y="6" width="1" height="7" fill="#5C3A21" />
      <rect x="18" y="6" width="1" height="7" fill="#5C3A21" />
      <rect x="6" y="6" width="12" height="6" fill="#F9D5B8" />
      <rect x="8" y="8" width="2" height="2" fill="#064E3B" />
      <rect x="14" y="8" width="2" height="2" fill="#064E3B" />
      <rect x="11" y="11" width="2" height="1" fill="#E07A7A" />
      <rect x="10" y="12" width="4" height="1" fill="#F4B894" />
      <rect x="6" y="13" width="12" height="5" fill="#DB2777" />
      <rect x="5" y="14" width="1" height="2" fill="#DB2777" />
      <rect x="18" y="14" width="1" height="2" fill="#DB2777" />
      <rect x="8" y="14" width="3" height="3" fill="#FCE7F3" />
      <rect x="9" y="15" width="1" height="1" fill="#DB2777" />
      <rect x="13" y="14" width="3" height="3" fill="#FCE7F3" />
      <rect x="13" y="15" width="2" height="1" fill="#DB2777" />
      <rect x="5" y="16" width="1" height="3" fill="#F9D5B8" />
      <rect x="18" y="16" width="1" height="3" fill="#F4B894" />
      <rect x="7" y="18" width="10" height="3" fill="#1E293B" />
      <rect x="8" y="21" width="3" height="2" fill="#F9D5B8" />
      <rect x="13" y="21" width="3" height="2" fill="#F4B894" />
      <rect x="8" y="23" width="4" height="1" fill="#EC4899" />
      <rect x="13" y="23" width="4" height="1" fill="#EC4899" />
    </svg>
  );
}

export function SpriteGauss({
  mood = 'happy',
  className = 'w-12 h-12',
}: {
  mood?: GaussMood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-cyan-400/70`}>
      <rect x="9" y="2" width="1" height="2" fill="#67E8F9" />
      <rect x="14" y="2" width="1" height="2" fill="#67E8F9" />
      <rect x="10" y="4" width="4" height="1" fill="#22D3EE" />
      <rect x="11" y="5" width="2" height="1" fill="#0284C7" />
      <rect x="7" y="6" width="10" height="1" fill="#E2E8F0" />
      <rect x="5" y="7" width="14" height="10" fill="#F8FAFC" />
      <rect x="7" y="17" width="10" height="1" fill="#CBD5E1" />
      <rect x="4" y="10" width="1" height="4" fill="#06B6D4" />
      <rect x="19" y="10" width="1" height="4" fill="#06B6D4" />
      <rect x="6" y="8" width="12" height="8" fill="#0F172A" />
      {mood === 'alert' && (
        <>
          <rect x="8" y="9" width="2" height="3" fill="#FBBF24" />
          <rect x="8" y="13" width="2" height="1" fill="#FBBF24" />
          <rect x="14" y="9" width="2" height="3" fill="#FBBF24" />
          <rect x="14" y="13" width="2" height="1" fill="#FBBF24" />
        </>
      )}
      {mood === 'thinking' && (
        <>
          <rect x="8" y="10" width="2" height="2" fill="#38BDF8" />
          <rect x="13" y="11" width="3" height="1" fill="#38BDF8" />
        </>
      )}
      {mood === 'happy' && (
        <>
          <rect x="8" y="10" width="2" height="1" fill="#38BDF8" />
          <rect x="7" y="11" width="1" height="1" fill="#38BDF8" />
          <rect x="10" y="11" width="1" height="1" fill="#38BDF8" />
          <rect x="14" y="10" width="2" height="1" fill="#38BDF8" />
          <rect x="13" y="11" width="1" height="1" fill="#38BDF8" />
          <rect x="16" y="11" width="1" height="1" fill="#38BDF8" />
        </>
      )}
      <rect x="10" y="14" width="4" height="1" fill="#38BDF8" />
      <rect x="9" y="20" width="6" height="1" fill="#22D3EE" />
      <rect x="10" y="21" width="4" height="1" fill="#06B6D4" opacity="0.7" />
    </svg>
  );
}

export function SpriteCorazon({ estado = 'full' }: { estado?: 'full' | 'half' | 'empty' }) {
  if (estado === 'full') {
    return (
      <svg viewBox="0 0 13 12" className="w-5 h-5 pixel-art">
        <rect x="2" y="1" width="3" height="1" fill="#EF4444" />
        <rect x="8" y="1" width="3" height="1" fill="#EF4444" />
        <rect x="1" y="2" width="5" height="2" fill="#EF4444" />
        <rect x="7" y="2" width="5" height="2" fill="#EF4444" />
        <rect x="2" y="2" width="1" height="1" fill="#FCA5A5" />
        <rect x="1" y="4" width="11" height="2" fill="#EF4444" />
        <rect x="2" y="6" width="9" height="2" fill="#DC2626" />
        <rect x="4" y="8" width="5" height="2" fill="#DC2626" />
        <rect x="6" y="10" width="1" height="1" fill="#B91C1C" />
      </svg>
    );
  }
  if (estado === 'half') {
    return (
      <svg viewBox="0 0 13 12" className="w-5 h-5 pixel-art">
        <rect x="2" y="1" width="3" height="1" fill="#EF4444" />
        <rect x="8" y="1" width="3" height="1" fill="#EF4444" />
        <rect x="1" y="2" width="5" height="4" fill="#EF4444" />
        <rect x="11" y="2" width="1" height="4" fill="#EF4444" />
        <rect x="6" y="2" width="1" height="2" fill="#EF4444" />
        <rect x="2" y="6" width="4" height="2" fill="#DC2626" />
        <rect x="10" y="6" width="1" height="2" fill="#EF4444" />
        <rect x="4" y="8" width="2" height="2" fill="#DC2626" />
        <rect x="8" y="8" width="1" height="2" fill="#EF4444" />
        <rect x="6" y="10" width="1" height="1" fill="#EF4444" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 13 12" className="w-5 h-5 pixel-art">
      <rect x="2" y="1" width="3" height="1" fill="#EF4444" />
      <rect x="8" y="1" width="3" height="1" fill="#EF4444" />
      <rect x="1" y="2" width="1" height="4" fill="#EF4444" />
      <rect x="6" y="2" width="1" height="2" fill="#EF4444" />
      <rect x="11" y="2" width="1" height="4" fill="#EF4444" />
      <rect x="2" y="6" width="1" height="2" fill="#EF4444" />
      <rect x="10" y="6" width="1" height="2" fill="#EF4444" />
      <rect x="4" y="8" width="1" height="2" fill="#EF4444" />
      <rect x="8" y="8" width="1" height="2" fill="#EF4444" />
      <rect x="6" y="10" width="1" height="1" fill="#EF4444" />
    </svg>
  );
}

export function SpriteMoneda({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`${className} pixel-art`}>
      <rect x="4" y="1" width="4" height="1" fill="#FDE047" />
      <rect x="2" y="2" width="8" height="2" fill="#FACC15" />
      <rect x="1" y="4" width="10" height="4" fill="#EAB308" />
      <rect x="2" y="8" width="8" height="2" fill="#CA8A04" />
      <rect x="4" y="10" width="4" height="1" fill="#A16207" />
      <rect x="5" y="3" width="2" height="6" fill="#FEF08A" />
    </svg>
  );
}

export function SpritePlanetaHud({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`${className} pixel-art rounded-xl bg-purple-950 border-2 border-amber-400/60`}>
      <rect x="5" y="2" width="6" height="1" fill="#FDE047" />
      <rect x="3" y="3" width="10" height="2" fill="#FACC15" />
      <rect x="2" y="5" width="12" height="6" fill="#EAB308" />
      <rect x="3" y="11" width="10" height="2" fill="#CA8A04" />
      <rect x="5" y="13" width="6" height="1" fill="#A16207" />
      <rect x="4" y="5" width="2" height="2" fill="#CA8A04" />
      <rect x="9" y="8" width="3" height="2" fill="#CA8A04" />
    </svg>
  );
}

export function SpriteGuardian({
  id,
  className = 'w-16 h-16',
}: {
  id: GuardianId;
  className?: string;
}) {
  switch (id) {
    case 'cangrejo':
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-purple-500/60 p-1`}>
          <rect x="2" y="2" width="2" height="3" fill="#C084FC" />
          <rect x="12" y="2" width="2" height="3" fill="#C084FC" />
          <rect x="4" y="4" width="8" height="5" fill="#A855F7" />
          <rect x="5" y="5" width="2" height="2" fill="#FFF" />
          <rect x="9" y="5" width="2" height="2" fill="#FFF" />
          <rect x="6" y="6" width="1" height="1" fill="#000" />
          <rect x="10" y="6" width="1" height="1" fill="#000" />
          <rect x="3" y="9" width="10" height="2" fill="#FACC15" />
          <rect x="4" y="11" width="2" height="2" fill="#FACC15" />
          <rect x="10" y="11" width="2" height="2" fill="#FACC15" />
        </svg>
      );
    case 'medusa':
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-cyan-400/60 p-1`}>
          <rect x="4" y="1" width="8" height="1" fill="#E0F2FE" />
          <rect x="3" y="2" width="10" height="7" fill="#38BDF8" />
          <rect x="5" y="3" width="6" height="5" fill="#0284C7" />
          <rect x="6" y="4" width="3" height="3" fill="#FFF" />
          <rect x="7" y="5" width="1" height="1" fill="#000" />
          <rect x="4" y="9" width="1" height="4" fill="#38BDF8" />
          <rect x="7" y="9" width="2" height="4" fill="#7DD3FC" />
          <rect x="11" y="9" width="1" height="4" fill="#38BDF8" />
        </svg>
      );
    case 'verde':
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-emerald-400/60 p-1`}>
          <rect x="5" y="1" width="2" height="2" fill="#A3E635" />
          <rect x="9" y="1" width="2" height="2" fill="#A3E635" />
          <rect x="4" y="3" width="8" height="6" fill="#65A30D" />
          <rect x="5" y="4" width="2" height="2" fill="#FFF" />
          <rect x="9" y="4" width="2" height="2" fill="#FFF" />
          <rect x="2" y="6" width="2" height="2" fill="#38BDF8" />
          <rect x="12" y="6" width="2" height="2" fill="#38BDF8" />
          <rect x="5" y="9" width="2" height="3" fill="#84CC16" />
          <rect x="9" y="9" width="2" height="3" fill="#84CC16" />
        </svg>
      );
    case 'ovni':
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-fuchsia-400/60 p-1`}>
          <rect x="6" y="2" width="4" height="2" fill="#C084FC" />
          <rect x="4" y="4" width="8" height="2" fill="#A855F7" />
          <rect x="2" y="6" width="12" height="3" fill="#FACC15" />
          <rect x="5" y="6" width="2" height="2" fill="#FFF" />
          <rect x="9" y="6" width="2" height="2" fill="#FFF" />
          <rect x="4" y="9" width="8" height="2" fill="#7E22CE" />
          <rect x="6" y="11" width="4" height="2" fill="#F59E0B" />
        </svg>
      );
    case 'amarillo':
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-amber-400/60 p-1`}>
          <rect x="4" y="1" width="1" height="2" fill="#FDE047" />
          <rect x="7" y="1" width="2" height="2" fill="#FDE047" />
          <rect x="11" y="1" width="1" height="2" fill="#FDE047" />
          <rect x="4" y="3" width="8" height="6" fill="#F59E0B" />
          <rect x="5" y="5" width="2" height="2" fill="#1E1B4B" />
          <rect x="9" y="5" width="2" height="2" fill="#1E1B4B" />
          <rect x="4" y="9" width="2" height="3" fill="#D97706" />
          <rect x="10" y="9" width="2" height="3" fill="#D97706" />
        </svg>
      );
    case 'bicefalo':
    default:
      return (
        <svg viewBox="0 0 16 14" className={`${className} pixel-art rounded-xl bg-[#140c28] border-2 border-rose-400/60 p-1`}>
          <rect x="2" y="2" width="5" height="5" fill="#EF4444" />
          <rect x="9" y="2" width="5" height="5" fill="#DC2626" />
          <rect x="3" y="3" width="2" height="2" fill="#FFF" />
          <rect x="10" y="3" width="2" height="2" fill="#FFF" />
          <rect x="5" y="7" width="6" height="3" fill="#B91C1C" />
          <rect x="4" y="10" width="2" height="3" fill="#10B981" />
          <rect x="10" y="10" width="2" height="3" fill="#10B981" />
        </svg>
      );
  }
}

export function SpriteIconoCarta({ id }: { id: IconoCartaId }) {
  switch (id) {
    case 'rayo':
      return (
        <svg viewBox="0 0 12 12" className="w-6 h-6 pixel-art flex-shrink-0">
          <rect x="5" y="1" width="4" height="2" fill="#1c1117" />
          <rect x="6" y="2" width="2" height="2" fill="#FACC15" />
          <rect x="3" y="4" width="6" height="3" fill="#FACC15" />
          <rect x="4" y="7" width="4" height="2" fill="#F59E0B" />
          <rect x="3" y="9" width="2" height="2" fill="#F59E0B" />
        </svg>
      );
    case 'estrella':
      return (
        <svg viewBox="0 0 12 12" className="w-6 h-6 pixel-art flex-shrink-0">
          <rect x="5" y="1" width="2" height="2" fill="#FDE047" />
          <rect x="2" y="3" width="8" height="2" fill="#FACC15" />
          <rect x="3" y="5" width="6" height="2" fill="#F59E0B" />
          <rect x="2" y="7" width="3" height="3" fill="#D97706" />
          <rect x="7" y="7" width="3" height="3" fill="#D97706" />
        </svg>
      );
    case 'fuego':
      return (
        <svg viewBox="0 0 12 12" className="w-6 h-6 pixel-art flex-shrink-0">
          <rect x="5" y="1" width="2" height="2" fill="#EF4444" />
          <rect x="4" y="3" width="4" height="3" fill="#F97316" />
          <rect x="3" y="6" width="6" height="4" fill="#EA580C" />
          <rect x="5" y="7" width="2" height="3" fill="#FDE047" />
        </svg>
      );
    case 'pocion':
      return (
        <svg viewBox="0 0 12 12" className="w-6 h-6 pixel-art flex-shrink-0">
          <rect x="5" y="1" width="2" height="2" fill="#D97706" />
          <rect x="4" y="3" width="4" height="2" fill="#93C5FD" />
          <rect x="3" y="5" width="6" height="5" fill="#4ADE80" />
          <rect x="4" y="6" width="2" height="2" fill="#BBF7D0" />
        </svg>
      );
    case 'globo':
    default:
      return (
        <svg viewBox="0 0 12 12" className="w-6 h-6 pixel-art flex-shrink-0">
          <rect x="2" y="2" width="8" height="6" fill="#F8FAFC" />
          <rect x="4" y="4" width="1" height="1" fill="#1c1117" />
          <rect x="6" y="4" width="1" height="1" fill="#1c1117" />
          <rect x="8" y="4" width="1" height="1" fill="#1c1117" />
          <rect x="7" y="8" width="2" height="2" fill="#CBD5E1" />
        </svg>
      );
  }
}