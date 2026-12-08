/**
 * MI LAGO — seis tramos, una pantalla corta por idea.
 * Ver `lib/miLago.ts` para el porqué y dónde se guarda.
 *
 * Es el espejo de los libros: cada tramo del Lago (Enfriar, Límites, Creencias,
 * Miedos y expansión, Rutinas, Mi sistema) tiene acá su lugar. El libro dice
 * «hasta acá llego yo»; la app lo recoge y lo sostiene.
 *
 * Cerrada es una pregunta. Abierta es un mapa de seis estaciones unidas por un
 * hilo de oro. Cada estación se recorre en pantallas cortas y se sella.
 */
import React, { useEffect, useState } from 'react';
import {
  Waves, Snowflake, ShieldCheck, Eye, Mountain, Repeat, Compass, Plus, Trash2, Check, ArrowLeft, ChevronRight,
} from 'lucide-react';
import {
  leerMiLago, guardarMiLago, nuevoId, hoyLocal, lunesDe, ultimosDias, diasCumplidos,
  preguntaDelDia, rumboSugerido, TEXTO_RUMBO, TRAMOS,
  type DatosMiLago, type Rumbo, type Categoria, type TramoId,
} from '../lib/miLago';

const ICONO_TRAMO: Record<TramoId, typeof Waves> = {
  enfriar: Snowflake, limites: ShieldCheck, creencias: Eye,
  miedos: Mountain, rutinas: Repeat, sistema: Compass,
};
const CATEGORIAS: Categoria[] = ['sueño', 'movimiento', 'comida', 'descanso', 'otro'];

const campo = 'w-full rounded-xl bg-cream/[0.06] border border-cream/15 px-4 py-3 text-[17px] text-cream placeholder:text-cream/35 focus:outline-none focus:border-gold/50';
const chip = (on: boolean) =>
  `min-h-[48px] px-4 rounded-xl text-[17px] font-semibold border transition-colors ${on ? 'border-gold/60 bg-gold/15 text-gold' : 'border-cream/15 text-cream/70 hover:text-cream'}`;
const botonPrincipal = 'btn-primary text-cream text-[17px] font-bold px-5 min-h-[52px] rounded-xl disabled:opacity-40';

type Cambiar = (f: (d: DatosMiLago) => DatosMiLago) => void;
type Vista = 'cerrada' | 'mapa' | TramoId;

