/**
 * El tablero del embudo, dentro de la app. La página y los datos salen de la
 * tabla `tablero_embudo` (solo dueño): ninguna cifra viaja en el bundle.
 * Se dibuja en un iframe aislado, sin acceso a la sesión de la app.
 */
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Fila = { pagina: string; datos: unknown; actualizado: string };

// La página nació para el tipo «Dashboard» de Claude: esto le da el mismo `dash`.
function armarDocumento({ pagina, datos }: Fila): string {
  const json = JSON.stringify(datos).replace(/</g, '\\u003c');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{--font-anthropic-sans:sans-serif}body{margin:0}</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>
<script>
const D=${json},C={},F={};
window.dash={calc:(i,o)=>C[i]=o,data:i=>({status:'ok',data:i==='datos'?D:C[i].fn(D)}),setLink(){},
draw:(n,f)=>{if(f)F[n]=f;const g=F[n];g&&document.querySelectorAll('[data-draw="'+n+'"]').forEach(e=>{if(!e.closest('[hidden]'))g(e)})}};
addEventListener('load',()=>{Object.keys(F).forEach(n=>dash.draw(n));
const medir=()=>parent.postMessage({altoTablero:Math.ceil(document.body.getBoundingClientRect().height)},'*');
new ResizeObserver(medir).observe(document.body);setTimeout(medir,300);setTimeout(medir,1500)});
</script>${pagina}`;
}

async function leer(): Promise<Fila> {
  if (import.meta.env.DEV) {
    const r = await fetch('/.tablero-local/tablero.json');
    if (r.ok && r.headers.get('content-type')?.includes('json')) return r.json();
  }
  if (!supabase) throw new Error('sin conexión con la base.');
  const { data, error } = await supabase.from('tablero_embudo')
    .select('pagina,datos,actualizado').eq('id', 'tcd').maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error('todavía no hay datos cargados.');
  return data as Fila;
}

export default function TableroEmbudo() {
  const [fila, setFila] = useState<Fila | null>(null);
  const [falla, setFalla] = useState('');
  const [alto, setAlto] = useState(900);
  const marco = useRef<HTMLIFrameElement>(null);

  useEffect(() => { leer().then(setFila).catch((e: Error) => setFalla(e.message)); }, []);
  useEffect(() => {
    const oir = (e: MessageEvent) => {
      if (e.source === marco.current?.contentWindow && typeof e.data?.altoTablero === 'number') setAlto(e.data.altoTablero);
    };
    window.addEventListener('message', oir);
    return () => window.removeEventListener('message', oir);
  }, []);

  if (falla) return <p className="p-6">No pude abrir el tablero: {falla}</p>;
  if (!fila) return <p className="p-6">Cargando el tablero…</p>;
  return (
    <div>
      <p className="text-sm opacity-70 mb-2">
        Datos del {new Date(fila.actualizado).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <iframe ref={marco} title="Tablero del embudo" sandbox="allow-scripts" srcDoc={armarDocumento(fila)}
        style={{ width: '100%', height: alto, border: 0 }} />
    </div>
  );
}
