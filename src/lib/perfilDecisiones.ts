/**
 * TU PERFIL EN DECISIONES — el onboarding de una sola pregunta por pantalla.
 *
 * Cada pregunta tiene de 3 a 5 opciones y se contesta con un toque: nadie
 * escribe. Lo que contesta alimenta al Mentor y a los entrenadores (cómo
 * hablarle, cuánto pedirle, qué darle primero) y arma su objetivo con los
 * números a la vista.
 *
 * El eneagrama de acá es una PISTA de seis preguntas, no un diagnóstico: el
 * test de 45 preguntas del día 3 sigue siendo el que manda.
 */

export interface OpcionDecision {
  id: string;
  texto: string;
  /** Pistas de eneagrama que suma esta opción (tipo → puntos). */
  tipos?: number[];
}

export interface PreguntaDecision {
  id: string;
  /** Agrupa las preguntas en la barra de avance. */
  bloque: 'tu-ritmo' | 'tu-negocio' | 'tu-forma' | 'tu-freno' | 'tu-meta';
  texto: string;
  ayuda?: string;
  opciones: OpcionDecision[];
}

export const PREGUNTAS: PreguntaDecision[] = [
  // ── Tu ritmo: cuánto tiempo y qué tan cómodo con la tecnología ──
  {
    id: 'horas', bloque: 'tu-ritmo',
    texto: '¿Cuánto tiempo real puedes dedicarle por semana?',
    ayuda: 'Sé honesto: es mejor poco y sostenido que mucho y abandonado.',
    opciones: [
      { id: '2', texto: 'Unas 2 horas' },
      { id: '4', texto: 'Unas 4 horas' },
      { id: '6', texto: 'Unas 6 horas' },
      { id: '8', texto: '8 horas o más' },
    ],
  },
  {
    id: 'tecnologia', bloque: 'tu-ritmo',
    texto: '¿Cómo te llevas con el celular y la computadora?',
    opciones: [
      { id: 'poco', texto: 'Los uso lo mínimo, me cuesta' },
      { id: 'basico', texto: 'Me las arreglo con lo básico' },
      { id: 'comodo', texto: 'Me muevo cómodo' },
      { id: 'experto', texto: 'Me gusta probar herramientas nuevas' },
    ],
  },
  {
    id: 'ia', bloque: 'tu-ritmo',
    texto: '¿Qué sientes frente a la inteligencia artificial?',
    opciones: [
      { id: 'miedo', texto: 'Desconfianza, prefiero lo humano' },
      { id: 'curioso', texto: 'Curiosidad, pero no sé por dónde empezar' },
      { id: 'uso', texto: 'La uso a veces' },
      { id: 'aliada', texto: 'Ya la uso a diario' },
    ],
  },
  {
    id: 'momento', bloque: 'tu-ritmo',
    texto: '¿En qué momento del día rindes mejor?',
    opciones: [
      { id: 'manana', texto: 'A la mañana temprano' },
      { id: 'mediodia', texto: 'Entre mañana y tarde' },
      { id: 'tarde', texto: 'A la tarde' },
      { id: 'noche', texto: 'A la noche, cuando todo se calmó' },
    ],
  },
  // ── Tu negocio: dónde estás hoy ──
  {
    id: 'etapa', bloque: 'tu-negocio',
    texto: '¿Dónde estás hoy con tu consulta o proyecto?',
    opciones: [
      { id: 'idea', texto: 'Recién empiezo o tengo la idea' },
      { id: 'pocos', texto: 'Tengo pocos pacientes o clientes' },
      { id: 'agenda', texto: 'Tengo agenda, pero irregular' },
      { id: 'lleno', texto: 'Estoy lleno y quiero ordenar y crecer' },
    ],
  },
  {
    id: 'valor', bloque: 'tu-negocio',
    texto: '¿Cuánto cobras hoy por una sesión o por un programa?',
    ayuda: 'En dólares, aproximado. Sirve para calcular tu objetivo.',
    opciones: [
      { id: '40', texto: 'Hasta 40 USD' },
      { id: '80', texto: 'Entre 40 y 100 USD' },
      { id: '200', texto: 'Entre 100 y 300 USD' },
      { id: '500', texto: 'Más de 300 USD' },
    ],
  },
  {
    id: 'llegan', bloque: 'tu-negocio',
    texto: '¿Cómo te encuentran hoy las personas?',
    opciones: [
      { id: 'boca', texto: 'Por recomendación' },
      { id: 'redes', texto: 'Por mis redes' },
      { id: 'plataformas', texto: 'Por una plataforma o institución' },
      { id: 'nadie', texto: 'Casi no me encuentran' },
    ],
  },
  // ── Tu forma: eneagrama (pista), una elección por pantalla ──
  {
    id: 'e1', bloque: 'tu-forma',
    texto: 'Cuando algo sale mal, lo primero que haces es…',
    opciones: [
      { id: 'a', texto: 'Revisar qué falló y corregirlo ya', tipos: [1, 6] },
      { id: 'b', texto: 'Ver quién necesita ayuda', tipos: [2, 9] },
      { id: 'c', texto: 'Buscar la salida más rápida', tipos: [3, 7, 8] },
      { id: 'd', texto: 'Quedarme pensando qué significa', tipos: [4, 5] },
    ],
  },
  {
    id: 'e2', bloque: 'tu-forma',
    texto: 'Lo que más te cuesta es…',
    opciones: [
      { id: 'a', texto: 'Dejar algo sin que quede perfecto', tipos: [1, 3] },
      { id: 'b', texto: 'Pedir lo que necesito', tipos: [2, 9] },
      { id: 'c', texto: 'Mostrarme y ser visto', tipos: [4, 5] },
      { id: 'd', texto: 'Soltar el control o decidir sin certeza', tipos: [6, 8, 7] },
    ],
  },
  {
    id: 'e3', bloque: 'tu-forma',
    texto: '¿Qué te mueve más a la acción?',
    opciones: [
      { id: 'a', texto: 'Hacer lo correcto', tipos: [1, 6] },
      { id: 'b', texto: 'Ser necesario para alguien', tipos: [2, 9] },
      { id: 'c', texto: 'Lograr y que se note', tipos: [3, 8] },
      { id: 'd', texto: 'Entender a fondo o vivir algo auténtico', tipos: [4, 5, 7] },
    ],
  },
  // ── Tu freno ──
  {
    id: 'freno', bloque: 'tu-freno',
    texto: '¿Qué te frena más hoy?',
    opciones: [
      { id: 'tiempo', texto: 'No me da el tiempo' },
      { id: 'cobrar', texto: 'Cobrar lo que valgo' },
      { id: 'mostrarse', texto: 'Mostrarme y comunicar' },
      { id: 'orden', texto: 'No sé por dónde empezar' },
      { id: 'miedo', texto: 'El miedo a equivocarme' },
    ],
  },
  {
    id: 'apoyo', bloque: 'tu-freno',
    texto: '¿Cómo prefieres que te acompañen?',
    opciones: [
      { id: 'firme', texto: 'Firme: que me empuje' },
      { id: 'suave', texto: 'Suave: paso a paso, sin presión' },
      { id: 'datos', texto: 'Con datos y ejemplos concretos' },
      { id: 'juego', texto: 'Como un juego, con retos' },
    ],
  },
  // ── Tu meta: el objetivo, editable, con números ──
  {
    id: 'meta', bloque: 'tu-meta',
    texto: '¿Qué objetivo mensual quieres alcanzar en 90 días?',
    ayuda: 'Es un objetivo, no una promesa. Lo ves con los números detrás.',
    opciones: [
      { id: '1500', texto: '1.500 USD por mes' },
      { id: '3000', texto: '3.000 USD por mes' },
      { id: '5000', texto: '5.000 USD por mes' },
      { id: '10000', texto: '10.000 USD por mes' },
    ],
  },
];