export default function MiLago() {
  const [datos, setDatos] = useState<DatosMiLago>(() => leerMiLago());
  const [vista, setVista] = useState<Vista>('cerrada');
  useEffect(() => { guardarMiLago(datos); }, [datos]);
  const cambiar: Cambiar = (f) => setDatos((d) => f(d));

  const cerrados = TRAMOS.filter((t) => datos.tramos[t.id]).length;
  const sigue = TRAMOS.find((t) => !datos.tramos[t.id]);

  if (vista === 'cerrada') {
    return (
      <section className="card-panel p-5 sm:p-6 border border-gold/25" aria-label="Mi Lago">
        <button type="button" onClick={() => setVista('mapa')}
                className="w-full flex items-start gap-3 text-left min-h-[44px]">
          <span className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center border border-gold/30 text-gold flota">
            <Waves className="w-5 h-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold uppercase tracking-[0.25em] text-gold">Mi Lago</span>
            <span className="block text-[22px] leading-snug text-cream mt-1" style={{ fontFamily: 'var(--font-display)' }}>
              {preguntaDelDia()}
            </span>
            <span className="block text-[17px] text-cream/60 mt-2">
              {cerrados === 0 ? 'Seis tramos. Entras cuando quieras.' : `${cerrados} de 6 tramos sellados`} →
            </span>
          </span>
        </button>
      </section>
    );
  }

  if (vista === 'mapa') {
    return (
      <section className="card-panel p-5 sm:p-6 border border-gold/25 fade-rise" aria-label="Mi Lago">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-bold uppercase tracking-[0.25em] text-gold">Mi Lago</p>
            <h2 className="text-[28px] leading-tight text-cream mt-1" style={{ fontFamily: 'var(--font-display)' }}>
              Seis tramos.<br />Uno a la vez.
            </h2>
          </div>
          <button type="button" onClick={() => setVista('cerrada')} aria-label="Cerrar"
                  className="min-w-[44px] min-h-[44px] text-cream/50 hover:text-cream text-[17px]">Cerrar</button>
        </div>

        {/* El hilo de oro: una línea fina que une las seis estaciones. */}
        <ol className="mt-6 relative">
          <span aria-hidden className="absolute left-[21px] top-3 bottom-3 w-px bg-gold/35" />
          {TRAMOS.map((t) => {
            const Icono = ICONO_TRAMO[t.id];
            const hecho = !!datos.tramos[t.id];
            const proximo = sigue?.id === t.id;
            return (
              <li key={t.id} className="relative">
                <button type="button" onClick={() => setVista(t.id)}
                        className="w-full flex items-center gap-4 py-3 text-left min-h-[64px]">
                  <span className={`relative shrink-0 w-11 h-11 rounded-full grid place-items-center border ${
                    hecho ? 'bg-gold border-gold text-ink' : proximo ? 'border-gold text-gold bg-paper' : 'border-cream/25 text-cream/50 bg-paper'}`}>
                    {hecho ? <Check className="w-5 h-5" /> : <Icono className="w-5 h-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[20px] text-cream" style={{ fontFamily: 'var(--font-display)' }}>{t.nombre}</span>
                    <span className="block text-[15px] text-cream/55">Lecciones {t.lecciones} del libro</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-cream/35" aria-hidden />
                </button>
              </li>
            );
          })}
        </ol>
        <p className="text-[15px] text-cream/45 mt-4 leading-relaxed">
          Lo que escribes aquí se queda en este dispositivo. No es una indicación médica ni una dieta: son tus decisiones.
        </p>
      </section>
    );
  }

  const salir = () => setVista('mapa');
  const props = { datos, cambiar, salir };
  return (
    <section className="card-panel p-5 sm:p-6 border border-gold/30 overflow-hidden" aria-label={`Mi Lago · ${TRAMOS.find((t) => t.id === vista)?.nombre}`}>
      {vista === 'enfriar' && <Enfriar {...props} />}
      {vista === 'limites' && <Limites {...props} />}
      {vista === 'creencias' && <Creencias {...props} />}
      {vista === 'miedos' && <Miedos {...props} />}
      {vista === 'rutinas' && <Rutinas {...props} />}
      {vista === 'sistema' && <Sistema {...props} />}
    </section>
  );
}

// ─── Marco común: puntitos, título del tramo, volver y seguir ───────────────

interface MarcoProps {
  id: TramoId;
  total: number;
  paso: number;
  setPaso: (n: number) => void;
  puedeSeguir: boolean;
  onSellar: () => void;
  salir: () => void;
  datos: DatosMiLago;
  children: React.ReactNode;
}

function Marco({ id, total, paso, setPaso, puedeSeguir, onSellar, salir, datos, children }: MarcoProps) {
  const t = TRAMOS.find((x) => x.id === id)!;
  const Icono = ICONO_TRAMO[id];
  const ultimo = paso === total - 1;
  const yaSellado = !!datos.tramos[id];
  return (
    <>
      <div className="flex items-center gap-1.5" role="img" aria-label={`Pantalla ${paso + 1} de ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${
            i === paso ? 'w-8 bg-gold' : i < paso ? 'w-3 bg-gold/70' : 'w-3 bg-cream/15'}`} />
        ))}
      </div>
      <div key={paso} className="fade-rise mt-7 min-h-[250px] flex flex-col">
        <span className="w-14 h-14 rounded-full grid place-items-center border border-gold/40 text-gold flota">
          <Icono className="w-6 h-6" aria-hidden />
        </span>
        <p className="mt-4 text-[15px] font-bold uppercase tracking-[0.2em] text-gold">
          {t.nombre} · lecciones {t.lecciones}
        </p>
        {children}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <button type="button" onClick={paso === 0 ? salir : () => setPaso(paso - 1)} aria-label="Volver"
                className="shrink-0 w-12 h-12 rounded-full border border-cream/20 grid place-items-center text-cream/70 hover:text-cream">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" disabled={!puedeSeguir}
                onClick={ultimo ? onSellar : () => setPaso(paso + 1)}
                className={`flex-1 ${botonPrincipal}`}>
          {ultimo ? (yaSellado ? 'Guardar de nuevo' : 'Sellar el tramo') : 'Sigue'}
        </button>
      </div>
    </>
  );
}

