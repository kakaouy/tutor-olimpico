import { supabase } from '@/lib/supabase';
import GalaxiaPlanetaPoligono from '@/components/GalaxiaPlanetaPoligono';

async function getCodigosActivos(): Promise<string[]> {
  'use cache';

  const { data, error } = await supabase.from('capsulas').select('id');

  if (error) {
    console.error('Error al cargar códigos de cápsulas desde Supabase:', error.message);
    return [];
  }

  return (data || [])
    .map((row) => (row?.id != null ? String(row.id) : ''))
    .filter(Boolean);
}

export default async function HomePage() {
  const codigosActivosDb = await getCodigosActivos();
  return <GalaxiaPlanetaPoligono codigosActivosDb={codigosActivosDb} />;
}