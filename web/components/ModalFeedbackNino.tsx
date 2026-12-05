'use client';

import React, { useState } from 'react';

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  perfilId?: string | null;
  islaId?: number;
  tema?: string;
}

export default function ModalFeedbackNino({
  abierto,
  onCerrar,
  perfilId,
  islaId,
  tema,
}: Props) {
  const [dificultad, setDificultad] = useState<'facil' | 'justo' | 'dificil' | null>(null);
  const [utilidadGauss, setUtilidadGauss] = useState<'mucho' | 'poco' | 'no_use' | null>(null);
  const [comentario, setComentario] = useState('');
  const [enviado, setEnviado] = useState(false);

  if (!abierto) return null;

  const enviarFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (perfilId) {
      await fetch('/api/progreso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'guardar_feedback',
          perfil_id: perfilId,
          isla_id: islaId,
          tema,
          percepcion_dificultad: dificultad,
          utilidad_gauss: utilidadGauss,
          comentario_libre: comentario,
        }),
      });
    }
    setEnviado(true);
    setTimeout(() => {
      setEnviado(false);
      setDificultad(null);
      setUtilidadGauss(null);
      setComentario('');
      onCerrar();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16102d] border-2 border-amber-300/60 rounded-3xl p-5 text-slate-100 shadow-2xl">
        {enviado ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-3xl">🌟</p>
            <p className="font-arcade text-xs text-amber-300">¡GRACIAS POR TU OPINIÓN!</p>
            <p className="text-xs text-slate-300">
              Nos ayuda a hacer guriLAB cada vez más divertido.
            </p>
          </div>
        ) : (
          <form onSubmit={enviarFeedback} className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-arcade text-[10px] text-amber-300">💬 CONTANOS QUÉ TE PARECIÓ</p>
              <button
                type="button"
                onClick={onCerrar}
                className="text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-indigo-200 mb-2">
                1. ¿Cómo sentiste los desafíos de esta misión?
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'facil', label: '😎 Fácil' },
                  { id: 'justo', label: '🤔 Justo bien' },
                  { id: 'dificil', label: '🤯 Difícil' },
                ].map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => setDificultad(op.id as any)}
                    className={`py-2.5 px-2 rounded-xl border font-semibold ${
                      dificultad === op.id
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-indigo-200 mb-2">
                2. ¿Te ayudaron las pistas y Gauss?
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'mucho', label: '🤖 ¡Mucho!' },
                  { id: 'poco', label: '😐 Un poco' },
                  { id: 'no_use', label: '🚀 No las usé' },
                ].map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => setUtilidadGauss(op.id as any)}
                    className={`py-2.5 px-2 rounded-xl border font-semibold ${
                      utilidadGauss === op.id
                        ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-indigo-200 mb-1">
                3. ¿Querés dejarnos una idea o pedir un tema? (opcional)
              </label>
              <textarea
                rows={2}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="Escribí acá tu mensaje..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-arcade text-[10px]"
            >
              ENVIAR OPINIÓN 🚀
            </button>
          </form>
        )}
      </div>
    </div>
  );
}