const Titulo = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mt-2 text-[30px] leading-[1.1] text-cream" style={{ fontFamily: 'var(--font-display)' }}>{children}</h2>
);
const Apoyo = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-3 text-[17px] text-cream/65">{children}</p>
);

type TramoProps = { datos: DatosMiLago; cambiar: Cambiar; salir: () => void };

const sellar = (cambiar: Cambiar, id: TramoId, salir: () => void, f: (d: DatosMiLago) => DatosMiLago = (d) => d) => {
  cambiar((d) => { const n = f(d); return { ...n, tramos: { ...n.tramos, [id]: hoyLocal() } }; });
  salir();
};

// ─── 1 · Enfriar ────────────────────────────────────────────────────────────

function Enfriar({ datos, cambiar, salir }: TramoProps) {
  const clave = lunesDe();
  const g = datos.semanas[clave];
  const [paso, setPaso] = useState(0);
  const [energia, setEnergia] = useState<number>(g?.energia ?? 3);
  const [rumbo, setRumbo] = useState<Rumbo>(g?.rumbo ?? rumboSugerido(g?.energia ?? 3));
  const [dejo, setDejo] = useState(g?.paso ?? '');
  const t = TEXTO_RUMBO[rumbo];
  const ok = paso < 2 || dejo.trim().length > 0;
  return (
    <Marco id="enfriar" total={3} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'enfriar', salir, (d) => ({
             ...d, semanas: { ...d.semanas, [clave]: { energia, rumbo, paso: dejo.trim() } } }))}>
      {paso === 0 && (
        <>
          <Titulo>¿Cómo está tu energía hoy?</Titulo>
          <Apoyo>De 1 (vacía) a 5 (de sobra).</Apoyo>
          <div className="mt-6 flex gap-2" role="radiogroup" aria-label="Energía de 1 a 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={energia === n} className={`flex-1 ${chip(energia === n)}`}
                      onClick={() => { setEnergia(n); setRumbo(rumboSugerido(n)); }}>{n}</button>
            ))}
          </div>
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>Esta semana toca…</Titulo>
          <div className="mt-5 flex flex-wrap gap-2">
            {(['enfriar', 'sostener', 'expandir'] as Rumbo[]).map((r) => (
              <button key={r} type="button" className={chip(rumbo === r)} onClick={() => setRumbo(r)}>{TEXTO_RUMBO[r].titulo}</button>
            ))}
          </div>
          <p className="mt-5 text-[22px] leading-snug text-gold" style={{ fontFamily: 'var(--font-display)' }}>{t.frase}</p>
        </>
      )}
      {paso === 2 && (
        <>
          <Titulo>{t.pregunta}</Titulo>
          <input className={`mt-6 ${campo}`} value={dejo} onChange={(e) => setDejo(e.target.value)} autoFocus
                 placeholder="Una sola cosa…" aria-label={t.pregunta} />
          <Apoyo>Una. Con eso alcanza.</Apoyo>
        </>
      )}
    </Marco>
  );
}

