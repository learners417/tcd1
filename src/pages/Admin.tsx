import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import CustomSelect from '../components/CustomSelect';
import TasksPipeline from '../components/admin/TasksPipeline';
import MigrationWizard from '../components/admin/MigrationWizard';
import { loQueAbre } from '../lib/queAbreCadaOferta';
import { ofertaReservada } from '../lib/laOfertaQueSigue';
import AdnPermisosControl from '../components/admin/AdnPermisosControl';
import { calcularCinturon, cinturonDesdeProgreso } from '../lib/cinturones';
import { notificarMensajeAdmin } from '../lib/notifications';
import CintaCinturon from '../components/CintaCinturon';
import { calcularRachaDesdeFechas } from '../lib/racha';
import { diaDelPrograma, semanaDelPrograma, diasHabilesDeAtraso } from '../lib/diaPrograma';
import BarraDelAdmin from '../components/admin/BarraDelAdmin';
import NotificationBell from '../components/NotificationBell';
import InformeDeIdentidad from '../components/admin/InformeDeIdentidad';
import AdminClienteADN from '../components/admin/AdminClienteADN';
import PreactivacionMatriz from '../components/admin/PreactivacionMatriz';
import TableroPlata from '../components/admin/TableroPlata';
import PanelMotorIA from '../components/admin/PanelMotorIA';
import Supervision from '../components/admin/Supervision';
import SalaDeMando from '../components/admin/SalaDeMando';
import TableroEmbudo from '../components/admin/TableroEmbudo';
import MisNegocios from '../components/admin/MisNegocios';
import LaColeccion from '../components/admin/LaColeccion';
import LoNuevo from '../components/admin/LoNuevo';
import MasDelAdmin from '../components/admin/MasDelAdmin';
import { ESCALONES, escalonDe } from '../lib/laColeccion';
import TableroClientes from '../components/admin/TableroClientes';
import { rolDe, ROLES } from '../lib/roles';
import MiRol from '../components/admin/MiRol';
import CargarSesion from '../components/admin/CargarSesion';
import LaSemana from '../components/admin/LaSemana';
import LaCasa from '../components/admin/LaCasa';
import ListaDeHoy from '../components/admin/ListaDeHoy';
import SeguimientoDeTodos from '../components/admin/SeguimientoDeTodos';
import ReportesYGrupales from '../components/admin/ReportesYGrupales';
import HabilitarMigraciones from '../components/admin/HabilitarMigraciones';
import BandejaSoporte from '../components/admin/BandejaSoporte';
import type { AperturaDeTarea } from '../lib/cerebro';
import ServicioDelCliente from '../components/admin/ServicioDelCliente';
import { cuantosEsperan, comoSeLee, subirArchivo, TOPE_ARCHIVO } from '../lib/soporteDatos';
import MontajeDelCliente from '../components/admin/MontajeDelCliente';
import BibliotecaDelCliente from '../components/admin/BibliotecaDelCliente';
import AcompanamientoDelCliente from '../components/admin/AcompanamientoDelCliente';
import { sesionesDeVarios } from '../lib/sesionesDatos';
import { cuantasDioEstaSemana, type Sesion } from '../lib/sesionesHumanas';
import { copiar } from '../lib/copiar';
import CargarSesionHumana from '../components/admin/CargarSesionHumana';
import LoQueLlegoDeFathom from '../components/admin/LoQueLlegoDeFathom';
import type { TranscripcionRecibida } from '../lib/transcripcionesRecibidas';
import { TICKETS, type Ticket } from '../lib/cuadroTickets';
import { cierreDeLaVentana, accesoDelPerfil, estadoDeAcceso, type TipoDeAcceso } from '../lib/ventanaDeAcceso';
import ColaDeEvidencias from '../components/admin/ColaDeEvidencias';
import { habilitarMigracion } from '../lib/migracionDatos';
import {
  veredictosDelCliente, decidirEvidencia, lecturaDelVeredicto, type Veredicto,
} from '../lib/veredictoEvidencia';
import { jornadasRecientes } from '../lib/jornadaStorage';
import { comparativaSemana, rachasDeTodos } from '../lib/mesaPlataStorage';
import { armarCola, type ItemCola } from '../lib/colaExcepciones';
import { repartirLaCola, type ResultadoDeLaPasada } from '../lib/avisosStorage';
import type { PlanComercial } from '../lib/planes';
import { accesoHasta, cuantoDura } from '../lib/laVentanaDeAcceso';
import type { Jornada as JornadaTipo } from '../lib/jornada';
import {
  Users, Send, ChevronRight, X, Plus, Loader2,
  Stethoscope, CheckCircle2, Circle, LogOut,
  MessageSquare, BookOpen, BarChart2, Calendar,
  TrendingUp, TrendingDown, Sparkles, Bot,
  Hash, Trophy, Lock, Shield,
  CheckCheck, AlertTriangle, Image, Mic, Settings, Camera,
  Video, Trash2, Youtube, Play, ChevronDown, FileText,
  Globe, Flame, Star, DollarSign, Pencil,
  Sprout, Target, Sunrise, UserCircle, Lightbulb, Triangle, LayoutGrid, Compass, CalendarDays,
  Cog, Building2, Megaphone, Phone, Handshake, Palette, BarChart3,
  Search, UsersRound, Check, ClipboardList, Menu, ClipboardCheck, Cpu,
  Mail, KeyRound, Fingerprint, ChevronLeft, Rocket , Timer, Paperclip } from 'lucide-react';

const ADMIN_PILAR_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sprout, BookOpen, Target, Sunrise, UserCircle, Lightbulb, Triangle, Cog,
  Building2, Megaphone, Phone, Handshake, Palette, BarChart3,
};
import { supabase, type Profile, type ProfileV2, type Mensaje, type AdminNote, type UserStatus, type PilarId, isSupabaseReady, PILAR_ORDER, fetchProfileV2, db } from '../lib/supabase';
import { STAGE_COLORS, SEMAFORO_BG } from '../lib/teamColors';
import { SEED_ROADMAP_V3, SEED_ROADMAP_V2 } from '../lib/roadmapSeed';
import { generateText } from '../lib/aiProvider';
import { usePersistedState } from '../lib/usePersistedState';
import { TAREAS_TAGS } from '../lib/diarioCalcs';
import { calcularEmbudoV3KPIs, postsTotales } from '../lib/funnelCalcs';
import { toast } from 'sonner';
import { createClient } from '@supabase/supabase-js';
import Campanas from './Campanas';
import CreativosView from '../components/campanas/CreativosView';
import Markdown from 'react-markdown';
import TableroGrabacion from '../components/admin/TableroGrabacion';
import { claveDelDia } from '../lib/roadmapSeed';
import { filaDe, semaforoDe } from '../lib/semaforo';
import { ultimosIngresos } from '../lib/activity';
import SemaforoClientes from '../components/admin/SemaforoClientes';
import SinSoportePanel from '../components/admin/SinSoportePanel';
import NumerosDelCliente from '../components/admin/NumerosDelCliente';
import { numerosDeVarios } from '../lib/numerosDatos';
import type { SemanaDeNumeros } from '../lib/numerosDelCliente';
import { sinSoporteHoy, hoyISO, type VentanaSinSoporte } from '../lib/ventanaSinSoporte';
import { cargarVentanas } from '../lib/ventanasDatos';
import HechoAfueraPanel from '../components/admin/HechoAfueraPanel';
import { jornadasAbiertas } from '../lib/semaforo';
import { hechasAfuera } from '../lib/hechoAfuera';

// ─── TIPOS Y CONSTANTES ─────────────────────────────────────────────────────────

type AdminRol = 'owner' | 'manager' | 'staff';
type MainTab = 'clientes' | 'pipeline' | 'mensajes' | 'metricas' | 'videos' | 'equipo' | 'campanas' | 'creativos' | 'tareas' | 'motor' | 'hoy' | 'supervision' | 'sala' | 'mirol' | 'sesiones' | 'semana' | 'casa' | 'embudo' | 'numeros' | 'negocios' | 'libres' | 'mas';
type DetalleTab = 'resumen' | 'diario' | 'evidencias' | 'mentor' | 'sesiones' | 'metricas' | 'mensajes' | 'notas' | 'adn';
type MensajesChannel = 'comunidad' | 'victorias' | 'consultas' | 'privados';

interface AdminProps {
  adminProfile: Profile;
  onSignOut: () => void;
}

interface ClienteConEstado extends Profile {
  dia_programa: number;
  semana_programa: number;
  semaforo: 'verde' | 'amarillo' | 'rojo' | 'gris';
  tareas_completadas: number;
  tareas_total: number;
  tareas_por_pilar: Record<number, number>;
  ultima_entrada_diario?: string;
  racha_diario: number;
  ventas_count: number;
  estado_garantia: 'en_camino' | 'en_riesgo' | 'activada';
  cinturon: { emoji: string; nombre: string; orden: number; metafora: string; color: string; punta: string | null };
  dias_atraso: number;
  progreso_porcentaje: number;
  quema_hecha: boolean;
  traba_sesion: { titulo: string; dias: number } | null;
  dias_sin_sesion: number | null;
  /** Lo que ya cerró, para el semáforo. */
  completadas: Set<string>;
  /** La última vez que abrió la app. */
  ultimo_ingreso: string | null;
}

interface AdminVideo {
  id: string;
  grupo?: string;
  pilar_id?: PilarId;
  titulo: string;
  descripcion: string;
  youtubeUrl: string;
  duracion?: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  ONBOARDING: { label: 'Onboarding', color: 'text-cream/65',  bg: 'bg-cream/5',  border: 'border-cream/10' },
  ACTIVE:     { label: 'Activo',     color: 'text-success',      bg: 'bg-success/10', border: 'border-success/20' },
  PAUSED:     { label: 'Pausado',    color: 'text-gold',      bg: 'bg-gold/10', border: 'border-gold/20' },
  COMPLETED:  { label: 'Completado', color: 'text-success',      bg: 'bg-success/10', border: 'border-success/20' },
  CHURNED:    { label: 'Inactivo',   color: 'text-danger',      bg: 'bg-danger/10', border: 'border-danger/20' },
};

const STATUS_BADGE_COLOR: Record<string, string> = {
  // Tonos oscuros: el verde y el blanco de antes no se leían sobre el papel.
  ACTIVE:     '#2E6B4F',
  PAUSED:     '#8A6420',
  ONBOARDING: '#5C6670',
  CHURNED:    '#9C3626',
  COMPLETED:  '#2E6B4F',
};

const SEMAFORO_CONFIG = {
  verde:    { class: 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.4)]', label: 'En ritmo',        text: 'text-success' },
  amarillo: { class: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]', label: 'Atención',   text: 'text-gold' },
  rojo:     { class: 'bg-danger shadow-[0_0_8px_rgba(239,68,68,0.4)]',  label: 'Necesita ayuda',  text: 'text-danger' },
  gris:     { class: 'bg-gray-600',                                         label: 'Sin datos',       text: 'text-cream/75' },
};

// Build pilar options from SEED_ROADMAP_V3
const PILAR_OPTIONS: { id: PilarId; label: string }[] = SEED_ROADMAP_V3.map(p => ({
  id: p.id,
  label: `${p.id} — ${p.titulo}`,
}));

const PIPELINE_STAGES: { label: string; sub: string; maxDay: number; fase: number; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }[] = [
  { label: 'Onboarding',                sub: 'Día 1',      maxDay: 1,  fase: 0, icon: UserCircle },
  { label: 'F1 · Sanar el Dinero',      sub: 'Días 2–9',   maxDay: 9,  fase: 1, icon: Fingerprint },
  { label: 'F2 · Método y Oferta',      sub: 'Días 10–18', maxDay: 18, fase: 2, icon: Search },
  { label: 'F3 · Sistema Encendido',    sub: 'Días 19–33', maxDay: 33, fase: 3, icon: Sparkles },
  /* «Escalar» es palabra prohibida de la casa, y era la última que quedaba
     escrita en una pantalla —esta, que mira Javo todos los días—. El
     reemplazo sale de sus propios libros: crecer es lo que el programa
     promete. Medido el 15 de noviembre: era la única. */
  { label: 'F4 · Vender y crecer',      sub: 'Días 34–90', maxDay: 90, fase: 4, icon: Rocket },
];

function getFaseFromProgress(tareas_completadas: number): number {
  const pilarId = derivePilarFromProgress(tareas_completadas);
  const pilar = SEED_ROADMAP_V3.find(p => p.id === pilarId);
  return pilar?.fase ?? 0;
}

function getYoutubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

const PILAR_TO_GRUPO: Record<string, string> = {
  P0: 'A', P1: 'A', P2: 'A', P3: 'B', P4: 'B',
  P5: 'C', P6: 'C', P7: 'D', P8: 'D',
  P9A: 'E', P9B: 'E', P9C: 'E', P10: 'E', P11: 'E',
};

function calcDias(fecha_inicio: string): { dia: number; semana: number } {
  return { dia: diaDelPrograma(fecha_inicio) ?? 1, semana: semanaDelPrograma(fecha_inicio, 12) };
}

function derivePilarFromProgress(tareas_completadas: number): PilarId {
  let acum = 0;
  for (const pilar of SEED_ROADMAP_V3) {
    acum += pilar.metas.length;
    if (acum > tareas_completadas) return pilar.id;
  }
  return 'P11';
}

// ─── COMPONENTE CHAT GLOBAL ADMIN ────────────────────────────────────────────────

/*
 * ACÁ VIVÍA GlobalChat — 173 líneas que ninguna pantalla dibujaba.
 *
 * Era el chat de los canales de comunidad. Cuando esos canales se
 * recortaron, la lista quedó con un solo elemento («Privados») y la
 * condición que lo montaba —`mensajesChannel !== 'privados'`— pasó a ser
 * imposible. Siguió compilando y nadie lo notó.
 *
 * Lo único que tenía y no estaba en otro lado era la subida de archivos.
 * Eso se rescató: el equipo ahora adjunta desde el chat real del cliente,
 * con la misma pieza que usa el cliente para mandar su captura.
 */

// ─── COMPONENTE PRINCIPAL ───────────────────────────────────────────────────────

