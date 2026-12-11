/**
 * MIS NEGOCIOS — las carpetas de «Mis pizarras», dentro del Admin.
 *
 * 11 dic 2026 (TCD): el Admin tiene que estar «a la altura de todo el
 * negocio». El orden que TCD ya usa afuera de la app es «Mis pizarras»: una
 * carpeta por negocio (los propios, los socios y cada cliente) con la oferta,
 * el embudo, el avatar, los números y solo los links vigentes. Esta es la
 * misma estructura, para que desde la app se llegue a todo y el número vivo
 * de cada negocio salga de la base y no de un texto escrito a mano.
 *
 * Los links son pizarras de Claude privadas de TCD: solo se abren con su
 * cuenta. Por eso esta pantalla es solo para el dueño.
 *
 * Para sumar o cambiar una carpeta se edita esta lista. Las cifras fijas
 * («USD 3.000 · 6.000») son las que dice cada pizarra; las que cambian solas
 * las calcula la pantalla.
 */

const A = 'https://claude.ai/artifact/';

export interface Pizarra { titulo: string; url: string }

export interface Carpeta {
  id: string;
  nombre: string;
  /** Qué vende, en una línea. */
  negocio: string;
  color: string;
  /** La carpeta en «Mis pizarras». */
  url: string;
  cifra: string;
  cifraNota: string;
  grupo: 'mio' | 'socio' | 'cliente';
  /** Las pizarras vigentes que conviene tener a un toque. */
  vigentes?: Pizarra[];
}

export const MIS_PIZARRAS = A + 'EhhCNby9uNeTGCNxh9zgkY';
export const TABLERO_EN_VIVO = A + '9BGJFmmaQjbKA649jdH43d';
export const DIRECTIVAS = A + 'XTHcjL66hvsytbt7QdAPGF';

export const CARPETAS: Carpeta[] = [
  {
    id: 'tcd', grupo: 'mio', nombre: 'Tu Clínica Digital', color: '#1C3345',
    negocio: '5 sistemas en 90 días para quien atiende uno a uno',
    url: A + '7xvL6fVi9ox7wXmYFe2r9u', cifra: 'USD 3.000 · 6.000', cifraNota: 'mentoría e instalación',
    vigentes: [
      { titulo: 'Pizarra del negocio', url: A + '43vmJqoNpCQyYed6jUM5nA' },
      { titulo: 'Mapa total de embudos y Meta Ads', url: A + 'J8RDjdmq81iLKUtXLjshg6' },
      { titulo: 'Las dos ofertas: profesionales y centros', url: A + 'Hmzxpp7HuRqbASJKcKBRHS' },
      { titulo: 'Tablero campaña ENERO / CENTRO', url: A + '7NbMMGpUjknsBhBP5LqqTp' },
    ],
  },
  {
    id: 'libres', grupo: 'mio', nombre: 'Colección Libres', color: '#1B4A66',
    negocio: '8 libros, app de 90 días, guía con IA y comunidad',
    url: A + 'FMuwxeNJ1WeCMKYd17uABE', cifra: 'USD 47', cifraNota: 'en Navidad, después 97',
    vigentes: [
      { titulo: 'Mapa completo de la Colección', url: A + 'PMuUHVkZvXBLaikuE5Mnj2' },
      { titulo: 'Board directivo', url: A + 'GcReXiD6ofsQaiRsSfmTFJ' },
      { titulo: 'Mapa maestro y camino del lector', url: A + 'DRSn7PQ9K5ZESqAw6TKThi' },
      { titulo: 'Plan maestro de contenidos (9 dic – 6 ene)', url: A + 'QVQ2d6ri5ssZhuHhbLwRtJ' },
      { titulo: 'App · 41 jornadas y metas propias', url: A + 'UybeyYch1SjvM8bSo1i6cJ' },
    ],
  },
  {
    id: 'javo', grupo: 'mio', nombre: 'Marca Javo Katz', color: '#5B4A7A',
    negocio: 'La cuenta personal y el territorio de la marca',
    url: A + 'AG5mWJbA6sUT9AUxFoMJij', cifra: '—', cifraNota: 'marca personal',
    vigentes: [
      { titulo: 'Mapa de mi universo', url: A + 'AG5mWJbA6sUT9AUxFoMJij' },
      { titulo: 'Manual de marca', url: A + '6WcD8eWEWWsgQ6bbFuZeZY' },
      { titulo: 'Sistema operativo', url: A + 'WZGaugaPcGHWUY9oACLtqF' },
    ],
  },
  {
    id: 'ep', grupo: 'socio', nombre: 'Ailu · Experiencias Patagónicas', color: '#5E1B30',
    negocio: 'Retiros producidos en Bariloche',
    url: A + 'L8sEDQj456M6AP8H3wxuss', cifra: 'USD 1.500', cifraNota: 'honorarios, desde',
  },
  { id: 'doris', grupo: 'cliente', nombre: 'Doris Bautista', color: '#7A3B5C', negocio: 'Método V.O.Z.',
    url: A + '1aec5JsM7xuaX7LSJp4sdy', cifra: 'USD 2.500', cifraNota: 'programa de 90 días' },
  { id: 'sharyll', grupo: 'cliente', nombre: 'Sharyll Klatic', color: '#2F4858', negocio: 'El Punto Ciego',
    url: A + '3LiBbrQBzWdnBiK5Qfcu2S', cifra: '10 ventas', cifraNota: 'meta al 15 de abril' },
  { id: 'arelis', grupo: 'cliente', nombre: 'Arelis Marimón', color: '#8A4F3A', negocio: 'Volver a elegir',
    url: A + '5q7gpt5euUZAzvfzeSrCNv', cifra: 'USD 1.000', cifraNota: '12 semanas' },
  { id: 'ani', grupo: 'cliente', nombre: 'Ani Martínez', color: '#3E5C82', negocio: 'Vuelve a dormir en doce semanas',
    url: A + 'AQgURUJpXUAhwjHqGQ86Bo', cifra: '7 cupos', cifraNota: 'en 2026' },
  { id: 'marialaura', grupo: 'cliente', nombre: 'María Laura Rodríguez', color: '#6B4E2E', negocio: 'Método LIDERA',
    url: A + '2PMhuXBzrpJVy2Cpsvgp6B', cifra: '10 clientas', cifraNota: 'meta al 31 de marzo' },
  { id: 'kensho', grupo: 'cliente', nombre: 'Roberto · KENSHO', color: '#1F6E6E', negocio: 'KENSHO Senior',
    url: A + 'DjxqcHcUXpu8ArhrWua8NW', cifra: '6 ventas', cifraNota: 'octubre y noviembre' },
];