// ─── 2 · Límites ────────────────────────────────────────────────────────────

function Limites({ datos, cambiar, salir }: TramoProps) {
  const [paso, setPaso] = useState(0);
  const [no, setNo] = useState('');
  const [si, setSi] = useState('');
  const hay = no.trim() || si.trim() || datos.limites.length > 0;
  const ok = paso < 2 || !!hay;
  return (
    <Marco id="limites" total={3} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'limites', salir, (d) => {
             const nuevos = [
               ...(no.trim() ? [{ id: nuevoId(), tipo: 'no' as const, texto: no.trim(), fecha: hoyLocal() }] : []),
               ...(si.trim() ? [{ id: nuevoId(), tipo: 'si' as const, texto: si.trim(), fecha: hoyLocal() }] : []),
             ];
             return { ...d, limites: [...nuevos, ...d.limites] };
           })}>
      {paso === 0 && (
        <>
          <Titulo>¿A qué le pusiste un no?</Titulo>
          <input className={`mt-6 ${campo}`} value={no} onChange={(e) => setNo(e.target.value)} autoFocus
                 placeholder="Un no que te cuidó…" aria-label="Un no" />
          <Apoyo>Si hoy no hubo, sigue.</Apoyo>
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>¿A qué le dijiste que sí, y fue por ti?</Titulo>
          <input className={`mt-6 ${campo}`} value={si} onChange={(e) => setSi(e.target.value)} autoFocus
                 placeholder="Un sí que elegiste…" aria-label="Un sí" />
        </>
      )}
      {paso === 2 && (
        <>
          <Titulo>Tus límites</Titulo>
          <ul className="mt-5 space-y-2">
            {no.trim() && <li className="text-[17px] text-cream"><span className="text-gold font-semibold">No · </span>{no}</li>}
            {si.trim() && <li className="text-[17px] text-cream"><span className="text-gold font-semibold">Sí · </span>{si}</li>}
            {datos.limites.slice(0, 4).map((l) => (
              <li key={l.id} className="flex items-start gap-2 text-[17px] text-cream/75">
                <span className="flex-1"><span className="text-gold font-semibold">{l.tipo === 'no' ? 'No · ' : 'Sí · '}</span>{l.texto}</span>
                <button type="button" aria-label="Borrar" className="min-w-[44px] min-h-[44px] grid place-items-center text-cream/40 hover:text-cream"
                        onClick={() => cambiar((d) => ({ ...d, limites: d.limites.filter((x) => x.id !== l.id) }))}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Marco>
  );
}

// ─── 3 · Creencias ──────────────────────────────────────────────────────────

function Creencias({ datos, cambiar, salir }: TramoProps) {
  const [paso, setPaso] = useState(0);
  const [texto, setTexto] = useState('');
  const [enCambio, setEnCambio] = useState('');
  const previas = datos.miradas.filter((m) => m.tipo === 'creencia');
  const ok = paso === 0 ? texto.trim().length > 0 : true;
  return (
    <Marco id="creencias" total={3} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'creencias', salir, (d) => ({
             ...d, miradas: [{ id: nuevoId(), tipo: 'creencia', texto: texto.trim(), enCambio: enCambio.trim(), fecha: hoyLocal() }, ...d.miradas] }))}>
      {paso === 0 && (
        <>
          <Titulo>¿Qué te dices sobre ti?</Titulo>
          <input className={`mt-6 ${campo}`} value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus
                 placeholder="La frase, tal cual…" aria-label="Lo que me digo" />
          <Apoyo>Tal cual la oyes. Sin suavizarla.</Apoyo>
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>¿Qué ves en cambio?</Titulo>
          <Apoyo>Una prueba real, aunque sea chica.</Apoyo>
          <input className={`mt-5 ${campo}`} value={enCambio} onChange={(e) => setEnCambio(e.target.value)} autoFocus
                 placeholder="Lo que de verdad pasó…" aria-label="Lo que veo en cambio" />
        </>
      )}
      {paso === 2 && (
        <>
          <Titulo>Tu creencia, a la luz</Titulo>
          <p className="mt-5 text-[19px] text-cream/70 line-through decoration-gold/70">{texto.trim()}</p>
          {enCambio.trim() && <p className="mt-2 text-[22px] text-gold" style={{ fontFamily: 'var(--font-display)' }}>{enCambio.trim()}</p>}
          {previas.length > 0 && <p className="mt-5 text-[15px] text-cream/50">Ya miraste {previas.length}. Esta suma.</p>}
        </>
      )}
    </Marco>
  );
}

// ─── 4 · Miedos y expansión ─────────────────────────────────────────────────

function Miedos({ datos, cambiar, salir }: TramoProps) {
  const [paso, setPaso] = useState(0);
  const [miedo, setMiedo] = useState('');
  const [enCambio, setEnCambio] = useState('');
  const [chico, setChico] = useState('');
  const ok = paso === 0 ? miedo.trim().length > 0 : paso === 2 ? chico.trim().length > 0 : true;
  return (
    <Marco id="miedos" total={3} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'miedos', salir, (d) => ({
             ...d,
             miradas: [{ id: nuevoId(), tipo: 'miedo', texto: miedo.trim(), enCambio: enCambio.trim(), fecha: hoyLocal() }, ...d.miradas],
             expansion: [{ id: nuevoId(), texto: chico.trim(), fecha: hoyLocal() }, ...d.expansion],
           }))}>
      {paso === 0 && (
        <>
          <Titulo>¿Qué miedo se asomó?</Titulo>
          <input className={`mt-6 ${campo}`} value={miedo} onChange={(e) => setMiedo(e.target.value)} autoFocus
                 placeholder="Lo que temes que pase…" aria-label="Un miedo" />
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>¿Qué te dice, de verdad?</Titulo>
          <Apoyo>Casi siempre cuida algo. ¿Qué?</Apoyo>
          <input className={`mt-5 ${campo}`} value={enCambio} onChange={(e) => setEnCambio(e.target.value)} autoFocus
                 placeholder="Lo que cuida…" aria-label="Lo que cuida" />
        </>
      )}
      {paso === 2 && (
        <>
          <Titulo>Un paso más chico que el miedo</Titulo>
          <input className={`mt-6 ${campo}`} value={chico} onChange={(e) => setChico(e.target.value)} autoFocus
                 placeholder="Algo que cabe en un día…" aria-label="Un paso chico" />
          {datos.expansion.length > 0 && <p className="mt-5 text-[15px] text-cream/50">Ya diste {datos.expansion.length}. Este suma.</p>}
        </>
      )}
    </Marco>
  );
}