export default function Admin({ adminProfile, onSignOut }: AdminProps) {
  const adminRol: AdminRol = (adminProfile as any).admin_rol ?? 'owner';


  /**
   * El ROL, no el permiso. Decide qué ve, en qué orden, y qué no le toca.
   * Los tres nombres viejos siguen en la base y se traducen acá.
   */
  const rol = rolDe((adminProfile as any).admin_rol);
  const defRol = ROLES[rol];
  const VALID_MAIN_TABS: MainTab[] = ['clientes', 'pipeline', 'mensajes', 'metricas', 'videos', 'equipo', 'campanas', 'creativos', 'tareas', 'motor', 'hoy', 'supervision', 'sala', 'mirol', 'sesiones', 'semana', 'casa', 'embudo', 'numeros', 'negocios', 'libres', 'mas'];
  const [mainTab, setMainTab] = usePersistedState<MainTab>(
    'tcd_admin_main_tab',
    'clientes',
    { validate: (v) => VALID_MAIN_TABS.includes(v) },
  );
  // Las tabs de dueño no pueden dejar a un manager mirando una pantalla vacía:
  // el título se dibuja igual pero el cuerpo está detrás de una guarda de rol.
  // Pasa cuando la tab quedó guardada de una sesión anterior o llegó por URL.
  const TABS_SOLO_DUENO: MainTab[] = ['equipo', 'motor', 'sala', 'embudo', 'negocios', 'libres'];
  useEffect(() => {
    if (adminRol !== 'owner' && adminRol && TABS_SOLO_DUENO.includes(mainTab)) {
      setMainTab('clientes');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminRol, mainTab]);

  // ID de tarea pendiente de abrir vía notificación. Se setea desde el
  // handler de NotificationBell y se limpia cuando TasksPipeline abre el modal.
  const [pendingTareaId, setPendingTareaId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('admin_sidebar_collapsed') === '1';
  });
  useEffect(() => {
    try { localStorage.setItem('admin_sidebar_collapsed', sidebarCollapsed ? '1' : '0'); } catch { /* ignore */ }
  }, [sidebarCollapsed]);
  const [channelUnread, setChannelUnread] = useState<Record<string, number>>({});

  // Clientes
  const [clientes, setClientes] = useState<ClienteConEstado[]>([]);
  const [marcadasAfuera, setMarcadasAfuera] = useState<Set<string>>(new Set());
  const [pausas, setPausas] = useState<VentanaSinSoporte[]>([]);
  const [numerosPorCliente, setNumerosPorCliente] = useState<Record<string, SemanaDeNumeros[]>>({});
  /** Las sesiones de cada uno: el semáforo marca a quien dejó de recibirlas. */
  const [sesionesPorCliente, setSesionesPorCliente] = useState<Record<string, Sesion[]>>({});
  useEffect(() => { void cargarVentanas().then(setPausas); }, []);
  const [loading, setLoading] = useState(true);
  const [selectedCliente, setSelectedCliente] = useState<ClienteConEstado | null>(null);

  /**
   * Lleva a donde se resuelve la tarea.
   *
   * El cerebro declara QUÉ hay que abrir; esta función sabe CÓMO. Así el día
   * que una pantalla cambia de nombre, se corrige acá y no en veinte lugares.
   */
  const abrirDestino = (a: AperturaDeTarea) => {
    if (a.clienteId) {
      const c = clientes.find((x) => x.id === a.clienteId);
      if (c) setSelectedCliente(c as never);
    }
    switch (a.tab) {
      case 'mensajes':  setMainTab('mensajes'); break;
      case 'campanas':  setMainTab('campanas'); break;
      case 'creador':   setMainTab('creativos'); break;
      case 'clientes':
        // Los números van a «De un vistazo», que los muestra y además tiene
        // su barra de pestañas. La Mesa de plata era la única pantalla a la
        // que se llegaba por accidente y de la que no se podía volver.
        setMainTab(a.seccion === 'numeros' ? 'supervision' : 'clientes');
        break;
      default: setMainTab('hoy');
    }
  };
  const VALID_DETALLE_TABS: DetalleTab[] = ['resumen', 'diario', 'evidencias', 'mentor', 'sesiones', 'metricas', 'mensajes', 'notas', 'adn'];
  const [empujonListo, setEmpujonListo] = useState<string | null>(null);
  const [detalleSesiones, setDetalleSesiones] = useState<Array<Record<string, unknown>>>([]);
  const [detalleTab, setDetalleTab] = usePersistedState<DetalleTab>(
    'tcd_admin_detalle_tab',
    'resumen',
    { validate: (v) => VALID_DETALLE_TABS.includes(v) },
  );
  const [showNuevoCliente, setShowNuevoCliente] = useState(false);
  const [showMigrationWizard, setShowMigrationWizard] = useState(false);
  // ── Evidencias del cliente (F-Admin: el visor) ──
  const [convsCliente, setConvsCliente] = useState<{ agente: string; mensajes: { role: string; content: string; timestamp?: string }[] }[]>([]);
  const [convsLoading, setConvsLoading] = useState(false);
  const cargarConversaciones = useCallback(async (clienteId: string) => {
    if (!supabase) return;
    setConvsLoading(true);
    try {
      const [agRes, coRes] = await Promise.all([
        db().from('agent_conversations').select('agent_id, messages, last_message_at').eq('user_id', clienteId)
        .order('last_message_at', { ascending: false }),
        db().from('coach_conversations').select('*').eq('user_id', clienteId).limit(1),
      ]);
      // El Mentor (coach_conversations) + los 8 entrenadores (agent_conversations), juntos.
      const coachRow = (coRes.data ?? [])[0] as { messages?: unknown; updated_at?: string } | undefined;
      const data = [
        ...(coachRow ? [{ agent_id: 'mentor', messages: coachRow.messages ?? [], last_message_at: coachRow.updated_at ?? null }] : []),
        ...(agRes.data ?? []),
      ];
      const NOMBRES: Record<string, string> = { coach: 'Mentor IA', diego: 'Diego (método)', sofi: 'Sofi (sistemas)', vera: 'Vera (oferta)', mateo: 'Mateo (contenido)', caro: 'Caro (grabación)', bruno: 'Bruno (WhatsApp)', lucas: 'Lucas (ventas)', ramiro: 'Ramiro (métricas)' };
      setConvsCliente((data ?? []).map((r: { agent_id: string; messages: unknown }) => ({
        agente: NOMBRES[r.agent_id] ?? r.agent_id,
        mensajes: ((r.messages ?? []) as { role: string; content: string; timestamp?: string }[]).filter((m) => m.role !== 'system'),
      })));
    } finally {
      setConvsLoading(false);
    }
  }, []);
  const [evidenciasCliente, setEvidenciasCliente] = useState<{ meta: string; archivos: { name: string; path: string }[] }[]>([]);
  const [evidenciasLoading, setEvidenciasLoading] = useState(false);
  const [veredictosCliente, setVeredictosCliente] = useState<Map<string, Veredicto>>(new Map());
  /** El archivo cuyo rechazo se está escribiendo, en la ficha. */
  const [rechazoEnFicha, setRechazoEnFicha] = useState<{ archivo: string; meta: string; motivo: string } | null>(null);
  /**
   * LAS EVIDENCIAS DEL CLIENTE, CON SU VEREDICTO.
   *
   * Listaba los archivos y los abría: sin estado, sin motivo, sin botón. O
   * sea que la decisión de la IA —que ya existía— no se veía en ninguna
   * pantalla del equipo, y la que ella rechazaba no se podía revisar.
   */
  const cargarEvidenciasCliente = useCallback(async (clienteId: string) => {
    if (!supabase) return;
    setEvidenciasLoading(true);
    try {
      const base = `evidencias/${clienteId}`;
      const { data: carpetas } = await db().storage.from('task-attachments').list(base, { limit: 60 });
      const resultado: { meta: string; archivos: { name: string; path: string }[] }[] = [];
      for (const c of carpetas ?? []) {
        if (!c.name || c.name.startsWith('.')) continue;
        const { data: archivos } = await db().storage.from('task-attachments').list(`${base}/${c.name}`, { limit: 20 });
        const files = (archivos ?? []).filter((f) => f.name && !f.name.startsWith('.')).map((f) => ({ name: f.name, path: `${base}/${c.name}/${f.name}` }));
        if (files.length > 0) resultado.push({ meta: c.name.replace(/_/g, '.'), archivos: files });
      }
      setEvidenciasCliente(resultado);
      // El veredicto de cada archivo, en una consulta para todo el cliente.
      setVeredictosCliente(await veredictosDelCliente(clienteId));
    } finally {
      setEvidenciasLoading(false);
    }
  }, []);
  /** Decide sobre una evidencia desde la ficha, y el cliente recibe el aviso. */
  const decidirDesdeLaFicha = async (
    archivo: string, meta: string, estado: 'aprobada' | 'rechazada', motivo: string,
  ) => {
    if (!selectedCliente) return;
    const ok = await decidirEvidencia(archivo, estado, motivo, selectedCliente.id, meta);
    if (ok) setVeredictosCliente(await veredictosDelCliente(selectedCliente.id));
    else toast.error('Esa decisión no se guardó. Recarga la pantalla e intenta de nuevo.');
  };
  const abrirEvidencia = async (path: string) => {
    if (!supabase) return;
    const { data } = await db().storage.from('task-attachments').createSignedUrl(path, 3600);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank');
  };
  const [clientSearch, setClientSearch] = useState('');
  // Arranca en ACTIVE: los pausados e inactivos no deben inflar la cuenta.
  const [filtroStatus, setFiltroStatus] = useState<UserStatus | 'ALL'>('ALL');
  const [filtroPlan, setFiltroPlan] = useState<string>('ALL');

  // Campanas — cliente seleccionado
  /** Las jornadas del equipo y los números de la semana, para La Semana. */
  const [jornadasEquipo, setJornadasEquipo] = useState<JornadaTipo[]>([]);
  const [semanaClientes, setSemanaClientes] = useState<{
    vendieron: number; facturado: number;
    frenadas: Array<{ clienteId: string; nombre: string; cuello: string; semanasIgual: number; enRiesgo: number }>;
  }>({ vendieron: 0, facturado: 0, frenadas: [] });

  /**
   * LA COLA DEL DÍA.
   *
   * `armarCola` estaba escrita, probada y sin usar: doscientas cincuenta líneas
   * que ordenan el trabajo por dinero en riesgo y deciden qué resuelve la app
   * sola y qué necesita una persona. La pantalla de Hoy recibía `items={[]}`
   * fijo, así que la cabecera de la jornada decía siempre que no había nada y
   * la carga del rol medía cero.
   */
  const [cola, setCola] = useState<ItemCola[]>([]);

  /**
   * LO QUE LA APP HIZO SOLA CON ESA COLA.
   *
   * La cola se mostraba y no pasaba nada más: ni le salía un aviso al cliente,
   * ni quedaba una tarea para nadie. Ahora cada cosa termina en algún lado, y
   * este recuento es para poder decirlo: sin un número a la vista, el trabajo
   * que la app hace sola parece que no existe.
   */
  const [pasada, setPasada] = useState<ResultadoDeLaPasada | null>(null);

  /** Las sesiones que dio quien está mirando, en los últimos siete días. */
  const misSesionesDeLaSemana = useMemo(() => {
    const mias = Object.values(sesionesPorCliente).flat();
    return cuantasDioEstaSemana(
      mias, (adminProfile as { nombre?: string } | null)?.nombre, hoyISO(),
    );
  }, [sesionesPorCliente, adminProfile]);

  const [campanasClienteId, setCampanasClienteId] = usePersistedState<string | null>(
    'tcd_admin_campanas_cliente',
    null,
    { validate: (v) => v === null || typeof v === 'string' },
  );

  /*
   * La transcripción que entró sola por Fathom y se eligió para revisar.
   * NO se persiste: es el texto crudo de una conversación con un cliente y
   * no tiene por qué quedar en el navegador después de cerrar la pestaña.
   */
  const [fathomElegida, setFathomElegida] = useState<TranscripcionRecibida | null>(null);

  /**
   * Las jornadas del equipo, la comparativa de la semana y la cola del día.
   *
   * Se cargan cuando se abre Hoy o La Semana, no al entrar al Admin: son
   * consultas que no le sirven a nadie que esté mirando otra cosa.
   *
   * Las rachas se piden acá porque sin ellas la cola subestima el trabajo: un
   * cliente que viene fallando cinco semanas con `semanasIgual` en cero no
   * escala nunca a una persona, y queda esperando un aviso automático que ya
   * se le mandó cuatro veces.
   */
  useEffect(() => {
    // 'mirol' entra en la lista porque su barra de carga se mide con la cola:
    // sin esto, quien abre Mi rol directo ve su semana vacía.
    if (mainTab !== 'semana' && mainTab !== 'hoy' && mainTab !== 'mirol') return;
    let vivo = true;
    void (async () => {
      try {
        const ids = clientes.map((c) => c.id);
        const [js, comp, rachas] = await Promise.all([
          // 28 días, no 7: La Semana compara esta semana contra el promedio de
          // las anteriores, y con una sola semana cargada el promedio es null
          // y la columna de tendencia no puede mostrar nada nunca.
          jornadasRecientes(28),
          comparativaSemana(ids),
          rachasDeTodos(ids),
        ]);
        if (!vivo) return;
        setJornadasEquipo(js);
        const nombre = (id: string) => clientes.find((c) => c.id === id)?.nombre ?? 'Cliente';
        const planDe = (id: string): PlanComercial =>
          ((clientes.find((c) => c.id === id) as { plan_comercial?: string } | undefined)
            ?.plan_comercial as PlanComercial) ?? 'completo';

        const colaDeHoy = armarCola(comp.map((f) => ({
          ...f,
          nombre: nombre(f.clienteId),
          plan: planDe(f.clienteId),
          semanasIgual: rachas.get(f.clienteId) ?? 0,
        })));
        setCola(colaDeHoy);

        // Y acá la cola deja de ser una lista para mirar. Lo que ya se avisó
        // dos veces sin resultado, y lo que nunca fue para la app, quedan como
        // tarea de una persona. Los avisos al cliente NO salen de acá: los
        // manda el cron diario, y con los dos lados mandando el cliente
        // recibía el mismo aviso dos veces. Va después de pintar la cola a
        // propósito: la pantalla no espera al reparto para mostrarse.
        void repartirLaCola(colaDeHoy, (adminProfile as { id?: string }).id ?? '')
          .then((r) => { if (vivo) setPasada(r); })
          .catch(() => { /* la pantalla funciona igual; el aviso sale la próxima */ });

        setSemanaClientes({
          vendieron: comp.filter((f) => (f.ventas ?? 0) > 0).length,
          facturado: comp.reduce((t, f) => t + (f.facturado || 0), 0),
          frenadas: comp
            .filter((f) => f.sinCargar || (f.domino?.indicador?.brecha ?? 0) > 0.5)
            .map((f) => ({
              clienteId: f.clienteId,
              nombre: nombre(f.clienteId),
              cuello: f.domino?.titulo ?? 'Sin diagnóstico',
              semanasIgual: rachas.get(f.clienteId) ?? 0,
              enRiesgo: Math.round(f.facturado * Math.min(f.urgencia, 5)),
            })),
        });
      } catch { /* La Semana funciona igual con lo que haya */ }
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainTab, clientes.length]);
  const [campanasClientePerfil, setCampanasClientePerfil] = useState<ProfileV2 | null>(null);
  const [campanasPerfilLoading, setCampanasPerfilLoading] = useState(false);

  // Detalle state
  const [detalleTareas, setDetalleTareas] = useState<any[]>([]);
  const [detalleDiario, setDetalleDiario] = useState<any[]>([]);
  const [detalleMetricas, setDetalleMetricas] = useState<any[]>([]);
  const [detalleMensajes, setDetalleMensajes] = useState<Mensaje[]>([]);
  const [mensajeInput, setMensajeInput] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [detalleLoading, setDetalleLoading] = useState(false);
  const [iaRecomendacion, setIaRecomendacion] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Metricas globales
  const [metricasGlobales, setMetricasGlobales] = useState<any>(null);
  const [metricasLoading, setMetricasLoading] = useState(false);
  const [filtroMetricasId, setFiltroMetricasId] = useState<string | null>(null);
  const [metricasTareas, setMetricasTareas] = useState<any[]>([]);
  const [metricasTareasLoading, setMetricasTareasLoading] = useState(false);
  const [pilarExpandido, setPilarExpandido] = useState<Record<number, boolean>>({});
  const [satisfaccionGlobal, setSatisfaccionGlobal] = useState<number | null>(null);
  const [clienteRatings, setClienteRatings] = useState<{ pilar_numero: number; pilar_titulo?: string; rating: number; comentario?: string }[]>([]);
  const [ratingsResumen, setRatingsResumen] = useState<Record<string, number>>({});
  const [ratingsPorPilar, setRatingsPorPilar] = useState<{
    pilar_numero: number;
    pilar_titulo?: string;
    avg: number;
    count: number;
    distribucion: Record<1 | 2 | 3 | 4 | 5, number>;
    ratings: { usuario_id: string; rating: number; comentario?: string; created_at?: string }[];
  }[]>([]);
  const [pilarRatingExpandido, setPilarRatingExpandido] = useState<Record<number, boolean>>({});
  const [tareaModal, setTareaModal] = useState<{ meta: any; tareaData: any; output: string; clienteNombre: string } | null>(null);
  const [tareaResumen, setTareaResumen] = useState('');
  const [tareaResumenLoading, setTareaResumenLoading] = useState(false);

  // Formulario nuevo cliente
  const [nuevoForm, setNuevoForm] = useState({
    nombre: '', email: '', password: '', especialidad: '', plan: 'DWY' as 'DWY' | 'DFY' | 'IMPLEMENTACION',
    fecha_inicio: new Date().toISOString().split('T')[0],
    status: 'ONBOARDING' as UserStatus,
    // Qué le debe el equipo, y hasta cuándo tiene la app. Antes nada de esto
    // se podía cargar desde acá: había que ponerlo a mano en la base o por
    // script, y como nadie lo hacía, todos quedaban sin ventana de acceso.
    servicio: 'base' as Ticket,
    acceso: 'noventa' as TipoDeAcceso,
    /*
     * QUE TRAIGA SU TRABAJO, DESDE EL ALTA.
     *
     * La llave de la migración estaba solo en Hoy, en una lista aparte. O sea
     * que dar de alta a alguien que ya tiene su plan y su método hechos eran
     * dos pantallas y un viaje de vuelta por cada persona — y el que se
     * olvidaba del segundo paso le dejaba al cliente un Camino que le pide
     * cosas que ya tiene hechas afuera.
     *
     * Se decide acá, que es donde ya se sabe de quién se trata.
     */
    traeSuTrabajo: false,
  });
  const [creando, setCreando] = useState(false);

  // Notas internas
  const [detalleNotas, setDetalleNotas] = useState<AdminNote[]>([]);
  const [notaInput, setNotaInput] = useState('');
  const [notaLoading, setNotaLoading] = useState(false);

  // Status change
  const [statusCambiando, setStatusCambiando] = useState(false);

  // Mensajes unified
  const [mensajesChannel, setMensajesChannel] = useState<MensajesChannel>('privados');
  const [chatCliente, setChatCliente] = useState<ClienteConEstado | null>(null);
  const [chatMessages, setChatMessages] = useState<Mensaje[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatEnviando, setChatEnviando] = useState(false);
  /** Lo que el equipo le va a mandar al cliente con el próximo mensaje. */
  const [chatAdjunto, setChatAdjunto] = useState<File | null>(null);
  const chatArchivoRef = useRef<HTMLInputElement>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Videos admin
  const [adminVideos, setAdminVideos] = useState<AdminVideo[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [videoForm, setVideoForm] = useState<{ id?: string; pilar_id: PilarId | ''; titulo: string; descripcion: string; youtubeUrl: string; duracion: string }>({
    pilar_id: '', titulo: '', descripcion: '', youtubeUrl: '', duracion: ''
  });

  // Admin settings
  const [showAdminSettings, setShowAdminSettings] = useState(false);
  const [adminDraft, setAdminDraft] = useState({ nombre: adminProfile.nombre, cargo: adminProfile.especialidad || 'Director' });
  const [adminAvatar, setAdminAvatar] = useState<string>(() => localStorage.getItem(`tcd_admin_avatar_${adminProfile.id}`) || '');
  const [guardandoAdmin, setGuardandoAdmin] = useState(false);
  const adminAvatarInputRef = useRef<HTMLInputElement>(null);

  // Equipo
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [showAddTeamMember, setShowAddTeamMember] = useState(false);
  const [teamForm, setTeamForm] = useState({ nombre: '', email: '', password: '', admin_rol: 'manager' as AdminRol });
  const [creandoTeam, setCreandoTeam] = useState(false);

  // Eliminar cliente / miembro (owner only) — confirmacion + ejecucion
  const [clienteAEliminar, setClienteAEliminar] = useState<ClienteConEstado | null>(null);
  const [miembroAEliminar, setMiembroAEliminar] = useState<{ id: string; nombre: string; email: string } | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Manager checklist

  // ─── EFFECTS ──────────────────────────────────────────────────────────────────

  useEffect(() => { cargarClientes(); cargarRatingsResumen(); }, []);

  useEffect(() => {
    if (!campanasClienteId) { setCampanasClientePerfil(null); return; }
    let cancelled = false;
    setCampanasPerfilLoading(true);
    fetchProfileV2(campanasClienteId).then((p) => {
      if (!cancelled) { setCampanasClientePerfil(p); setCampanasPerfilLoading(false); }
    });
    return () => { cancelled = true; };
  }, [campanasClienteId]);

  useEffect(() => {
    if (mainTab === 'metricas' && !metricasGlobales) cargarMetricasGlobales();
    if (mainTab === 'metricas') { cargarSatisfaccionGlobal(); cargarRatingsResumen(); cargarRatingsPorPilar(); }
    if (mainTab === 'videos') cargarAdminVideos();
    if (mainTab === 'equipo' || mainTab === 'tareas') cargarEquipo();
    if (mainTab !== 'metricas') setFiltroMetricasId(null);
  }, [mainTab]);

  useEffect(() => {
    if (filtroMetricasId) {
      setPilarExpandido({});
      cargarTareasClienteMetricas(filtroMetricasId);
      cargarRatingsCliente(filtroMetricasId);
    } else {
      setMetricasTareas([]);
      setClienteRatings([]);
    }
  }, [filtroMetricasId]);

  /**
   * CUANDO UN CLIENTE ESCRIBE, EL EQUIPO SE ENTERA.
   *
   * Acá había un `.map()` sobre una lista vacía: quedó así cuando se recortaron
   * los canales de comunidad, y desde entonces no se suscribía a nada. Ninguna
   * notificación aparecía, y el contador de la pestaña nunca se encendía — sin
   * que nada fallara, porque recorrer una lista vacía no es un error.
   *
   * El soporte entrante son los mensajes privados sin destinatario: el cliente
   * le escribe al equipo, no a una persona.
   */
  useEffect(() => {
    if (!supabase) return;

    // Lo que ya estaba esperando antes de abrir la pantalla.
    void cuantosEsperan().then((n) => {
      setChannelUnread((prev) => ({ ...prev, soporte: n }));
    });

    const sub = db().channel('admin-soporte-entrante')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'mensajes', filter: 'canal=eq.privado' },
        async (payload) => {
          // Solo lo entrante: la respuesta del propio equipo lleva destinatario.
          if (payload.new.receptor_id) return;
          if (payload.new.emisor_id === adminProfile.id) return;

          const { data: m } = await supabase!.from('mensajes')
            .select('*, emisor:profiles!emisor_id(nombre, rol)')
            .eq('id', payload.new.id).single();

          const nombre = (m?.emisor as { nombre?: string } | undefined)?.nombre ?? 'Un cliente';
          const texto = (payload.new.contenido ?? '').slice(0, 60);
          const roto = payload.new.tipo === 'roto';

          toast(roto ? `${nombre} · algo no le funciona` : nombre, {
            description: texto || comoSeLee(payload.new.tipo_archivo),
            action: { label: 'Ver', onClick: () => { setMainTab('mensajes'); setMensajesChannel('privados'); } },
            icon: React.createElement(MessageSquare, { className: 'w-4 h-4 text-gold' }),
            duration: roto ? 12_000 : 6000,
          });

          setChannelUnread(prev => ({ ...prev, soporte: (prev.soporte ?? 0) + 1 }));
        }
      ).subscribe();

    return () => { if (supabase) supabase.removeChannel(sub); };
  }, [adminProfile.id]);

  // Entrar a Mensajes es haberlos visto.
  useEffect(() => {
    if (mainTab === 'mensajes') setChannelUnread(prev => ({ ...prev, soporte: 0 }));
  }, [mainTab]);

  // Realtime for privados DM
  useEffect(() => {
    if (!supabase || !chatCliente || mainTab !== 'mensajes' || mensajesChannel !== 'privados') return;
    const channel = supabase
      .channel(`admin-inbox-${chatCliente.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' },
        async (payload) => {
          if (!supabase) return;
          if (payload.new.emisor_id === adminProfile.id) return;
          const { data } = await db().from('mensajes').select('*, emisor:profiles!emisor_id(nombre, rol)').eq('id', payload.new.id).single();
          if (data && data.canal === 'privado' && (data.emisor_id === chatCliente.id || data.receptor_id === chatCliente.id)) {
            setChatMessages(prev => {
              if (prev.find(m => m.id === data.id)) return prev;
              return [...prev, data as Mensaje];
            });
          }
        }
      ).subscribe();
    return () => { db().removeChannel(channel); };
  }, [chatCliente, mainTab, mensajesChannel, adminProfile.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Realtime for client detail private messages
  useEffect(() => {
    if (!supabase || !selectedCliente || mainTab !== 'clientes') return;
    const channel = supabase
      .channel(`admin-private-${selectedCliente.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' },
        async (payload) => {
          if (payload.new.emisor_id === adminProfile.id) return;
          const { data } = await db().from('mensajes').select('*, emisor:profiles!emisor_id(nombre, rol)').eq('id', payload.new.id).single();
          if (data && data.canal === 'privado' && (data.emisor_id === selectedCliente.id || data.receptor_id === selectedCliente.id)) {
            setDetalleMensajes(prev => {
              if (prev.find(m => m.id === data.id)) return prev;
              return [...prev, data as Mensaje];
            });
          }
        }
      ).subscribe();
    return () => { db().removeChannel(channel); };
  }, [selectedCliente, mainTab, adminProfile.id]);

  useEffect(() => {
    if (selectedCliente && mainTab === 'clientes') cargarDetalleCliente(selectedCliente.id);
  }, [selectedCliente, detalleTab, mainTab]);

  // Las jornadas que ya se cerraron como hechas afuera, para mostrarlas tildadas.
  useEffect(() => {
    if (!selectedCliente || mainTab !== 'clientes') return;
    void hechasAfuera(selectedCliente.id).then((lista) => {
      setMarcadasAfuera(new Set(lista.map((j) => j.clave)));
    });
  }, [selectedCliente, mainTab]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [detalleMensajes]);

  // ─── DATA FUNCTIONS ───────────────────────────────────────────────────────────

  function extractOutputText(output: unknown): string {
    if (!output) return '';
    if (typeof output === 'string') {
      try {
        const parsed = JSON.parse(output);
        return extractOutputText(parsed);
      } catch { return output; }
    }
    if (typeof output === 'object') {
      const obj = output as Record<string, unknown>;
      for (const key of ['texto', 'resultado', 'output', 'content', 'respuesta', 'text']) {
        if (typeof obj[key] === 'string' && (obj[key] as string).length > 10) {
          return (obj[key] as string).replace(/\\n/g, '\n').replace(/\\t/g, '  ');
        }
      }
      const parts = Object.entries(obj)
        .filter(([, v]) => typeof v === 'string' && (v as string).length > 5)
        .map(([k, v]) => `**${k}:** ${(v as string).replace(/\\n/g, '\n')}`);
      return parts.join('\n\n');
    }
    return String(output);
  }

  async function abrirTareaModal(meta: any, tareaData: any, rawOutput: unknown, clienteNombre: string) {
    const outputText = extractOutputText(rawOutput);
    setTareaModal({ meta, tareaData, output: outputText, clienteNombre });
    setTareaResumen('');
    if (!outputText || outputText.length < 20) return;
    setTareaResumenLoading(true);
    try {
      const prompt = `Eres asistente del equipo de coaching que acompaña a profesionales de la salud.
El cliente "${clienteNombre}" completó la tarea "${meta.titulo}" del programa Tu Clínica Digital.

Este es el output que generó con la IA:
---
${outputText.slice(0, 2000)}
---

Escribe un resumen de 2-3 oraciones en español para el equipo que explique:
1. Qué definió o produjo el cliente en esta tarea
2. Una observación relevante para guiarlo mejor en la próxima sesión

Sé directa, empática y concisa. Sin bullet points, solo texto corrido. Sin emojis.`;
      const resumen = await generateText({ tarea: 'estructura', prompt });
      setTareaResumen(resumen);
    } catch {
      /* silencio a propósito: el resumen para el equipo es un extra sobre la
         tarea ya cargada; si no llega, la ficha simplemente no lo muestra y
         nada queda a medias. */
    } finally {
      setTareaResumenLoading(false);
    }
  }

  async function cargarTareasClienteMetricas(clientId: string) {
    if (!supabase) return;
    setMetricasTareasLoading(true);
    try {
      const [tareasRes] = await Promise.all([
        db().from('hoja_de_ruta').select('*').eq('usuario_id', clientId).eq('completada', true),
      ]);
      setMetricasTareas(tareasRes.data ?? []);
    } catch {
      // tables may not exist yet
    } finally {
      setMetricasTareasLoading(false);
    }
  }

  async function cargarMetricasGlobales() {
    if (!supabase) return;
    setMetricasLoading(true);
    try {
      const { data } = await db().rpc('get_metricas_globales');
      setMetricasGlobales(data ?? {});
    } catch {
      toast.error('Error cargando métricas globales');
    } finally {
      setMetricasLoading(false);
    }
  }

  async function cargarSatisfaccionGlobal() {
    if (!supabase) return;
    const { data } = await db().from('pilar_satisfaction_ratings').select('rating');
    if (data && data.length > 0) {
      const avg = data.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / data.length;
      setSatisfaccionGlobal(Math.round(avg * 10) / 10);
    } else {
      setSatisfaccionGlobal(null);
    }
  }

  async function cargarRatingsCliente(userId: string) {
    if (!supabase) return;
    const { data } = await supabase
      .from('pilar_satisfaction_ratings')
      .select('pilar_numero, pilar_titulo, rating, comentario')
      .eq('usuario_id', userId)
      .order('pilar_numero');
    setClienteRatings(data ?? []);
  }

  async function cargarRatingsResumen() {
    if (!supabase) return;
    const { data } = await supabase
      .from('pilar_satisfaction_ratings')
      .select('usuario_id, rating');
    if (!data) return;
    const totals: Record<string, { sum: number; count: number }> = {};
    for (const r of data) {
      if (!totals[r.usuario_id]) totals[r.usuario_id] = { sum: 0, count: 0 };
      totals[r.usuario_id].sum += r.rating;
      totals[r.usuario_id].count += 1;
    }
    const resumen: Record<string, number> = {};
    for (const [uid, { sum, count }] of Object.entries(totals)) {
      resumen[uid] = Math.round((sum / count) * 10) / 10;
    }
    setRatingsResumen(resumen);
  }

  async function cargarRatingsPorPilar() {
    if (!supabase) return;
    const { data } = await supabase
      .from('pilar_satisfaction_ratings')
      .select('usuario_id, pilar_numero, pilar_titulo, rating, comentario, created_at')
      .order('created_at', { ascending: false });
    if (!data) { setRatingsPorPilar([]); return; }
    type Bucket = {
      pilar_numero: number;
      pilar_titulo?: string;
      sum: number;
      count: number;
      distribucion: Record<1 | 2 | 3 | 4 | 5, number>;
      ratings: { usuario_id: string; rating: number; comentario?: string; created_at?: string }[];
    };
    const byPilar = new Map<number, Bucket>();
    for (const r of data as Array<{ usuario_id: string; pilar_numero: number; pilar_titulo?: string; rating: number; comentario?: string; created_at?: string }>) {
      let bucket = byPilar.get(r.pilar_numero);
      if (!bucket) {
        bucket = {
          pilar_numero: r.pilar_numero,
          pilar_titulo: r.pilar_titulo,
          sum: 0,
          count: 0,
          distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          ratings: [],
        };
        byPilar.set(r.pilar_numero, bucket);
      }
      bucket.sum += r.rating;
      bucket.count += 1;
      const lvl = r.rating as 1 | 2 | 3 | 4 | 5;
      if (lvl >= 1 && lvl <= 5) bucket.distribucion[lvl] += 1;
      bucket.ratings.push({
        usuario_id: r.usuario_id,
        rating: r.rating,
        comentario: r.comentario,
        created_at: r.created_at,
      });
      if (r.pilar_titulo && !bucket.pilar_titulo) bucket.pilar_titulo = r.pilar_titulo;
    }
    const arr = Array.from(byPilar.values())
      .map((b) => ({
        pilar_numero: b.pilar_numero,
        pilar_titulo: b.pilar_titulo,
        avg: Math.round((b.sum / b.count) * 10) / 10,
        count: b.count,
        distribucion: b.distribucion,
        ratings: b.ratings,
      }))
      .sort((a, b) => a.pilar_numero - b.pilar_numero);
    setRatingsPorPilar(arr);
  }

  async function cargarClientes() {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data: profiles, error } = await db().rpc('get_all_profiles');
      if (error || !profiles) { setLoading(false); return; }
      // ═══ Blindaje: el RPC puede no traer las columnas del plan — las mergeamos directo ═══
      try {
        const { data: planes } = await db().from('profiles')
          .select('id, plan_comercial, plan_reservado, acceso_hasta, acceso_tipo, servicio_contratado, cima_incluida, biblioteca_abierta, biblioteca_abierta_el');
        if (planes) {
          const porId = new Map(planes.map((x) => [x.id, x]));
          for (const p of profiles as Array<{
            id: string; plan_comercial?: string; plan_reservado?: string | null;
            acceso_hasta?: string | null; acceso_tipo?: string | null;
            servicio_contratado?: string | null; cima_incluida?: boolean | null;
            biblioteca_abierta?: boolean | null; biblioteca_abierta_el?: string | null;
          }>) {
            const extra = porId.get(p.id);
            if (extra) {
              p.plan_comercial = extra.plan_comercial;
              p.plan_reservado = extra.plan_reservado;
              p.acceso_hasta = extra.acceso_hasta;
              // Sin estas tres, la ficha no sabe qué contrató y la matriz le
              // pide los 62 ítems a todo el mundo.
              p.acceso_tipo = extra.acceso_tipo;
              p.servicio_contratado = extra.servicio_contratado;
              p.cima_incluida = extra.cima_incluida;
              // Y sin estas dos el interruptor de la Biblioteca se dibuja
              // siempre cerrado, aunque el permiso esté dado en la base. Es el
              // mismo olvido que dejó la matriz pidiéndole los 62 ítems a todo
              // el mundo: la columna existe, la consulta la trae, y el merge
              // no la copia.
              p.biblioteca_abierta = extra.biblioteca_abierta;
              p.biblioteca_abierta_el = extra.biblioteca_abierta_el;
            }
          }
        }
      } catch { /* sin las columnas todavía: el SQL no corrió — la UI degrada a 'completo' sin romper */ }

      // ═══ T10 · el semáforo de trabas: sesiones abiertas y última sesión por cliente ═══
      let trabasPorUser = new Map<string, { titulo: string; horas: number }>();
      let ultimaSesionPorUser = new Map<string, number>();
      try {
        const { data: logs } = await supabase
          .from('session_logs')
          .select('user_id, meta_titulo, completada, created_at')
          .order('created_at', { ascending: false })
          .limit(800);
        if (logs) {
          for (const l of logs as Array<{ user_id: string; meta_titulo: string; completada: boolean; created_at: string }>) {
            const ts = new Date(l.created_at).getTime();
            if (!ultimaSesionPorUser.has(l.user_id)) ultimaSesionPorUser.set(l.user_id, ts);
            if (!l.completada && !trabasPorUser.has(l.user_id)) {
              trabasPorUser.set(l.user_id, { titulo: l.meta_titulo, horas: (Date.now() - ts) / 3600000 });
            }
          }
        }
      } catch { /* la tabla puede no existir aún: degrada sin romper */ }

      // Una sola consulta para el último ingreso de todos: el semáforo lo
      // necesita por fila, y de a uno serían veinte viajes cada mañana.
      const ingresos = await ultimosIngresos(profiles.map((p: Profile) => p.id));
      // Los números de todos en una sola consulta: el semáforo los necesita
      // para marcar a quien corre anuncios sin mirarlos.
      const numeros = await numerosDeVarios(profiles.map((p: Profile) => p.id));
      setNumerosPorCliente(numeros);

      // Y sus sesiones, también de una sola vez: quien compró acompañamiento y
      // hace tres semanas que no tiene una se está yendo sin que nadie lo vea.
      const sesiones = await sesionesDeVarios(profiles.map((p: Profile) => p.id));
      setSesionesPorCliente(sesiones);

      const clientesConEstado = await Promise.all(profiles.map(async (p: Profile) => {
        const { dia, semana } = calcDias(p.fecha_inicio);
        const [tareasRes, metricasRes, diarioRes] = await Promise.all([
          db().rpc('get_user_tasks', { target_user_id: p.id }),
          db().rpc('get_user_metrics', { target_user_id: p.id }),
          db().rpc('get_user_diary', { target_user_id: p.id }),
        ]);

        let tareas = tareasRes.data ?? [];
        // FIX progreso: el Camino escribe SIEMPRE en hoja_de_ruta (columna `completada`).
        const { data: hrRows } = await db()
          .from('hoja_de_ruta')
          .select('pilar_numero, meta_codigo, completada, es_estrella, fecha_completada')
          .eq('usuario_id', p.id);
        // hoja_de_ruta es la fuente de verdad: el Camino escribe SIEMPRE ahí.
        // (Antes se prefería get_user_tasks y el progreso se quedaba viejo.)
        {
          if (hrRows && hrRows.length > 0) {
            tareas = hrRows.map((r: any) => ({
              ...r,
              status: r.completada ? 'completada' : 'pendiente',
            }));
          }
        }
        const totalFromSeed = SEED_ROADMAP_V2.reduce((acc, pil) => acc + pil.metas.length, 0);
        const metricas = metricasRes.data ?? [];
        const ultimaDiario = diarioRes.data?.[0]?.fecha;

        // Semáforo v2 = RITMO REAL: atraso hábil contra el dia_asignado del Camino
        const completadasSet = new Set<string>(
          (hrRows ?? []).filter((r: any) => r.completada === true).map((r: any) => `${r.pilar_numero}-${r.meta_codigo}`)
        );
        let diaEsperado: number | null = null;
        outer: for (const pil of SEED_ROADMAP_V2) {
          for (const mm of pil.metas) {
            if (!completadasSet.has(`${pil.numero}-${mm.codigo}`)) { diaEsperado = mm.dia_asignado ?? null; break outer; }
          }
        }
        // Cada día se mira por su fecha real (antes contaba según si HOY era fin de semana).
        const dias_atraso = diasHabilesDeAtraso(p.fecha_inicio, diaEsperado, dia);
        // El color sale de la misma regla que la pantalla del semáforo: atraso
        // en días hábiles, días sin entrar y cuota vencida.
        let semaforo: ClienteConEstado['semaforo'] = 'gris';
        if (tareas.length > 0 || completadasSet.size > 0) {
          semaforo = filaDe({
            id: p.id, nombre: p.nombre ?? '', fecha_inicio: p.fecha_inicio,
            acceso_tipo: p.acceso_tipo, acceso_cuotas: p.acceso_cuotas,
            acceso_dias_devueltos: p.acceso_dias_devueltos,
            completadas: completadasSet, ultimoIngreso: ingresos[p.id] ?? null,
          }).color;
        }
        // Cinturón: pilar más alto con TODAS sus metas completas
        // Cinturón: LA MISMA función que el cliente (una sola fuente de verdad).
        const cint = cinturonDesdeProgreso(completadasSet);
        const cinturon = { emoji: cint.emoji, nombre: cint.nombre, orden: cint.orden, metafora: cint.metafora, color: cint.color, punta: cint.punta };

        const entradas = diarioRes.data ?? [];
        // Racha = LA MISMA definición que el cliente (sesiones, lu-vi, gracia),
        // calculada de fecha_completada (DB).
        const fechasSesiones = (hrRows ?? [])
          .filter((r: any) => r.completada === true && r.fecha_completada)
          .map((r: any) => String(r.fecha_completada));
        const rachaActual = calcularRachaDesdeFechas(fechasSesiones);

        const ventasRes = await db().rpc('get_user_ventas', { target_user_id: p.id }).then(r => r, () => ({ data: [] }));
        const ventas_count = (ventasRes.data ?? []).length;

        const tareasEstrella = tareas.filter((t: any) => t.es_estrella && t.completada).length;
        const diarioCount = entradas.length;
        const metricasCount = metricas.length;
        let estado_garantia: ClienteConEstado['estado_garantia'] = 'en_camino';
        if (ventas_count === 0 && dia >= 60) {
          if (tareasEstrella >= 10 && diarioCount >= 60 && metricasCount >= 8) estado_garantia = 'activada';
          else if (dia >= 75) estado_garantia = 'en_riesgo';
        }

        const tareasCompletadas = tareas.filter((t: any) => t.status === 'completada' || t.completada).length;
        const progPct = (p as any).progreso_porcentaje ?? 0;
        const tareasCompletadasFallback = tareasCompletadas === 0 && progPct > 0
          ? Math.round((progPct / 100) * totalFromSeed)
          : tareasCompletadas;

        const tareasPorPilar: Record<number, number> = {};
        for (const t of tareas) {
          if (t.completada || t.status === 'completada') {
            const pilarNum = t.pilar_numero ?? t.pilarNumero;
            if (pilarNum !== undefined) {
              tareasPorPilar[pilarNum] = (tareasPorPilar[pilarNum] ?? 0) + 1;
            }
          }
        }

        return {
          ...p,
          dia_programa: dia,
          semana_programa: semana,
          semaforo,
          completadas: completadasSet,
          ultimo_ingreso: ingresos[p.id] ?? null,
          cinturon,
          dias_atraso,
          tareas_completadas: tareasCompletadasFallback,
          tareas_total: tareas.length > 0 ? tareas.length : totalFromSeed,
          tareas_por_pilar: tareasPorPilar,
          ultima_entrada_diario: ultimaDiario,
          racha_diario: rachaActual,
          ventas_count,
          estado_garantia,
          progreso_porcentaje: (p as any).progreso_porcentaje ?? 0,
          quema_hecha: completadasSet.has(claveDelDia(1)),
          traba_sesion: (() => { const t = trabasPorUser.get(p.id); return t && t.horas >= 48 ? { titulo: t.titulo, dias: Math.floor(t.horas / 24) } : null; })(),
          dias_sin_sesion: (() => { const u = ultimaSesionPorUser.get(p.id); return u !== undefined ? Math.floor((Date.now() - u) / 86400000) : null; })(),
        } as ClienteConEstado;
      }));
      setClientes(clientesConEstado);
    } catch {
      toast.error('Error cargando clientes');
    } finally {
      setLoading(false);
    }
  }

  async function cargarDetalleCliente(userId: string) {
    if (!supabase) return;
    if (detalleTab === 'adn') return; // El componente ADN gestiona su propia carga.
    setDetalleLoading(true);
    try {
      if (detalleTab === 'resumen') {
        const [t, d, m] = await Promise.all([
          db().rpc('get_user_tasks', { target_user_id: userId }),
          db().rpc('get_user_diary', { target_user_id: userId }),
          db().rpc('get_user_metrics', { target_user_id: userId }),
        ]);
        let tareasDetalle = t.data ?? [];
        if (tareasDetalle.length === 0) {
          const { data: hrRows } = await db()
            .from('hoja_de_ruta')
            .select('pilar_numero, meta_codigo, completada, es_estrella')
            .eq('usuario_id', userId);
          if (hrRows && hrRows.length > 0) {
            tareasDetalle = hrRows.map((r: any) => ({
              ...r,
              status: r.completada ? 'completada' : 'pendiente',
            }));
          }
        }
        setDetalleTareas(tareasDetalle);
        setDetalleDiario((d.data ?? []).slice(0, 3));
        setDetalleMetricas(m.data ?? []);
      } else if (detalleTab === 'mentor') {
        if (selectedCliente) cargarConversaciones(selectedCliente.id);
      } else if (detalleTab === 'sesiones') {
        const { data } = await supabase
          .from('session_logs')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(60);
        setDetalleSesiones((data ?? []) as Array<Record<string, unknown>>);
      } else if (detalleTab === 'evidencias') {
        if (selectedCliente) cargarEvidenciasCliente(selectedCliente.id);
      } else if (detalleTab === 'diario') {
        const { data } = await db().rpc('get_user_diary', { target_user_id: userId });
        setDetalleDiario(data ?? []);
      } else if (detalleTab === 'metricas') {
        const [metricsRes, tareasRes] = await Promise.all([
          db().rpc('get_user_metrics', { target_user_id: userId }),
          db().from('hoja_de_ruta').select('*').eq('usuario_id', userId).eq('completada', true),
        ]);
        setDetalleMetricas(metricsRes.data ?? []);
        setMetricasTareas(tareasRes.data ?? []);
        setPilarExpandido({});
      } else if (detalleTab === 'mensajes') {
        const { data } = await supabase
          .from('mensajes')
          .select('*, emisor:profiles!emisor_id(nombre, rol)')
          .or(`emisor_id.eq.${userId},receptor_id.eq.${userId}`)
          .eq('canal', 'privado')
          .order('created_at');
        setDetalleMensajes((data as Mensaje[]) ?? []);
      } else if (detalleTab === 'notas') {
        await cargarNotas(userId);
      }
    } catch {
      // ignore
    } finally {
      setDetalleLoading(false);
    }
  }

  async function generarRecomendacion() {
    if (!selectedCliente) return;
    setIaLoading(true);
    setIaRecomendacion('');
    try {
      const lastDiary = detalleDiario[0]?.respuestas;
      const pendingTasks = detalleTareas.filter((t: any) => t.status !== 'completada').slice(0, 3);
      const lastMetric = detalleMetricas[detalleMetricas.length - 1];

      const diarioResumen = lastDiary
        ? `Cómo se sintió: "${lastDiary.q1 || '—'}". Lo que lo frenó: "${lastDiary.q2 || '—'}". Energía: ${lastDiary.q3 || '—'}/10. Acción tomada: "${lastDiary.q4 || '—'}". Plan para mañana: "${lastDiary.q7 || '—'}".`
        : 'Sin entradas de diario recientes.';

      const prompt = `Eres el sistema de inteligencia de coaching del programa "Sanar OS" para profesionales de la salud. Tu rol es asistir al DIRECTOR/COACH humano dándole un briefing claro sobre el estado de un cliente específico y recomendaciones accionables para su próxima intervención.

CLIENTE: ${selectedCliente.nombre} (${selectedCliente.especialidad || 'especialidad no indicada'})
PLAN: ${selectedCliente.plan} · Día ${selectedCliente.dia_programa} de 90 · Semana ${selectedCliente.semana_programa} de 12
PROGRESO: ${selectedCliente.tareas_completadas} de ${selectedCliente.tareas_total} tareas completadas (${selectedCliente.tareas_total > 0 ? Math.round((selectedCliente.tareas_completadas / selectedCliente.tareas_total) * 100) : 0}%)
RACHA DIARIO: ${selectedCliente.racha_diario} días consecutivos
VENTAS REALES: ${selectedCliente.ventas_count}
ÚLTIMO DIARIO: ${diarioResumen}
MÉTRICAS NEGOCIO: ${lastMetric ? `${lastMetric.leads} leads, ${lastMetric.conversaciones ?? 0} llamadas, ${lastMetric.ventas} ventas en la última semana` : 'sin datos de métricas aún'}

Genera un briefing para el coach en 3 partes:
1. ESTADO ACTUAL (1-2 oraciones sobre dónde está el cliente y su ritmo real)
2. RIESGO O PUNTO CRÍTICO (qué puede frenar el avance si no se interviene)
3. ACCIÓN SUGERIDA PARA EL COACH (qué decirle o hacer en la próxima interacción — específico y directo)

Tono: profesional, directo, orientado a resultados. Sin emojis. En español.`;

      const recomendacion = await generateText({ tarea: 'estructura', prompt });
      setIaRecomendacion(recomendacion);
    } catch {
      toast.error('Error generando recomendación IA');
    } finally {
      setIaLoading(false);
    }
  }

  async function enviarMensajePrivado() {
    if (!supabase || !selectedCliente || !mensajeInput.trim()) return;
    setEnviando(true);
    const texto = mensajeInput.trim();
    const tempId = crypto.randomUUID();
    const optimisticMsg: Mensaje = {
      id: tempId,
      canal: 'privado',
      emisor_id: adminProfile.id,
      receptor_id: selectedCliente.id,
      contenido: texto,
      created_at: new Date().toISOString(),
    } as Mensaje;
    setDetalleMensajes(prev => [...prev, optimisticMsg]);
    setMensajeInput('');
    try {
      const { error } = await db().from('mensajes').insert({
        canal: 'privado', emisor_id: adminProfile.id, receptor_id: selectedCliente.id, contenido: texto
      });
      if (error) throw error;
      void notificarMensajeAdmin(selectedCliente.id, adminProfile.nombre ?? 'El equipo');
      // Cierra el reloj: sin esto la bandeja sigue mostrando a alguien que ya
      // fue atendido, y el compromiso de 24 horas no mide nada.
      void db().rpc('marcar_respondido', { p_cliente: selectedCliente.id });
    } catch {
      setDetalleMensajes(prev => prev.filter(m => m.id !== tempId));
      setMensajeInput(texto);
      toast.error('Error enviando mensaje');
    } finally {
      setEnviando(false);
    }
  }

  async function cargarChatMessages(clienteId: string) {
    if (!supabase) return;
    setChatLoading(true);
    try {
      const { data } = await supabase
        .from('mensajes')
        .select('*, emisor:profiles!emisor_id(nombre, rol)')
        .or(`emisor_id.eq.${clienteId},receptor_id.eq.${clienteId}`)
        .eq('canal', 'privado')
        .order('created_at');
      setChatMessages((data as Mensaje[]) ?? []);
    } finally {
      setChatLoading(false);
    }
  }

  async function enviarChatMsg() {
    if (!supabase || !chatCliente || (!chatInput.trim() && !chatAdjunto)) return;
    setChatEnviando(true);
    const texto = chatInput.trim();
    const archivo = chatAdjunto;
    const tempId = crypto.randomUUID();
    const optimistic: Mensaje = {
      id: tempId, canal: 'privado', emisor_id: adminProfile.id,
      receptor_id: chatCliente.id, contenido: texto, created_at: new Date().toISOString(),
    } as Mensaje;
    setChatMessages(prev => [...prev, optimistic]);
    setChatInput('');
    setChatAdjunto(null);
    try {
      const subido = archivo ? await subirArchivo(archivo, adminProfile.id) : null;
      const { error } = await db().from('mensajes').insert({
        canal: 'privado', emisor_id: adminProfile.id, receptor_id: chatCliente.id, contenido: texto,
        tipo_archivo: subido?.tipo ?? null, archivo_url: subido?.url ?? null,
      });
      if (error) throw error;
      void notificarMensajeAdmin(chatCliente.id, adminProfile.nombre ?? 'El equipo');
      void db().rpc('marcar_respondido', { p_cliente: chatCliente.id });
    } catch {
      setChatMessages(prev => prev.filter(m => m.id !== tempId));
      setChatInput(texto);
      toast.error('Error enviando mensaje');
    } finally {
      setChatEnviando(false);
    }
  }

  async function cargarAdminVideos() {
    if (!supabase) return;
    setVideosLoading(true);
    try {
      const { data, error } = await supabase
        .from('programa_videos')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      setAdminVideos(data.map((v: any) => ({
        id: v.id,
        grupo: v.grupo,
        pilar_id: v.pilar_id ?? undefined,
        titulo: v.titulo,
        descripcion: v.descripcion,
        youtubeUrl: v.youtube_url,
        duracion: v.duracion,
      })));
    } catch {
      toast.error('Error cargando videos');
    } finally {
      setVideosLoading(false);
    }
  }

  async function saveAdminVideo(v: Omit<AdminVideo, 'id'> & { id?: string }) {
    if (!supabase) return;
    if (!v.pilar_id) {
      toast.error('Elige un pilar antes de guardar el video.');
      return;
    }
    try {
      if (v.id) {
        const { error } = await supabase
          .from('programa_videos')
          .update({
            grupo: PILAR_TO_GRUPO[v.pilar_id] ?? 'A',
            pilar_id: v.pilar_id,
            titulo: v.titulo,
            descripcion: v.descripcion || '',
            youtube_url: v.youtubeUrl,
            duracion: v.duracion || null,
          })
          .eq('id', v.id);
        if (error) throw error;
        setAdminVideos(prev => prev.map(old => old.id === v.id ? { ...old, ...v, id: v.id! } : old));
        toast.success('Video actualizado');
      } else {
        const { data, error } = await supabase
          .from('programa_videos')
          .insert({
            grupo: PILAR_TO_GRUPO[v.pilar_id] ?? 'A',
            pilar_id: v.pilar_id,
            titulo: v.titulo,
            descripcion: v.descripcion || '',
            youtube_url: v.youtubeUrl,
            duracion: v.duracion || null,
          })
          .select()
          .single();
        if (error) throw error;
        setAdminVideos(prev => [...prev, {
          id: data.id,
          grupo: data.grupo,
          pilar_id: data.pilar_id ?? undefined,
          titulo: data.titulo,
          descripcion: data.descripcion,
          youtubeUrl: data.youtube_url,
          duracion: data.duracion,
        }]);
        toast.success('Video guardado en la nube');
      }
    } catch (err: unknown) {
      const msg = (err as any)?.message ?? (err instanceof Error ? err.message : JSON.stringify(err));
      console.error('saveAdminVideo error:', err);
      toast.error(`Error al guardar video: ${msg}`);
    }
  }

  async function deleteAdminVideo(id: string) {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('programa_videos')
        .delete()
        .eq('id', id);
      if (error) throw error;
      setAdminVideos(prev => prev.filter(v => v.id !== id));
      toast.success('Video eliminado');
    } catch {
      toast.error('Error al eliminar video');
    }
  }

  async function cargarNotas(clientId: string) {
    if (!supabase) return;
    setNotaLoading(true);
    try {
      const { data, error } = await supabase
        .from('admin_notes')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setDetalleNotas((data ?? []) as AdminNote[]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error cargando notas');
    } finally {
      setNotaLoading(false);
    }
  }

  async function agregarNota() {
    if (!supabase || !selectedCliente || !notaInput.trim()) return;
    const texto = notaInput.trim();
    setNotaInput('');
    try {
      const { error } = await db().from('admin_notes').insert({
        client_id: selectedCliente.id,
        author_id: adminProfile.id,
        content: texto,
      });
      if (error) throw error;
      await cargarNotas(selectedCliente.id);
    } catch (err: unknown) {
      setNotaInput(texto);
      toast.error(err instanceof Error ? err.message : 'Error guardando nota');
    }
  }

  async function cambiarStatusCliente(nuevoStatus: UserStatus) {
    if (!supabase || !selectedCliente) return;
    setStatusCambiando(true);
    try {
      await db().rpc('update_client_status', {
        target_user_id: selectedCliente.id,
        new_status: nuevoStatus,
      });
      setClientes(prev => prev.map(c =>
        c.id === selectedCliente.id ? { ...c, status: nuevoStatus } : c
      ));
      setSelectedCliente(prev => prev ? { ...prev, status: nuevoStatus } : prev);
      toast.success(`Estado actualizado a ${STATUS_CONFIG[nuevoStatus]?.label ?? nuevoStatus}`);
    } catch {
      toast.error('Error cambiando estado');
    } finally {
      setStatusCambiando(false);
    }
  }

  const [showChangeEmailModal, setShowChangeEmailModal] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [changingEmail, setChangingEmail] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  async function handleChangeEmail() {
    if (!supabase || !selectedCliente) return;
    const newEmail = newEmailInput.trim().toLowerCase();
    if (!newEmail || !newEmail.includes('@')) {
      toast.error('Ingresa un email válido');
      return;
    }
    if (newEmail === selectedCliente.email?.toLowerCase()) {
      toast.error('El nuevo email es igual al actual');
      return;
    }
    setChangingEmail(true);
    try {
      const { error } = await db().rpc('admin_change_client_email', {
        target_user_id: selectedCliente.id,
        new_email: newEmail,
      });
      if (error) throw error;
      setClientes(prev => prev.map(c => c.id === selectedCliente.id ? { ...c, email: newEmail } : c));
      setSelectedCliente(prev => prev ? { ...prev, email: newEmail } : prev);
      toast.success(`Email cambiado a ${newEmail}`);
      setShowChangeEmailModal(false);
      setNewEmailInput('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error desconocido';
      toast.error(`No se pudo cambiar el email: ${msg}`);
    } finally {
      setChangingEmail(false);
    }
  }

  async function handleSendReset() {
    if (!supabase || !selectedCliente?.email) return;
    if (!window.confirm(`¿Enviar mail de recuperación de contraseña a ${selectedCliente.email}?`)) return;
    setSendingReset(true);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error } = await db().auth.resetPasswordForEmail(selectedCliente.email, { redirectTo });
      if (error) throw error;
      toast.success(`Mail de recuperación enviado a ${selectedCliente.email}`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error desconocido';
      toast.error(`No se pudo enviar: ${msg}`);
    } finally {
      setSendingReset(false);
    }
  }

  async function toggleFullAgentAccess() {
    if (!supabase || !selectedCliente) return;
    const newVal = !selectedCliente.full_agent_access;
    try {
      const { error } = await db().rpc('toggle_full_agent_access', {
        target_user_id: selectedCliente.id,
        new_value: newVal,
      });
      if (error) throw error;
      setClientes(prev => prev.map(c =>
        c.id === selectedCliente.id ? { ...c, full_agent_access: newVal } : c
      ));
      setSelectedCliente(prev => prev ? { ...prev, full_agent_access: newVal } : prev);
      toast.success(newVal ? 'Todos los entrenadores IA desbloqueados' : 'Entrenadores IA bloqueados por pilar');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error desconocido';
      toast.error(`Error actualizando acceso a agentes: ${msg}`);
    }
  }

  async function guardarConfigAdmin() {
    setGuardandoAdmin(true);
    try {
      if (supabase) {
        // Con el error mirado: Supabase lo DEVUELVE, no lo lanza, así que el
        // `catch` de abajo no lo veía nunca y el cartel decía «Perfil
        // actualizado» aunque no se hubiera guardado nada.
        const { error } = await db().from('profiles').update({
          nombre: adminDraft.nombre,
          especialidad: adminDraft.cargo,
        }).eq('id', adminProfile.id);
        if (error) throw new Error(error.message);
      }
      adminProfile.nombre = adminDraft.nombre;
      adminProfile.especialidad = adminDraft.cargo;
      toast.success('Perfil actualizado.');
      setShowAdminSettings(false);
    } catch {
      toast.error('No se guardó. Intenta de nuevo.');
    } finally {
      setGuardandoAdmin(false);
    }
  }

  function handleAdminAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      localStorage.setItem(`tcd_admin_avatar_${adminProfile.id}`, dataUrl);
      setAdminAvatar(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function crearClienteLocal() {
    if (!nuevoForm.email || !nuevoForm.nombre || !nuevoForm.password) return;
    setCreando(true);
    try {
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const tempClient = createClient(url, key, {
        auth: {
          persistSession: false,
          storageKey: 'temp_auth',
          storage: { getItem: () => null, setItem: () => { /* no persiste */ }, removeItem: () => { /* no persiste */ } }
        }
      });

      const { data: signUpData, error } = await tempClient.auth.signUp({
        email: nuevoForm.email.trim(),
        password: nuevoForm.password.trim(),
        options: {
          data: { nombre: nuevoForm.nombre.trim() }
        }
      });
      if (error) throw error;

      if (signUpData.user && supabase) {
        /*
         * SE ESPERA A QUE LA FICHA EXISTA, Y SE COMPRUEBA QUE SE ESCRIBIÓ.
         *
         * La ficha no la crea este código: la crea un disparador de la base
         * cuando entra la cuenta. Acá había un `setTimeout` de 1500 ms y
         * después un update cuyo resultado no se miraba.
         *
         * O sea que si el disparador tardaba un poco más —y en un alta tras
         * otra, tarda—, el update no encontraba la fila, afectaba cero filas
         * sin devolver error, y el cartel decía «Cuenta creada». El cliente
         * quedaba con la fecha de inicio del disparador en vez de la elegida
         * y SIN ventana de acceso: su Camino arrancaba el día equivocado y su
         * acceso no cerraba nunca.
         *
         * Ahora se pregunta por la ficha hasta diez veces, y el update pide
         * de vuelta la fila que tocó: si no vuelve ninguna, es un error que
         * se ve.
         */
        let existe = false;
        for (let i = 0; i < 10 && !existe; i++) {
          await new Promise(r => setTimeout(r, i === 0 ? 400 : 600));
          const { data: fila } = await db().from('profiles')
            .select('id').eq('id', signUpData.user.id).maybeSingle();
          existe = Boolean(fila);
        }
        if (!existe) {
          throw new Error(
            'La cuenta se creó, pero su ficha todavía no apareció en la base. '
            + 'Espera un momento y cárgale los datos desde su ficha.');
        }

        // El cierre sale de la ventana elegida, ya corrido por las pausas
        // globales: una pausa no le come días de acceso a nadie.
        const cierra = cierreDeLaVentana(
          { tipo: nuevoForm.acceso, inicio: nuevoForm.fecha_inicio },
        );
        const { data: tocadas, error: eFicha } = await db().from('profiles').update({
          especialidad: nuevoForm.especialidad.trim() || null,
          plan: nuevoForm.plan,
          fecha_inicio: nuevoForm.fecha_inicio,
          status: nuevoForm.status,
          onboarding_completed: nuevoForm.status !== 'ONBOARDING',
          acceso_tipo: nuevoForm.acceso,
          acceso_hasta: cierra,
        }).eq('id', signUpData.user.id).select('id');
        if (eFicha) throw eFicha;
        if (!tocadas || tocadas.length === 0) {
          throw new Error(
            'La cuenta se creó, pero sus datos no se guardaron. '
            + 'Cárgalos desde su ficha antes de darle el acceso.');
        }

        // El escalón se marca con el RPC y no con el update de arriba, porque
        // el RPC además sella quién lo marcó y cuándo. Y esa fecha es la que
        // hace correr el tope del Camino: escribiendo la columna a mano, un
        // alta en La Base quedaba sin marcar —el valor es el mismo que el
        // default— y el cliente abría los 90 días completos.
        const { error: eMarca } = await db().rpc('marcar_servicio', {
          p_cliente: signUpData.user.id,
          p_servicio: nuevoForm.servicio,
          p_cima: null,
        });
        if (eMarca) throw eMarca;

        // Y si ya trae su trabajo hecho, la llave queda abierta desde el alta:
        // al entrar le aparece «Trae tu trabajo» en su HOY, sin un segundo
        // viaje por otra pantalla.
        // Por la función de la biblioteca y no con un rpc a mano: los nombres
        // de los parámetros viven en un solo lugar, y PostgREST resuelve estas
        // llamadas por nombre de argumento.
        if (nuevoForm.traeSuTrabajo) {
          await habilitarMigracion(signUpData.user.id, true);
        }
      }

      toast.success(nuevoForm.traeSuTrabajo
        ? `Cuenta creada para ${nuevoForm.nombre}. Al entrar le aparece «Trae tu trabajo».`
        : `Cuenta creada para ${nuevoForm.nombre}. Ya puede iniciar sesión.`);
      setShowNuevoCliente(false);
      setNuevoForm({
        nombre: '', email: '', password: '', especialidad: '', plan: 'DWY',
        fecha_inicio: new Date().toISOString().split('T')[0], status: 'ONBOARDING',
        servicio: 'base', acceso: 'noventa', traeSuTrabajo: false,
      });
      await cargarClientes();
    } catch (e: any) {
      toast.error(`Error creando cuenta: ${e.message}`);
    } finally {
      setCreando(false);
    }
  }

  async function cargarEquipo() {
    if (!supabase) return;
    setTeamLoading(true);
    try {
      // RPC SECURITY DEFINER — la RLS de profiles solo deja ver el propio
      // profile, por eso un SELECT directo devuelve 1 solo miembro.
      const { data, error } = await db().rpc('get_team_members');
      if (error) throw error;
      setTeamMembers(data ?? []);
    } catch {
      toast.error('Error cargando equipo');
    } finally {
      setTeamLoading(false);
    }
  }

  async function agregarMiembroEquipo() {
    if (!teamForm.email || !teamForm.nombre || !teamForm.password) return;
    setCreandoTeam(true);
    try {
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const tempClient = createClient(url, key, {
        auth: { persistSession: false, storageKey: 'temp_auth_team', storage: { getItem: () => null, setItem: () => { /* no persiste */ }, removeItem: () => { /* no persiste */ } } }
      });
      const { data: signUpData, error } = await tempClient.auth.signUp({
        email: teamForm.email.trim(),
        password: teamForm.password.trim(),
        options: { data: { nombre: teamForm.nombre.trim() } }
      });
      if (error) throw error;
      if (signUpData.user && supabase) {
        // El trigger on_auth_user_created crea el profile con rol='cliente'.
        // Via RPC SECURITY DEFINER lo promovemos a admin — el update directo no
        // pasa por RLS (auth.uid() != target.id). Reintentamos por la carrera
        // con el trigger (puede tardar 1-3 seg).
        let promoted = false;
        let lastErr: string | null = null;
        for (let attempt = 0; attempt < 4 && !promoted; attempt++) {
          await new Promise(r => setTimeout(r, attempt === 0 ? 1500 : 1000));
          const { error: rpcErr } = await db().rpc('promover_a_admin', {
            p_user_id: signUpData.user.id,
            p_admin_rol: teamForm.admin_rol,
          });
          if (!rpcErr) {
            promoted = true;
          } else {
            lastErr = rpcErr.message;
          }
        }
        if (!promoted) {
          throw new Error(`No se pudo promover el miembro a admin: ${lastErr ?? 'error desconocido'}`);
        }
      }
      toast.success(`Miembro ${teamForm.nombre} agregado al equipo.`);
      setShowAddTeamMember(false);
      setTeamForm({ nombre: '', email: '', password: '', admin_rol: 'manager' });
      await cargarEquipo();
    } catch (e: any) {
      toast.error(`Error: ${e.message}`);
    } finally {
      setCreandoTeam(false);
    }
  }

  async function cambiarRolAdmin(targetId: string, newRol: AdminRol) {
    if (!supabase) return;
    try {
      // UPDATE directo no funciona por RLS (auth.uid() != target.id). Usamos la
      // misma RPC promover_a_admin — es idempotente: si ya es admin, solo
      // actualiza admin_rol.
      const { error } = await db().rpc('promover_a_admin', {
        p_user_id: targetId,
        p_admin_rol: newRol,
      });
      if (error) throw error;
      setTeamMembers(prev => prev.map(m => m.id === targetId ? { ...m, admin_rol: newRol } : m));
      toast.success('Rol actualizado');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      toast.error(`Error actualizando rol: ${msg}`);
    }
  }

  async function confirmarEliminarCliente() {
    if (!supabase || !clienteAEliminar) return;
    setEliminando(true);
    try {
      const { error } = await db().rpc('admin_delete_cliente', { p_user_id: clienteAEliminar.id });
      if (error) throw error;
      const deletedId = clienteAEliminar.id;
      setClientes(prev => prev.filter(c => c.id !== deletedId));
      if (selectedCliente?.id === deletedId) setSelectedCliente(null);
      if (chatCliente?.id === deletedId) setChatCliente(null);
      if (campanasClienteId === deletedId) setCampanasClienteId(null);
      if (filtroMetricasId === deletedId) setFiltroMetricasId(null);
      setClienteAEliminar(null);
      toast.success(`Cliente ${clienteAEliminar.nombre} eliminado`);
    } catch (e: any) {
      toast.error(`Error eliminando cliente: ${e?.message ?? 'desconocido'}`);
    } finally {
      setEliminando(false);
    }
  }

  async function confirmarEliminarMiembro() {
    if (!supabase || !miembroAEliminar) return;
    setEliminando(true);
    try {
      const { error } = await db().rpc('admin_delete_team_member', { p_user_id: miembroAEliminar.id });
      if (error) throw error;
      const deletedId = miembroAEliminar.id;
      setTeamMembers(prev => prev.filter(m => m.id !== deletedId));
      const nombre = miembroAEliminar.nombre;
      setMiembroAEliminar(null);
      toast.success(`Miembro ${nombre} eliminado del equipo`);
    } catch (e: any) {
      toast.error(`Error eliminando miembro: ${e?.message ?? 'desconocido'}`);
    } finally {
      setEliminando(false);
    }
  }



  const detailTabs: { id: DetalleTab; label: string; icon: React.ElementType }[] = [
    { id: 'resumen', label: 'Resumen', icon: TrendingUp },
    { id: 'evidencias', label: 'Evidencias', icon: ClipboardCheck },
    { id: 'mentor', label: 'Mentor', icon: MessageSquare },
    { id: 'sesiones', label: 'Sesiones', icon: Timer },
    { id: 'diario', label: 'Diario', icon: Calendar },
    { id: 'metricas', label: 'Métricas', icon: BarChart2 },
    { id: 'adn', label: 'ADN', icon: Fingerprint },
    { id: 'mensajes', label: 'Chat', icon: MessageSquare },
    { id: 'notas', label: 'Notas', icon: BookOpen },
  ];

  // Filter clients
  const filteredClientes = clientes.filter(c => {
    const matchSearch = !clientSearch || c.nombre.toLowerCase().includes(clientSearch.toLowerCase());
    const matchStatus = filtroStatus === 'ALL' || c.status === filtroStatus || (!c.status && filtroStatus === 'ACTIVE');
    const esc = escalonDe(c);
    const matchPlan = filtroPlan === 'ALL' || esc === filtroPlan
      || (filtroPlan === 'coleccion' && ['precio', 'sistema', 'base'].includes(esc));
    return matchSearch && matchStatus && matchPlan;
  });
  // La ronda de la mañana de Lupe: rojos primero, después amarillos — dentro de cada grupo, mayor atraso arriba
  const SEMAFORO_PESO: Record<string, number> = { rojo: 0, amarillo: 1, verde: 2, gris: 3 };
  const clientesOrdenados = [...filteredClientes].sort(
    (a, b) => (SEMAFORO_PESO[a.semaforo] - SEMAFORO_PESO[b.semaforo]) || (b.dias_atraso - a.dias_atraso)
  );

  // ─── SIDEBAR NAV CONFIG ───────────────────────────────────────────────────────

  /**
   * EL MENÚ SON CUATRO MOMENTOS, NO DIECISIETE TABS.
   *
   * Están ordenados por CUÁNDO se usan, no por lo que son. El problema de un
   * equipo no es encontrar información: es saber qué hacer ahora.
   *
   *   · Hoy        — todos los días, al empezar y al cerrar
   *   · La Semana  — una vez por semana, mismo día y hora
   *   · Clientes   — cuando entras a un cliente
   *   · El Negocio — cuando quieres saber cómo va todo (solo dirección)
   *
   * Lo de adentro no desapareció: vive dentro del momento donde se usa, y se
   * llega con las pestañas de arriba. Antes eran diecisiete entradas planas
   * y nadie sabía cuál abrir primero.
   */
  /** Lo que vive en «Más», agrupado y con una línea de para qué sirve. */
  const MAS: Array<{ id: MainTab; label: string; para: string; grupo: string }> = [
    { id: 'supervision', label: 'De un vistazo', grupo: 'Clientes de TCD', para: 'Atrae, convierte y retiene de cada cuenta, con lo cobrado.' },
    { id: 'pipeline',    label: 'Activación',    grupo: 'Clientes de TCD', para: 'La matriz de 62 pasos para lanzar a un cliente nuevo.' },
    { id: 'campanas',    label: 'Campañas',      grupo: 'Clientes de TCD', para: 'Las campañas de Meta de cada cliente.' },
    { id: 'creativos',   label: 'Creativos',     grupo: 'Clientes de TCD', para: 'Anuncios e imágenes de cada cliente.' },
    { id: 'sesiones',    label: 'Cargar sesión', grupo: 'Clientes de TCD', para: 'Subir la grabación o las notas de una sesión.' },
    { id: 'motor',       label: 'Motor IA',      grupo: 'Herramientas', para: 'Qué hace la IA por cada cliente y cuánto cuesta.' },
    { id: 'videos',      label: 'Videos',        grupo: 'Herramientas', para: 'Los videos de la Biblioteca y del Camino.' },
    { id: 'metricas',    label: 'Métricas',      grupo: 'Herramientas', para: 'Uso de la app, satisfacción y puntajes por pilar.' },
    { id: 'equipo',      label: 'Equipo',        grupo: 'Equipo', para: 'Quién tiene acceso al Admin y con qué rol.' },
    { id: 'semana',      label: 'La Semana',     grupo: 'Equipo', para: 'Minutos por función, para cuando haya equipo.' },
    { id: 'mirol',       label: 'Mi rol',        grupo: 'Equipo', para: 'Qué le toca y qué no a cada rol.' },
    { id: 'casa',        label: 'La casa',       grupo: 'Equipo', para: 'La capacitación de los primeros 3 días de alguien nuevo.' },
  ];

  const sidebarItems: { id: MainTab; label: string; icon: React.ElementType; ownerOnly?: boolean }[] = [
    { id: 'hoy',      label: 'Bandeja',  icon: Sunrise },
    { id: 'clientes', label: 'Personas', icon: Users },
    { id: 'negocios', label: 'Negocio',  icon: Compass, ownerOnly: true },
    { id: 'mas',      label: 'Más',      icon: LayoutGrid },
  ];

  /**
   * Lo que vive adentro de cada momento. Se dibuja como pestañas arriba del
   * contenido, no como entradas del menú lateral.
   */
  /*
   * 11 dic 2026 (TCD: «es un caos, no me permite operar»). Eran 21 pantallas
   * y cinco mostraban a los mismos clientes. Quedan cuatro lugares:
   *   Bandeja  — lo que pide una mano hoy, y los mensajes y tareas.
   *   Personas — buscar, dar de alta y abrir la ficha de cualquiera.
   *   Negocio  — carpetas, la Colección y los números.
   *   Más      — todo lo demás, con una línea que dice para qué sirve.
   */
  const DENTRO_DE: Partial<Record<MainTab, { id: MainTab; label: string; ownerOnly?: boolean }[]>> = {
    hoy: [
      { id: 'hoy',      label: 'Bandeja' },
      { id: 'mensajes', label: 'Mensajes' },
      { id: 'tareas',   label: 'Tareas' },
    ],
    negocios: [
      { id: 'negocios', label: 'Mis negocios' },
      { id: 'libres',   label: 'Colección Libres' },
      { id: 'numeros',  label: 'Números de clientes' },
      { id: 'sala',     label: 'Mi motor' },
      { id: 'embudo',   label: 'Embudo', ownerOnly: true },
    ],
    mas: [
      { id: 'mas', label: 'Más' },
      ...MAS.map((m) => ({ id: m.id as MainTab, label: m.label, ownerOnly: TABS_SOLO_DUENO.includes(m.id as MainTab) })),
    ],
  };

  /** A qué momento pertenece cada pantalla, para saber cuál marcar. */
  const MOMENTO_DE: Partial<Record<MainTab, MainTab>> = Object.fromEntries(
    Object.entries(DENTRO_DE).flatMap(([momento, hijas]) =>
      (hijas ?? []).map((h) => [h.id, momento as MainTab])),
  ) as Partial<Record<MainTab, MainTab>>;

  const momentoActual = MOMENTO_DE[mainTab] ?? mainTab;
  const pestanasDelMomento = (DENTRO_DE[momentoActual] ?? [])
    .filter((h) => !h.ownerOnly || adminRol === 'owner' || !adminRol);

  /*
   * ═══ UN NOMBRE POR PANTALLA, EN UN SOLO LUGAR ═══
   *
   * Acá vivía `headerTitles`: diecisiete nombres, uno por pestaña. Y las
   * pestañas del momento tienen SU propia lista de etiquetas. O sea dos
   * nombres para cada pantalla, escritos en dos lados — y discrepaban en casi
   * todas:
   *
   *     pastilla «De un vistazo»   ·   encabezado «Supervisión»
   *     pastilla «Mi día»          ·   encabezado «Hoy»
   *     pastilla «Todos»           ·   encabezado «Clientes»
   *     pastilla «Mi motor»        ·   encabezado «Sala de Mando»
   *
   * Los dos en pantalla al mismo tiempo, a tres centímetros uno del otro.
   *
   * Además esos títulos traían una explicación pegada con guion —«La Semana —
   * el marcador, las trabas y lo frenado»— que a 390 px ocupaba tres
   * renglones en un encabezado de 64, y el primero salía CORTADO. Eso tenía
   * sentido cuando el momento vivía escondido en la barra lateral y este era
   * el único lugar donde sabías dónde estabas; desde que los cuatro momentos
   * están fijos abajo, sobra.
   *
   * Ahora el encabezado dice el MOMENTO —el mismo nombre que la barra, que es
   * lo que un encabezado de página hace— y la pastilla dice la pantalla. Un
   * nombre por cosa, y los nombres de pantalla viven en un solo lugar: las
   * pestañas.
   */
  const tituloDelMomento =
    sidebarItems.find((i) => i.id === momentoActual)?.label ?? '';


  // ─── RENDER ───────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-ink text-cream font-sans overflow-hidden selection:bg-gold/30">
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-gold/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Mobile overlay backdrop */}
      {/*
        ═══ LA BARRA LATERAL Y LA HAMBURGUESA SE FUERON ═══

        El agrupado estaba bien hecho: diecisiete entradas planas ya eran
        cuatro momentos —Hoy, La Semana, Clientes, El Negocio— con lo de
        adentro en pestañas arriba del contenido.

        Lo que estaba mal era dónde vivían esos cuatro: en una barra lateral
        de fondo #0E0E0E en computadora, y detrás de una hamburguesa en el
        teléfono. Dos cosas que esta casa ya había decidido no hacer — los
        cuatro destinos van fijos y a la vista, iguales en teléfono y en
        computadora (por eso se borró `Sidebar.tsx` del lado del cliente), y
        no hay fondos negros.

        El que opera esto lo abre todos los días. Con los momentos
        escondidos, cambiar de momento cuesta dos toques en vez de uno, y
        quien recién entra al equipo no ve el mapa: ve un título y una
        rayita.

        Lo que la barra lateral también guardaba —quién soy y cómo salgo— se
        mudó al encabezado, que es donde vive en el resto de la app.
      */}

      {/* ─── MAIN CONTENT ──────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-16 border-b border-gold/10 flex items-center gap-3 px-4 md:px-6 shrink-0 bg-black/20 backdrop-blur-md">
          {/* La hamburguesa no tiene qué abrir: los cuatro momentos están
              abajo, fijos. */}
          <h2 className="text-[20px] leading-tight truncate min-w-0" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-cream)' }}>
            {tituloDelMomento}
          </h2>
          <div className="ml-auto flex items-center gap-2">
            {/* Venían al pie de la barra lateral. Acá el avatar abre los
                ajustes de perfil —era un engranaje aparte de 28 px, por
                debajo de la zona táctil— y la salida queda como ícono, que
                es como está en el resto de la app. */}
            <button
              onClick={() => { setAdminDraft({ nombre: adminProfile.nombre, cargo: adminProfile.especialidad || 'Director' }); setShowAdminSettings(true); }}
              className="w-11 h-11 flex items-center justify-center shrink-0"
              title={`${adminProfile.nombre} · ajustes de perfil`}
              aria-label={`${adminProfile.nombre} · ajustes de perfil`}
            >
              <span className="w-9 h-9 rounded-full overflow-hidden bg-gold/10 flex items-center justify-center text-[15px] font-bold border border-gold/18">
                {adminAvatar
                  ? <img loading="lazy" src={adminAvatar} alt="" className="w-full h-full object-cover" />
                  : adminProfile.nombre.charAt(0).toUpperCase()}
              </span>
            </button>
            <button
              onClick={onSignOut}
              className="w-11 h-11 flex items-center justify-center rounded-full text-cream/75 hover:text-cream hover:bg-gold/10 transition-colors shrink-0"
              title="Salir del sistema"
              aria-label="Salir del sistema"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <NotificationBell
              userId={adminProfile.id}
              size="sm"
              onNavigate={(url) => {
                // Mapea accion_url → tab del panel admin (+ abre modal de tarea si viene tareaId)
                if (url.includes('/admin') && url.includes('tab=tareas')) {
                  setMainTab('tareas');
                  const match = url.match(/[?&]tareaId=([0-9a-f-]+)/i);
                  if (match) setPendingTareaId(match[1]);
                } else if (url.includes('/admin/clientes')) {
                  setMainTab('clientes');
                } else if (url.includes('/admin/mensajes')) {
                  setMainTab('mensajes');
                }
              }}
            />
          </div>
        </header>

        {/* `pb-28`: la barra de los cuatro momentos flota encima del final
            del contenido. Sin esto, el último botón de cada pantalla queda
            debajo de ella y no se puede tocar — que es justo el defecto que
            esta barra viene a sacar, no a traer. */}
        <div className={`flex-1 scrollbar-hide pb-28 ${mainTab === 'mensajes' ? 'overflow-hidden flex flex-col' : mainTab === 'pipeline' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto p-6'}`}>

          {/* ═══ LAS PESTAÑAS DEL MOMENTO, ARRIBA ═══

              Su comentario decía «se dibuja como pestañas arriba del
              contenido» y estaban escritas DOS MIL LÍNEAS más abajo, después
              de todos los bloques de cada tab: en pantalla caían al final,
              debajo de todo. Nadie lo había visto porque abajo no choca con
              nada; al poner la barra de los cuatro momentos quedaron atrás de
              ella, con «Campañas» tapada a la mitad.

              Van donde decía el comentario: lo primero debajo del encabezado,
              que es donde se busca con qué seguir. */}
          {/* Lo que vive adentro del momento. Nada quedó inalcanzable: lo que
              antes era una entrada del menú ahora es una pestaña de acá. */}
          {momentoActual === 'mas' && mainTab !== 'mas' && (
            <button onClick={() => setMainTab('mas')}
              className="mb-5 inline-flex w-auto self-start rounded-lg px-3 py-1.5 text-sm font-semibold border border-cream/15 text-cream/70 hover:text-cream min-h-[44px]">
              ← Más · {MAS.find((m) => m.id === mainTab)?.label}
            </button>
          )}
          {momentoActual !== 'mas' && pestanasDelMomento.length > 1 && (
            <div className="flex gap-2 flex-wrap mb-5">
              {pestanasDelMomento.map((h) => (
                <button key={h.id} onClick={() => setMainTab(h.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    mainTab === h.id
                      ? 'bg-gold/20 border border-gold/50 text-gold'
                      : 'border border-cream/15 text-cream/60 hover:text-cream/85'}`}>
                  {h.label}
                </button>
              ))}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: ACTIVACIÓN (Checklist Pre-Activación por cliente)
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'pipeline' && (
            <>
              {/* El servicio contratado y qué le falta de ese servicio.
                  Antes esto se adivinaba del plan de acceso —un cliente de
                  $497 figuraba con $5.000 de instalación— y se montaba sin
                  los tildes, así que decía «le faltan 42» para todos. */}
              {selectedCliente && (
                <div className="mb-6">
                  <ServicioDelCliente
                    clienteId={selectedCliente.id}
                    nombre={selectedCliente.nombre}
                    servicio={(selectedCliente as { servicio_contratado?: string | null }).servicio_contratado}
                    cima={(selectedCliente as { cima_incluida?: boolean | null }).cima_incluida}
                    acceso={(selectedCliente as { acceso_tipo?: string | null }).acceso_tipo}
                    inicio={selectedCliente.fecha_inicio}
                    adminId={adminProfile.id}
                  />
                </div>
              )}

              {/* G4 · El proceso de activación — la guía operativa de Lupe */}
              <div className="rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/[0.05] to-transparent p-5 mb-4 mx-1">
                <p className="text-sm font-bold uppercase tracking-widest text-gold mb-3">📋 El proceso de activación (cliente nuevo, paso a paso)</p>
                <ol className="grid md:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-cream/70 list-decimal list-inside">
                  <li>Crear su subcuenta GHL desde el snapshot maestro</li>
                  <li>Alta en TCD (botón Nuevo cliente) — mail + contraseña temporal + plan</li>
                  <li><strong className="text-cream/90">Marcar qué servicio contrató</strong>, acá arriba — decide cuánto le debe el equipo</li>
                  <li>Alta en MiClínica Digital (misma identidad)</li>
                  <li>Bienvenida por mail: las 2 llaves y sus accesos. Las dudas van por Soporte, dentro de la app</li>
                  <li>Día 1: verificar el Pacto firmado y la Foto de Partida</li>
                  <li>Semana 1: la ronda diaria del semáforo (verde = no tocar)</li>
                  <li>Día 22-26: acompañar el montaje técnico (sistema + dominio)</li>
                  <li>Día 29: verificar la campaña ENCENDIDA (evidencia en su ficha)</li>
                </ol>
              </div>
              <PreactivacionMatriz clientes={clientes} adminId={adminProfile.id} />
          </>
            )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: CLIENTES
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'clientes' && !selectedCliente && (
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Con el soporte cerrado, esto va primero: el equipo tiene que
                  saber que lo que escriba hoy se contesta más adelante. */}
              {sinSoporteHoy(pausas) ? (
              <SinSoportePanel
                pausas={pausas}
                vigente={sinSoporteHoy(pausas)}
                cuantos={clientes.length}
                quien={(adminProfile as { nombre?: string } | null)?.nombre ?? 'el equipo'}
                onCambio={setPausas}
              />
              ) : null}

              {/* Cerrar el soporte unos días: fiestas, mudanzas, lo que haga falta. */}

              {/* Header row */}
              <div className="flex items-center justify-between gap-4">
                {/* `flex-wrap` y `shrink-0` en los filtros: en el teléfono los tres
                    entraban en un solo renglón y cada uno se encogía —el de planes
                    quedaba en 126 px— así que «Todos los planes» pasaba a dos
                    renglones con el chevron flotando en el medio, o salía cortado.
                    Envueltos, cada filtro conserva su ancho y bajan de a uno. */}
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/45" />
                    <input
                      type="text"
                      value={clientSearch}
                      onChange={e => setClientSearch(e.target.value)}
                      placeholder="Buscar por nombre..."
                      className="w-full bg-black/20 border border-gold/12 rounded-lg py-2.5 pl-10 pr-4 text-sm text-cream focus:outline-none focus:border-gold/50 transition-all"
                    />
                  </div>
                  <CustomSelect
                    value={filtroPlan}
                    onChange={(val) => setFiltroPlan(val)}
                    options={[
                      { value: 'ALL', label: 'Todos los negocios' },
                      { value: 'coleccion', label: 'Colección Libres' },
                      ...ESCALONES.map((e) => ({ value: e.id, label: `${e.nombre} · ${e.precio}` })),
                    ]}
                    /* `w-52`, no `w-44`: «Todos los planes» pedía 143 px y la caja
                       daba 126. Medido, no estimado. */
                    className="w-52 shrink-0"
                  />
                  <CustomSelect
                    value={filtroStatus}
                    onChange={(val) => setFiltroStatus(val as UserStatus | 'ALL')}
                    options={[
                      { value: 'ALL', label: 'Todos los estados' },
                      { value: 'ACTIVE', label: 'Activos' },
                      { value: 'ONBOARDING', label: 'Onboarding' },
                      { value: 'PAUSED', label: 'Pausados' },
                      { value: 'CHURNED', label: 'Inactivos' },
                      { value: 'COMPLETED', label: 'Completados' },
                    ]}
                    className="w-52 shrink-0"
                  />
                </div>
                <button
                  onClick={() => setShowMigrationWizard(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gold/18 text-sm font-semibold text-gold hover:bg-gold/10 transition-all"
                >
                  <Sparkles className="w-4 h-4" /> Migrar cliente
                </button>
                <button
                  onClick={() => setShowNuevoCliente(true)}
                  className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-gold/20"
                >
                  <Plus className="w-4 h-4" /> Nuevo Cliente
                </button>
              </div>

              {/* Client table */}
              <div className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                {loading ? (
                  <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
                ) : clientesOrdenados.length === 0 ? (
                  <div className="text-center py-16">
                    <Users className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                    <p className="text-cream/55 text-sm">Sin clientes que coincidan</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="border-b border-gold/10">
                        {['Nombre', 'Compró', 'Inicio', 'Día', 'Último ingreso', 'Estado', 'Progreso'].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-sm font-bold uppercase tracking-widest text-cream/55">{h}</th>
                        ))}
                        {adminRol === 'owner' && (
                          <th className="px-4 py-3"><span className="sr-only">Acciones</span></th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {clientesOrdenados.map(c => {
                        const pct = c.tareas_total > 0
                          ? Math.round((c.tareas_completadas / c.tareas_total) * 100)
                          : (c.progreso_porcentaje ?? 0);
                        const st = c.status ?? 'ACTIVE';
                        const stCfg = STATUS_CONFIG[st];
                        return (
                          <tr
                            key={c.id}
                            onClick={() => { setSelectedCliente(c); setDetalleTab('resumen'); setIaRecomendacion(''); }}
                            className="bg-panel hover:bg-surface border-b border-gold/10 cursor-pointer transition-colors group"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/12 flex items-center justify-center text-sm font-bold text-cream shrink-0">
                                  {c.nombre.charAt(0).toUpperCase()}
                                </div>
                                <span className="min-w-0">
                                  <span className="block text-sm font-medium text-cream group-hover:text-gold transition-colors truncate max-w-[220px]">{c.nombre}</span>
                                  <span className="block text-sm text-cream/55 truncate max-w-[220px]">{c.email}</span>
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm font-semibold px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/20 whitespace-nowrap">
                                {ESCALONES.find((e) => e.id === escalonDe(c))?.nombre ?? c.plan}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-cream/65 whitespace-nowrap">{c.fecha_inicio ? new Date(c.fecha_inicio + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' }) : '—'}</td>
                            <td className="px-4 py-3 text-sm text-cream/75 font-medium whitespace-nowrap">Día {c.dia_programa}{c.dias_atraso > 0 && <span className={`${c.dias_atraso > 3 ? 'text-danger' : 'text-gold'} block text-sm font-normal`} title={`${c.dias_atraso} días hábiles de atraso`}>{c.dias_atraso} de atraso</span>}
</td>
                            <td className="px-4 py-3 text-sm text-cream/65 whitespace-nowrap">
                              {c.ultimo_ingreso
                                ? new Date(c.ultimo_ingreso).toLocaleDateString('es', { day: 'numeric', month: 'short' })
                                : 'nunca'}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className="text-sm font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap"
                                style={{
                                  color: STATUS_BADGE_COLOR[st] ?? '#5C6670',
                                  borderColor: `${STATUS_BADGE_COLOR[st] ?? '#5C6670'}55`,
                                }}
                              >
                                {stCfg?.label ?? st}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-gold/5 rounded-full overflow-hidden w-20">
                                  <div
                                    className="h-full rounded-full bg-gold"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-sm text-cream/65 w-8 text-right">{pct}%</span>
                              </div>
                            </td>
                            {adminRol === 'owner' && (
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); setClienteAEliminar(c); }}
                                  title="Eliminar cliente"
                                  className="p-2 rounded-lg text-cream/55 hover:text-danger hover:bg-danger/10 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Client detail view ── */}
          {mainTab === 'clientes' && selectedCliente && (
            <div className="flex gap-6" style={{ height: 'calc(100vh - 120px)' }}>
              {/* Left: client list narrow */}
              <div className="w-[240px] shrink-0 flex flex-col">
                <button
                  onClick={() => setSelectedCliente(null)}
                  className="flex items-center gap-2 text-sm text-cream/55 hover:text-cream transition-colors mb-3"
                >
                  <ChevronRight className="w-3 h-3 rotate-180" /> Volver a la tabla
                </button>
                <div className="space-y-1.5 overflow-y-auto scrollbar-hide flex-1">
                  {clientes.map(c => (
                    <button
                      key={c.id}
                      onClick={() => { setSelectedCliente(c); setDetalleTab('resumen'); setIaRecomendacion(''); }}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        selectedCliente?.id === c.id
                          ? 'bg-gold/10 border-gold/30'
                          : 'bg-panel border-gold/10 hover:bg-gold/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${SEMAFORO_CONFIG[c.semaforo].class}`} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-cream truncate">{c.nombre}</p>
                          <p className="text-sm text-cream/55">{c.cinturon.emoji} {c.cinturon.nombre} · Día {c.dia_programa}/90 · {c.ventas_count}/10 🎉</p>
                          {c.traba_sesion && (
                            <p className="text-sm text-gold mt-0.5">🟡 trabado en: {c.traba_sesion.titulo.slice(0, 34)} (hace {c.traba_sesion.dias}d)</p>
                          )}
                          {!c.traba_sesion && c.dias_sin_sesion !== null && c.dias_sin_sesion >= 4 && (
                            <p className="text-sm text-red-400 mt-0.5">🔴 sin sesiones hace {c.dias_sin_sesion}d</p>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: detail panel */}
              <div className="flex-1 card-panel border border-gold/12 rounded-2xl overflow-hidden flex flex-col shadow-2xl relative">
                {/* Header */}
                <div className="absolute top-0 right-0 p-4 z-10">
                  <button onClick={() => setSelectedCliente(null)} className="p-2 rounded-full bg-black/40 text-cream/75 hover:text-cream hover:bg-gold/10 transition-colors backdrop-blur-md">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-8 border-b border-gold/10 flex items-center gap-5 shrink-0 bg-surface/30">
                  <div className="w-16 h-16 rounded-2xl bg-gold/20 border border-gold/30 flex items-center justify-center text-xl font-bold text-gold shadow-inner">
                    {selectedCliente.nombre.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <h3 className="text-2xl font-light text-cream tracking-tight">{selectedCliente.nombre}</h3>
                      {(selectedCliente.traba_sesion || (selectedCliente.dias_sin_sesion !== null && selectedCliente.dias_sin_sesion >= 4)) && (
                        <button
                          onClick={() => {
                            const nombre = selectedCliente.nombre.split(' ')[0];
                            const msj = selectedCliente.traba_sesion
                              ? `${nombre}, vi que "${selectedCliente.traba_sesion.titulo}" te está esperando hace ${selectedCliente.traba_sesion.dias} días. Los cuartos no se limpian solos — ¿qué te frenó? Cuéntame y lo destrabamos juntos. De frente, no de costado.`
                              : `${nombre}, hace ${selectedCliente.dias_sin_sesion} días que no te vemos en el Camino. El camino no se camina solo — ¿qué está pasando? Escríbeme y retomamos hoy, aunque sea 20 minutos.`;
                            // El mensaje se deja escrito en el chat igual, así
                            // que si la copia falla no se pierde nada: por eso
                            // acá no hay aviso de error.
                            void copiar(msj);
                            setDetalleTab('mensajes');
                            setEmpujonListo(msj);
                          }}
                          className="px-2.5 py-1 rounded-lg text-sm font-bold uppercase tracking-wider bg-gold/15 text-gold border border-gold/30 hover:bg-gold/25 transition-colors"
                          title="Copia el mensaje de empujón (en la voz de Javo) y abre el chat"
                        >⚡ Empujón</button>
                      )}
                      <span className={`px-2 py-0.5 rounded-md text-sm font-bold uppercase tracking-wider ${selectedCliente.plan === 'DFY' ? 'bg-gold/20 text-gold border border-gold/30' : selectedCliente.plan === 'IMPLEMENTACION' ? 'bg-success/20 text-success border border-success/30' : 'bg-gold/20 text-gold border border-gold/30'}`}>
                        {selectedCliente.plan}
                      </span>
                      {/* Status badge + quick change */}
                      <div className="flex items-center gap-1.5 relative">
                        <CustomSelect
                          value={selectedCliente.status ?? 'ACTIVE'}
                          onChange={(val) => cambiarStatusCliente(val as UserStatus)}
                          options={Object.entries(STATUS_CONFIG).map(([val, cfg]) => ({ value: val, label: cfg.label }))}
                          className="min-w-[120px]"
                        />
                        {statusCambiando && <Loader2 className="w-3 h-3 text-gold animate-spin" />}
                      </div>
                      {/* Toggle acceso completo agentes */}
                      <button
                        onClick={toggleFullAgentAccess}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-bold transition-all border ${
                          selectedCliente.full_agent_access
                            ? 'bg-success/15 text-success border-success/30 hover:bg-success/25'
                            : 'bg-gold/10 text-gold border-gold/30 hover:bg-gold/20'
                        }`}
                      >
                        <Bot className="w-4 h-4" />
                        {selectedCliente.full_agent_access ? 'Agentes Activados' : 'Activar Agentes'}
                      </button>
                      {/* Cambiar email */}
                      <button
                        onClick={() => { setNewEmailInput(''); setShowChangeEmailModal(true); }}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-bold transition-all border bg-gold/10 text-gold border-gold/30 hover:bg-gold/20"
                      >
                        <Mail className="w-4 h-4" />
                        Cambiar email
                      </button>
                      {/* Reset de contraseña */}
                      <button
                        onClick={handleSendReset}
                        disabled={sendingReset}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-bold transition-all border bg-cream/5 text-cream/70 border-cream/10 hover:bg-cream/10 disabled:opacity-50"
                      >
                        {sendingReset ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                        Enviar reset
                      </button>
                    </div>
                    <p className="text-sm text-cream/75 flex items-center gap-2">
                      <Lock className="w-3 h-3 text-cream/45" /> {selectedCliente.email}
                      {selectedCliente.especialidad && <><span>·</span> {selectedCliente.especialidad}</>}
                    </p>
                  </div>
                </div>

                {/* Tabs nav */}
                <div className="flex border-b border-gold/10 px-6 shrink-0 bg-black/20">
                  {detailTabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setDetalleTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-4 text-sm font-semibold uppercase tracking-wider transition-all relative ${
                        detalleTab === tab.id
                          ? 'text-gold'
                          : 'text-cream/55 hover:text-cream/80'
                      }`}
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      {tab.label}
                      {detalleTab === tab.id && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-t-full" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-hide bg-black/10">
                  {detalleLoading ? (
                    <div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
                  ) : (
                    <>
                      {/* ── RESUMEN ── */}
                      {detalleTab === 'resumen' && (
                        <div className="space-y-6">
                          {/* Cómo le va con lo que ya puso a andar: la frase con la que se le escribe. */}
                          <NumerosDelCliente
                            nombre={selectedCliente.nombre ?? 'Este cliente'}
                            filas={numerosPorCliente[selectedCliente.id] ?? []}
                          />
                          {/* Qué montó antes de encender, y los links para
                              mirar su campaña. Hasta hoy los ocho candados
                              vivían en su navegador y el equipo no los veía. */}
                          {/* Cuántas sesiones tuvo de verdad y hace cuánto que
                              no tiene una. Es lo único de la oferta que no
                              dejaba rastro en la app. */}
                          <AcompanamientoDelCliente
                            clienteId={selectedCliente.id}
                            servicio={(selectedCliente as { servicio_contratado?: string | null }).servicio_contratado}
                          />
                          <MontajeDelCliente
                            clienteId={selectedCliente.id}
                            nombre={selectedCliente.nombre ?? 'Este cliente'}
                          />
                          {/* Abrirle todo el material sin esperar su día del
                              Camino. Hace falta para el de La Instalación, que
                              no lo recorre, y para el que renovó. */}
                          <BibliotecaDelCliente
                            clienteId={selectedCliente.id}
                            nombre={selectedCliente.nombre ?? 'Este cliente'}
                            abierta={Boolean((selectedCliente as { biblioteca_abierta?: boolean }).biblioteca_abierta)}
                            abiertaEl={(selectedCliente as { biblioteca_abierta_el?: string | null }).biblioteca_abierta_el}
                            quienCarga={(adminProfile as { id?: string }).id}
                            onCambio={(abierta) => {
                              setSelectedCliente((c) => (c ? { ...c, biblioteca_abierta: abierta } as typeof c : c));
                              setClientes((cs) => cs.map((c) => (c.id === selectedCliente.id
                                ? { ...c, biblioteca_abierta: abierta } as typeof c : c)));
                            }}
                          />
                          {/* Para que el semáforo no marque en rojo a quien trabaja por fuera de la app. */}
                          <HechoAfueraPanel
                            usuarioId={selectedCliente.id}
                            abiertas={jornadasAbiertas({
                              id: selectedCliente.id,
                              nombre: selectedCliente.nombre ?? '',
                              fecha_inicio: selectedCliente.fecha_inicio,
                              completadas: selectedCliente.completadas,
                            })}
                            yaMarcadas={marcadasAfuera}
                            quien={(adminProfile as { nombre?: string }).nombre ?? 'el equipo'}
                            onCambio={(clave, marcada) => {
                              setMarcadasAfuera((prev) => {
                                const next = new Set(prev);
                                if (marcada) next.add(clave); else next.delete(clave);
                                return next;
                              });
                              void cargarClientes();
                            }}
                          />

                          {/* ═══ El plan comercial: activar el pago con un click ═══ */}
                          <div className="bg-panel border border-gold/15 rounded-2xl p-4">
                            <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold mb-2">Plan comercial · la escalera</p>
                            <div className="flex flex-wrap gap-2">
                              {/* Cuánto dura cada escalón sale de `laVentanaDeAcceso`, que
                                  es la misma declaración que usan las dos rutas de pago.
                                  Antes estaba escrito acá a mano y no coincidía en tres de
                                  los cinco: la Semana Blanca daba 7 días en vez de 21, y a
                                  los pagos les ponía un corte que la ruta automática no les
                                  pone. Como el acceso hoy se abre SIEMPRE desde este botón,
                                  el número de acá era el único que llegaba al cliente. */}
                              {([['blanco','⚪ Tu nuevo precio'],['amarillo','🟡 Tu Base'],['verde','🟢 Tu Sistema'],['negro','⬛ La Base'],['completo','Cliente clásico']] as const).map(([p, label]) => (
                                <button key={p}
                                  onClick={async () => {
                                    if (!supabase) return;
                                    const hasta = accesoHasta(p);
                                    const { error } = await db().from('profiles').update({ plan_comercial: p, acceso_hasta: hasta }).eq('id', selectedCliente.id);
                                    if (error) toast.error('No se pudo cambiar el plan');
                                    else { toast.success(`Plan ${label} activado`); void cargarClientes(); }
                                  }}
                                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${((selectedCliente as { plan_comercial?: string }).plan_comercial ?? 'completo') === p ? 'border-gold text-goldhi bg-gold/10' : 'border-[rgba(242,239,233,0.15)] text-cream/75 hover:border-gold/40'}`}>
                                  {label} <span className="text-cream/55 num-tab">({cuantoDura(p)})</span>
                                </button>
                              ))}
                            </div>
                            <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold mt-3 mb-2">Reservó (lo que eligió en el WhatsApp)</p>
                            {/* Lo que se le muestra al cliente sale de acá. Las opciones
                                eran los colores de la escalera vieja, así que la app le
                                decía «tu lugar está reservado · $497» de un precio que ya
                                no se vende. Lo anotado entonces no se borra: se avisa, y
                                mientras no se elija uno de hoy el cliente ve el escalón
                                que sigue, que es verdad siempre. */}
                            {(() => {
                              const guardado = (selectedCliente as { plan_reservado?: string | null }).plan_reservado ?? '';
                              if (!guardado || ofertaReservada(guardado)) return null;
                              return (
                                <p className="text-sm text-cream/60 mb-2">
                                  Anotado con la escalera anterior: <span className="text-goldhi">{guardado}</span>. Elige el escalón de hoy para que lo vea en su pantalla.
                                </p>
                              );
                            })()}
                            <div className="flex flex-wrap gap-2">
                              {/* El nombre y el precio salen de `cuadroTickets`, que es
                                  donde vive lo que Javo vende. Escritos a mano acá, «La
                                  Instalación · $5.000» siguió en pantalla después de que
                                  el precio pasara a $6.000, y en enero vuelve a subir. */}
                              {([['base', `${TICKETS.base.nombre} · $${TICKETS.base.precio.toLocaleString('es-AR')}`],
                                 ['ascenso', `${TICKETS.ascenso.nombre} · $${TICKETS.ascenso.precio.toLocaleString('es-AR')}`],
                                 ['instalacion', `${TICKETS.instalacion.nombre} · $${TICKETS.instalacion.precio.toLocaleString('es-AR')}`],
                                 ['', 'Sin reserva']] as const).map(([p, label]) => (
                                <button key={p || 'ninguno'}
                                  onClick={async () => {
                                    if (!supabase) return;
                                    const { error } = await db().from('profiles').update({ plan_reservado: p || null }).eq('id', selectedCliente.id);
                                    if (error) toast.error('No se pudo guardar la reserva');
                                    else { toast.success(p ? `Reserva: ${label}` : 'Reserva quitada'); void cargarClientes(); }
                                  }}
                                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${(((selectedCliente as { plan_reservado?: string | null }).plan_reservado ?? '') === p) ? 'border-gold text-goldhi bg-gold/10' : 'border-[rgba(242,239,233,0.15)] text-cream/75 hover:border-gold/40'}`}>
                                  {label}
                                </button>
                              ))}
                            </div>
                            <p className="text-sm text-cream/35 mt-2">Al confirmar un comprobante: un click en el plan pagado y el acceso se extiende solo.</p>
                          </div>
                          <AdnPermisosControl
                            clienteId={selectedCliente.id}
                            agentesActuales={selectedCliente.agentes_activos ?? []}
                            modulosActuales={selectedCliente.modulos_activos ?? []}
                            adnActuales={selectedCliente.adn_edit_secciones ?? []}
                            onSaved={() => { void cargarClientes(); }}
                          />
                          <div className="grid grid-cols-4 gap-3">
                            <div className="bg-panel border border-gold/10 rounded-2xl p-4 text-center">
                              <p className="text-2xl font-light text-cream">{selectedCliente.dia_programa}</p>
                              <div className="mt-3"><CintaCinturon cinturon={{ ...selectedCliente.cinturon, id: 'c', hito: '' } as never} variante="linea" /></div>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {[{ l: '+30d', d: 30, t: 'Extensión 30 días' }, { l: '+60d', d: 60, t: 'Extensión 60 días' }, { l: '+90d', d: 90, t: 'Extensión 90 días' }, { l: '⏸ 14d', d: 14, t: 'Pausa 14 días' }].map((b) => (
                                  <button
                                    key={b.l}
                                    title={b.t}
                                    onClick={async () => {
                                      if (!supabase || !selectedCliente) return;
                                      if (!window.confirm(`${b.t} para ${selectedCliente.nombre}: el programa se corre ${b.d} días hacia adelante. ¿Confirmar?`)) return;
                                      const nueva = new Date(selectedCliente.fecha_inicio);
                                      nueva.setDate(nueva.getDate() + b.d);
                                      const { error } = await db().from('profiles').update({ fecha_inicio: nueva.toISOString().split('T')[0] }).eq('id', selectedCliente.id);
                                      if (!error) { alert(`${b.t} aplicada. Recarga la lista para ver el día nuevo.`); }
                                    }}
                                    className="px-2 py-1 rounded-md bg-gold/10 border border-gold/25 text-sm font-semibold text-gold hover:bg-gold/20 transition-colors"
                                  >{b.l}</button>
                                ))}
                              </div>
                              <p className="text-sm text-cream/55 uppercase tracking-wider mt-1">Día / 90</p>
                            </div>
                            <div className="bg-panel border border-gold/10 rounded-2xl p-4 text-center">
                              <p className="text-2xl font-light text-gold flex items-center justify-center gap-1"><Flame className="w-5 h-5" /> {selectedCliente.racha_diario}</p>
                              <p className="text-sm text-cream/55 uppercase tracking-wider mt-1">Racha diario</p>
                            </div>
                            <div className="bg-panel border border-gold/10 rounded-2xl p-4 text-center">
                              <p className="text-2xl font-light text-success">{selectedCliente.ventas_count}</p>
                              <p className="text-sm text-cream/55 uppercase tracking-wider mt-1">Ventas reales</p>
                            </div>
                            <div className={`rounded-2xl p-4 text-center border ${
                              selectedCliente.estado_garantia === 'activada' ? 'bg-danger/10 border-danger/30' :
                              selectedCliente.estado_garantia === 'en_riesgo' ? 'bg-gold/10 border-gold/30' :
                              'bg-panel border-gold/10'
                            }`}>
                              <Shield className={`w-6 h-6 mx-auto mb-1 ${
                                selectedCliente.estado_garantia === 'activada' ? 'text-danger' :
                                selectedCliente.estado_garantia === 'en_riesgo' ? 'text-gold' : 'text-cream/45'
                              }`} />
                              <p className={`text-sm uppercase tracking-wider font-bold ${
                                selectedCliente.estado_garantia === 'activada' ? 'text-danger' :
                                selectedCliente.estado_garantia === 'en_riesgo' ? 'text-gold' : 'text-cream/55'
                              }`}>{selectedCliente.estado_garantia === 'activada' ? 'Garantía' : selectedCliente.estado_garantia === 'en_riesgo' ? 'En riesgo' : 'En camino'}</p>
                            </div>
                          </div>

                          {/* ── PIPELINE ── */}
                          {(() => {
                            const clienteFase = getFaseFromProgress(selectedCliente.tareas_completadas);
                            const rawIdx = PIPELINE_STAGES.findIndex(s => s.fase === clienteFase);
                            const activeIdx = rawIdx === -1 ? 0 : rawIdx;
                            return (
                              <div className="bg-panel border border-gold/10 rounded-2xl p-5">
                                <p className="text-sm font-bold uppercase tracking-widest text-cream/55 mb-5">Pipeline del Programa</p>
                                <div className="flex items-start">
                                  {PIPELINE_STAGES.map((stage, i) => {
                                    const isActive = i === activeIdx;
                                    const isDone = i < activeIdx;
                                    return (
                                      <React.Fragment key={stage.label}>
                                        <div className="flex flex-col items-center gap-2 flex-1">
                                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 transition-all ${
                                            isActive
                                              ? 'bg-gold border-gold'
                                              : isDone
                                              ? 'bg-success/15 border-success/60'
                                              : 'bg-ink border-gold/10'
                                          }`}>
                                            {isDone
                                              ? <Check className="w-3.5 h-3.5 text-success" />
                                              : isActive
                                              ? <span className="w-2.5 h-2.5 bg-ink rounded-full block" />
                                              : <span className={`text-sm font-bold ${isActive ? 'text-ink' : 'text-cream/20'}`}>{i + 1}</span>
                                            }
                                          </div>
                                          <div className="text-center px-1">
                                            <p className={`text-sm font-semibold leading-tight ${
                                              isActive ? 'text-gold' : isDone ? 'text-success/70' : 'text-cream/25'
                                            }`}>{stage.label}</p>
                                            <p className={`text-sm mt-0.5 ${isActive ? 'text-gold/60' : 'text-cream/15'}`}>{stage.sub}</p>
                                          </div>
                                        </div>
                                        {i < PIPELINE_STAGES.length - 1 && (
                                          <div className={`h-[2px] flex-1 mt-4 rounded-full mx-0.5 ${
                                            i < activeIdx ? 'bg-success/30' : 'bg-gold/8'
                                          }`} />
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-panel border border-gold/10 rounded-2xl p-5">
                              <p className="text-sm text-cream/55 uppercase tracking-widest mb-1 font-bold">Progreso de Tareas</p>
                              <div className="flex items-end gap-2 mb-3">
                                <p className="text-3xl font-light text-cream">{selectedCliente.tareas_completadas}</p>
                                <p className="text-sm text-cream/55 mb-1">/ {selectedCliente.tareas_total}</p>
                              </div>
                              <div className="h-2 bg-gold/5 rounded-full overflow-hidden">
                                <div className="h-full bg-gold rounded-full" style={{ width: `${selectedCliente.tareas_total > 0 ? Math.round((selectedCliente.tareas_completadas / selectedCliente.tareas_total) * 100) : 0}%` }} />
                              </div>
                            </div>
                            <div className="bg-panel border border-gold/10 rounded-2xl p-5">
                              <p className="text-sm text-cream/55 uppercase tracking-widest mb-2 font-bold">Último Diario</p>
                              {detalleDiario[0] ? (() => {
                                const d0 = detalleDiario[0];
                                const energia = d0.energia_nivel ?? d0.respuestas?.q3;
                                const logro = d0.diario_logro ?? d0.respuestas?.q4;
                                const freno = d0.diario_bloqueo ?? d0.respuestas?.q2;
                                return (
                                  <>
                                    <div className="flex items-center justify-between mb-2">
                                      <p className="text-sm text-cream/55">{new Date(d0.fecha + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                                      {d0.diario_score != null && (
                                        <span className="text-sm font-bold px-2 py-0.5 rounded-full bg-gold/15 text-gold">{d0.diario_score}/100</span>
                                      )}
                                    </div>
                                    {energia != null && (
                                      <div className="flex items-center gap-1.5 mb-2">
                                        <span className="text-sm text-cream/55 uppercase font-bold">Energía</span>
                                        <div className="flex gap-0.5">
                                          {Array.from({ length: 10 }).map((_, i) => (
                                            <div key={i} className={`w-2 h-2 rounded-sm ${i < Number(energia) ? 'bg-gold' : 'bg-gold/10'}`} />
                                          ))}
                                        </div>
                                        <span className="text-sm text-gold font-bold">{energia}/10</span>
                                      </div>
                                    )}
                                    {(d0.diario_cuerpo != null) && (
                                      <p className="text-sm text-cream/65 mb-1">Cuerpo {d0.diario_cuerpo} · Mente {d0.diario_mente} · Emociones {d0.diario_emociones}</p>
                                    )}
                                    {logro && (
                                      <p className="text-sm text-cream/80 line-clamp-2"><span className="text-success font-bold">Logro: </span>{logro}</p>
                                    )}
                                    {freno && (
                                      <p className="text-sm text-cream/75 mt-1 line-clamp-1"><span className="text-gold font-bold">Freno: </span>{freno}</p>
                                    )}
                                  </>
                                );
                              })() : <p className="text-sm text-cream/45">Sin entradas de diario aún</p>}
                            </div>
                          </div>

                          <div className="bg-gold/5 border border-gold/20 rounded-2xl p-6 relative overflow-hidden">
                            <Bot className="absolute -right-6 -bottom-6 w-32 h-32 text-cream/5" />
                            <div className="relative z-10">
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-lg bg-gold/20 flex items-center justify-center">
                                    <Bot className="w-4 h-4 text-gold" />
                                  </div>
                                  <p className="text-sm font-bold uppercase tracking-widest text-gold">Coach AI Assistant</p>
                                </div>
                                <button
                                  onClick={generarRecomendacion} disabled={iaLoading}
                                  className="btn-primary flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50 shadow-lg shadow-gold/20"
                                >
                                  {iaLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                                  Analizar y Sugerir
                                </button>
                              </div>
                              {iaRecomendacion ? (
                                <div className="bg-black/20 rounded-xl p-4 border border-gold/20">
                                  <div className="prose prose-invert prose-sm max-w-none prose-p:my-2 prose-p:leading-relaxed prose-headings:text-cream prose-headings:font-semibold prose-headings:mt-3 prose-headings:mb-1 prose-strong:text-gold prose-strong:font-semibold prose-li:text-cream/85 prose-li:my-0.5 prose-p:text-cream/90">
                                    <Markdown>{iaRecomendacion}</Markdown>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-sm text-cream/55">Haz clic en Analizar para que la IA escanee el perfil, métricas diarias y tareas pendientes de este cliente para crear recomendaciones proactivas de coaching.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ── DIARIO ── */}
                      {detalleTab === 'mentor' && (
                <div className="space-y-5">
                  <p className="text-sm text-cream/65">Todo lo que este cliente habló con el Mentor y sus entrenadores — sus respuestas, sus trabas, sus miedos. <strong className="text-gold">Acá ves dónde intervenir.</strong></p>
                  {convsLoading ? (
                    <p className="text-sm text-cream/55">Trayendo sus conversaciones…</p>
                  ) : convsCliente.length === 0 ? (
                    <div className="py-8 text-center border border-dashed border-gold/12 rounded-xl">
                      <p className="text-sm text-cream/65">Todavía no habló con el Mentor.</p>
                      <p className="text-sm text-cream/45 mt-1">La primera conversación llega con la Sesión 1.</p>
                    </div>
                  ) : (
                    convsCliente.map((c) => (
                      <details key={c.agente} className="rounded-xl border border-gold/12 bg-panel overflow-hidden">
                        <summary className="px-4 py-3 cursor-pointer text-sm font-semibold text-cream/85 hover:bg-gold/5 transition-colors">
                          💬 {c.agente} <span className="text-sm text-cream/35 ml-2">{c.mensajes.length} mensajes</span>
                        </summary>
                        <div className="max-h-96 overflow-y-auto px-4 pb-4 space-y-2">
                          {c.mensajes.map((msg, i) => (
                            <div key={i} className={`text-sm leading-relaxed p-2.5 rounded-lg ${msg.role === 'user' ? 'bg-gold/8 text-cream/90 ml-6' : 'bg-cream/4 text-cream/75 mr-6'}`}>
                              <span className="text-sm font-bold uppercase tracking-wider opacity-50 block mb-0.5">{msg.role === 'user' ? 'Cliente' : c.agente}</span>
                              {msg.content}
                            </div>
                          ))}
                        </div>
                      </details>
                    ))
                  )}
                </div>
              )}
              {detalleTab === 'sesiones' && (
                <div className="space-y-3">
                  {detalleSesiones.length === 0 && (
                    <p className="text-sm text-white/55 py-8 text-center">Todavía no hay sesiones registradas. Cuando el cliente abra su primera Sesión Viva, acá vas a ver su viaje completo: emoción de entrada y salida, duración real, compromisos y pausas.</p>
                  )}
                  {detalleSesiones.map((sl) => {
                    const emo: Record<string, string> = { enfocado: '🎯', con_dudas: '🤔', cansado: '😮‍💨', con_miedo: '😰', encendido: '🔥', en_paz: '🌿', orgulloso: '🏆' };
                    const compromisos = Array.isArray(sl.compromisos) ? (sl.compromisos as string[]) : [];
                    const dur = Number(sl.duracion_seg ?? 0);
                    const durTxt = dur >= 3600 ? `${Math.floor(dur / 3600)}h ${Math.floor((dur % 3600) / 60)}m` : `${Math.floor(dur / 60)}m`;
                    const fecha = sl.created_at ? new Date(String(sl.created_at)).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : '';
                    const abierta = !sl.completada;
                    const pausas = Number(sl.pausas ?? 0);
                    return (
                      <div key={String(sl.id)} className={`rounded-xl border p-4 ${abierta ? 'border-gold/30 bg-gold/5' : 'border-white/10 bg-white/[0.03]'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{String(sl.meta_titulo ?? sl.meta_codigo)}</p>
                            <p className="text-sm text-white/55 mt-0.5">
                              {fecha} · {durTxt} de trabajo{pausas > 0 ? ` · ${pausas} pausa${pausas === 1 ? '' : 's'}` : ''}{abierta ? ' · 🟡 EN CURSO / PAUSADA' : ''}
                            </p>
                          </div>
                          <div className="shrink-0 text-lg" title={`${String(sl.checkin_emocion ?? '')} → ${String(sl.checkout_emocion ?? '')}`}>
                            {emo[String(sl.checkin_emocion)] ?? '·'} <span className="text-white/45 text-sm">→</span> {emo[String(sl.checkout_emocion)] ?? '·'}
                          </div>
                        </div>
                        {sl.checkin_objetivo ? <p className="text-sm text-white/55 mt-2">Objetivo: {String(sl.checkin_objetivo)}</p> : null}
                        {compromisos.length > 0 && (
                          <div className="mt-2 space-y-0.5">
                            <p className="text-sm font-bold uppercase tracking-wider text-success">Compromisos</p>
                            {compromisos.map((c, i) => <p key={i} className="text-sm text-white/70">• {c}</p>)}
                          </div>
                        )}
                        {sl.resumen_consolidado ? <p className="text-sm text-white/65 mt-2 italic line-clamp-3">{String(sl.resumen_consolidado)}</p> : null}
                      </div>
                    );
                  })}
                </div>
              )}
              {detalleTab === 'evidencias' && (
                <div className="space-y-4">
                  <p className="text-sm text-cream/65">Las pruebas que subió el cliente en cada sesión-hito: la foto de la quema, el audio de su precio, la captura de la campaña, el comprobante del pago. <strong className="text-gold">El comprobante del primer pago es la evidencia de la garantía.</strong></p>
                  {evidenciasLoading ? (
                    <p className="text-sm text-cream/55">Buscando las evidencias del camino…</p>
                  ) : evidenciasCliente.length === 0 ? (
                    <div className="py-8 text-center border border-dashed border-gold/10 rounded-xl">
                      <p className="text-sm text-cream/65">Todavía no subió evidencias.</p>
                      <p className="text-sm text-cream/45 mt-1">La primera llega con LA QUEMA (día 4).</p>
                    </div>
                  ) : (
                    evidenciasCliente.map((g) => (
                      <div key={g.meta} className="rounded-xl border border-gold/10 bg-panel p-4 space-y-3">
                        <p className="text-sm font-bold uppercase tracking-widest text-gold">Sesión {g.meta}</p>
                        {g.archivos.map((f) => {
                          const v = veredictosCliente.get(f.path);
                          const lectura = lecturaDelVeredicto(v);
                          const tono = lectura.tono === 'bien' ? 'bg-success/15 text-success'
                            : lectura.tono === 'frena' ? 'bg-danger/15 text-danger'
                            : lectura.tono === 'espera' ? 'bg-gold/15 text-gold'
                            : 'bg-cream/[0.07] text-cream/60';
                          return (
                            <div key={f.path} className="rounded-lg border border-cream/10 p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <button onClick={() => abrirEvidencia(f.path)} className="px-3 py-2 rounded-lg bg-gold/10 border border-gold/25 text-sm text-gold hover:bg-gold/20 transition-colors">
                                  📎 {f.name.length > 28 ? f.name.slice(0, 28) + '…' : f.name}
                                </button>
                                <span className={`rounded-lg px-2.5 py-1 text-sm ${tono}`}>{lectura.texto}</span>
                              </div>
                              {v?.motivo && <p className="text-sm text-cream/55 mt-2 leading-relaxed">«{v.motivo}»</p>}
                              {/* Aprobar y pedir otra, desde acá también: la
                                  cola de Hoy trae lo que espera decisión, y
                                  esta pestaña es donde se revisa el camino
                                  entero de un cliente. */}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {v?.estado !== 'aprobada' && (
                                  <button onClick={() => void decidirDesdeLaFicha(f.path, g.meta, 'aprobada', '')}
                                    className="rounded-lg px-3 py-2 text-sm font-bold bg-success/15 text-success hover:bg-success/25 transition-colors">
                                    Aprobar
                                  </button>
                                )}
                                {rechazoEnFicha?.archivo !== f.path && (
                                  <button onClick={() => setRechazoEnFicha({ archivo: f.path, meta: g.meta, motivo: v?.motivo ?? '' })}
                                    className="rounded-lg px-3 py-2 text-sm font-bold bg-danger/12 text-danger hover:bg-danger/20 transition-colors">
                                    Pedirle otra
                                  </button>
                                )}
                              </div>
                              {rechazoEnFicha?.archivo === f.path && (
                                <div className="mt-2 rounded-lg border border-danger/25 bg-danger/[0.04] p-3">
                                  <label className="block text-sm text-cream/70 mb-2">Lo que va a leer:</label>
                                  <textarea
                                    value={rechazoEnFicha.motivo}
                                    onChange={(e) => setRechazoEnFicha({ archivo: f.path, meta: g.meta, motivo: e.target.value })}
                                    rows={2}
                                    placeholder="Qué tiene que mostrar la foto que suba."
                                    className="w-full rounded-lg bg-cream/[0.05] border border-cream/15 px-3 py-2 text-sm text-cream/90 placeholder:text-cream/35"
                                  />
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    <button onClick={() => { void decidirDesdeLaFicha(f.path, g.meta, 'rechazada', rechazoEnFicha.motivo); setRechazoEnFicha(null); }}
                                      className="rounded-lg px-3 py-2 text-sm font-bold bg-danger/15 text-danger hover:bg-danger/25 transition-colors">
                                      Pedirle otra y avisarle
                                    </button>
                                    <button onClick={() => setRechazoEnFicha(null)}
                                      className="rounded-lg px-3 py-2 text-sm text-cream/60 hover:text-cream/90 transition-colors">
                                      Dejarlo así
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              )}
              {detalleTab === 'diario' && (
                        <div className="space-y-4">
                          {detalleDiario.length === 0 ? (
                            <p className="text-cream/55 text-sm text-center py-12">Sin entradas de diario</p>
                          ) : detalleDiario.map((entrada: any, i: number) => {
                            const r = entrada.respuestas ?? {};
                            const energia = entrada.energia_nivel ?? r.q3;
                            const esV3 = entrada.diario_cuerpo != null || entrada.diario_logro != null;
                            const tagLabels = Array.isArray(entrada.diario_tareas)
                              ? entrada.diario_tareas.map((id: string) => TAREAS_TAGS.find((t) => t.id === id)?.label ?? id)
                              : [];
                            return (
                              <div key={i} className="p-6 rounded-2xl bg-panel border border-gold/10">
                                <div className="flex items-center justify-between mb-4">
                                  <p className="text-sm font-semibold text-cream tracking-wide">
                                    {new Date(entrada.fecha + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    {entrada.diario_score != null && (
                                      <span className="text-sm font-bold px-2 py-0.5 rounded-full bg-gold/15 text-gold">{entrada.diario_score}/100</span>
                                    )}
                                    {energia != null && (
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-sm text-cream/55 uppercase font-bold">Energía</span>
                                        <div className="flex gap-0.5">
                                          {Array.from({ length: 10 }).map((_, idx) => (
                                            <div key={idx} className={`w-2 h-2 rounded-sm ${idx < Number(energia) ? 'bg-gold' : 'bg-gold/10'}`} />
                                          ))}
                                        </div>
                                        <span className="text-sm text-gold font-bold">{energia}/10</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {esV3 ? (
                                  <div className="space-y-3">
                                    {entrada.diario_cuerpo != null && (
                                      <div className="flex gap-6 text-sm">
                                        <span className="text-cream/75">Cuerpo <b className="text-cream">{entrada.diario_cuerpo}</b></span>
                                        <span className="text-cream/75">Mente <b className="text-cream">{entrada.diario_mente}</b></span>
                                        <span className="text-cream/75">Emociones <b className="text-cream">{entrada.diario_emociones}</b></span>
                                      </div>
                                    )}
                                    {entrada.diario_logro && <div><p className="text-sm uppercase font-bold text-success/70 mb-1">Logro</p><p className="text-sm text-cream/80">{entrada.diario_logro}</p></div>}
                                    {entrada.diario_bloqueo && <div><p className="text-sm uppercase font-bold text-gold/70 mb-1">Bloqueo</p><p className="text-sm text-cream/80">{entrada.diario_bloqueo}</p></div>}
                                    {tagLabels.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {tagLabels.map((l: string, idx: number) => (
                                          <span key={idx} className="text-sm bg-gold/5 px-2 py-1 rounded-full text-cream/75">{l}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-2 gap-4">
                                    {r.q1 && <div className="col-span-2"><p className="text-sm uppercase font-bold text-gold/70 mb-1">Cómo se sintió</p><p className="text-sm text-cream/80">{r.q1}</p></div>}
                                    {r.q4 && <div><p className="text-sm uppercase font-bold text-success/70 mb-1">Acción tomada</p><p className="text-sm text-cream/80">{r.q4}</p></div>}
                                    {r.q5 && <div><p className="text-sm uppercase font-bold text-gold/70 mb-1">Pensamiento dominante</p><p className="text-sm text-cream/80">{r.q5}</p></div>}
                                    {r.q2 && <div className="col-span-2"><p className="text-sm uppercase font-bold text-gold/70 mb-1">Lo que lo frenó</p><p className="text-sm text-cream/80">{r.q2}</p></div>}
                                    {r.q6 && <div><p className="text-sm uppercase font-bold text-gold/70 mb-1">Emoción predominante</p><p className="text-sm text-cream/80">{r.q6}</p></div>}
                                    {r.q7 && <div><p className="text-sm uppercase font-bold text-gold/70 mb-1">Plan para mañana</p><p className="text-sm text-cream/80">{r.q7}</p></div>}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* ── METRICAS ── */}
                      {detalleTab === 'metricas' && (
                        <div className="space-y-5">
                          <div className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                            <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                              <h3 className="text-sm font-bold uppercase tracking-widest text-cream/75 flex items-center gap-2">
                                <BarChart2 className="w-3.5 h-3.5 text-gold" /> Progreso por Pilar
                              </h3>
                              {metricasTareasLoading && <Loader2 className="w-3.5 h-3.5 text-gold animate-spin" />}
                            </div>
                            <div className="divide-y divide-gold/10">
                              {SEED_ROADMAP_V2.map(pilar => {
                                const metasPilar = pilar.metas.length;
                                const completadasReales = selectedCliente.tareas_por_pilar?.[pilar.numero] ?? 0;
                                const pctPilar = metasPilar > 0 ? Math.round((completadasReales / metasPilar) * 100) : 0;
                                const expandido = pilarExpandido[pilar.numero] ?? false;
                                const tareasCompletadasPilar = metricasTareas.filter((t: any) => (t.pilar_numero ?? t.pilarNumero) === pilar.numero);
                                return (
                                  <div key={pilar.numero}>
                                    <button
                                      type="button"
                                      onClick={() => completadasReales > 0 && setPilarExpandido(prev => ({ ...prev, [pilar.numero]: !expandido }))}
                                      className={`w-full flex items-center gap-3 px-5 py-3.5 transition-colors text-left bg-panel ${
                                        completadasReales > 0 ? 'hover:bg-surface cursor-pointer' : 'cursor-default'
                                      }`}
                                    >
                                      {(() => { const IC = ADMIN_PILAR_ICON_MAP[pilar.icon]; return IC ? <IC className="w-5 h-5 text-gold shrink-0" /> : <span className="w-5 h-5 shrink-0" />; })()}
                                      <span className="text-sm text-cream/80 w-36 truncate shrink-0 font-medium">{pilar.titulo}</span>
                                      <div className="flex-1 h-1.5 bg-gold/5 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${pctPilar}%` }} />
                                      </div>
                                      <span className="text-sm text-cream/55 w-10 text-right shrink-0">{completadasReales}/{metasPilar}</span>
                                      {completadasReales > 0 && (
                                        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform text-gold ${expandido ? 'rotate-180' : ''}`} />
                                      )}
                                    </button>
                                    {expandido && (
                                      <div className="px-5 pb-4 space-y-2 bg-gold/5">
                                        {pilar.metas.map(meta => {
                                          const tareaData = tareasCompletadasPilar.find((t: any) => t.meta_codigo === meta.codigo);
                                          if (!tareaData) return null;
                                          const rawOutput = tareaData.output_generado ?? null;
                                          const hasOutput = !!rawOutput;
                                          return (
                                            <button
                                              key={meta.codigo}
                                              type="button"
                                              onClick={() => abrirTareaModal(meta, tareaData, rawOutput, selectedCliente.nombre)}
                                              className="w-full text-left bg-black/20 border border-gold/12 rounded-xl overflow-hidden hover:border-gold/18 hover:bg-surface/50 transition-all group"
                                            >
                                              <div className="flex items-center gap-3 p-3.5">
                                                <CheckCircle2 className="w-4 h-4 shrink-0 text-gold" />
                                                <div className="flex-1 min-w-0">
                                                  <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-gold/10 text-gold">{meta.codigo}</span>
                                                    {meta.es_estrella && <Star className="w-3 h-3 text-gold fill-gold" />}
                                                    {tareaData.fecha_completada && (
                                                      <span className="text-sm text-cream/45">
                                                        {new Date(tareaData.fecha_completada).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                                                      </span>
                                                    )}
                                                  </div>
                                                  <p className="text-sm font-semibold text-cream mt-0.5 truncate">{meta.titulo}</p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                  {hasOutput && (
                                                    <span className="text-sm text-gold bg-gold/10 px-2 py-0.5 rounded-full">Con output</span>
                                                  )}
                                                  <ChevronRight className="w-3.5 h-3.5 text-cream/45 group-hover:text-cream/75 transition-colors" />
                                                </div>
                                              </div>
                                            </button>
                                          );
                                        })}
                                        {tareasCompletadasPilar.length === 0 && (
                                          <p className="text-sm text-cream/45 py-2">Los datos llegan caminando — este cliente recién arranca.</p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-cream/75 mb-3">Métricas de Negocio Semanales</h3>
                            {detalleMetricas.length === 0 ? (
                              <div className="bg-panel border border-gold/10 rounded-2xl p-6 text-center">
                                <p className="text-sm text-cream/55">El cliente aún no cargó métricas semanales.</p>
                              </div>
                            ) : detalleMetricas.slice().reverse().map((m: any, i: number) => {
                              const esV3 = m.met_fecha_inicio != null || m.met_roas != null || m.met_ads_plataforma != null;
                              if (esV3) {
                                const kpis = calcularEmbudoV3KPIs(m);
                                const roas = m.met_roas ?? kpis.roas;
                                const periodo = m.met_fecha_inicio
                                  ? (m.met_periodo_tipo === 'dia'
                                      ? new Date(m.met_fecha_inicio + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })
                                      : `${new Date(m.met_fecha_inicio + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}–${m.met_fecha_fin ? new Date(m.met_fecha_fin + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : ''}`)
                                  : m.semana;
                                return (
                                  <div key={i} className="p-5 rounded-2xl bg-panel border border-gold/10 flex items-center justify-between mb-3">
                                    <span className="text-sm font-semibold text-cream/75 bg-gold/5 px-2.5 py-1 rounded-lg">{periodo}</span>
                                    <div className="flex gap-7">
                                      <div className="text-center"><p className={`text-lg font-bold ${roas != null && roas >= 2 ? 'text-success' : 'text-danger'}`}>{roas != null ? `${Number(roas).toFixed(1)}×` : '—'}</p><p className="text-sm text-cream/55 font-bold uppercase">ROAS</p></div>
                                      <div className="text-center"><p className="text-cream text-lg font-light">{postsTotales(m)}</p><p className="text-sm text-cream/55 font-bold uppercase">posts</p></div>
                                      <div className="text-center"><p className="text-success text-lg font-bold">{m.ventas_cerradas ?? 0}</p><p className="text-sm text-success/50 font-bold uppercase">ventas</p></div>
                                      <div className="text-center"><p className="text-cream text-lg font-light">${Number(m.ingresos_cobrados ?? 0).toLocaleString('es-AR')}</p><p className="text-sm text-cream/55 font-bold uppercase">ingresos</p></div>
                                    </div>
                                  </div>
                                );
                              }
                              return (
                                <div key={i} className="p-5 rounded-2xl bg-panel border border-gold/10 flex items-center justify-between mb-3">
                                  <span className="text-sm font-semibold text-cream/75 bg-gold/5 px-2.5 py-1 rounded-lg">{m.semana}</span>
                                  <div className="flex gap-8">
                                    <div className="text-center"><p className="text-cream text-lg font-light">{m.leads ?? m.mensajes_recibidos ?? 0}</p><p className="text-sm text-cream/55 font-bold uppercase">visitas</p></div>
                                    <div className="text-center"><p className="text-cream text-lg font-light">{m.conversaciones ?? m.llamadas_tomadas ?? 0}</p><p className="text-sm text-cream/55 font-bold uppercase">llamadas</p></div>
                                    <div className="text-center"><p className="text-success text-lg font-bold">{m.ventas ?? m.ventas_cerradas ?? 0}</p><p className="text-sm text-success/50 font-bold uppercase">ventas</p></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* ── ADN ── */}
                      {detalleTab === 'adn' && (<>
                        <InformeDeIdentidad clienteId={selectedCliente.id} />
                        <AdminClienteADN
                          clienteId={selectedCliente.id}
                          clienteNombre={selectedCliente.nombre}
                          adminRol={adminRol}
                        />
                      </>)}

                      {/* ── NOTAS INTERNAS ── */}
                      {detalleTab === 'notas' && (
                        <div className="space-y-4">
                          <p className="text-sm text-cream/45 uppercase tracking-wider font-bold">Solo visible para admins -- No la ve el cliente</p>
                          <div className="flex gap-2">
                            <textarea
                              value={notaInput}
                              onChange={e => setNotaInput(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) agregarNota(); }}
                              placeholder="Escribe una nota interna... (Ctrl+Enter para guardar)"
                              rows={3}
                              className="min-w-0 flex-1 bg-black/20 border border-gold/12 rounded-lg py-3 px-4 text-sm text-cream focus:outline-none focus:border-gold/50 transition-all resize-none"
                            />
                            <button
                              onClick={agregarNota}
                              disabled={!notaInput.trim()}
                              className="btn-primary w-12 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 shadow-lg shadow-gold/20 shrink-0"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </div>
                          {notaLoading ? (
                            <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-gold animate-spin" /></div>
                          ) : detalleNotas.length === 0 ? (
                            <div className="text-center py-12">
                              <BookOpen className="w-8 h-8 text-gray-800 mx-auto mb-3" />
                              <p className="text-cream/55 text-sm">Sin notas aún. Usa esto para documentar contexto importante del cliente.</p>
                            </div>
                          ) : detalleNotas.map(nota => (
                            <div key={nota.id} className="bg-panel border border-gold/12 rounded-xl p-4">
                              <p className="text-sm text-cream/90 leading-relaxed whitespace-pre-wrap">{nota.content}</p>
                              <p className="text-sm text-cream/45 mt-2">
                                {new Date(nota.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ── MENSAJES ── */}
                      {detalleTab === 'mensajes' && (
                <>
                {empujonListo && (
                  <div className="mb-3 rounded-xl border border-gold/30 bg-gold/8 p-3">
                    <p className="text-sm font-bold uppercase tracking-wider text-gold mb-1">⚡ Empujón copiado al portapapeles — pégalo abajo (Ctrl+V) y ajústalo si quieres</p>
                    <p className="text-sm text-white/70 italic">{empujonListo}</p>
                  </div>
                )}
                </>
              )}
              {detalleTab === 'mensajes' && (
                        <div className="space-y-3">
                          {detalleMensajes.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                              <MessageSquare className="w-10 h-10 text-gray-800 mb-4" />
                              <p className="text-cream/55 text-sm">Comienza la conversación con {selectedCliente.nombre}</p>
                            </div>
                          ) : detalleMensajes.map(m => {
                            const isMe = m.emisor_id === adminProfile.id;
                            const senderName = isMe ? adminProfile.nombre : selectedCliente.nombre;
                            const initial = senderName.charAt(0).toUpperCase();
                            return (
                              <div key={m.id} className={`flex gap-2.5 items-end max-w-[88%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                                <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-sm font-bold border overflow-hidden ${isMe ? 'bg-gold/20 border-gold/30 text-gold' : 'bg-gold/10 border-gold/12 text-cream'}`}>
                                  {isMe
                                    ? (adminAvatar ? <img loading="lazy" src={adminAvatar} alt="" className="w-full h-full object-cover" /> : <Shield className="w-3.5 h-3.5" />)
                                    : initial}
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className={`text-sm font-semibold text-cream/55 px-1 ${isMe ? 'text-right' : ''}`}>{senderName}</span>
                                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                    isMe ? 'bg-gold/25 text-cream border border-gold/20 rounded-tr-sm'
                                         : 'bg-surface/60 text-cream/90 border border-gold/12 rounded-tl-sm'
                                  }`}>
                                    {m.contenido && <p>{m.contenido}</p>}
                                    <p className={`text-sm mt-1.5 opacity-40 ${isMe ? 'text-right' : ''}`}>
                                      {new Date(m.created_at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={messagesEndRef} />
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Chat input for private messages */}
                {detalleTab === 'mensajes' && (
                  <div className="p-4 border-t border-gold/10 shrink-0 bg-surface/20">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={mensajeInput}
                        onChange={e => setMensajeInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && enviarMensajePrivado()}
                        placeholder="Escribe un mensaje privado..."
                        disabled={enviando}
                        className="min-w-0 flex-1 bg-black/20 border border-gold/12 rounded-lg py-3 px-5 text-sm text-cream focus:outline-none focus:border-gold/50 transition-all"
                      />
                      <button
                        onClick={enviarMensajePrivado}
                        disabled={!mensajeInput.trim() || enviando}
                        className="btn-primary w-12 h-12 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 shadow-lg shadow-gold/20"
                      >
                        {enviando ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Acá iba el checklist del manager. Nunca se dibujó: su
                  guarda pedía que la tabla tuviera filas y nada en la app las
                  escribía. Y lo que prometía —las tareas recurrentes del
                  equipo— ya lo hace la pestaña Tareas, que sí funciona. */}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: MENSAJES (unified)
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'mensajes' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Channel tabs */}
              <div className="flex border-b border-gold/10 px-6 shrink-0 bg-black/20">
                {([
                  { id: 'privados' as MensajesChannel, label: 'Privados', icon: MessageSquare },
                  // L2 · recorte: comunidad/victorias/consultas van al Canal de WhatsApp (v1 sin muro)
                ]).map(ch => (
                  <button
                    key={ch.id}
                    onClick={() => { setMensajesChannel(ch.id); setChatCliente(null); }}
                    className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition-all relative ${
                      mensajesChannel === ch.id
                        ? 'text-gold'
                        : 'text-cream/55 hover:text-cream/80'
                    }`}
                  >
                    <ch.icon className="w-4 h-4" />
                    {ch.label}
                    {(channelUnread.soporte ?? 0) > 0 && (
                      <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-gold text-cream text-sm font-bold flex items-center justify-center">
                        {channelUnread.soporte}
                      </span>
                    )}
                    {mensajesChannel === ch.id && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-t-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* La conversación con cada cliente. Queda un solo canal: los de
                  comunidad se recortaron, y el chat que los dibujaba vivía sin
                  que ninguna pantalla lo montara. */}
                <div className="flex flex-1 min-h-0 overflow-hidden">
                  {/* Left: client list */}
                  <div className="w-[280px] shrink-0 border-r border-gold/12 flex flex-col bg-black/20">
                    <div className="p-4 border-b border-gold/12">
                      <p className="text-sm font-bold uppercase tracking-widest text-cream/55">Conversaciones ({clientes.length})</p>
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-hide">
                      {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 text-gold animate-spin" /></div>
                      ) : clientes.map(c => (
                        <button
                          key={c.id}
                          onClick={() => { setChatCliente(c); cargarChatMessages(c.id); }}
                          className={`w-full text-left px-4 py-3.5 border-b border-gold/8 transition-all flex items-center gap-3 ${
                            chatCliente?.id === c.id ? 'bg-gold/10' : 'hover:bg-surface/50'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold border ${
                            chatCliente?.id === c.id ? 'bg-gold/20 border-gold/30 text-gold' : 'bg-gold/5 border-gold/12 text-cream'
                          }`}>
                            {c.nombre.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-cream truncate">{c.nombre}</p>
                            <p className="text-sm text-cream/55 truncate">{c.especialidad || 'Sin especialidad'}</p>
                          </div>
                          <div className={`w-2 h-2 rounded-full shrink-0 ${SEMAFORO_CONFIG[c.semaforo].class}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right: conversation */}
                  {chatCliente ? (
                    <div className="flex-1 flex flex-col min-w-0 bg-ink">
                      <div className="h-16 border-b border-gold/12 flex items-center gap-3 px-6 shrink-0 bg-black/20">
                        <div className="w-9 h-9 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center text-sm font-bold text-gold">
                          {chatCliente.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-cream">{chatCliente.nombre}</p>
                          <p className="text-sm text-cream/55">{chatCliente.especialidad || 'Día ' + chatCliente.dia_programa + '/90'}</p>
                        </div>
                      </div>
                      <div className="flex-1 overflow-y-auto p-5 scrollbar-hide space-y-3">
                        {chatLoading ? (
                          <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
                        ) : chatMessages.length === 0 ? (
                          <div className="flex flex-col items-center justify-center h-full text-center">
                            <MessageSquare className="w-10 h-10 text-gray-800 mb-4" />
                            <p className="text-cream/55 text-sm">Comienza la conversación con {chatCliente.nombre}</p>
                          </div>
                        ) : chatMessages.map(m => {
                          const isMe = m.emisor_id === adminProfile.id;
                          const senderName = isMe ? adminProfile.nombre : chatCliente.nombre;
                          return (
                            <div key={m.id} className={`flex gap-2.5 items-end max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                              <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-sm font-bold border overflow-hidden ${isMe ? 'bg-gold/20 border-gold/30' : 'bg-gold/10 border-gold/12'}`}>
                                {isMe
                                  ? (adminAvatar ? <img loading="lazy" src={adminAvatar} alt="" className="w-full h-full object-cover" /> : <Shield className="w-3.5 h-3.5 text-gold" />)
                                  : senderName.charAt(0).toUpperCase()
                                }
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className={`text-sm font-semibold text-cream/55 px-1 ${isMe ? 'text-right' : ''}`}>{senderName}</span>
                                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                  isMe ? 'bg-gold/25 text-cream border border-gold/20 rounded-tr-sm'
                                       : 'bg-surface/60 text-cream/90 border border-gold/12 rounded-tl-sm'
                                }`}>
                                  <p>{m.contenido}</p>
                                  {/* Lo que mandó el cliente. La mitad de lo que
                                      manda alguien pidiendo ayuda es una captura. */}
                                  {m.archivo_url ? (
                                    m.tipo_archivo === 'imagen' ? (
                                      <a href={m.archivo_url} target="_blank" rel="noreferrer" className="block mt-2">
                                        <img src={m.archivo_url} alt="Lo que mandó" loading="lazy"
                                          className="rounded-xl border border-cream/15 max-h-72 w-auto" />
                                      </a>
                                    ) : m.tipo_archivo === 'audio' ? (
                                      <audio controls src={m.archivo_url} className="mt-2 w-full" />
                                    ) : (
                                      <a href={m.archivo_url} target="_blank" rel="noreferrer"
                                        className="mt-2 flex items-center gap-2 text-gold underline min-h-[44px]">
                                        <Paperclip className="w-4 h-4" /> Ver el archivo
                                      </a>
                                    )
                                  ) : null}
                                  <p className={`text-sm mt-1.5 opacity-40 ${isMe ? 'text-right' : ''}`}>
                                    {new Date(m.created_at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>
                      <div className="p-4 border-t border-gold/12 shrink-0 bg-surface/20">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={e => setChatInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && enviarChatMsg()}
                            placeholder={chatAdjunto ? `Cuéntale a ${chatCliente.nombre} qué le mandas…` : `Mensaje a ${chatCliente.nombre}...`}
                            disabled={chatEnviando}
                            className="min-w-0 flex-1 bg-black/20 border border-gold/12 rounded-lg py-3 px-5 text-sm text-cream focus:outline-none focus:border-gold/50 transition-all"
                          />
                          {/* Adjuntar. Esto existía solo dentro de un chat de
                              canal que ninguna pantalla dibujaba, así que el
                              equipo no podía mandarle una captura a nadie. */}
                          <input ref={chatArchivoRef} type="file" className="hidden"
                            accept="image/*,audio/*,.pdf,.txt,.csv,.doc,.docx"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                if (f.size > TOPE_ARCHIVO) toast.error(`${f.name} pesa más de 8 MB.`);
                                else setChatAdjunto(f);
                              }
                              e.target.value = '';
                            }} />
                          <button
                            type="button"
                            onClick={() => chatArchivoRef.current?.click()}
                            aria-label="Adjuntar una captura o un archivo"
                            className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors ${
                              chatAdjunto ? 'border-gold/50 bg-gold/10 text-gold' : 'border-gold/12 bg-black/20 text-cream/70 hover:text-cream'
                            }`}
                          >
                            <Paperclip className="w-5 h-5" />
                          </button>
                          <button
                            onClick={enviarChatMsg}
                            disabled={(!chatInput.trim() && !chatAdjunto) || chatEnviando}
                            className="btn-primary w-12 h-12 rounded-xl flex items-center justify-center disabled:opacity-50 transition-colors shadow-lg shadow-gold/20"
                          >
                            {chatEnviando ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                          </button>
                        </div>
                        {chatAdjunto && (
                          <div className="mt-2 flex items-center gap-2 rounded-lg border border-gold/25 bg-gold/[0.06] px-3 py-2">
                            <Paperclip className="w-4 h-4 text-gold shrink-0" />
                            <span className="text-sm text-cream/80 truncate flex-1">{chatAdjunto.name}</span>
                            <button type="button" onClick={() => setChatAdjunto(null)}
                              aria-label="Sacar el archivo"
                              className="w-11 h-11 flex items-center justify-center text-cream/60 hover:text-cream">×</button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-center">
                      <div>
                        <MessageSquare className="w-12 h-12 text-gray-800 mx-auto mb-4" />
                        <p className="text-cream/55 text-sm">Elige un cliente para escribirle</p>
                      </div>
                    </div>
                  )}
                </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: METRICAS
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'metricas' && (
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Client filter */}
              <div className="flex flex-wrap gap-2 items-center">
                <button
                  onClick={() => setFiltroMetricasId(null)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                    filtroMetricasId === null
                      ? 'bg-gold/20 border-gold/50 text-gold'
                      : 'bg-surface/50 border-gold/14 text-cream/75 hover:text-cream hover:bg-gold/6'
                  }`}
                >
                  <Globe className="w-4 h-4 inline" /> Global ({clientes.length})
                </button>
                {clientes.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setFiltroMetricasId(c.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                      filtroMetricasId === c.id
                        ? 'bg-gold/20 border-gold/50 text-gold'
                        : 'bg-surface/50 border-gold/14 text-cream/75 hover:text-cream hover:bg-gold/6'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${SEMAFORO_CONFIG[c.semaforo].class}`} />
                    {c.nombre.split(' ')[0]}
                  </button>
                ))}
                <button
                  onClick={() => { setMetricasGlobales(null); cargarMetricasGlobales(); cargarSatisfaccionGlobal(); cargarRatingsPorPilar(); cargarClientes(); }}
                  className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface/50 border border-gold/14 text-sm text-cream/55 hover:text-cream transition-colors"
                >
                  <Loader2 className="w-3.5 h-3.5" /> Actualizar
                </button>
              </div>

              {filtroMetricasId === null ? (
                <>
                  {/* KPIs */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {[
                      { label: 'Profesionales activos', value: clientes.length, icon: Users, color: 'text-gold', border: 'border-gold/20', bg: 'bg-gold/5' },
                      { label: 'En ritmo', value: filteredClientes.filter(c => c.semaforo === 'verde').length, icon: CheckCheck, color: 'text-success', border: 'border-success/20', bg: 'bg-success/5' },
                      { label: 'Necesitan atención', value: filteredClientes.filter(c => c.semaforo === 'rojo' || c.semaforo === 'amarillo').length, icon: AlertTriangle, color: 'text-gold', border: 'border-gold/20', bg: 'bg-gold/5' },
                      { label: 'Progreso promedio', value: clientes.length ? `${Math.round(clientes.reduce((a, c) => a + (c.tareas_total > 0 ? (c.tareas_completadas / c.tareas_total) * 100 : (c.progreso_porcentaje ?? 0)), 0) / clientes.length)}%` : '—', icon: TrendingUp, color: 'text-gold', border: 'border-gold/20', bg: 'bg-gold/5' },
                      { label: 'Satisfacción promedio', value: satisfaccionGlobal !== null ? `${satisfaccionGlobal.toFixed(1)} / 5` : '—', icon: Star, color: 'text-gold', border: 'border-gold/20', bg: 'bg-gold/5' },
                    ].map((s, i) => (
                      <div key={i} className={`${s.bg} border ${s.border} rounded-2xl p-5`}>
                        <s.icon className={`w-5 h-5 ${s.color} mb-3`} />
                        <p className={`text-3xl font-light ${s.color} mb-1`}>{s.value}</p>
                        <p className="text-sm text-cream/55 font-semibold uppercase tracking-wider">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Progress table */}
                  <div className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-gold/10 flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cream/75 flex items-center gap-2">
                        <BarChart2 className="w-3.5 h-3.5 text-gold" /> Progreso individual
                      </h3>
                    </div>
                    <div className="divide-y divide-gold/10">
                      {clientes.length === 0 ? (
                        <p className="text-cream/45 text-sm text-center py-10">El tablero espera a tu primer cliente</p>
                      ) : clientes.map(c => {
                        const pct = c.tareas_total > 0
                          ? Math.round((c.tareas_completadas / c.tareas_total) * 100)
                          : (c.progreso_porcentaje ?? 0);
                        return (
                          <button
                            key={c.id}
                            onClick={() => setFiltroMetricasId(c.id)}
                            className="w-full flex items-center gap-4 px-6 py-4 bg-panel hover:bg-surface transition-colors text-left group"
                          >
                            <div className={`w-2 h-2 rounded-full shrink-0 ${SEMAFORO_CONFIG[c.semaforo].class}`} />
                            <div className="w-32 shrink-0">
                              <p className="text-sm font-semibold text-cream group-hover:text-gold transition-colors truncate">{c.nombre}</p>
                              <p className="text-sm text-cream/55">{c.cinturon.emoji} {c.cinturon.nombre} · Día {c.dia_programa}/90 · {c.ventas_count}/10 🎉</p>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm text-cream/55">Pilar {derivePilarFromProgress(c.tareas_completadas)}</span>
                                <span className="text-sm font-bold text-cream">{pct}%</span>
                              </div>
                              <div className="h-2 bg-gold/5 rounded-full overflow-hidden">
                                <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                            <div className="flex items-center gap-5 shrink-0">
                              {c.racha_diario > 0 && <div className="text-center"><p className="text-sm font-bold text-gold flex items-center gap-0.5"><Flame className="w-3.5 h-3.5" /> {c.racha_diario}</p><p className="text-sm text-cream/45 uppercase">Racha</p></div>}
                              <div className="text-center"><p className={`text-sm font-bold ${c.ventas_count > 0 ? 'text-success' : 'text-cream/45'}`}>{c.ventas_count}</p><p className="text-sm text-cream/45 uppercase">Ventas</p></div>
                              <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-gold transition-colors" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Valoraciones por pilar (agregado global) */}
                  <div className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-gold/10 flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cream/75 flex items-center gap-2">
                        <Star className="w-3.5 h-3.5 text-gold" /> Valoraciones por pilar
                      </h3>
                      <span className="text-sm text-cream/55">
                        {ratingsPorPilar.reduce((a, p) => a + p.count, 0)} reseñas totales · {ratingsPorPilar.length} pilares con datos
                      </span>
                    </div>
                    {ratingsPorPilar.length === 0 ? (
                      <p className="text-cream/45 text-sm text-center py-10">Aún no hay valoraciones registradas por los clientes.</p>
                    ) : (
                      <div className="divide-y divide-gold/10">
                        {ratingsPorPilar.map((p) => {
                          const pilarSeed = SEED_ROADMAP_V2.find(s => s.numero === p.pilar_numero);
                          const titulo = p.pilar_titulo || pilarSeed?.titulo || `Pilar ${p.pilar_numero}`;
                          const expandido = pilarRatingExpandido[p.pilar_numero] ?? false;
                          const conComentarios = p.ratings.filter(r => r.comentario && r.comentario.trim().length > 0);
                          const maxDist = Math.max(1, ...Object.values(p.distribucion));
                          return (
                            <div key={p.pilar_numero} className="bg-panel">
                              <button
                                type="button"
                                onClick={() => setPilarRatingExpandido(prev => ({ ...prev, [p.pilar_numero]: !expandido }))}
                                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-surface transition-colors text-left"
                              >
                                <div className="w-7 h-7 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center text-sm font-bold text-gold shrink-0">
                                  {p.pilar_numero}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-cream truncate">{titulo}</p>
                                  <p className="text-sm text-cream/55 mt-0.5">
                                    {p.count} valoración{p.count === 1 ? '' : 'es'} · {conComentarios.length} con reseña
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {[1, 2, 3, 4, 5].map(s => (
                                    <Star
                                      key={s}
                                      className={`w-3.5 h-3.5 ${s <= Math.round(p.avg) ? 'text-gold fill-gold' : 'text-cream/15'}`}
                                    />
                                  ))}
                                  <span className="text-sm font-bold text-gold ml-2 w-10 text-right">{p.avg.toFixed(1)}</span>
                                </div>
                                <ChevronDown
                                  className={`w-4 h-4 text-cream/55 shrink-0 transition-transform ${expandido ? 'rotate-180' : ''}`}
                                />
                              </button>
                              {expandido && (
                                <div className="px-6 pb-5 pt-1 space-y-4 bg-panel border-t border-gold/5">
                                  {/* Distribución 5→1 */}
                                  <div className="space-y-1.5">
                                    <p className="text-sm font-bold uppercase tracking-widest text-cream/55 mb-2">Distribución</p>
                                    {([5, 4, 3, 2, 1] as const).map(level => {
                                      const cnt = p.distribucion[level];
                                      const pct = (cnt / maxDist) * 100;
                                      return (
                                        <div key={level} className="flex items-center gap-3">
                                          <span className="text-sm text-cream/65 w-3">{level}</span>
                                          <Star className="w-3 h-3 text-gold fill-gold shrink-0" />
                                          <div className="flex-1 h-1.5 bg-gold/5 rounded-full overflow-hidden">
                                            <div
                                              className="h-full rounded-full bg-gold transition-all duration-500"
                                              style={{ width: `${pct}%` }}
                                            />
                                          </div>
                                          <span className="text-sm text-cream/55 w-8 text-right">{cnt}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  {/* Reseñas con comentario */}
                                  <div>
                                    <p className="text-sm font-bold uppercase tracking-widest text-cream/55 mb-2">
                                      Reseñas {conComentarios.length > 0 ? `(${conComentarios.length})` : ''}
                                    </p>
                                    {conComentarios.length === 0 ? (
                                      <p className="text-sm text-cream/45 italic">Sin comentarios escritos en este pilar.</p>
                                    ) : (
                                      <div className="space-y-2">
                                        {conComentarios.map((r, idx) => {
                                          const cliente = clientes.find(c => c.id === r.usuario_id);
                                          const nombre = cliente?.nombre || 'Cliente';
                                          const fecha = r.created_at
                                            ? new Date(r.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
                                            : '';
                                          return (
                                            <div
                                              key={`${r.usuario_id}-${idx}`}
                                              className="bg-panel border border-[rgba(255,255,255,0.05)] rounded-xl px-4 py-3"
                                            >
                                              <div className="flex items-center justify-between mb-1.5">
                                                <div className="flex items-center gap-2 min-w-0">
                                                  <button
                                                    type="button"
                                                    onClick={() => setFiltroMetricasId(r.usuario_id)}
                                                    className="text-sm font-semibold text-cream hover:text-gold transition-colors truncate"
                                                  >
                                                    {nombre}
                                                  </button>
                                                  {fecha && <span className="text-sm text-cream/45">· {fecha}</span>}
                                                </div>
                                                <div className="flex items-center gap-0.5 shrink-0">
                                                  {[1, 2, 3, 4, 5].map(s => (
                                                    <Star
                                                      key={s}
                                                      className={`w-3 h-3 ${s <= r.rating ? 'text-gold fill-gold' : 'text-cream/15'}`}
                                                    />
                                                  ))}
                                                </div>
                                              </div>
                                              <p className="text-sm text-cream/65 italic leading-relaxed">"{r.comentario}"</p>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Guarantee status */}
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'En camino al resultado', IconComp: CheckCircle2, count: clientes.filter(c => c.estado_garantia === 'en_camino').length, color: 'text-success', border: 'border-success/20', bg: 'bg-success/5' },
                      { label: 'En riesgo de garantía', IconComp: AlertTriangle, count: clientes.filter(c => c.estado_garantia === 'en_riesgo').length, color: 'text-gold', border: 'border-gold/20', bg: 'bg-gold/5' },
                      { label: 'Garantía activada', IconComp: Shield, count: clientes.filter(c => c.estado_garantia === 'activada').length, color: 'text-danger', border: 'border-danger/20', bg: 'bg-danger/5' },
                    ].map((s, i) => (
                      <div key={i} className={`${s.bg} border ${s.border} rounded-2xl p-5 flex items-center gap-4`}>
                        <s.IconComp className={`w-8 h-8 ${s.color}`} />
                        <div>
                          <p className={`text-3xl font-light ${s.color} mb-0.5`}>{s.count}</p>
                          <p className="text-sm text-cream/75 font-semibold">{s.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                /* Individual view */
                (() => {
                  const c = clientes.find(x => x.id === filtroMetricasId);
                  if (!c) return null;
                  const pct = c.tareas_total > 0
                    ? Math.round((c.tareas_completadas / c.tareas_total) * 100)
                    : (c.progreso_porcentaje ?? 0);
                  return (
                    <div className="space-y-5">
                      <div className="flex items-center gap-4 bg-gold/10 border border-gold/20 rounded-2xl p-5">
                        <div className="w-14 h-14 rounded-2xl bg-gold/30 border border-gold/30 flex items-center justify-center text-xl font-bold text-cream">
                          {c.nombre.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-cream">{c.nombre}</h3>
                          <p className="text-sm text-cream/75">{c.especialidad || 'Profesional de la salud'} · {c.email}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`w-2.5 h-2.5 rounded-full ${SEMAFORO_CONFIG[c.semaforo].class}`} />
                          <span className={`text-sm font-semibold ${SEMAFORO_CONFIG[c.semaforo].text}`}>{SEMAFORO_CONFIG[c.semaforo].label}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { label: 'Día del programa', value: `${c.dia_programa}/90`, color: 'text-gold' },
                          { label: 'Tareas completadas', value: `${c.tareas_completadas}/${c.tareas_total}`, color: 'text-gold' },
                          { label: 'Racha diario', value: c.racha_diario > 0 ? `${c.racha_diario} días` : '—', color: 'text-gold' },
                          { label: 'Ventas registradas', value: c.ventas_count, color: 'text-success' },
                        ].map((s, i) => (
                          <div key={i} className="bg-panel border border-gold/14 rounded-2xl p-4">
                            <p className={`text-2xl font-light ${s.color} mb-1`}>{s.value}</p>
                            <p className="text-sm text-cream/55 uppercase tracking-wider font-semibold">{s.label}</p>
                          </div>
                        ))}
                      </div>

                      <div className="bg-panel border border-gold/12 rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-bold uppercase tracking-widest text-cream/75">Progreso en el programa</p>
                          <p className="text-2xl font-light text-cream">{pct}%</p>
                        </div>
                        <div className="h-3 bg-gold/5 rounded-full overflow-hidden mb-2">
                          <div className="h-full rounded-full bg-gold transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      {/* Satisfaction ratings per pilar */}
                      <div className="bg-panel border border-gold/12 rounded-2xl p-5">
                        <p className="text-sm font-bold uppercase tracking-widest text-cream/75 mb-3 flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-gold" /> Valoraciones por pilar
                        </p>
                        {clienteRatings.length === 0 ? (
                          <p className="text-sm text-cream/45">Sin valoraciones registradas aún.</p>
                        ) : (
                          <div className="space-y-3">
                            {clienteRatings.map((r) => (
                              <div key={r.pilar_numero} className="border-b border-[rgba(255,255,255,0.05)] last:border-0 pb-3 last:pb-0">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm text-cream/70">
                                    Pilar {r.pilar_numero}{r.pilar_titulo ? ` — ${r.pilar_titulo}` : ''}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                      <Star
                                        key={s}
                                        className={`w-3.5 h-3.5 ${s <= r.rating ? 'text-gold fill-gold' : 'text-cream/15'}`}
                                      />
                                    ))}
                                    <span className="text-sm text-cream/55 ml-1">{r.rating}/5</span>
                                  </div>
                                </div>
                                {r.comentario && (
                                  <p className="text-sm text-cream/45 italic bg-cream/3 rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.05)]">
                                    "{r.comentario}"
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Pilar accordion */}
                      <div className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                          <h3 className="text-sm font-bold uppercase tracking-widest text-cream/75 flex items-center gap-2">
                            <BarChart2 className="w-3.5 h-3.5 text-gold" /> Estimación por pilar
                          </h3>
                          {metricasTareasLoading && <Loader2 className="w-3.5 h-3.5 text-gold animate-spin" />}
                        </div>
                        <div className="divide-y divide-gold/10">
                          {SEED_ROADMAP_V2.map(pilar => {
                            const metasPilar = pilar.metas.length;
                            const completadasReales = (c as any).tareas_por_pilar
                              ? ((c as any).tareas_por_pilar[pilar.numero] ?? 0)
                              : Math.min(metasPilar, Math.max(0, c.tareas_completadas - SEED_ROADMAP_V2.slice(0, pilar.numero).reduce((a, p) => a + p.metas.length, 0)));
                            const pctPilar = metasPilar > 0 ? Math.round((completadasReales / metasPilar) * 100) : 0;
                            const expandido = pilarExpandido[pilar.numero] ?? false;
                            const tareasCompletadasPilar = metricasTareas.filter((t: any) => (t.pilar_numero ?? t.pilarNumero) === pilar.numero);
                            return (
                              <div key={pilar.numero}>
                                <button
                                  type="button"
                                  onClick={() => completadasReales > 0 && setPilarExpandido(prev => ({ ...prev, [pilar.numero]: !expandido }))}
                                  className={`w-full flex items-center gap-3 px-5 py-3.5 transition-colors text-left bg-panel ${
                                    completadasReales > 0 ? 'hover:bg-surface cursor-pointer' : 'cursor-default'
                                  }`}
                                >
                                  {(() => { const IC = ADMIN_PILAR_ICON_MAP[pilar.icon]; return IC ? <IC className="w-5 h-5 text-gold shrink-0" /> : <span className="w-5 h-5 shrink-0" />; })()}
                                  <span className="text-sm text-cream/80 w-36 truncate shrink-0 font-medium">{pilar.titulo}</span>
                                  <div className="flex-1 h-1.5 bg-gold/5 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${pctPilar}%` }} />
                                  </div>
                                  <span className="text-sm text-cream/55 w-10 text-right shrink-0">{completadasReales}/{metasPilar}</span>
                                  {completadasReales > 0 && (
                                    <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform text-gold ${expandido ? 'rotate-180' : ''}`} />
                                  )}
                                </button>

                                {expandido && (
                                  <div className="px-5 pb-4 space-y-2 bg-gold/5">
                                    {pilar.metas.map(meta => {
                                      const tareaData = tareasCompletadasPilar.find((t: any) => t.meta_codigo === meta.codigo);
                                      if (!tareaData) return null;
                                      const rawOutput = tareaData.output_generado ?? null;
                                      const hasOutput = !!rawOutput;
                                      return (
                                        <button
                                          key={meta.codigo}
                                          type="button"
                                          onClick={() => abrirTareaModal(meta, tareaData, rawOutput, c.nombre)}
                                          className="w-full text-left bg-black/20 border border-gold/12 rounded-xl overflow-hidden hover:border-gold/18 hover:bg-surface/50 transition-all group"
                                        >
                                          <div className="flex items-center gap-3 p-3.5">
                                            <CheckCircle2 className="w-4 h-4 shrink-0 text-gold" />
                                            <div className="flex-1 min-w-0">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-gold/10 text-gold">{meta.codigo}</span>
                                                {meta.es_estrella && <Star className="w-3 h-3 text-gold fill-gold" />}
                                                {tareaData.fecha_completada && (
                                                  <span className="text-sm text-cream/45">
                                                    {new Date(tareaData.fecha_completada).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                                                  </span>
                                                )}
                                              </div>
                                              <p className="text-sm font-semibold text-cream mt-0.5 truncate">{meta.titulo}</p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                              {hasOutput && (
                                                <span className="text-sm text-gold bg-gold/10 px-2 py-0.5 rounded-full">Con output</span>
                                              )}
                                              <ChevronRight className="w-3.5 h-3.5 text-cream/45 group-hover:text-cream/75 transition-colors" />
                                            </div>
                                          </div>
                                        </button>
                                      );
                                    })}
                                    {tareasCompletadasPilar.length === 0 && (
                                      <p className="text-sm text-cream/45 py-2">Los datos llegan caminando — este cliente recién arranca.</p>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        onClick={() => { setSelectedCliente(c); setMainTab('clientes'); setDetalleTab('resumen'); }}
                        className="w-full py-3 rounded-xl bg-gold/10 border border-gold/20 text-gold text-sm font-semibold hover:bg-gold/20 transition-colors"
                      >
                        Ver perfil completo con diario, métricas y mensajes
                      </button>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: VIDEOS (pilar-based)
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'videos' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <TableroGrabacion />
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-light text-cream tracking-tight" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>Videos del Programa</h2>
                  <p className="text-sm text-cream/55 mt-1">Agrega videos de YouTube por pilar. Se muestran automáticamente en la Biblioteca de tus clientes.</p>
                </div>
                <button
                  onClick={() => { setVideoForm({ pilar_id: '', titulo: '', descripcion: '', youtubeUrl: '', duracion: '' }); setShowAddVideo(true); }}
                  className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-gold/20"
                >
                  <Plus className="w-4 h-4" /> Agregar Video
                </button>
              </div>

              {/* Videos grouped by pilar */}
              {SEED_ROADMAP_V3.map(pilar => {
                // Find videos for this pilar: match by pilar_id or fallback grupo mapping
                const vids = adminVideos.filter(v => v.pilar_id === pilar.id);
                // Also find VIDEO tasks in the roadmap for this pilar
                const videoTask = pilar.metas.find(m => m.tipo === 'VIDEO');
                return (
                  <div key={pilar.id} className="card-panel border border-gold/12 rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-gold/12 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {(() => { const IC = ADMIN_PILAR_ICON_MAP[pilar.icon]; return IC ? <IC className="w-4 h-4 text-gold" /> : null; })()}
                        <p className="text-sm font-semibold text-cream">{pilar.id} — {pilar.titulo}</p>
                        {videoTask && <span className="text-sm text-cream/45 ml-2 truncate max-w-[200px]">{videoTask.titulo}</span>}
                      </div>
                      <span className="text-sm bg-gold/5 px-2 py-0.5 rounded-full text-cream/55">{vids.length} videos</span>
                    </div>
                    {videosLoading ? (
                      <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
                    ) : vids.length === 0 ? (
                      <div className="px-5 py-4 text-sm text-cream/45">Sin videos en este pilar todavía.</div>
                    ) : (
                      <div className="divide-y divide-gold/10">
                        {vids.map(v => {
                          const vidId = getYoutubeId(v.youtubeUrl);
                          return (
                            <div key={v.id} className="flex items-center gap-4 px-5 py-3 bg-panel hover:bg-surface transition-colors">
                              <div className="w-16 h-10 rounded-lg overflow-hidden bg-black/40 shrink-0">
                                {vidId ? (
                                  <img loading="lazy" src={`https://img.youtube.com/vi/${vidId}/mqdefault.jpg`} alt={v.titulo} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center"><Youtube className="w-4 h-4 text-danger/40" /></div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-cream truncate">{v.titulo}</p>
                                <p className="text-sm text-cream/55 truncate">{v.descripcion}</p>
                              </div>
                              <span className="text-sm text-gold font-medium shrink-0">{v.pilar_id ?? v.grupo}</span>
                              {v.duracion && <span className="text-sm text-cream/55 shrink-0">{v.duracion}</span>}
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setVideoForm({
                                      id: v.id,
                                      pilar_id: (v.pilar_id ?? '') as PilarId | '',
                                      titulo: v.titulo,
                                      descripcion: v.descripcion,
                                      youtubeUrl: v.youtubeUrl,
                                      duracion: v.duracion || '',
                                    });
                                    setShowAddVideo(true);
                                  }}
                                  className="w-7 h-7 rounded-lg bg-gold/5 hover:bg-gold/10 flex items-center justify-center text-cream/75 hover:text-cream transition-colors shrink-0"
                                  title="Editar video"
                                >
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteAdminVideo(v.id)}
                                  className="w-7 h-7 rounded-lg bg-danger/10 hover:bg-danger/20 flex items-center justify-center text-danger transition-colors shrink-0"
                                  title="Eliminar video"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: EQUIPO (owner only)
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'equipo' && (adminRol === 'owner' || !adminRol) && (
            <div className="w-full space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  {/* El encabezado de la pestaña ya dice «Gestión de Equipo»: este decía
                      lo mismo dos veces en la misma pantalla. La pestaña de Videos ya
                      resolvía esto con un nombre propio para su panel. Y el color va en
                      `cream`, que es el token de la casa, como el h2 de Videos. */}
                  <h2 className="text-2xl font-light text-cream tracking-tight" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>Roles y permisos</h2>
                  <p className="text-sm text-white/55 mt-1">Administra roles y permisos de los miembros del equipo.</p>
                </div>
                <button onClick={() => setShowAddTeamMember(true)} className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold">
                  <Plus className="w-4 h-4" /> Agregar Miembro
                </button>
              </div>

              <div className="card-panel border border-gold/12 rounded-2xl overflow-visible">
                {teamLoading ? (
                  <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
                ) : teamMembers.length === 0 ? (
                  <div className="text-center py-16">
                    <UsersRound className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                    <p className="text-cream/55 text-sm">El equipo se arma acá — agrega al primero.</p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gold/10">
                        {['Nombre', 'Rol', 'Estado'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-sm font-bold uppercase tracking-widest text-cream/55">{h}</th>
                        ))}
                        <th className="text-right px-5 py-3 text-sm font-bold uppercase tracking-widest text-cream/55">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMembers.map(member => {
                        const memberRol: AdminRol = member.admin_rol ?? 'owner';
                        return (
                          <tr key={member.id} className="bg-panel hover:bg-surface border-b border-gold/10 transition-colors">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gold/10 border border-gold/12 flex items-center justify-center text-sm font-bold text-cream">
                                  {member.nombre?.charAt(0)?.toUpperCase() ?? '?'}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-cream">{member.nombre}</p>
                                  <p className="text-sm text-cream/55">{member.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              {member.id === adminProfile.id ? (
                                <span className="text-sm font-bold px-2 py-1 rounded-md uppercase tracking-wider bg-gold/20 text-gold border border-gold/30">
                                  {memberRol}
                                </span>
                              ) : (
                                <CustomSelect
                                  value={memberRol}
                                  onChange={(val) => cambiarRolAdmin(member.id, val as AdminRol)}
                                  options={[
                                    { value: 'owner', label: 'Owner' },
                                    { value: 'manager', label: 'Manager' },
                                    { value: 'staff', label: 'Staff' },
                                  ]}
                                  className="w-32"
                                />
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <span className="text-sm font-bold px-2 py-1 rounded-md uppercase tracking-wider bg-success/10 text-success border border-success/20">
                                Activo
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right">
                              {member.id === adminProfile.id ? (
                                <span className="text-sm text-cream/45 italic">Tú</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setMiembroAEliminar({ id: member.id, nombre: member.nombre ?? 'Miembro', email: member.email ?? '' })}
                                  title="Eliminar miembro"
                                  className="p-2 rounded-lg text-cream/55 hover:text-danger hover:bg-danger/10 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {showAddTeamMember && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
                  <div className="w-full max-w-md max-h-[90vh] bg-panel border border-gold/12 rounded-3xl p-8 shadow-2xl relative overflow-y-auto scrollbar-hide">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gold" />
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-semibold text-white tracking-tight">Agregar Miembro</h3>
                        <p className="text-sm text-white/55 mt-1">Crea una cuenta para un nuevo miembro del equipo</p>
                      </div>
                      <button onClick={() => setShowAddTeamMember(false)} className="w-8 h-8 rounded-full bg-gold/5 flex items-center justify-center text-white/75 hover:text-white hover:bg-gold/10 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold uppercase tracking-wider text-white/75 mb-2">Nombre completo *</label>
                        <input type="text" value={teamForm.nombre} onChange={e => setTeamForm({ ...teamForm, nombre: e.target.value })} placeholder="Ej: María García" className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold uppercase tracking-wider text-white/75 mb-2">Email *</label>
                        <input type="email" value={teamForm.email} onChange={e => setTeamForm({ ...teamForm, email: e.target.value })} placeholder="nombre@ejemplo.com" className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold uppercase tracking-wider text-success/80 mb-2">Contraseña inicial *</label>
                        <input type="text" value={teamForm.password} onChange={e => setTeamForm({ ...teamForm, password: e.target.value })} placeholder="Ej: Equipo123!" className="w-full bg-success/5 border border-success/20 rounded-lg px-4 py-3 text-sm text-success placeholder-success/30 focus:outline-none focus:border-success/50 transition-colors" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold uppercase tracking-wider text-white/75 mb-2">Rol en el equipo *</label>
                        <CustomSelect value={teamForm.admin_rol} onChange={(val) => setTeamForm({ ...teamForm, admin_rol: val as AdminRol })} options={[{ value: 'owner', label: 'Owner — Acceso total' }, { value: 'manager', label: 'Manager — Gestión de clientes' }, { value: 'staff', label: 'Staff — Acceso limitado' }]} className="w-full" />
                      </div>
                    </div>
                    <div className="flex gap-3 mt-8">
                      <button onClick={() => setShowAddTeamMember(false)} className="btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold transition-colors">Cancelar</button>
                      <button onClick={agregarMiembroEquipo} disabled={creandoTeam || !teamForm.nombre.trim() || !teamForm.email.trim() || !teamForm.password.trim()} className="btn-primary flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                        {creandoTeam ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear Miembro'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: CAMPAÑAS & CREATIVOS
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'campanas' && (
            <div className="max-w-6xl mx-auto">
              {/* Selector de cliente */}
              <div className="mb-6 card-panel p-4">
                <label className="block text-sm font-bold tracking-wider uppercase text-cream/55 mb-2">
                  Seleccionar cliente
                </label>
                <CustomSelect
                  value={campanasClienteId ?? ''}
                  onChange={(val) => setCampanasClienteId(val || null)}
                  options={clientes.map(c => ({
                    value: c.id,
                    label: `${c.nombre} — ${c.especialidad ?? 'Sin especialidad'}`,
                  }))}
                />
                {campanasPerfilLoading && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-cream/55">
                    <Loader2 className="w-3 h-3 animate-spin" /> Trayendo su historia completa…
                  </div>
                )}
                {campanasClientePerfil && !campanasPerfilLoading && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-success">
                    <Check className="w-3 h-3" />
                    Trabajando con: {campanasClientePerfil.nombre}
                    {campanasClientePerfil.adn_avatar ? ' (ADN completo)' : ' (ADN parcial)'}
                  </div>
                )}
              </div>

              {/* Campanas module */}
              {campanasClienteId && campanasClientePerfil ? (
                <Campanas
                  key={campanasClienteId}
                  userId={campanasClienteId}
                  perfil={campanasClientePerfil}
                />
              ) : !campanasPerfilLoading && (
                <div className="card-panel p-10 text-center">
                  <Megaphone className="w-10 h-10 text-cream/15 mx-auto mb-3" />
                  <p className="text-sm text-cream/55">
                    Selecciona un cliente para comenzar a crear campanas con su ADN de negocio.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB: CREATIVOS (generador standalone, sin paso de copy)
              ═══════════════════════════════════════════════════════════════════════ */}
          {mainTab === 'creativos' && (
            <div className="max-w-6xl mx-auto">
              {/* Selector de cliente (reusa el state de campanas) */}
              <div className="mb-6 card-panel p-4">
                <label className="block text-sm font-bold tracking-wider uppercase text-cream/55 mb-2">
                  Seleccionar cliente
                </label>
                <CustomSelect
                  value={campanasClienteId ?? ''}
                  onChange={(val) => setCampanasClienteId(val || null)}
                  options={clientes.map(c => ({
                    value: c.id,
                    label: `${c.nombre} — ${c.especialidad ?? 'Sin especialidad'}`,
                  }))}
                />
                {campanasPerfilLoading && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-cream/55">
                    <Loader2 className="w-3 h-3 animate-spin" /> Trayendo su historia completa…
                  </div>
                )}
                {campanasClientePerfil && !campanasPerfilLoading && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-success">
                    <Check className="w-3 h-3" />
                    Trabajando con: {campanasClientePerfil.nombre}
                  </div>
                )}
              </div>

              {campanasClienteId && campanasClientePerfil ? (
                <CreativosView
                  key={campanasClienteId}
                  userId={campanasClienteId}
                  perfil={campanasClientePerfil}
                />
              ) : !campanasPerfilLoading && (
                <div className="card-panel p-10 text-center">
                  <Image className="w-10 h-10 text-cream/15 mx-auto mb-3" />
                  <p className="text-sm text-cream/55">
                    Selecciona un cliente para generar creativos con su ADN de negocio.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB: TAREAS INTERNAS
              ═══════════════════════════════════════════════════════════════ */}

          {mainTab === 'hoy' && (
            <div className="max-w-4xl mx-auto">
            {/* 11 dic 2026: antes la Bandeja no mostraba nada hasta «empezar el
                día» eligiendo cuentas, una ronda pensada para un equipo. Ahora
                abre con lo que pide una mano. */}
            <LoNuevo perfiles={clientes} onAbrir={(id) => {
              const c = clientes.find((x) => x.id === id);
              if (c) { setSelectedCliente(c); setDetalleTab('resumen'); }
              setMainTab('clientes');
            }} />
            {/* La pantalla con la que se abre la mañana: a quién escribir hoy. */}
              <SemaforoClientes
                filas={semaforoDe(clientes.map((c) => ({
                  id: c.id,
                  nombre: c.nombre ?? 'Sin nombre',
                  fecha_inicio: c.fecha_inicio,
                  acceso_tipo: c.acceso_tipo,
                  acceso_cuotas: c.acceso_cuotas,
                  acceso_dias_devueltos: c.acceso_dias_devueltos,
                  completadas: c.completadas,
                  ultimoIngreso: c.ultimo_ingreso,
                  numeros: numerosPorCliente[c.id],
                  sesiones: sesionesPorCliente[c.id],
                  servicio: (c as { servicio_contratado?: string | null }).servicio_contratado,
                })))}
                onAbrir={(id) => {
                  const c = clientes.find((x) => x.id === id);
                  if (c) { setSelectedCliente(c); setDetalleTab('resumen'); }
                  setMainTab('clientes');
                }}
              />
            {/* LO QUE LA APP YA HIZO, antes de pedirle nada a nadie.
                Aparece solo cuando hizo algo: un cartel que dice «0 y 0»
                todos los días se deja de leer, y entonces tampoco se lee el
                día que dice algo. */}
            {pasada && (pasada.escalados > 0 || pasada.deLaPersona > 0 || pasada.losLleveLaApp > 0) && (
              <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4 mb-4">
                <p className="text-[15px] text-cream/90">
                  {pasada.escalados + pasada.deLaPersona > 0 ? (
                    <>Quedaron{' '}
                      <strong className="text-gold">{pasada.escalados + pasada.deLaPersona}</strong>
                      {pasada.escalados + pasada.deLaPersona === 1 ? ' tarea' : ' tareas'}{' '}
                      en tu lista, de la semana de tus clientes.
                    </>
                  ) : (
                    <>Las{' '}
                      <strong className="text-gold">{pasada.losLleveLaApp}</strong>{' '}
                      {pasada.losLleveLaApp === 1 ? 'cuenta' : 'cuentas'} que están trabadas
                      las lleva la app sola por ahora.
                    </>
                  )}
                </p>
                {pasada.escalados > 0 && (
                  <p className="text-[15px] text-cream/65 mt-1">
                    De esas,{' '}
                    <strong className="text-cream/85">{pasada.escalados}</strong>{' '}
                    {pasada.escalados === 1 ? 'venía' : 'venían'} avisada dos veces y el
                    problema sigue: ahí hace falta que hables con la persona.
                  </p>
                )}
                {pasada.losLleveLaApp > 0 && pasada.escalados + pasada.deLaPersona > 0 && (
                  <p className="text-[15px] text-cream/65 mt-1">
                    Otras{' '}
                    <strong className="text-cream/85">{pasada.losLleveLaApp}</strong>{' '}
                    las está llevando la app sola: el cliente ya tiene su aviso.
                  </p>
                )}
              </div>
            )}

            {/* Arriba de todo: alguien esperando respuesta manda sobre
                cualquier cuello. Una cuenta rota se destraba mañana; una
                persona esperando se va hoy. */}
            <BandejaSoporte
              onAbrirConversacion={(id) => abrirDestino({
                tab: 'mensajes', clienteId: id, seccion: 'conversacion',
              })}
            />

            {/* Después de quien espera respuesta, quien está TRABADO.
                Una evidencia rechazada no deja cerrar la jornada: el cliente
                está mirando una pantalla que le pide otra foto y la decisión
                es de acá. Se calla cuando no hay ninguna. */}
            <ColaDeEvidencias
              onAbrirCliente={(id) => {
                const c = clientes.find((x) => x.id === id);
                if (c) setSelectedCliente(c as never);
                setDetalleTab('evidencias');
                setMainTab('clientes');
              }}
            />

            <ListaDeHoy
              personaId={(adminProfile as { id?: string }).id ?? ''}
              onAbrir={abrirDestino}
              clientes={clientes.map((c) => ({ id: c.id, nombre: c.nombre }))}
            />

            {/* CÓMO VA CADA UNO.
                La lista de arriba muestra TAREAS: quien no generó ninguna no
                aparece, y el que no aparece es justamente el que se está yendo
                en silencio. Esta muestra a los diez, con cuántas mentorías
                seguidas se perdió cada uno — que hasta ahora no se veía en
                ninguna pantalla hasta que el cliente avisaba. */}
            <SeguimientoDeTodos onAbrir={abrirDestino} />

            {/* Los reportes de La Base y las mentorías con su link: los dos
                trabajos que vivían en Discord y en el calendario aparte. */}
            <ReportesYGrupales
              quienSoy={(adminProfile as { id?: string }).id ?? ''}
              nombres={Object.fromEntries(clientes.map((c) => [c.id, c.nombre]))}
            />

            {/* La llave de la migración. El asistente del Admin sigue estando
                para los casos en que haya que hacerla por alguien; esto es
                para que la haga el cliente, que es quien conoce su material. */}
            <HabilitarMigraciones />

            {/* La cola vieja SE FUE de acá.

                Estaban las dos apiladas: la lista nueva y esta, que mostraba
                lo mismo con un botón que decía «Mandárselo en la app» y NO
                mandaba nada. Quien lo tocaba creía que el mensaje había
                salido.

                Agregué la nueva y no saqué la vieja — que es exactamente el
                error que esta app existe para evitar. */}
            </div>
          )}

          {mainTab === 'supervision' && (
            <Supervision
              quienCarga={(adminProfile as { id?: string }).id}
              nombreQuienCarga={(adminProfile as { nombre?: string }).nombre}
              clientes={clientes.map((c) => ({
              id: c.id, nombre: c.nombre,
              campana_desde: (c as { campana_desde?: string | null }).campana_desde ?? null,
              campana_pausada: (c as { campana_pausada?: boolean }).campana_pausada ?? false,
            }))} />
          )}

          {mainTab === 'semana' && (
            <LaSemana
              rol={rol}
              jornadas={jornadasEquipo}
              clientesActivos={clientes.filter((c) =>
                ((c as { estado?: string }).estado ?? 'ACTIVE') === 'ACTIVE').length}
              clientesQueVendieron={semanaClientes.vendieron}
              cuentasFrenadas={semanaClientes.frenadas}
              facturadoClientes={semanaClientes.facturado}
            />
          )}

          {mainTab === 'sesiones' && (
            <div className="max-w-3xl mx-auto space-y-5">
              {/* Lo que entró solo por el webhook de Fathom y espera revisión.
                  Va arriba porque es trabajo que ya llegó: elegir una la pega
                  en «Cargar sesión» con su cliente ya puesto. */}
              <LoQueLlegoDeFathom
                onElegir={(t) => {
                  if (t.cliente_id) setCampanasClienteId(t.cliente_id);
                  setFathomElegida(t);
                }}
              />
              {fathomElegida && (
                <p className="text-sm text-cream/55">
                  Revisando lo que llegó de Fathom
                  {fathomElegida.titulo ? ` — ${fathomElegida.titulo}` : ''}.
                  {!fathomElegida.cliente_id && ' Nadie la reconoció: elige de qué cliente fue.'}
                  {' '}
                  <button onClick={() => setFathomElegida(null)}
                    className="font-bold text-gold hover:text-goldhi">
                    Dejarla para después
                  </button>
                </p>
              )}
              <div className="card-panel p-4">
                <label className="block text-sm font-bold tracking-wider uppercase text-cream/55 mb-2">
                  De qué cliente fue la sesión
                </label>
                <CustomSelect
                  value={campanasClienteId ?? ''}
                  onChange={(val) => setCampanasClienteId(val || null)}
                  options={clientes.map(c => ({ value: c.id, label: c.nombre }))}
                />
              </div>
              {campanasClienteId ? (
                /* `key` fuerza el remontaje cuando se elige otra: el texto
                   pegado es el estado inicial de la pantalla, y sincronizarlo
                   con un efecto le pisaría al que está escribiendo a mano. */
                <CargarSesion
                  key={fathomElegida?.id ?? 'a-mano'}
                  clienteId={campanasClienteId}
                  nombreCliente={clientes.find((c) => c.id === campanasClienteId)?.nombre ?? 'el cliente'}
                  quienLaDio={fathomElegida?.quien_la_dio
                    || (adminProfile as { nombre?: string }).nombre || 'tu equipo'}
                  textoInicial={fathomElegida?.transcripcion ?? ''}
                  recibidaId={fathomElegida?.id ?? null}
                  onRevisada={() => setFathomElegida(null)}
                />
              ) : (
                <p className="text-sm text-cream/45">Elige un cliente para cargar su sesión.</p>
              )}

              {/* Lo de arriba extrae las DECISIONES de una transcripción. Esto
                  registra que la sesión OCURRIÓ, que es lo que sostiene la
                  promesa de acompañamiento — y es la única forma de cargar una
                  grupal, que tiene varios asistentes a la vez. */}
              <CargarSesionHumana
                clientes={clientes.map((c) => ({ id: c.id, nombre: c.nombre }))}
                quienLaDio={(adminProfile as { nombre?: string }).nombre ?? 'tu equipo'}
              />
            </div>
          )}

          {mainTab === 'casa' && <LaCasa />}

          {mainTab === 'mirol' && (
            <MiRol rol={rol}
              enInstalacion={clientes.filter((c) =>
                ((c as { etapa_actual?: number | null }).etapa_actual ?? 0) < 5).length}
              /* La barra de carga estaba siempre casi en cero porque estos dos
                 nunca llegaban: el panel medía la instalación y nada más.
                 Una cuenta frenada es trabajo que alguien tiene que destrabar
                 a mano, y una sesión dada son noventa minutos reales. */
              excepciones={cola.filter((i) => i.quien !== 'la app').length}
              sesiones={misSesionesDeLaSemana} />
          )}

          {mainTab === 'sala' && (adminRol === 'owner' || !adminRol) && (
            <SalaDeMando clientes={clientes.map((c) => ({
              id: c.id, nombre: c.nombre,
              etapa_actual: (c as { etapa_actual?: number | null }).etapa_actual ?? null,
              etapa_desde: (c as { etapa_desde?: string | null }).etapa_desde ?? null,
              fecha_venta: (c as { fecha_venta?: string | null }).fecha_venta ?? null,
            }))} />
          )}

          {mainTab === 'embudo' && (adminRol === 'owner' || !adminRol) && <TableroEmbudo />}

          {mainTab === 'mas' && (
            <MasDelAdmin
              entradas={MAS.filter((m) => !TABS_SOLO_DUENO.includes(m.id) || adminRol === 'owner' || !adminRol)}
              ir={(id) => setMainTab(id as MainTab)} />
          )}
          {/* Cerrar el soporte unos días vivía arriba de la lista de
              clientes, todos los días, aunque se usa dos veces al año. */}
          {mainTab === 'mas' && !sinSoporteHoy(pausas) && (
            <div className="max-w-3xl mx-auto mt-5">
              <SinSoportePanel
                pausas={pausas}
                vigente={sinSoporteHoy(pausas)}
                cuantos={clientes.length}
                quien={(adminProfile as { nombre?: string } | null)?.nombre ?? 'el equipo'}
                onCambio={setPausas}
              />
            </div>
          )}

          {mainTab === 'negocios' && (adminRol === 'owner' || !adminRol) && (
            <MisNegocios perfiles={clientes} irA={(t) => setMainTab(t)} />
          )}

          {mainTab === 'libres' && (adminRol === 'owner' || !adminRol) && (
            <LaColeccion perfiles={clientes} />
          )}

          {mainTab === 'numeros' && <TableroClientes puedeEditar={adminRol === 'owner' || !adminRol} />}

          {mainTab === 'motor' && (adminRol === 'owner' || !adminRol) && (
            <PanelMotorIA clientes={clientes.map((c) => ({
              id: c.id, nombre: c.nombre,
              servicio: (c as { servicio_contratado?: string | null }).servicio_contratado ?? null,
            }))} />
          )}

          {/* Acá estaba la Mesa de plata. Mostraba lo mismo que «De un
              vistazo», que además tiene su barra de pestañas: a esta se
              llegaba solo por accidente, desde una tarea, y al llegar no
              había cómo volver. */}

          {mainTab === 'tareas' && (
            <TasksPipeline
              currentAdminId={adminProfile?.id ?? ''}
              adminRol={adminRol}
              teamMembers={teamMembers}
              clientes={clientes}
              initialTareaId={pendingTareaId}
              onInitialTareaOpened={() => setPendingTareaId(null)}
            />
          )}

        </div>

        <BarraDelAdmin
          /* Misma guarda que las pestañas de adentro, línea 1915: el que no
              es dueño no ve «El Negocio», y le quedan tres momentos. */
          destinos={sidebarItems.filter((i) => !i.ownerOnly || adminRol === 'owner' || !adminRol)}
          actual={momentoActual}
          ir={(id) => setMainTab(id as MainTab)}
        />
      </main>

      {/* ─── MODAL AJUSTES ADMIN ────────────────────────────────────────────────── */}
      {showAdminSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-panel border border-gold/12 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gold" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-cream">Ajustes de Perfil Admin</h3>
              <button onClick={() => setShowAdminSettings(false)} className="w-8 h-8 rounded-full bg-gold/5 flex items-center justify-center text-cream/75 hover:text-cream hover:bg-gold/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-3 mb-6">
              <input ref={adminAvatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAdminAvatarUpload} />
              <button
                onClick={() => adminAvatarInputRef.current?.click()}
                className="relative group w-20 h-20 rounded-full border-2 border-dashed border-gold/18 hover:border-gold/50 transition-colors overflow-hidden"
              >
                {adminAvatar ? (
                  <img loading="lazy" src={adminAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gold/10 flex items-center justify-center text-2xl font-bold text-gold">
                    {(adminDraft.nombre || 'A').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-6 h-6 text-cream" />
                </div>
              </button>
              <p className="text-sm text-cream/55">Clic para cambiar foto</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Nombre completo</label>
                <input
                  type="text"
                  value={adminDraft.nombre}
                  onChange={e => setAdminDraft({ ...adminDraft, nombre: e.target.value })}
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Cargo / Título</label>
                <input
                  type="text"
                  value={adminDraft.cargo}
                  onChange={e => setAdminDraft({ ...adminDraft, cargo: e.target.value })}
                  placeholder="Ej: Coach Principal, Soporte Técnico..."
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowAdminSettings(false)} className="btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold transition-colors">
                Cancelar
              </button>
              <button
                onClick={guardarConfigAdmin}
                disabled={guardandoAdmin || !adminDraft.nombre.trim()}
                className="btn-primary flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {guardandoAdmin ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL MIGRACIÓN CLIENTE ────────────────────────────────────────────── */}
      {showMigrationWizard && (
        <MigrationWizard
          onClose={() => setShowMigrationWizard(false)}
          onSuccess={cargarClientes}
          clientes={clientes}
        />
      )}

      {/* ─── MODAL CAMBIAR EMAIL DEL CLIENTE ────────────────────────────────────── */}
      {showChangeEmailModal && selectedCliente && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-panel border border-gold/12 rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gold/10">
              <div>
                <h3 className="text-sm font-semibold text-cream">Cambiar email</h3>
                <p className="text-sm text-cream/65 mt-0.5">{selectedCliente.nombre}</p>
              </div>
              <button
                onClick={() => setShowChangeEmailModal(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-cream/55 hover:text-cream hover:bg-cream/5 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-bold text-cream/55 uppercase tracking-wider mb-1.5">Email actual</label>
                <p className="text-sm text-cream/75 px-3 py-2 bg-black/20 rounded-lg border border-gold/10">{selectedCliente.email ?? '—'}</p>
              </div>
              <div>
                <label className="block text-sm font-bold text-cream/55 uppercase tracking-wider mb-1.5">Nuevo email *</label>
                <input
                  type="email"
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  autoFocus
                  disabled={changingEmail}
                  className="w-full bg-black/20 border border-gold/12 rounded-xl px-4 py-2.5 text-sm text-cream placeholder-cream/30 focus:outline-none focus:border-gold/50 transition-colors disabled:opacity-50"
                />
              </div>
              <div className="bg-gold/5 border border-gold/20 rounded-xl px-3 py-2">
                <p className="text-sm text-gold/80">
                  El cliente usará este email para hacer login. La contraseña actual se mantiene — si quieres que la cambie, manda "Enviar reset" después.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowChangeEmailModal(false)}
                  disabled={changingEmail}
                  className="flex-1 py-2.5 rounded-xl border border-cream/10 text-sm text-cream/75 hover:text-cream transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleChangeEmail}
                  disabled={changingEmail || !newEmailInput.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-gold hover:bg-goldhi disabled:opacity-50 text-black text-sm font-bold transition-all flex items-center justify-center gap-2"
                >
                  {changingEmail ? <><Loader2 className="w-4 h-4 animate-spin" /> Cambiando...</> : 'Confirmar cambio'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL NUEVO CLIENTE ────────────────────────────────────────────────── */}
      {showNuevoCliente && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-panel border border-gold/12 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gold" />
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-semibold text-cream tracking-tight">Nuevo Estudiante</h3>
                <p className="text-sm text-cream/55 mt-1">Ingresa sus datos para la academia</p>
              </div>
              <button onClick={() => setShowNuevoCliente(false)} className="w-8 h-8 rounded-full bg-gold/5 flex items-center justify-center text-cream/75 hover:text-cream hover:bg-gold/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Nombre completo *</label>
                <input type="text" value={nuevoForm.nombre} onChange={e => setNuevoForm({ ...nuevoForm, nombre: e.target.value })} placeholder="Ej: Dra. María González" className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Email *</label>
                <input type="email" value={nuevoForm.email} onChange={e => setNuevoForm({ ...nuevoForm, email: e.target.value })} placeholder="maria@ejemplo.com" className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-success/80 mb-2">Contraseña inicial *</label>
                <input type="text" value={nuevoForm.password} onChange={e => setNuevoForm({ ...nuevoForm, password: e.target.value })} placeholder="Ej: Maria123!" className="w-full bg-success/5 border border-success/20 rounded-lg px-4 py-3 text-sm text-success placeholder-success/30 focus:outline-none focus:border-success/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Especialidad</label>
                <input type="text" value={nuevoForm.especialidad} onChange={e => setNuevoForm({ ...nuevoForm, especialidad: e.target.value })} placeholder="Ej: Nutricionista" className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Plan</label>
                  <CustomSelect
                    value={nuevoForm.plan}
                    onChange={(val) => setNuevoForm({ ...nuevoForm, plan: val as 'DWY' | 'DFY' | 'IMPLEMENTACION' })}
                    options={[
                      { value: 'DWY', label: 'DWY — Solo App' },
                      { value: 'DFY', label: 'DFY — Con Acompañamiento' },
                      { value: 'IMPLEMENTACION', label: 'Implementación' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Inicio</label>
                  <input type="date" value={nuevoForm.fecha_inicio} onChange={e => setNuevoForm({ ...nuevoForm, fecha_inicio: e.target.value })} className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Estado inicial</label>
                <CustomSelect
                  value={nuevoForm.status}
                  onChange={(val) => setNuevoForm({ ...nuevoForm, status: val as UserStatus })}
                  options={[
                    { value: 'ONBOARDING', label: 'Onboarding (cliente nuevo)' },
                    { value: 'ACTIVE', label: 'Activo (ya conoce la app)' },
                  ]}
                />
              </div>

              {/* Lo que decide el trabajo y el tiempo. Antes no se podía cargar
                  desde acá: había que escribirlo a mano en la base, así que
                  todos quedaban sin ventana de acceso y en el escalón más bajo
                  sin que nadie lo hubiera decidido. */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Qué contrató</label>
                  <CustomSelect
                    value={nuevoForm.servicio}
                    onChange={(val) => setNuevoForm({ ...nuevoForm, servicio: val as Ticket })}
                    options={(['base', 'ascenso', 'instalacion'] as Ticket[]).map((t) => ({
                      value: t,
                      label: `${TICKETS[t].nombre} — ${TICKETS[t].precio.toLocaleString('es')} USD`,
                    }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Hasta cuándo</label>
                  <CustomSelect
                    value={nuevoForm.acceso}
                    onChange={(val) => setNuevoForm({ ...nuevoForm, acceso: val as TipoDeAcceso })}
                    options={[
                      { value: 'noventa', label: '90 días' },
                      { value: 'treinta', label: '30 días' },
                      { value: 'cuotas', label: 'En cuotas' },
                    ]}
                  />
                </div>
              </div>
              {/* Qué abre lo que acaba de elegir, antes de crear la cuenta.
                  Elegir entre tres nombres sin ver qué le abre a la persona es
                  de las decisiones más caras de esta pantalla: de esto depende
                  cuánto del Camino ve y cuánto trabajo le debe el equipo. */}
              {(() => {
                const abre = loQueAbre(nuevoForm.servicio);
                return (
                  <div className="rounded-2xl border border-gold/30 p-4">
                    <p className="text-[15px] font-bold uppercase tracking-[0.18em] text-gold">
                      {TICKETS[nuevoForm.servicio].nombre} le abre
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      <li className="text-[17px] leading-snug text-cream/85">{abre.camino}</li>
                      <li className="text-[17px] leading-snug text-cream/85">{abre.monta}</li>
                      <li className="text-[17px] leading-snug text-cream/85">{abre.entregas}</li>
                    </ul>
                    <p className="mt-2.5 text-[15px] text-cream/60">
                      {TICKETS[nuevoForm.servicio].criterio}
                    </p>
                  </div>
                );
              })()}

              <p className="text-[17px] text-cream/60">
                Su acceso cierra el{' '}
                <strong className="text-cream/80">
                  {cierreDeLaVentana({ tipo: nuevoForm.acceso, inicio: nuevoForm.fecha_inicio })}
                </strong>
                . Si paga en cuotas, cada una se carga después en su ficha.
              </p>

              {/* SI LA VENTANA YA ESTÁ CERRADA, NO ENTRA.
                  Su ventana de acceso se cuenta desde la fecha de inicio. Con
                  la fecha real de un cliente que empezó hace meses, la app le
                  muestra la pantalla de cierre en vez de la app: no es un
                  error, es la ventana vencida el mismo día del alta.
                  Las dos cosas son distintas y la app ya las separa: esta
                  fecha abre su ACCESO; su avance en el Camino se siembra con
                  el asistente de migración. */}
              {(() => {
                const a = accesoDelPerfil({ fecha_inicio: nuevoForm.fecha_inicio, acceso_tipo: nuevoForm.acceso });
                const e = a ? estadoDeAcceso(a) : null;
                if (!e || e.abierto) return null;
                return (
                  <div className="rounded-2xl border border-danger/40 bg-danger/[0.06] p-4">
                    <p className="text-[17px] text-cream/90 leading-relaxed">
                      Con esta fecha de inicio su acceso ya está cerrado: al entrar
                      va a ver la pantalla de cierre, no la app.
                    </p>
                    <p className="text-[17px] text-cream/70 leading-relaxed mt-1.5">
                      Si viene trabajando desde hace meses, pon la fecha de hoy: esta
                      fecha abre su acceso. Su avance en el Camino se carga aparte, con
                      el asistente de migración.
                    </p>
                  </div>
                );
              })()}

              {/* YA VIENE CON SU TRABAJO HECHO.
                  Para los que llegan de Discord con su plan, su método y su
                  oferta ya armados. La llave estaba solo en Hoy, en otra
                  lista: dar de alta a uno de ellos eran dos pantallas, y el
                  segundo paso es el que se olvida. */}
              <button type="button"
                onClick={() => setNuevoForm({ ...nuevoForm, traeSuTrabajo: !nuevoForm.traeSuTrabajo })}
                className={`w-full text-left rounded-2xl border p-4 transition-colors ${
                  nuevoForm.traeSuTrabajo
                    ? 'border-gold/35 bg-gold/[0.06]'
                    : 'border-cream/12 hover:border-cream/25'}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center ${
                    nuevoForm.traeSuTrabajo
                      ? 'border-gold/60 bg-gold/20 text-gold'
                      : 'border-cream/25 text-transparent'}`}>
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[17px] font-bold text-cream leading-snug">
                      Ya tiene su plan y su método hechos: que los traiga él
                    </p>
                    <p className="text-[15px] text-cream/60 leading-relaxed mt-1">
                      {nuevoForm.traeSuTrabajo
                        ? 'Al entrar le aparece «Trae tu trabajo» en su HOY. Pega su material, lo revisa campo por campo, y queda con su ADN cargado y sus Campañas listas.'
                        : 'Para los que llegan con todo armado de antes. Se puede abrir después desde Hoy.'}
                    </p>
                  </div>
                </div>
              </button>

            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={crearClienteLocal} disabled={creando || !nuevoForm.email || !nuevoForm.nombre || !nuevoForm.password} className="btn-primary flex-1 py-3.5 rounded-xl text-sm font-bold shadow-xl shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {creando ? <><Loader2 className="w-4 h-4 animate-spin" /> Creando cuenta...</> : 'Crear Cuenta Activa'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL ADD/EDIT VIDEO ──────────────────────────────────────────────── */}
      {showAddVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-panel border border-gold/12 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gold" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-cream">{videoForm.id ? 'Editar Video' : 'Nuevo Video'}</h3>
              <button onClick={() => setShowAddVideo(false)} className="w-8 h-8 rounded-full bg-gold/5 flex items-center justify-center text-cream/75 hover:text-cream hover:bg-gold/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">URL de YouTube *</label>
                <input
                  type="text"
                  value={videoForm.youtubeUrl}
                  onChange={e => setVideoForm({ ...videoForm, youtubeUrl: e.target.value })}
                  placeholder="https://youtu.be/... o https://youtube.com/watch?v=..."
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
                {videoForm.youtubeUrl && getYoutubeId(videoForm.youtubeUrl) && (
                  <img
                    src={`https://img.youtube.com/vi/${getYoutubeId(videoForm.youtubeUrl)}/mqdefault.jpg`}
                    alt="preview"
                    className="mt-2 w-full rounded-xl object-cover aspect-video"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Pilar *</label>
                <CustomSelect
                  value={videoForm.pilar_id}
                  onChange={(val) => setVideoForm({ ...videoForm, pilar_id: val as PilarId | '' })}
                  options={[
                    { value: '', label: 'Elige un pilar…' },
                    ...PILAR_OPTIONS.map(p => ({ value: p.id, label: p.label })),
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Título *</label>
                <input
                  type="text"
                  value={videoForm.titulo}
                  onChange={e => setVideoForm({ ...videoForm, titulo: e.target.value })}
                  placeholder="Ej: Módulo 1 — Identidad del Fundador"
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Descripción</label>
                <input
                  type="text"
                  value={videoForm.descripcion}
                  onChange={e => setVideoForm({ ...videoForm, descripcion: e.target.value })}
                  placeholder="Breve descripción del contenido"
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-cream/75 mb-2">Duración (opcional)</label>
                <input
                  type="text"
                  value={videoForm.duracion}
                  onChange={e => setVideoForm({ ...videoForm, duracion: e.target.value })}
                  placeholder="Ej: 15:30"
                  className="w-full bg-black/20 border border-gold/12 rounded-lg px-4 py-3 text-sm text-cream focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddVideo(false)} className="btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold transition-colors">
                Cancelar
              </button>
              <button
                disabled={!videoForm.youtubeUrl.trim() || !videoForm.titulo.trim() || !videoForm.pilar_id}
                onClick={() => {
                  const pilar = videoForm.pilar_id;
                  if (!videoForm.youtubeUrl.trim() || !videoForm.titulo.trim() || !pilar) return;
                  saveAdminVideo({
                    id: videoForm.id,
                    pilar_id: pilar,
                    titulo: videoForm.titulo.trim(),
                    descripcion: videoForm.descripcion.trim(),
                    youtubeUrl: videoForm.youtubeUrl.trim(),
                    duracion: videoForm.duracion.trim() || undefined,
                  });
                  setShowAddVideo(false);
                }}
                className="btn-primary flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {videoForm.id ? 'Guardar Cambios' : <><Plus className="w-4 h-4" /> Agregar Video</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL DETALLE TAREA ──────────────────────────────────────────────────── */}
      {tareaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setTareaModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] bg-panel border border-gold/12 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 p-6 border-b border-gold/12">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-sm font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gold/15 text-gold border border-gold/20">
                    {tareaModal.meta.codigo}
                  </span>
                  {tareaModal.meta.es_estrella && <span className="text-gold text-sm flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-gold" /> Tarea estrella</span>}
                  {tareaModal.tareaData?.fecha_completada && (
                    <span className="text-sm text-cream/55">
                      Completada el {new Date(tareaModal.tareaData.fecha_completada).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-cream">{tareaModal.meta.titulo}</h2>
                <p className="text-sm text-cream/55 mt-1 leading-relaxed">{tareaModal.meta.descripcion}</p>
              </div>
              <button
                onClick={() => setTareaModal(null)}
                className="p-2 rounded-xl hover:bg-gold/10 text-cream/55 hover:text-cream transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-4">
              <div className="bg-gold/5 border border-gold/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="w-4 h-4 text-gold" />
                  <span className="text-sm font-bold uppercase tracking-wider text-gold">Resumen para el equipo</span>
                </div>
                {tareaResumenLoading ? (
                  <div className="flex items-center gap-2 py-2">
                    <Loader2 className="w-4 h-4 text-gold animate-spin" />
                    <span className="text-sm text-cream/75">Analizando el output de {tareaModal.clienteNombre}...</span>
                  </div>
                ) : tareaResumen ? (
                  <p className="text-sm text-cream/90 leading-relaxed">{tareaResumen}</p>
                ) : (
                  <p className="text-sm text-cream/55 italic">
                    {tareaModal.output ? 'No se pudo generar el resumen automático.' : 'Esta tarea no tiene output guardado — fue marcada como completada manualmente.'}
                  </p>
                )}
              </div>

              {tareaModal.output ? (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="w-3.5 h-3.5 text-cream/55" />
                    <span className="text-sm font-bold uppercase tracking-wider text-cream/55">Output generado por el cliente</span>
                  </div>
                  <div className="bg-black/30 border border-gold/12 rounded-2xl p-5">
                    <div className="prose prose-invert prose-sm max-w-none prose-p:my-2 prose-headings:text-cream prose-headings:font-semibold prose-strong:text-gold prose-li:text-cream/80">
                      <Markdown>{tareaModal.output}</Markdown>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Circle className="w-8 h-8 text-gray-700 mb-3" />
                  <p className="text-sm text-cream/55">Sin output guardado</p>
                  <p className="text-sm text-gray-700 mt-1">El cliente completó esta tarea pero no hay contenido generado por IA asociado.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          MODAL: confirmar eliminacion de cliente (owner only)
          ═══════════════════════════════════════════════════════════════ */}
      {clienteAEliminar && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-panel border border-danger/30 rounded-3xl p-8 shadow-2xl relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-danger rounded-t-3xl" />
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-danger/15 border border-danger/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-danger" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white tracking-tight">Eliminar cliente</h3>
                <p className="text-sm text-white/75 mt-1">Esta acción no se puede deshacer.</p>
              </div>
            </div>
            <div className="bg-black/30 border border-danger/20 rounded-xl p-4 mb-6 space-y-1">
              <p className="text-sm text-white">
                <span className="text-white/65">Cliente:</span> <span className="font-semibold">{clienteAEliminar.nombre}</span>
              </p>
              <p className="text-sm text-white/65 truncate">{clienteAEliminar.email}</p>
            </div>
            <p className="text-sm text-white/65 mb-6 leading-relaxed">
              Se eliminará la cuenta, el profile, diario, métricas, tareas, mensajes, notas, ratings, campañas y creativos asociados. El email quedará libre para reutilizarse.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setClienteAEliminar(null)}
                disabled={eliminando}
                className="btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEliminarCliente}
                disabled={eliminando}
                className="flex-1 py-3 rounded-xl text-sm font-bold bg-danger hover:bg-danger text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {eliminando ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4" /> Eliminar</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          MODAL: confirmar eliminacion de miembro del equipo (owner only)
          ═══════════════════════════════════════════════════════════════ */}
      {miembroAEliminar && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-panel border border-danger/30 rounded-3xl p-8 shadow-2xl relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-danger rounded-t-3xl" />
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-danger/15 border border-danger/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-danger" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white tracking-tight">Eliminar miembro</h3>
                <p className="text-sm text-white/75 mt-1">Esta acción no se puede deshacer.</p>
              </div>
            </div>
            <div className="bg-black/30 border border-danger/20 rounded-xl p-4 mb-6 space-y-1">
              <p className="text-sm text-white">
                <span className="text-white/65">Miembro:</span> <span className="font-semibold">{miembroAEliminar.nombre}</span>
              </p>
              {miembroAEliminar.email && <p className="text-sm text-white/65 truncate">{miembroAEliminar.email}</p>}
            </div>
            <p className="text-sm text-white/65 mb-6 leading-relaxed">
              Se revocará el acceso y se eliminará la cuenta del equipo. Las tareas que tuviera asignadas quedarán sin responsable.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMiembroAEliminar(null)}
                disabled={eliminando}
                className="btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEliminarMiembro}
                disabled={eliminando}
                className="flex-1 py-3 rounded-xl text-sm font-bold bg-danger hover:bg-danger text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {eliminando ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4" /> Eliminar</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MANAGER CHECKLIST COMPONENT ────────────────────────────────────────────────

