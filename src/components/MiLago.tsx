/**
 * MI LAGO — la tarjeta de Hoy donde uno se mira antes de moverse.
 * Ver `lib/miLago.ts` para el porqué, los cuatro movimientos y dónde se guarda.
 *
 * Cerrada es una sola pregunta. Abierta son cuatro solapas cortas: Mirar,
 * Límites, La semana y Rutinas. Nada pide llenar campos largos.
 */
import React, { useEffect, useState } from 'react';
import { Waves, Plus, Trash2, Check } from 'lucide-react';
import {
  leerMiLago, guardarMiLago, nuevoId, hoyLocal, lunesDe, ultimosDias, diasCumplidos,
  preguntaDelDia, rumboSugerido, TEXTO_RUMBO,
  type DatosMiLago, type TipoMirada, type TipoLimite, type Rumbo, type Categoria,
} from '../lib/miLago';

type Solapa = 'mirar' | 'limites' | 'semana' | 'rutinas';
const SOLAPAS: { id: Solapa; label: string }[] = [
  { id: 'mirar', label: 'Mirar' },
  { id: 'limites', label: 'Límites' },
  { id: 'semana', label: 'La semana' },
  { id: 'rutinas', label: 'Rutinas' },
];
const CATEGORIAS: Categoria[] = ['sueño', 'movimiento', 'comida', 'descanso', 'otro'];
const LETRA_DIA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const campo = 'w-full rounded-xl bg-cream/[0.06] border border-cream/15 px-3 py-2.5 text-[16px] text-cream placeholder:text-cream/35 focus:outline-none focus:border-gold/50';
const chip = (on: boolean) =>
  `min-h-[44px] px-4 rounded-xl text-[15px] font-semibold border transition-colors ${on ? 'border-gold/60 bg-gold/15 text-gold' : 'border-cream/15 text-cream/70 hover:text-cream'}`;

export default function MiLago() {
  const [datos, setDatos] = useState<DatosMiLago>(() => leerMiLago());
  const [abierto, setAbierto] = useState(false);
  const [solapa, setSolapa] = useState<Solapa>('mirar');

  useEffect(() => { guardarMiLago(datos); }, [datos]);

  const cambiar = (f: (d: DatosMiLago) => DatosMiLago) => setDatos((d) => f(d));

  return (
    <section className="card-panel p-5 sm:p-6 border border-gold/25" aria-label="Mi Lago">
      <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto}
              className="w-full flex items-start gap-3 text-left min-h-[44px]">
        <span className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border border-gold/30 text-gold">
          <Waves className="w-4 h-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold uppercase tracking-[0.25em] text-gold">Mi Lago</span>
          <span className="block text-lg leading-snug text-cream mt-0.5" style={{ fontFamily: 'var(--font-lectura)' }}>
            {preguntaDelDia()}
          </span>
          {!abierto && <span className="block text-[15px] text-cream/55 mt-1">Mirarte antes de moverte →</span>}
        </span>
      </button>

      {abierto && (
        <div className="mt-4">
          <div role="tablist" className="flex flex-wrap gap-2 mb-4">
            {SOLAPAS.map((s) => (
              <button key={s.id} role="tab" aria-selected={solapa === s.id} type="button"
                      onClick={() => setSolapa(s.id)} className={chip(solapa === s.id)}>
                {s.label}
              </button>
            ))}
          </div>
          {solapa === 'mirar' && <Mirar datos={datos} cambiar={cambiar} />}
          {solapa === 'limites' && <Limites datos={datos} cambiar={cambiar} />}
          {solapa === 'semana' && <Semana datos={datos} cambiar={cambiar} />}
          {solapa === 'rutinas' && <Rutinas datos={datos} cambiar={cambiar} />}
          <p className="text-[15px] text-cream/45 mt-5 leading-relaxed">
            Lo que escribes aquí se queda en este dispositivo. No es una indicación médica ni una dieta: son tus decisiones.
          </p>
        </div>
      )}
    </section>
  );
}

type Props = { datos: DatosMiLago; cambiar: (f: (d: DatosMiLago) => DatosMiLago) => void };

