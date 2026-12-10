// web/app/page.tsx
import { supabase } from '@/lib/supabase';
import GalaxiaPlanetaPoligono from '@/components/GalaxiaPlanetaPoligono';

async function getCodigosActivos(): Promise<string[]> {
  try {
    const { data, error } = await supabase.from('capsulas').select('id');

    if (error) {
      console.error('Error al cargar códigos de cápsulas desde Supabase:', error.message);
      return [];
    }

    return (data || [])
      .map((row) => (row?.id != null ? String(row.id) : ''))
      .filter(Boolean);
  } catch (err) {
    console.error('Error inesperado consultando cápsulas:', err);
    return [];
  }
}

export default async function HomePage() {
  const codigosActivosDb = await getCodigosActivos();
  return <GalaxiaPlanetaPoligono codigosActivosDb={codigosActivosDb} />;
}