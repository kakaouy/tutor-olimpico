import { supabase } from '@/lib/supabase';
import GalaxiaPlanetaPoligono from '@/components/GalaxiaPlanetaPoligono';

async function getCodigosActivos() {
  'use cache';
  const { data } = await supabase.from('capsulas').select('id');
  return (data || []).map((row) => row.id);
}

export default async function HomePage() {
  const codigosActivosDb = await getCodigosActivos();
  return <GalaxiaPlanetaPoligono codigosActivosDb={codigosActivosDb} />;
}