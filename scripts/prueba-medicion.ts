/**
 * prueba-medicion.ts — los seis números, al entrar y al salir.
 */
import { readFileSync } from 'node:fs';
import { CAMPOS, estaCompleta, loQueFalta, comparar, cuantosMejoraron,
         horaReal, lecturaDelCierre, type Medicion } from '../src/lib/medicion';

let fallas = 0;
const ok = (c: boolean, m: string, d = '') => { console.log(`${c ? '✓' : '✗'} ${m}${c || !d ? '' : ' — ' + d}`); if (!c) fallas++; };

const entrada: Medicion = {
  facturacion: 1200, precio_sesion: 30, consultantes: 20,
  horas_atendiendo: 25, horas_whatsapp: 8, sistemas: 0,
};
const salida: Medicion = {
  facturacion: 4000, precio_sesion: 120, consultantes: 12,
  horas_atendiendo: 14, horas_whatsapp: 2, sistemas: 5,
};

console.log('\n── los seis ──');
ok(CAMPOS.length === 6, `son ${CAMPOS.length} números`);
ok(CAMPOS.every((c) => c.pregunta && c.unidad && c.cuandoMejora), 'cada uno se pregunta en su idioma y dice qué significa mejorar');
ok(CAMPOS.filter((c) => c.mejor === 'menos').length === 2, 'dos son mejores cuando bajan: las horas');
ok(CAMPOS.every((c) => !/KPI|métrica|baseline/i.test(c.pregunta)), 'sin tecnicismos en las preguntas');

console.log('\n── obligatoria antes del ADN ──');
ok(estaCompleta(entrada), 'con los seis contestados, está completa');
ok(!estaCompleta({ facturacion: 1200 }), 'con cinco sin contestar, todavía no');
ok(estaCompleta({ ...entrada, facturacion: 0 }), 'un cero es una respuesta válida');
ok(loQueFalta({ facturacion: 1200 }).length === 5, 'y dice exactamente cuáles faltan');
ok(loQueFalta(null).length === 6, 'sin nada cargado, faltan los seis');

console.log('\n── el antes y después ──');
const pares = comparar(entrada, salida);
ok(pares.length === 6, 'seis pares, uno por número');
ok(pares.every((p) => p.entrada !== null && p.salida !== null), 'cada par trae los dos valores');
ok(cuantosMejoraron(pares) === 5, 'cinco de seis mejoraron', String(cuantosMejoraron(pares)));
const consultantes = pares.find((p) => p.campo.id === 'consultantes')!;
ok(!consultantes.mejoro && /Bajó/.test(consultantes.lectura), 'atender menos personas no se cuenta como mejora');
const horas = pares.find((p) => p.campo.id === 'horas_atendiendo')!;
ok(horas.mejoro && horas.diferencia === -11, 'bajar las horas sí es mejora', String(horas.diferencia));
ok(/Recuperaste horas/.test(horas.lectura), 'y se lo dice con sus palabras');

console.log('\n── el número que resume todo ──');
ok(horaReal(entrada) !== null && horaReal(salida) !== null, 'calcula lo que le queda por hora en los dos momentos');
ok((horaReal(salida) ?? 0) > (horaReal(entrada) ?? 0), 'y muestra que su hora vale más', `${horaReal(entrada)} → ${horaReal(salida)}`);
ok(/Tu hora pasó de/.test(lecturaDelCierre(entrada, salida)), 'la frase de cierre nombra ese cambio');
ok(/Carga los seis/.test(lecturaDelCierre(entrada, null)), 'sin la salida, dice qué falta');
ok(horaReal({ ...entrada, horas_atendiendo: 0, horas_whatsapp: 0 }) === null, 'sin horas cargadas no inventa una división');

console.log('\n── nada se pisa ──');
const iguales = comparar(entrada, entrada);
ok(cuantosMejoraron(iguales) === 0 && iguales.every((p) => /igual/i.test(p.lectura)), 'medir lo mismo dos veces no inventa progreso');
ok(comparar(null, salida).every((p) => p.entrada === null && /Falta medirlo/.test(p.lectura)), 'sin entrada, lo dice y no compara');

