// Sube la pagina y los datos del tablero a Supabase.
// Uso: node scripts/subir-tablero.mjs <carpeta con tablero-pagina.html y datos-tablero.json> [--local]
// --local no toca Supabase: deja .tablero-local/tablero.json para probar con `npm run dev`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

const [carpeta, modo] = process.argv.slice(2);
if (!carpeta) throw new Error('Falta la carpeta con el tablero.');
const fila = {
  id: 'tcd',
  pagina: readFileSync(join(carpeta, 'tablero-pagina.html'), 'utf8'),
  datos: JSON.parse(readFileSync(join(carpeta, 'datos-tablero.json'), 'utf8')),
  actualizado: new Date().toISOString(),
};

if (modo === '--local') {
  mkdirSync('.tablero-local', { recursive: true });
  writeFileSync('.tablero-local/tablero.json', JSON.stringify(fila));
  console.log('Copia local lista.');
} else {
  dotenv.config({ path: ['.env.local', '.env'] });
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.');
  const { error } = await createClient(url, clave).from('tablero_embudo').upsert(fila);
  if (error) throw new Error(error.message);
  console.log('Tablero subido.');
}