function Mirar({ datos, cambiar }: Props) {
  const [tipo, setTipo] = useState<TipoMirada>('creencia');
  const [texto, setTexto] = useState('');
  const [enCambio, setEnCambio] = useState('');
  const agregar = () => {
    if (!texto.trim()) return;
    cambiar((d) => ({ ...d, miradas: [{ id: nuevoId(), tipo, texto: texto.trim(), enCambio: enCambio.trim(), fecha: hoyLocal() }, ...d.miradas] }));
    setTexto(''); setEnCambio('');
  };
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button type="button" className={chip(tipo === 'creencia')} onClick={() => setTipo('creencia')}>Una creencia</button>
        <button type="button" className={chip(tipo === 'miedo')} onClick={() => setTipo('miedo')}>Un miedo</button>
      </div>
      <input className={campo} value={texto} onChange={(e) => setTexto(e.target.value)}
             placeholder={tipo === 'creencia' ? 'Lo que me digo sobre mí…' : 'Lo que temo que pase…'} aria-label="Lo que me digo" />
      <input className={campo} value={enCambio} onChange={(e) => setEnCambio(e.target.value)}
             placeholder="Lo que veo en cambio (una prueba real)…" aria-label="Lo que veo en cambio" />
      <button type="button" onClick={agregar} disabled={!texto.trim()}
              className="btn-primary text-cream text-[15px] font-bold px-5 min-h-[44px] rounded-xl disabled:opacity-40 inline-flex items-center gap-2">
        <Plus className="w-4 h-4" /> Guardar
      </button>
      <ul className="space-y-2.5 pt-1">
        {datos.miradas.map((m) => (
          <li key={m.id} className="rounded-xl border border-cream/10 p-3">
            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-[15px] text-cream"><span className="text-gold font-semibold">{m.tipo === 'creencia' ? 'Creencia' : 'Miedo'} · </span>{m.texto}</p>
                {m.enCambio && <p className="text-[15px] text-cream/70 mt-1">En cambio: {m.enCambio}</p>}
              </div>
              <button type="button" aria-label="Borrar" className="min-w-[44px] min-h-[44px] flex items-center justify-center text-cream/40 hover:text-cream"
                      onClick={() => cambiar((d) => ({ ...d, miradas: d.miradas.filter((x) => x.id !== m.id) }))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Limites({ datos, cambiar }: Props) {
  const [tipo, setTipo] = useState<TipoLimite>('no');
  const [texto, setTexto] = useState('');
  const agregar = () => {
    if (!texto.trim()) return;
    cambiar((d) => ({ ...d, limites: [{ id: nuevoId(), tipo, texto: texto.trim(), fecha: hoyLocal() }, ...d.limites] }));
    setTexto('');
  };
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button type="button" className={chip(tipo === 'no')} onClick={() => setTipo('no')}>Dije que no</button>
        <button type="button" className={chip(tipo === 'si')} onClick={() => setTipo('si')}>Dije que sí</button>
      </div>
      <input className={campo} value={texto} onChange={(e) => setTexto(e.target.value)}
             placeholder={tipo === 'no' ? 'A qué le puse un límite…' : 'A qué le dije que sí, y fue por mí…'} aria-label="Límite" />
      <button type="button" onClick={agregar} disabled={!texto.trim()}
              className="btn-primary text-cream text-[15px] font-bold px-5 min-h-[44px] rounded-xl disabled:opacity-40 inline-flex items-center gap-2">
        <Plus className="w-4 h-4" /> Guardar
      </button>
      <ul className="space-y-2 pt-1">
        {datos.limites.map((l) => (
          <li key={l.id} className="flex items-start gap-2 rounded-xl border border-cream/10 p-3">
            <p className="flex-1 min-w-0 text-[15px] text-cream"><span className="text-gold font-semibold">{l.tipo === 'no' ? 'No · ' : 'Sí · '}</span>{l.texto}</p>
            <button type="button" aria-label="Borrar" className="min-w-[44px] min-h-[44px] flex items-center justify-center text-cream/40 hover:text-cream"
                    onClick={() => cambiar((d) => ({ ...d, limites: d.limites.filter((x) => x.id !== l.id) }))}>
              <Trash2 className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Semana({ datos, cambiar }: Props) {
  const clave = lunesDe();
  const guardada = datos.semanas[clave];
  const [energia, setEnergia] = useState<number>(guardada?.energia ?? 3);
  const [rumbo, setRumbo] = useState<Rumbo>(guardada?.rumbo ?? rumboSugerido(guardada?.energia ?? 3));
  const [paso, setPaso] = useState(guardada?.paso ?? '');
  const t = TEXTO_RUMBO[rumbo];
  const elegirEnergia = (n: number) => { setEnergia(n); setRumbo(rumboSugerido(n)); };
  const guardar = () => cambiar((d) => ({ ...d, semanas: { ...d.semanas, [clave]: { energia, rumbo, paso: paso.trim() } } }));
  return (
    <div className="space-y-3">
      <p className="text-[15px] text-cream/80">¿Cómo está tu energía esta semana?</p>
      <div className="flex gap-2" role="radiogroup" aria-label="Energía de 1 a 5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={energia === n} className={chip(energia === n)} onClick={() => elegirEnergia(n)}>{n}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(['enfriar', 'sostener', 'expandir'] as Rumbo[]).map((r) => (
          <button key={r} type="button" className={chip(rumbo === r)} onClick={() => setRumbo(r)}>{TEXTO_RUMBO[r].titulo}</button>
        ))}
      </div>
      <p className="text-base text-cream leading-relaxed" style={{ fontFamily: 'var(--font-lectura)' }}>{t.frase}</p>
      <p className="text-[15px] text-cream/80">{t.pregunta}</p>
      <input className={campo} value={paso} onChange={(e) => setPaso(e.target.value)} placeholder="Escríbelo aquí…" aria-label={t.pregunta} />
      <button type="button" onClick={guardar}
              className="btn-primary text-cream text-[15px] font-bold px-5 min-h-[44px] rounded-xl inline-flex items-center gap-2">
        <Check className="w-4 h-4" /> {guardada ? 'Actualizar mi semana' : 'Guardar mi semana'}
      </button>
    </div>
  );
}

function Rutinas({ datos, cambiar }: Props) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('sueño');
  const hoy = hoyLocal();
  const dias = ultimosDias(7);
  const agregar = () => {
    if (!nombre.trim()) return;
    cambiar((d) => ({ ...d, rutinas: [...d.rutinas, { id: nuevoId(), nombre: nombre.trim(), categoria, dias: [] }] }));
    setNombre('');
  };
  const marcar = (id: string) => cambiar((d) => ({
    ...d,
    rutinas: d.rutinas.map((r) => r.id !== id ? r : { ...r, dias: r.dias.includes(hoy) ? r.dias.filter((x) => x !== hoy) : [...r.dias, hoy] }),
  }));
  return (
    <div className="space-y-3">
      <p className="text-[15px] text-cream/80">Arma tus propias rutinas: lo que quieres sostener, a tu manera.</p>
      <input className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)}
             placeholder="Por ejemplo: dormir antes de las 23" aria-label="Nueva rutina" />
      <div className="flex flex-wrap gap-2">
        {CATEGORIAS.map((c) => (
          <button key={c} type="button" className={chip(categoria === c)} onClick={() => setCategoria(c)}>{c}</button>
        ))}
      </div>
      <button type="button" onClick={agregar} disabled={!nombre.trim()}
              className="btn-primary text-cream text-[15px] font-bold px-5 min-h-[44px] rounded-xl disabled:opacity-40 inline-flex items-center gap-2">
        <Plus className="w-4 h-4" /> Agregar rutina
      </button>
      <ul className="space-y-2.5 pt-1">
        {datos.rutinas.map((r) => {
          const hecha = r.dias.includes(hoy);
          return (
            <li key={r.id} className="rounded-xl border border-cream/10 p-3">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => marcar(r.id)} aria-pressed={hecha} aria-label={`Marcar hoy: ${r.nombre}`}
                        className={`shrink-0 w-11 h-11 rounded-xl border flex items-center justify-center ${hecha ? 'border-gold/60 bg-gold/20 text-gold' : 'border-cream/20 text-cream/30'}`}>
                  <Check className="w-5 h-5" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] text-cream">{r.nombre}</p>
                  <p className="text-[15px] text-cream/55">{r.categoria} · {diasCumplidos(r)} de 7 días</p>
                </div>
                <button type="button" aria-label="Borrar" className="min-w-[44px] min-h-[44px] flex items-center justify-center text-cream/40 hover:text-cream"
                        onClick={() => cambiar((d) => ({ ...d, rutinas: d.rutinas.filter((x) => x.id !== r.id) }))}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-1.5 mt-2 pl-[52px]" aria-hidden="true">
                {dias.map((f) => (
                  <span key={f} className={`w-6 h-6 rounded-full text-[11px] flex items-center justify-center ${r.dias.includes(f) ? 'bg-gold/70 text-ink' : 'bg-cream/10 text-cream/35'}`}>
                    {LETRA_DIA[new Date(f + 'T00:00:00').getDay()]}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