export const TOTAL_PREGUNTAS = PREGUNTAS.length;

export type Respuestas = Record<string, string>;

const CLAVE = 'tcd_perfil_decisiones_v1';

export function leerPerfil(): Respuestas {
  try { return JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Respuestas; } catch { return {}; }
}

export function guardarPerfil(r: Respuestas): void {
  try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* sin espacio: no se pierde nada crítico */ }
}

/** Los dos tipos de eneagrama con más pistas. Vacío si no contestó las tres. */
export function pistaDeEneagrama(r: Respuestas): number[] {
  const p: Record<number, number> = {};
  for (const q of PREGUNTAS.filter((x) => x.id.startsWith('e'))) {
    const op = q.opciones.find((o) => o.id === r[q.id]);
    for (const t of op?.tipos ?? []) p[t] = (p[t] ?? 0) + 1;
  }
  return Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => Number(t));
}

/** Las horas totales que pide el método en 12 semanas (el cálculo de la app). */
export const HORAS_DEL_METODO = 56;

export interface NumerosDelObjetivo {
  horasPorSemana: number;
  semanasNecesarias: number;
  /** Cuántas personas por mes hacen falta para llegar a la meta con su valor. */
  clientesPorMes: number | null;
  meta: number;
  /** ¿Entra en 90 días (12-13 semanas) con su tiempo? */
  entraEn90: boolean;
}