console.log('\n── dónde vive ──');
const wizard = readFileSync('src/components/WelcomeWizard.tsx', 'utf8');
ok(/'numeros'/.test(wizard) && /KEY_ENTRADA/.test(wizard), 'la entrada se pide en el onboarding');
/*
 * LAS DOS MIRADAS DE ABAJO SE RE-APUNTARON A LA PROPIEDAD el 12 de noviembre,
 * con el turno 17 — el mismo arreglo que el turno 14 le hizo a dos lentes de
 * la auditoría. Buscaban la FORMA que tenía la pantalla:
 *
 *   · `disabled={!estaCompleta(medicionEntrada)}` — el botón del paso de los
 *     números, que ya no existe: la bienvenida se fundió en un tramo único y
 *     tiene UN botón al final.
 *   · `'origen', 'numeros'` — el orden de dos pasos en la lista, que en un
 *     tramo único no existe tampoco.
 *
 * Lo que protegían SIGUE siendo verdad y sigue importando, así que se pregunta
 * por eso y no por la forma: que los seis números no se puedan saltear, y que
 * se pidan antes de que se arme el ADN.
 */
const cierre = /async function cerrarElTramo\(\) \{(.*?)\n  \}/s.exec(wizard)?.[1] ?? '';
ok(/if \(!estaCompleta\(medicionEntrada\)\)/.test(cierre) && /return;/.test(cierre),
  'y no deja seguir hasta que estén los seis');
const pasos = /const STEPS: Step\[\] = \[(.*?)\];/s.exec(wizard)?.[1] ?? '';
ok(pasos.indexOf("'radiografia'") > 0 && pasos.indexOf("'radiografia'") < pasos.indexOf("'welcome'")
  && /guardar\(KEY_ENTRADA, medicionEntrada\)/.test(cierre),
  'va después de su origen y antes de que se arme su ADN');

const roadmap = readFileSync('src/pages/Roadmap.tsx', 'utf8');
const pantalla = readFileSync('src/components/tasks/AntesYDespues.tsx', 'utf8');
ok(/AntesYDespues/.test(roadmap) && /codigoDelDia\(82\)/.test(roadmap), 'la salida se pide en la jornada del día 82');
ok(/codigoDelDia\(40\)/.test(roadmap) && /KEY_MITAD/.test(roadmap), 'y la de mitad de camino, en la del día 40');
ok(/adn_medicion_salida/.test(roadmap), 'y queda guardada en su perfil');
ok(/Corregir un número/.test(pantalla), 'se puede corregir un número después de verlo');
ok(!/text-xs|text-sm/.test(pantalla), 'sin letra chica');

const seed = JSON.parse(readFileSync('src/lib/roadmap.seed.json', 'utf8')) as { jornadas: Array<{ dia: number; minutos: number; titulo: string }> };
/*
 * 9 dic 2026: TCD decidió medir los días 0, 40 y 82, los dos viernes, para
 * dejar el 83 y el 84 de celebración. Con la semana de tres, la de mitad de
 * camino va sumada a la jornada del 40; la de salida es la jornada del 82.
 */
const mitad = seed.jornadas.find((x) => x.dia === 40)!;
ok(/números de mitad de camino/i.test(mitad.titulo), 'el día 40 trae los seis números de mitad de camino');
const deSalida = seed.jornadas.find((x) => x.dia === 82)!;
ok(deSalida.minutos > 0 && deSalida.minutos <= 30 && /seis números/i.test(deSalida.titulo), 'el día 82 es una jornada corta de seis números');
for (const dia of [83, 84]) {
  const j = seed.jornadas.find((x) => x.dia === dia)!;
  ok(j.minutos === 0, `el día ${dia} no pide trabajo: es de celebración`);
}

console.log(fallas === 0 ? '\n✓ TODO EN VERDE\n' : `\n✗ ${fallas} FALLAS\n`);
process.exit(fallas === 0 ? 0 : 1);