// ─── 5 · Rutinas ────────────────────────────────────────────────────────────

function Rutinas({ datos, cambiar, salir }: TramoProps) {
  const [paso, setPaso] = useState(0);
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
    ...d, rutinas: d.rutinas.map((r) => r.id !== id ? r : { ...r, dias: r.dias.includes(hoy) ? r.dias.filter((x) => x !== hoy) : [...r.dias, hoy] }),
  }));
  const ok = paso === 0 ? datos.rutinas.length > 0 : true;
  return (
    <Marco id="rutinas" total={2} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'rutinas', salir)}>
      {paso === 0 && (
        <>
          <Titulo>Una rutina tuya</Titulo>
          <Apoyo>Algo que quieres sostener, a tu manera.</Apoyo>
          <input className={`mt-5 ${campo}`} value={nombre} onChange={(e) => setNombre(e.target.value)}
                 onKeyDown={(e) => { if (e.key === 'Enter') agregar(); }}
                 placeholder="Por ejemplo: dormir antes de las 23" aria-label="Nueva rutina" />
          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIAS.map((c) => (
              <button key={c} type="button" className={chip(categoria === c)} onClick={() => setCategoria(c)}>{c}</button>
            ))}
          </div>
          <button type="button" onClick={agregar} disabled={!nombre.trim()}
                  className={`mt-4 self-start inline-flex items-center gap-2 ${botonPrincipal}`}>
            <Plus className="w-4 h-4" /> Sumar
          </button>
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>Hoy, ¿cuáles hiciste?</Titulo>
          <ul className="mt-5 space-y-2.5">
            {datos.rutinas.map((r) => {
              const hecha = r.dias.includes(hoy);
              return (
                <li key={r.id} className="rounded-xl border border-cream/10 p-3">
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => marcar(r.id)} aria-pressed={hecha} aria-label={`Marcar hoy: ${r.nombre}`}
                            className={`shrink-0 w-12 h-12 rounded-xl border grid place-items-center ${hecha ? 'border-gold/60 bg-gold/20 text-gold' : 'border-cream/20 text-cream/30'}`}>
                      <Check className="w-5 h-5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-[17px] text-cream">{r.nombre}</p>
                      <p className="text-[15px] text-cream/55">{r.categoria} · {diasCumplidos(r)} de 7 días</p>
                    </div>
                    <button type="button" aria-label="Borrar" className="min-w-[44px] min-h-[44px] grid place-items-center text-cream/40 hover:text-cream"
                            onClick={() => cambiar((d) => ({ ...d, rutinas: d.rutinas.filter((x) => x.id !== r.id) }))}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-1.5 mt-2 pl-[60px]" aria-hidden="true">
                    {dias.map((f) => (
                      <span key={f} className={`w-5 h-5 rounded-full ${r.dias.includes(f) ? 'bg-gold/70' : 'bg-cream/10'}`} />
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Marco>
  );
}

// ─── 6 · Mi sistema ─────────────────────────────────────────────────────────

function Sistema({ datos, cambiar, salir }: TramoProps) {
  const [paso, setPaso] = useState(0);
  const [frase, setFrase] = useState(datos.frase);
  const cuentas = [
    { n: datos.miradas.filter((m) => m.tipo === 'creencia').length, t: 'creencias a la luz' },
    { n: datos.miradas.filter((m) => m.tipo === 'miedo').length, t: 'miedos mirados' },
    { n: datos.limites.length, t: 'límites puestos' },
    { n: datos.rutinas.length, t: 'rutinas tuyas' },
  ];
  const ok = paso === 0 ? true : frase.trim().length > 0;
  return (
    <Marco id="sistema" total={2} paso={paso} setPaso={setPaso} puedeSeguir={ok} salir={salir} datos={datos}
           onSellar={() => sellar(cambiar, 'sistema', salir, (d) => ({ ...d, frase: frase.trim() }))}>
      {paso === 0 && (
        <>
          <Titulo>Mira lo que armaste</Titulo>
          <ul className="mt-6 grid grid-cols-2 gap-3">
            {cuentas.map((c) => (
              <li key={c.t} className="rounded-xl border border-gold/25 p-4">
                <p className="text-[34px] leading-none text-gold" style={{ fontFamily: 'var(--font-display)' }}>{c.n}</p>
                <p className="mt-1 text-[15px] text-cream/70">{c.t}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      {paso === 1 && (
        <>
          <Titulo>Tu frase</Titulo>
          <Apoyo>La que quieres llevar contigo.</Apoyo>
          <input className={`mt-5 ${campo}`} value={frase} onChange={(e) => setFrase(e.target.value)} autoFocus
                 placeholder="Una línea, tuya…" aria-label="Mi frase" />
          {frase.trim() && <p className="mt-6 text-[24px] leading-snug text-gold estampa" style={{ fontFamily: 'var(--font-display)' }}>{frase.trim()}</p>}
        </>
      )}
    </Marco>
  );
}