export function numerosDelObjetivo(r: Respuestas): NumerosDelObjetivo | null {
  const h = Number(r.horas);
  const meta = Number(r.meta);
  if (!h || !meta) return null;
  const valor = Number(r.valor);
  const semanas = Math.ceil(HORAS_DEL_METODO / h);
  return {
    horasPorSemana: h,
    semanasNecesarias: semanas,
    clientesPorMes: valor ? Math.ceil(meta / valor) : null,
    meta,
    entraEn90: semanas <= 13,
  };
}

const TEXTO = (id: string, r: Respuestas) =>
  PREGUNTAS.find((q) => q.id === id)?.opciones.find((o) => o.id === r[id])?.texto;

/**
 * El bloque que se agrega al prompt del Mentor y de los entrenadores:
 * cómo hablarle y qué cuidar. Vacío si no hizo el perfil.
 */
export function bloqueDePerfil(r: Respuestas = leerPerfil()): string {
  if (!r.horas) return '';
  const l: string[] = ['PERFIL QUE LA PERSONA ELIGIÓ AL ENTRAR (úsalo para hablarle mejor, no lo recites):'];
  const add = (et: string, id: string) => { const t = TEXTO(id, r); if (t) l.push(`- ${et}: ${t}`); };
  add('Tiempo por semana', 'horas'); add('Tecnología', 'tecnologia'); add('Frente a la IA', 'ia');
  add('Mejor momento del día', 'momento'); add('Etapa', 'etapa'); add('Valor por sesión', 'valor');
  add('Cómo la encuentran', 'llegan'); add('Freno principal', 'freno'); add('Acompañamiento que prefiere', 'apoyo');
  const pista = pistaDeEneagrama(r);
  if (pista.length) l.push(`- Pista de eneagrama (hipótesis, no diagnóstico; el test del día 3 manda): tipos ${pista.join(' o ')}`);
  const n = numerosDelObjetivo(r);
  if (n) l.push(`- Objetivo elegido: ${n.meta} USD/mes en 90 días (objetivo, no promesa), con ${n.horasPorSemana} h por semana.`);
  if (r.tecnologia === 'poco' || r.ia === 'miedo') l.push('- Cuida: lenguaje simple, un paso por vez, sin jerga técnica; explica qué hace la IA y que no reemplaza a lo humano.');
  if (r.apoyo === 'firme') l.push('- Tono: directo y firme.'); else if (r.apoyo === 'suave') l.push('- Tono: cálido, sin presión.');
  else if (r.apoyo === 'datos') l.push('- Tono: con datos y ejemplos concretos.'); else if (r.apoyo === 'juego') l.push('- Tono: lúdico, con retos cortos.');
  return l.join('\n');
}
