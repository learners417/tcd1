import { numerosDelObjetivo, bloqueDePerfil, pistaDeEneagrama, PREGUNTAS } from '../src/lib/perfilDecisiones';
const r = { horas: '4', valor: '80', meta: '3000', e1: 'a', e2: 'a', e3: 'a', tecnologia: 'poco', apoyo: 'suave' };
const n = numerosDelObjetivo(r)!;
if (n.semanasNecesarias !== 14 || n.entraEn90 || n.clientesPorMes !== 38) throw new Error('numeros ' + JSON.stringify(n));
if (!bloqueDePerfil(r).includes('Cuida: lenguaje simple')) throw new Error('bloque');
if (pistaDeEneagrama(r)[0] !== 1) throw new Error('pista');
if (PREGUNTAS.some((q) => q.opciones.length < 3 || q.opciones.length > 5)) throw new Error('opciones');
console.log('ok · el perfil en decisiones');
