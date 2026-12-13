import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/** El informe de identidad que armó el onboarding de esta persona. */
export default function InformeDeIdentidad({ clienteId }: { clienteId: string }) {
  const [txt, setTxt] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    (async () => {
      if (!supabase) { setTxt(null); return; }
      const { data } = await supabase.from('informes_identidad').select('informe').eq('user_id', clienteId).maybeSingle();
      if (vivo) setTxt((data as { informe?: string } | null)?.informe ?? null);
    })();
    return () => { vivo = false; };
  }, [clienteId]);
  if (txt === undefined) return null;
  return (
    <details className="card-panel p-5 mb-4" open>
      <summary className="cursor-pointer text-sm font-bold uppercase tracking-[0.2em] text-gold">Informe de identidad</summary>
      {txt ? (
        <>
          <pre className="mt-3 whitespace-pre-wrap text-sm text-cream/80 font-sans">{txt}</pre>
          <button onClick={() => navigator.clipboard?.writeText(txt)} className="mt-3 text-sm text-gold underline min-h-[44px]">Copiar informe</button>
        </>
      ) : <p className="mt-3 text-sm text-cream/55">Todavía no completó el onboarding.</p>}
    </details>
  );
}
