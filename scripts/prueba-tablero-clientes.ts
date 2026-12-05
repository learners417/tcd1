/**
 * prueba-tablero-clientes.ts — el color y el embudo salen de los números.
 *   npx tsx scripts/prueba-tablero-clientes.ts
 */
import {
  semaforoDe, pasoQueFrena, costoPorAgenda, mejorYPeor, slugDe,
  NUMEROS_META_VACIOS, NUMEROS_GHL_VACIOS, type DatosTablero, type FilaTablero,
} from '../src/lib/tableroClientes';
import { numerosDeInsight, nombreDeLlaveGhl } from '../api/_lib/tablero-clientes';

let fallas = 0;
const ok = (c: boolean, m: string, d = '') => { console.log(`${c ? '✓' : '✗'} ${m}${c || !d ? '' : ' — ' + d}`); if (!c) fallas++; };

const HOY = new Date('2026-12-15T12:00:00Z');
const datos = (meta: Partial<typeof NUMEROS_META_VACIOS>, ghl: Partial<typeof NUMEROS_GHL_VACIOS>, ghlMes = ghl): DatosTablero => ({
  meta: { moneda: 'USD', semana: { ...NUMEROS_META_VACIOS, ...meta }, mes: { ...NUMEROS_META_VACIOS, ...meta }, campanas: [], anuncios: [] },
  ghl: { semana: { ...NUMEROS_GHL_VACIOS, ...ghl }, mes: { ...NUMEROS_GHL_VACIOS, ...ghlMes }, abiertas: 0, abiertasValor: 0 },
  desde: { semana: '', mes: '' },
});
const fila = (extra: Partial<FilaTablero>): FilaTablero => ({
  slug: 'x', nombre: 'X', marca: null, relacion: 'cliente', servicio: null,
  meta_cuenta: '1', ghl_location: 'loc', metas: {}, proxima_accion: null, activo: true, orden: 1,
  datos: null, fallas: [], actualizado: '2026-12-15T10:00:00Z', ...extra,
});

ok(semaforoDe(fila({ meta_cuenta: null, ghl_location: null }), HOY).color === 'gris', 'sin Meta ni GHL: gris');
ok(semaforoDe(fila({ datos: null }), HOY).color === 'gris', 'nunca corrió: gris');
ok(semaforoDe(fila({ datos: datos({ gasto: 80 }, { agendas: 0 }) }), HOY).color === 'rojo', 'gasta y no agenda: rojo');
ok(semaforoDe(fila({ datos: datos({ gasto: 10 }, { agendas: 0 }) }), HOY).color === 'verde', 'gasto chico sin agendas: todavía no es rojo');
ok(semaforoDe(fila({ datos: datos({ gasto: 300 }, { agendas: 1 }), metas: { costo_agenda_max: 150 } }), HOY).color === 'rojo',
  'costo por agenda arriba del máximo: rojo');
ok(semaforoDe(fila({ datos: datos({ gasto: 100 }, { agendas: 2, ventas: 0 }), metas: { ventas_mes: 4 } }), HOY).color === 'amarillo',
  'a mitad de mes con 0 de 4 ventas: amarillo');
ok(semaforoDe(fila({ datos: datos({ gasto: 100 }, { agendas: 2 }, { ventas: 2 }), metas: { ventas_mes: 4 } }), HOY).color === 'verde',
  'a mitad de mes con 2 de 4 ventas: verde');
ok(semaforoDe(fila({ datos: datos({ gasto: 100 }, { agendas: 3 }), fallas: ['GHL cobros: 401'] }), HOY).color === 'amarillo',
  'una lectura falló: amarillo');
ok(semaforoDe(fila({ datos: datos({ gasto: 100 }, { agendas: 3 }), actualizado: '2026-12-10T00:00:00Z' }), HOY).color === 'amarillo',
  'números viejos: amarillo');

ok(costoPorAgenda(datos({ gasto: 200 }, { agendas: 4 })) === 50, 'costo por agenda = gasto / agendas');
ok(costoPorAgenda(datos({ gasto: 200 }, { agendas: 0 })) === null, 'sin agendas no hay costo por agenda');

ok(pasoQueFrena(datos({ visitas: 1000 }, { contactos: 100, agendas: 5, asistencias: 4, ventas: 1 })) === 'agendas',
  'de 100 contactos a 5 agendas: frena en agendas');
ok(pasoQueFrena(datos({ visitas: 1000 }, { contactos: 100, agendas: 30, asistencias: 10, ventas: 3 })) === 'asistencias',
  'de 30 agendas a 10 asistencias: frena en asistencias');
ok(pasoQueFrena(datos({ visitas: 1000 }, { contactos: 100, agendas: 30, asistencias: 25, ventas: 6 })) === null,
  'embudo sano: no frena');

const { mejor, peor } = mejorYPeor([
  { id: 'a', nombre: 'A', campana: 'c', ...NUMEROS_META_VACIOS, gasto: 50, resultados: 5 },
  { id: 'b', nombre: 'B', campana: 'c', ...NUMEROS_META_VACIOS, gasto: 50, resultados: 1 },
  { id: 'c', nombre: 'C', campana: 'c', ...NUMEROS_META_VACIOS, gasto: 3, resultados: 3 },
]);
ok(mejor?.id === 'a' && peor?.id === 'b', 'mejor y peor anuncio por costo por resultado, sin los de gasto chico');

const ins = numerosDeInsight({
  spend: '12.5', impressions: '1000', inline_link_clicks: '40',
  actions: [
    { action_type: 'landing_page_view', value: '30' },
    { action_type: 'lead', value: '3' }, { action_type: 'offsite_conversion.fb_pixel_lead', value: '3' },
    { action_type: 'offsite_conversion.fb_pixel_schedule', value: '2' },
  ],
});
ok(ins.gasto === 12.5 && ins.visitas === 30 && ins.clics === 40, 'Meta: gasto, visitas y clics');
ok(ins.resultados === 5, 'Meta: leads y agendas sin contar dos veces el mismo lead', String(ins.resultados));
ok(numerosDeInsight(undefined).gasto === 0, 'Meta sin filas: ceros');

ok(slugDe('María Laura Rodríguez') === 'maria-laura-rodriguez', 'slug sin tildes');
ok(nombreDeLlaveGhl('maria-laura') === 'GHL_TOKEN_MARIA_LAURA', 'nombre de la llave de GHL por cliente');

console.log(fallas ? `\n${fallas} fallas` : '\nTodo en orden');
process.exit(fallas ? 1 : 0);
