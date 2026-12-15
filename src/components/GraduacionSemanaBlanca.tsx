/**
 * LA GRADUACIÓN DE LOS 5 DÍAS — ZIP A/B.
 * Aparece cuando el comprador de EL NÚMERO —la entrada— completa su día 5.
 * Lee la taxonomía única del ADN: muestra lo que selló y lo que sigue
 * apagado, con el resultado de cada pieza. Es la puerta, no el muro.
 */
import React from 'react';
import { Lock } from 'lucide-react';
import { waLink } from '../lib/planes';
import { laOfertaDeTuSistema } from '../lib/laOfertaQueSigue';
import { sePuedeVender } from '../lib/tiendaPlay';
import { PIEZAS_ADN, estadoPieza, planLimitado } from '../lib/adnPiezas';
import { VOC } from '../lib/vocabulario';
import { claveDelDia } from '../lib/roadmapSeed';

function completadas(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]') as string[]); } catch { return new Set(); }
}

/** ¿Cerró sus 5 días quien compró Tu nuevo precio? Lo usa Hoy para poner la graduación primero. */
export function seGraduoDeLosCincoDias(): boolean {
  return planLimitado() && completadas().has(claveDelDia(5));
}

export default function GraduacionSemanaBlanca() {
  /*
   * Se abre al cerrar el día 5, que es el último que abre Tu nuevo precio
   * (PILAR_MAX.blanco = 1: días 1 a 5). Hasta el 9 dic 2026 esperaba el
   * día 12, que es del pilar 2 y está con candado para este plan: el que
   * compraba a 97 nunca veía su graduación ni la puerta al 497.
   */
  if (!seGraduoDeLosCincoDias()) return null;

  const suyas = PIEZAS_ADN.filter((p) => p.pilar <= 1);
  const faltan = PIEZAS_ADN.filter((p) => p.pilar > 1);
  const selladas = suyas.filter((p) => estadoPieza(p).sellada);
  // La puerta al 497 sale de la misma oferta que el candado del día 6: un solo
  // nombre, un solo precio y un solo link (sin link de pago, cae al WhatsApp).
  const oferta = laOfertaDeTuSistema();

  return (
    <div className="card-panel p-6 sm:p-7 border border-gold/35 bg-gold/[0.09]">
      <p className="text-sm font-bold uppercase tracking-[0.28em] text-gold mb-2">Terminaste tus 5 días</p>
      <p className="text-lg text-cream leading-snug" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
        Hace cinco días tu precio no decía lo que vale tu trabajo.
      </p>
      <p className="text-sm text-cream/70 mt-1">Hoy tienes tu número, tu anuncio y tus respuestas. Eso ya no se discute.</p>

      <div className="mt-5">
        <p className="text-sm font-bold uppercase tracking-wider text-cream/55 mb-2">
          Lo que queda grabado en tu ADN — {selladas.length} de {suyas.length}
        </p>
        <div className="space-y-1.5">
          {suyas.map((p) => {
            const on = estadoPieza(p).sellada;
            return (
              <div key={p.id} className={`flex items-start gap-2.5 ${on ? '' : 'opacity-45'}`}>
                <span className={`text-sm mt-0.5 ${on ? 'text-success' : 'text-cream/30'}`}>{on ? '✓' : '○'}</span>
                <p className="text-sm text-cream/85 flex-1">{VOC(p.titulo)} <span className="text-cream/45">— {VOC(p.que)}</span></p>
              </div>
            );
          })}
        </div>
      </div>

      <details className="mt-5 pt-5 border-t border-cream/10">
        <summary className="cursor-pointer text-sm font-bold uppercase tracking-wider text-cream/55 mb-2 min-h-[44px]">Lo que sigue apagado — {faltan.length} piezas</summary>
        <div className="space-y-1.5">
          {faltan.map((p) => (
            <div key={p.id} className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-cream/30 mt-0.5 shrink-0" />
              <p className="text-sm text-cream/55 flex-1">{VOC(p.titulo)} <span className="text-cream/35">— {VOC(p.que)}</span></p>
            </div>
          ))}
        </div>
      </details>

      <div className="mt-5 pt-5 border-t border-cream/10">
        <p className="text-sm font-bold uppercase tracking-wider text-gold mb-2">Y te dejo dos jornadas más, abiertas</p>
        <p className="text-sm text-cream/70 leading-relaxed">
          <strong className="text-cream/90">El dinero en el cuerpo</strong> — para que tu precio también lo sostenga tu voz, no solo tu cabeza.<br />
          <strong className="text-cream/90">Tu creencia nueva y el Estandarte</strong> — la frase que vas a leer cada vez que dudes.
        </p>
        <p className="text-sm text-cream/45 mt-2">Están en tu Camino. Hazlas cuando quieras.</p>
      </div>

      <p className="text-sm text-cream/85 mt-5 leading-relaxed">
        Subiste tu precio. <strong className="text-gold">Lo que sigue es quién te lo paga:</strong> tu método, tu oferta y el sistema que llena tu agenda — los 90 días completos, con un objetivo a la vista: 10K en 84 días.
      </p>

      {/* En la app de Play no se vende (ver lib/tiendaPlay.ts). */}
      {sePuedeVender() && (<>
      <p className="text-[15px] text-cream/65 mt-4 leading-relaxed">{oferta.abre}</p>
      {oferta.aparte && <p className="text-sm text-cream/55 mt-2 leading-relaxed">{oferta.aparte}</p>}
      <a href={oferta.checkout || waLink(oferta.mensaje)} target="_blank" rel="noreferrer"
        className="inline-block mt-3 btn-primary text-cream text-sm font-bold px-5 py-3 rounded-xl">
        {oferta.boton} →
      </a>
      </>)}
      {sePuedeVender() && (
        <p className="text-sm text-cream/55 mt-3">
          ¿Ya pagaste? Vuelve acá y toca{' '}
          <button onClick={() => window.location.reload()} className="underline text-gold min-h-[44px]">Actualizar mi acceso</button>.
        </p>
      )}

      <button
        onClick={() => {
          if (!window.confirm('¿Repetir tus 5 días desde el principio? Tu ADN sellado se conserva — solo se reabren las jornadas.')) return;
          try {
            // Los cinco días de Tu nuevo precio (1 a 5), los mismos que abren la
            // graduación.
            const CODS = [1, 2, 3, 4, 5].map(claveDelDia);
            const hechas = (JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]') as string[]).filter((c) => !CODS.includes(c));
            localStorage.setItem('tcd_hoja_ruta_v2', JSON.stringify(hechas));
            localStorage.removeItem('tcd_sesion_pasos_v1');
            window.location.reload();
          } catch { /* noop */ }
        }}
        className="block mt-3 text-sm text-cream/45 hover:text-cream underline underline-offset-2"
      >
        ¿No subiste tu precio todavía? Repite tus 5 días — tu garantía, sin costo.
      </button>
    </div>
  );
}
