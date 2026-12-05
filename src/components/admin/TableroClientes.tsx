/**
 * TableroClientes — los números de cada cliente, en un solo lugar.
 *
 * Entrada: todos los clientes en semáforo (rojos arriba). Se toca uno y se
 * abre su tablero: embudo, ventas, marketing y próxima acción. El dueño puede
 * sumar clientes, cambiar qué cuenta de Meta y qué subcuenta de GHL se mira,
 * cargar metas y pedir una lectura al momento.
 *
 * Los datos los escribe la tarea diaria (`/api/cron/tablero-clientes`); acá
 * solo se leen. Las cuentas (semáforo, embudo, mejor anuncio) salen de
 * `lib/tableroClientes.ts`.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RefreshCw, Plus, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  semaforoDe, pasosDelEmbudo, pasoQueFrena, costoPorAgenda, mejorYPeor, redondo, slugDe,
  type FilaTablero, type Color, type Metas,
} from '../../lib/tableroClientes';

const COLOR: Record<Color, { punto: string; borde: string; orden: number }> = {
  rojo:     { punto: '#9C3626', borde: 'rgba(156,54,38,0.45)', orden: 0 },
  amarillo: { punto: '#B0822E', borde: 'rgba(176,130,46,0.45)', orden: 1 },
  verde:    { punto: '#2E6B4F', borde: 'rgba(46,107,79,0.35)', orden: 2 },
  gris:     { punto: '#8A8A8A', borde: 'rgba(138,138,138,0.35)', orden: 3 },
};

const CAMPOS = 'slug,nombre,marca,relacion,servicio,meta_cuenta,ghl_location,metas,proxima_accion,activo,orden,datos,fallas,actualizado';

function plata(n: number | null | undefined, moneda = 'USD'): string {
  if (n === null || n === undefined) return '—';
  return `${redondo(n)} ${moneda}`;
}
function num(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : redondo(n);
}
function cuando(iso: string | null): string {
  if (!iso) return 'nunca';
  return new Date(iso).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });
}

async function pedirActualizacion(slug?: string): Promise<string | null> {
  if (!supabase) return 'Sin conexión con la base.';
  const { data: { session } } = await supabase.auth.getSession();
  const r = await fetch('/api/cron/tablero-clientes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` },
    body: JSON.stringify(slug ? { slug } : {}),
  });
  if (!r.ok) {
    const out = await r.json().catch(() => null);
    return out?.error ?? `No se pudo actualizar (${r.status}).`;
  }
  return null;
}

export default function TableroClientes({ puedeEditar }: { puedeEditar: boolean }) {
  const [filas, setFilas] = useState<FilaTablero[] | null>(null);
  const [falla, setFalla] = useState('');
  const [abierto, setAbierto] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [sumando, setSumando] = useState(false);

  const cargar = useCallback(async () => {
    if (!supabase) { setFalla('sin conexión con la base.'); return; }
    const { data, error } = await supabase.from('tablero_clientes').select(CAMPOS)
      .order('orden').order('nombre');
    if (error) { setFalla(error.message); return; }
    setFilas((data ?? []) as unknown as FilaTablero[]);
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const actualizar = async (slug?: string) => {
    setLeyendo(true);
    const err = await pedirActualizacion(slug);
    setLeyendo(false);
    if (err) setFalla(err); else { setFalla(''); await cargar(); }
  };

  const ordenadas = useMemo(() => (filas ?? [])
    .filter((f) => f.activo)
    .map((f) => ({ f, s: semaforoDe(f) }))
    .sort((a, b) => COLOR[a.s.color].orden - COLOR[b.s.color].orden || a.f.orden - b.f.orden),
  [filas]);

  if (!filas && !falla) return <p className="p-6">Cargando los tableros…</p>;

  const elegido = filas?.find((f) => f.slug === abierto) ?? null;
  if (elegido) {
    return (
      <DetalleCliente fila={elegido} puedeEditar={puedeEditar} leyendo={leyendo}
        volver={() => setAbierto(null)} actualizar={() => actualizar(elegido.slug)}
        guardado={cargar} />
    );
  }

  const inactivos = (filas ?? []).filter((f) => !f.activo);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h2 className="text-xl font-semibold">Tablero de clientes</h2>
          <p className="text-sm opacity-70">Meta y GHL de cada cliente, leídos solos cada mañana. Rojos arriba.</p>
        </div>
        {puedeEditar && (
          <div className="flex gap-2">
            <button onClick={() => setSumando(true)} className="px-3 py-2 rounded-lg border text-sm flex items-center gap-1">
              <Plus size={16} /> Sumar cliente
            </button>
            <button onClick={() => actualizar()} disabled={leyendo}
              className="px-3 py-2 rounded-lg border text-sm flex items-center gap-1 disabled:opacity-50">
              <RefreshCw size={16} className={leyendo ? 'animate-spin' : ''} /> {leyendo ? 'Leyendo…' : 'Actualizar ahora'}
            </button>
          </div>
        )}
      </div>

      {falla && <p className="text-sm" style={{ color: COLOR.rojo.punto }}>{falla}</p>}
      {sumando && <FormCliente alCerrar={() => setSumando(false)} guardado={async () => { setSumando(false); await cargar(); }} />}

      {ordenadas.length === 0 && <p className="opacity-70">Todavía no hay clientes en el tablero.</p>}

      <div className="space-y-2">
        {ordenadas.map(({ f, s }) => {
          const d = f.datos;
          const moneda = d?.meta?.moneda ?? 'USD';
          return (
            <button key={f.slug} onClick={() => setAbierto(f.slug)}
              className="w-full text-left rounded-xl border p-4 flex items-center gap-4 hover:shadow-sm transition"
              style={{ borderColor: COLOR[s.color].borde }}>
              <span className="w-3 h-3 rounded-full shrink-0" style={{ background: COLOR[s.color].punto }} />
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  {f.nombre}{f.marca ? <span className="opacity-60 font-normal"> · {f.marca}</span> : null}
                  {f.relacion === 'socia' && <span className="ml-2 text-xs opacity-60">socia</span>}
                </div>
                <div className="text-sm opacity-70 truncate">{s.motivo}</div>
              </div>
              <div className="hidden md:grid grid-cols-4 gap-4 text-right text-sm shrink-0">
                <Dato titulo="Gasto 7 d" valor={d?.meta ? plata(d.meta.semana.gasto, moneda) : '—'} />
                <Dato titulo="Agendas 7 d" valor={d?.ghl ? num(d.ghl.semana.agendas) : '—'} />
                <Dato titulo="Costo/agenda" valor={plata(costoPorAgenda(d), moneda)} />
                <Dato titulo="Ventas 30 d" valor={d?.ghl
                  ? `${d.ghl.mes.ventas}${f.metas?.ventas_mes ? ` / ${f.metas.ventas_mes}` : ''}` : '—'} />
              </div>
              <ChevronRight size={18} className="opacity-50 shrink-0" />
            </button>
          );
        })}
      </div>

      {inactivos.length > 0 && (
        <details className="text-sm opacity-80">
          <summary>Pausados ({inactivos.length})</summary>
          <ul className="mt-2 space-y-1">
            {inactivos.map((f) => (
              <li key={f.slug}><button className="underline" onClick={() => setAbierto(f.slug)}>{f.nombre}</button></li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div>
      <div className="text-xs opacity-60">{titulo}</div>
      <div className="font-medium">{valor}</div>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border p-4 space-y-3">
      <h3 className="font-semibold">{titulo}</h3>
      {children}
    </section>
  );
}

function DetalleCliente({ fila, puedeEditar, leyendo, volver, actualizar, guardado }: {
  fila: FilaTablero; puedeEditar: boolean; leyendo: boolean;
  volver: () => void; actualizar: () => void; guardado: () => Promise<void>;
}) {
  const [editando, setEditando] = useState(false);
  const d = fila.datos;
  const s = semaforoDe(fila);
  const moneda = d?.meta?.moneda ?? 'USD';
  const pasos = pasosDelEmbudo(d);
  const frena = pasoQueFrena(d);
  const maxPersonas = Math.max(1, ...pasos.filter((p) => p.clave !== 'gasto').map((p) => p.valor ?? 0));
  const { mejor, peor } = mejorYPeor(d?.meta?.anuncios ?? []);

  return (
    <div className="space-y-4">
      <button onClick={volver} className="text-sm flex items-center gap-1 opacity-80"><ArrowLeft size={16} /> Todos los clientes</button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ background: COLOR[s.color].punto }} />
            {fila.nombre}{fila.marca ? <span className="opacity-60 font-normal"> · {fila.marca}</span> : null}
          </h2>
          <p className="text-sm opacity-70">{s.motivo} · datos del {cuando(fila.actualizado)}</p>
          {fila.servicio && <p className="text-sm opacity-70">{fila.servicio}</p>}
        </div>
        {puedeEditar && (
          <div className="flex gap-2">
            <button onClick={() => setEditando((v) => !v)} className="px-3 py-2 rounded-lg border text-sm">
              {editando ? 'Cerrar' : 'Editar'}
            </button>
            <button onClick={actualizar} disabled={leyendo}
              className="px-3 py-2 rounded-lg border text-sm flex items-center gap-1 disabled:opacity-50">
              <RefreshCw size={16} className={leyendo ? 'animate-spin' : ''} /> {leyendo ? 'Leyendo…' : 'Actualizar'}
            </button>
          </div>
        )}
      </div>

      {editando && <FormCliente fila={fila} alCerrar={() => setEditando(false)}
        guardado={async () => { setEditando(false); await guardado(); }} />}

      {fila.fallas?.length > 0 && (
        <ul className="text-sm rounded-lg p-3" style={{ background: 'rgba(176,130,46,0.08)' }}>
          {fila.fallas.map((x, i) => <li key={i}>· {x}</li>)}
        </ul>
      )}

      <Bloque titulo="Próxima acción">
        <p>{fila.proxima_accion || <span className="opacity-60">Sin cargar.</span>}</p>
      </Bloque>

      <Bloque titulo="Embudo · últimos 30 días">
        {!d?.meta && !d?.ghl ? <p className="opacity-60 text-sm">Sin datos todavía.</p> : (
          <div className="space-y-2">
            {pasos.map((p) => (
              <div key={p.clave} className="flex items-center gap-3 text-sm">
                <div className="w-28 shrink-0">{p.nombre}</div>
                <div className="flex-1 h-5 rounded bg-black/5 overflow-hidden">
                  {p.clave !== 'gasto' && p.valor !== null && (
                    <div className="h-full rounded" style={{
                      width: `${Math.max(2, (p.valor / maxPersonas) * 100)}%`,
                      background: frena === p.clave ? COLOR.rojo.punto : COLOR.verde.punto, opacity: 0.75,
                    }} />
                  )}
                </div>
                <div className="w-28 text-right font-medium">
                  {p.clave === 'gasto' ? plata(p.valor, moneda) : num(p.valor)}
                </div>
              </div>
            ))}
            {frena && <p className="text-sm" style={{ color: COLOR.rojo.punto }}>
              Frena en «{pasos.find((p) => p.clave === frena)?.nombre}».</p>}
          </div>
        )}
      </Bloque>

      <Bloque titulo="Ventas">
        {!d?.ghl ? <p className="opacity-60 text-sm">{fila.ghl_location ? 'Sin datos de GHL todavía.' : 'Sin subcuenta de GHL cargada.'}</p> : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <Dato titulo="Ventas 30 d" valor={`${d.ghl.mes.ventas}${fila.metas?.ventas_mes ? ` de ${fila.metas.ventas_mes}` : ''}`} />
            <Dato titulo="Vendido 30 d" valor={plata(d.ghl.mes.vendido)} />
            <Dato titulo="Cobrado en GHL 30 d" valor={`${plata(d.ghl.mes.cobrado)}${fila.metas?.cobrado_mes ? ` de ${redondo(fila.metas.cobrado_mes)}` : ''}`} />
            <Dato titulo="Oportunidades abiertas" valor={`${d.ghl.abiertas}${d.ghl.abiertasValor ? ` · ${plata(d.ghl.abiertasValor)}` : ''}`} />
            <Dato titulo="Agendas 7 d" valor={`${d.ghl.semana.agendas}${fila.metas?.agendas_semana ? ` de ${fila.metas.agendas_semana}` : ''}`} />
            <Dato titulo="Asistencias 30 d" valor={num(d.ghl.mes.asistencias)} />
            <Dato titulo="No vinieron 30 d" valor={num(d.ghl.mes.ausencias)} />
            <Dato titulo="Contactos nuevos 7 d" valor={num(d.ghl.semana.contactos)} />
          </div>
        )}
      </Bloque>

      <Bloque titulo="Marketing · Meta">
        {!d?.meta ? <p className="opacity-60 text-sm">{fila.meta_cuenta ? 'Sin datos de Meta todavía.' : 'Sin cuenta de Meta cargada.'}</p> : (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Dato titulo="Gasto 7 d" valor={plata(d.meta.semana.gasto, moneda)} />
              <Dato titulo="Gasto 30 d" valor={plata(d.meta.mes.gasto, moneda)} />
              <Dato titulo="Clics 7 d" valor={num(d.meta.semana.clics)} />
              <Dato titulo="Visitas 7 d" valor={num(d.meta.semana.visitas)} />
              <Dato titulo="Costo por agenda 7 d" valor={plata(costoPorAgenda(d), moneda)} />
            </div>
            {(mejor || peor) && (
              <div className="grid md:grid-cols-2 gap-3">
                {mejor && <Anuncio titulo="Mejor anuncio de la semana" a={mejor} moneda={moneda} color={COLOR.verde.punto} />}
                {peor && <Anuncio titulo="Peor anuncio de la semana" a={peor} moneda={moneda} color={COLOR.rojo.punto} />}
              </div>
            )}
            {d.meta.campanas.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left opacity-60">
                    <th className="py-1 pr-3">Campaña (30 d)</th><th className="py-1 pr-3 text-right">Gasto</th>
                    <th className="py-1 pr-3 text-right">Clics</th><th className="py-1 pr-3 text-right">Visitas</th>
                    <th className="py-1 text-right">Resultados</th>
                  </tr></thead>
                  <tbody>
                    {d.meta.campanas.map((c) => (
                      <tr key={c.id} className="border-t">
                        <td className="py-1 pr-3">{c.nombre}</td>
                        <td className="py-1 pr-3 text-right">{plata(c.gasto, moneda)}</td>
                        <td className="py-1 pr-3 text-right">{num(c.clics)}</td>
                        <td className="py-1 pr-3 text-right">{num(c.visitas)}</td>
                        <td className="py-1 text-right">{num(c.resultados)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Bloque>
    </div>
  );
}

function Anuncio({ titulo, a, moneda, color }: {
  titulo: string; a: { nombre: string; campana: string; gasto: number; resultados: number; clics: number };
  moneda: string; color: string;
}) {
  return (
    <div className="rounded-lg border p-3" style={{ borderColor: color }}>
      <div className="text-xs opacity-60">{titulo}</div>
      <div className="font-medium">{a.nombre}</div>
      <div className="text-xs opacity-70">{a.campana}</div>
      <div className="mt-1">
        {plata(a.gasto, moneda)} · {a.resultados} resultados
        {a.resultados > 0 ? ` · ${plata(a.gasto / a.resultados, moneda)} c/u` : ''} · {a.clics} clics
      </div>
    </div>
  );
}

/** Alta y edición de un cliente. Solo el dueño la ve (y la base solo a él le deja escribir). */
function FormCliente({ fila, alCerrar, guardado }: {
  fila?: FilaTablero; alCerrar: () => void; guardado: () => Promise<void>;
}) {
  const [nombre, setNombre] = useState(fila?.nombre ?? '');
  const [marca, setMarca] = useState(fila?.marca ?? '');
  const [relacion, setRelacion] = useState<'cliente' | 'socia'>(fila?.relacion ?? 'cliente');
  const [servicio, setServicio] = useState(fila?.servicio ?? '');
  const [meta, setMeta] = useState(fila?.meta_cuenta ?? '');
  const [ghl, setGhl] = useState(fila?.ghl_location ?? '');
  const [accion, setAccion] = useState(fila?.proxima_accion ?? '');
  const [activo, setActivo] = useState(fila?.activo ?? true);
  const [metas, setMetas] = useState<Metas>(fila?.metas ?? {});
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const campoMeta = (k: keyof Metas, etiqueta: string) => (
    <label className="text-sm">
      <span className="block opacity-70">{etiqueta}</span>
      <input type="number" min={0} className="w-full border rounded px-2 py-1"
        value={metas[k] ?? ''} onChange={(e) => setMetas({ ...metas, [k]: e.target.value === '' ? null : Number(e.target.value) })} />
    </label>
  );
  const texto = (v: string, set: (s: string) => void, etiqueta: string, ayuda?: string) => (
    <label className="text-sm">
      <span className="block opacity-70">{etiqueta}</span>
      <input className="w-full border rounded px-2 py-1" value={v} onChange={(e) => set(e.target.value)} />
      {ayuda && <span className="block text-xs opacity-60">{ayuda}</span>}
    </label>
  );

  const guardar = async () => {
    if (!supabase) return;
    if (!nombre.trim()) { setError('Falta el nombre.'); return; }
    const cuenta = meta.trim().replace(/^act_/, '');
    if (cuenta && !/^[0-9]+$/.test(cuenta)) { setError('La cuenta de Meta son solo números.'); return; }
    setGuardando(true);
    const cuerpo = {
      nombre: nombre.trim(), marca: marca.trim() || null, relacion, servicio: servicio.trim() || null,
      meta_cuenta: cuenta || null, ghl_location: ghl.trim() || null,
      proxima_accion: accion.trim() || null, activo, metas,
    };
    const { error: e } = fila
      ? await supabase.from('tablero_clientes').update(cuerpo).eq('slug', fila.slug)
      : await supabase.from('tablero_clientes').insert({ slug: slugDe(nombre), ...cuerpo });
    setGuardando(false);
    if (e) { setError(e.message); return; }
    await guardado();
  };

  return (
    <div className="rounded-xl border p-4 space-y-3">
      <h3 className="font-semibold">{fila ? `Editar a ${fila.nombre}` : 'Sumar cliente'}</h3>
      <div className="grid md:grid-cols-2 gap-3">
        {texto(nombre, setNombre, 'Nombre')}
        {texto(marca, setMarca, 'Marca o programa')}
        <label className="text-sm">
          <span className="block opacity-70">Relación</span>
          <select className="w-full border rounded px-2 py-1" value={relacion}
            onChange={(e) => setRelacion(e.target.value as 'cliente' | 'socia')}>
            <option value="cliente">Cliente</option><option value="socia">Socia</option>
          </select>
        </label>
        {texto(servicio, setServicio, 'Servicio', 'Instalación, mentoría…')}
        {texto(meta, setMeta, 'Cuenta publicitaria de Meta', 'Solo el número, sin act_')}
        {texto(ghl, setGhl, 'Subcuenta de GHL (location id)')}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {campoMeta('ventas_mes', 'Meta de ventas al mes')}
        {campoMeta('cobrado_mes', 'Meta de cobrado al mes')}
        {campoMeta('agendas_semana', 'Meta de agendas a la semana')}
        {campoMeta('costo_agenda_max', 'Costo máximo por agenda')}
        {campoMeta('precio', 'Precio del programa')}
      </div>
      <label className="text-sm block">
        <span className="block opacity-70">Próxima acción</span>
        <textarea className="w-full border rounded px-2 py-1" rows={2} value={accion} onChange={(e) => setAccion(e.target.value)} />
      </label>
      <label className="text-sm flex items-center gap-2">
        <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} /> Activo en el tablero
      </label>
      {error && <p className="text-sm" style={{ color: COLOR.rojo.punto }}>{error}</p>}
      <div className="flex gap-2">
        <button onClick={guardar} disabled={guardando} className="px-3 py-2 rounded-lg border text-sm font-medium disabled:opacity-50">
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button onClick={alCerrar} className="px-3 py-2 rounded-lg text-sm opacity-70">Cancelar</button>
      </div>
    </div>
  );
}
