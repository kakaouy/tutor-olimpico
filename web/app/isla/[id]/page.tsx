import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase, CapsulaContenido } from '@/lib/supabase';
import CapsulaPlayer from '@/components/CapsulaPlayer';

async function getCapsula(id: string) {
  'use cache';
  return supabase
    .from('capsulas')
    .select('contenido_json')
    .eq('id', id)
    .single();
}

async function IslaContenido({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getCapsula(id);

  if (error || !data) {
    return (
      <div className="mx-auto mt-16 max-w-md space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
        <h1 className="text-lg font-bold text-amber-300">Isla en construcción ({id})</h1>
        <p className="text-sm text-slate-400">
          Esta isla todavía no fue ingestada en la base de conocimiento del planeta.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <ArrowLeft className="h-4 w-4" /> Volver al Mapa del Planeta
        </Link>
      </div>
    );
  }

  const capsula = data.contenido_json as CapsulaContenido;
  return <CapsulaPlayer capsula={capsula} />;
}

export default function IslaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto mb-4 max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" /> Volver al Mapa de Geometría
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
            Cargando misión de la isla...
          </div>
        }
      >
        <IslaContenido params={params} />
      </Suspense>
    </main>
  );
}