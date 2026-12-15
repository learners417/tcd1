/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import CeremoniaCinturon from './components/CeremoniaCinturon';
import { leerFoto, guardarFoto, guardarLetra } from './lib/laFotoYLaLetra';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CLAVE_PANTALLA } from './lib/pantallaActual';
import { cargarVentanas } from './lib/ventanasDatos';
import BottomTabBar from './components/BottomTabBar';
const MiClinica = cargaPerezosa(() => import('./pages/MiClinica'));
import NumeroPanel from './components/numero/NumeroPanel';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
const Roadmap = cargaPerezosa(() => import('./pages/Roadmap'));
const Coach = cargaPerezosa(() => import('./pages/Coach'));
const Metrics = cargaPerezosa(() => import('./pages/Metrics'));
const Acompanamiento = cargaPerezosa(() => import('./pages/Acompanamiento'));
const MiMigracion = cargaPerezosa(() => import('./pages/MiMigracion'));
const DiarioDirector = cargaPerezosa(() => import('./pages/DiarioDirector'));
const Biblioteca = cargaPerezosa(() => import('./pages/Biblioteca'));
const Agentes = cargaPerezosa(() => import('./pages/Agentes'));
const ManualNegocio = cargaPerezosa(() => import('./pages/ManualNegocio'));
const ADN = cargaPerezosa(() => import('./pages/ADN'));
import Login from './pages/Login';
const Admin = cargaPerezosa(() => import('./pages/Admin'));
const Campanas = cargaPerezosa(() => import('./pages/Campanas'));
import { cinturonDesdeProgreso } from './lib/cinturones';
import { accesoVencido, PILAR_MAX, waLink, planActualPermite, diasRestantes, planDelCliente } from './lib/planes';
import { laOferta, laOfertaTrasElAcceso, ofertaReservada } from './lib/laOfertaQueSigue';
import { sePuedeVender } from './lib/tiendaPlay';
import { TICKETS } from './lib/cuadroTickets';
const CreadorContenido = cargaPerezosa(() => import('./pages/CreadorContenido'));
import WelcomeWizard from './components/WelcomeWizard';
import LoadingScreen from './components/LoadingScreen';
import { X, User, Bell, Shield, CreditCard, LogOut, Camera, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { supabase, isSupabaseReady, type Profile as SupabaseProfile } from './lib/supabase';
import { signOut, syncProfileToLocalStorage, updatePassword } from './lib/auth';
import { recordTodayActivity } from './lib/activity';
import { setSentryUser } from './lib/sentry';
import { toast } from 'sonner';
import { mensajeDeFalla } from './lib/conexion';
import { diaDelPrograma } from './lib/diaPrograma';
import { marcarPrimerIngreso } from './lib/elPrimerIngreso';
const Entrenadores = cargaPerezosa(() => import('./pages/Entrenadores'));
import { MessageSquare } from 'lucide-react';
import { setFamiliaActual } from './lib/vocabulario';
import { claveDelDia } from './lib/roadmapSeed';
import CierreDelCamino from './components/CierreDelCamino';
import { accesoDelPerfil, estadoDeAcceso } from './lib/ventanaDeAcceso';


/* ─── PANTALLAS QUE SE BAJAN CUANDO SE ABREN ───────────────────────────────
 *
 * Todo viajaba en un solo archivo de 3 MB (930 KB comprimido): el que abre Hoy
 * en el teléfono bajaba también el Admin, las campañas y el creador. Ahora cada
 * pantalla se baja la primera vez que se abre.
 *
 * Si justo se publicó una versión nueva, el archivo viejo de una pantalla ya no
 * existe y la importación falla: se recarga la página una sola vez para tomar
 * la versión nueva (la marca en sessionStorage evita un bucle).
 */
function cargaPerezosa<T extends React.ComponentType<any>>(importar: () => Promise<{ default: T }>) {
  return React.lazy(() => importar().then(
    (m) => { try { sessionStorage.removeItem('recarga-por-version'); } catch { /* sin storage */ } return m; },
    (err) => {
      try {
        if (!sessionStorage.getItem('recarga-por-version')) {
          sessionStorage.setItem('recarga-por-version', '1');
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
      } catch { /* sin storage: se muestra el error */ }
      throw err;
    },
  ));
}

function CargandoPantalla() {
  return (
    <div className="flex justify-center py-16" role="status" aria-label="Cargando">
      <Loader2 className="w-6 h-6 animate-spin text-gold/70" />
    </div>
  );
}

type SettingsTab = 'perfil' | 'notificaciones' | 'seguridad' | 'facturacion';

interface Profile {
  nombre: string;
  email: string;
  especialidad: string;
  fecha_inicio: string;
  plan: 'DWY' | 'DFY';
}

function loadProfile(): Profile {
  try {
    const saved = localStorage.getItem('tcd_profile');
    if (saved) return JSON.parse(saved);
  } catch { /* noop */ }
  const today = new Date().toISOString().split('T')[0];
  return { nombre: 'Profesional', email: '', especialidad: '', fecha_inicio: today, plan: 'DWY' };
}

// Páginas válidas — fuente de verdad para validar lo guardado en localStorage.
//
// 'mensajes' FALTABA, y eso era la mitad de «el chat no funciona»: el cliente
// entraba a Soporte, cerraba la app —en una PWA eso pasa a cada rato— y al
// volver aparecía en Hoy, porque su página guardada no pasaba esta validación
// y caía al default. La conversación seguía ahí; el cliente creía que no.
const VALID_PAGES = [
  'dashboard', 'roadmap', 'entrenadores', 'coach', 'metrics',
  'diario', 'adn', 'manualNegocio', 'biblioteca',
  // 'agentes' salió: era una SEGUNDA ruta a la misma pantalla que
  // 'entrenadores', sin estar en ningún menú. Quien la tenga guardada de
  // antes se redirige abajo, así que nadie cae en Hoy sin entender por qué.
  'campanas', 'mensajes', 'miclinica',
  // 'creador' y 'numero' las dibuja el router de abajo y faltaban acá. Un
  // aviso manda al cliente al Creador, él entra, se guarda la página, cierra
  // la app —en una PWA pasa a cada rato— y al volver aparece en Hoy, porque
  // su página guardada no pasaba esta validación. Es el mismo bug que el
  // comentario de arriba cuenta haber arreglado para 'mensajes'.
  'creador', 'numero',
  // 'migracion' NO está en el menú a propósito: se hace una sola vez, y el
  // menú tiene tope de cinco destinos. Se llega por la tarjeta del HOY, que
  // aparece solo mientras el equipo le habilitó la migración y no la terminó.
  'migracion',
] as const;
/* La clave vive en `lib/pantallaActual` porque `avisarFalla` también la
   necesita: con el nombre escrito en dos archivos, cambiarlo en uno deja al
   otro leyendo una clave que ya no existe, sin romperse y sin avisar. */
const PAGE_STORAGE_KEY = CLAVE_PANTALLA;

/**
 * Las páginas que ya no existen, y a dónde va cada una.
 *
 * 'agentes' y 'entrenadores' eran dos rutas a la misma pantalla y solo la
 * segunda estaba en el menú. Sin este mapa, quien tenía la primera guardada
 * en su teléfono —una PWA guarda la última— aparecía en Hoy al volver.
 */
const PAGINAS_MUDADAS: Record<string, string> = { agentes: 'entrenadores' };

function loadCurrentPage(): string {
  try {
    const saved = localStorage.getItem(PAGE_STORAGE_KEY);
    if (saved && PAGINAS_MUDADAS[saved]) return PAGINAS_MUDADAS[saved];
    if (saved && (VALID_PAGES as readonly string[]).includes(saved)) return saved;
  } catch { /* noop */ }
  return 'dashboard';
}

type AuthState = 'loading' | 'logged_out' | 'logged_in';



/** La Semana Blanca terminó: modo lectura digno — su trabajo preservado, la puerta abierta. */
function SemanaCompleta({ nombre, planReservado }: { nombre?: string; planReservado?: string | null }) {
  let quemas = 0; let racha = 0;
  try {
    const set = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]'));
    // Su historia queda sellada el día 1 del Camino de hoy.
    quemas = set.has(claveDelDia(1)) ? 1 : 0;
    racha = parseInt(localStorage.getItem('tcd_racha') ?? '0', 10) || 0;
  } catch { /* noop */ }
  /*
   * UN SOLO ESCALÓN, EL QUE SIGUE.
   *
   * Acá había dos tarjetas escritas a mano —«Tu Sistema · $497» y «El Programa
   * Completo · $997»—, la escalera de cuando los planes se llamaban por color.
   * Es la pantalla que ve el que pagó EL NÚMERO cuando se le cierra el acceso,
   * o sea el punto de venta más caro de la app: dos nombres y dos precios que
   * ya no se venden, y una elección entre dos justo en el momento de pagar.
   *
   * Si el equipo le reservó un cupo de los de hoy, se le ofrece ese. Si no
   * —o si lo que le anotaron es un color viejo— el que abre el primer pilar
   * que su plan no abría, que es La Base.
   */
  const reservado = ofertaReservada(planReservado);
  const oferta = reservado ? laOferta(reservado) : laOfertaTrasElAcceso(PILAR_MAX.blanco);
  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-6">
      <div className="max-w-md w-full card-panel rounded-3xl p-8 text-center border border-[var(--line2, rgba(142,104,36,0.30))]">
        {/* El plazo es lo que terminó. Las cinco sesiones puede no haberlas
            hecho: «tus 5 días están completos» le afirmaba un logro que esta
            pantalla no sabe si ganó. */}
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-gold mb-3">Terminó tu plazo de los 5 días</p>
        <h1 className="text-2xl text-cream mb-3" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
          {nombre ? `${nombre}, lo` : 'Lo'} que construiste es tuyo.
        </h1>
        <p className="text-sm text-cream/75 mb-5 leading-relaxed">
          {quemas ? 'Tu QUEMA está hecha — eso no se deshace. ' : ''}Tu ADN, tu diario y tu avance quedan guardados, esperándote.
        </p>
        {/* En la app de Play no se vende (ver lib/tiendaPlay.ts). */}
        {reservado && sePuedeVender() && (
          <p className="text-sm text-cream/80 mb-5">Tu lugar sigue reservado: <span className="text-goldhi font-semibold">{oferta.nombre}</span> · {oferta.precio}</p>
        )}
        {sePuedeVender() && (<>
        <div className="text-left mb-5 rounded-xl border border-[var(--line, rgba(142,104,36,0.18))] bg-black/20 px-3.5 py-3">
          <p className="text-sm font-bold text-cream">{oferta.nombre} · <span className="text-goldhi">{oferta.precio}</span></p>
          <p className="text-sm text-cream/60 mt-1 leading-relaxed">{oferta.abre}</p>
          {oferta.aparte && <p className="text-xs text-cream/50 mt-2 leading-relaxed">{oferta.aparte}</p>}
        </div>
        <a href={oferta.checkout || waLink(oferta.mensaje)} target="_blank" rel="noreferrer"
           className="block btn-primary text-cream font-bold px-6 py-3.5 rounded-2xl mb-3">
          Retomar mi camino →
        </a>
        </>)}
        <p className="text-sm text-cream/35">Sigues exactamente donde quedaste — mismo login, todo intacto.{racha > 1 ? ` Tu racha de ${racha} te espera.` : ''}</p>
      </div>
    </div>
  );
}

function __________PaginaBloqueada({ nombre }: { nombre: string }) {
  return (
    <div className="max-w-lg mx-auto mt-24 text-center card-panel p-10 rounded-3xl border border-[var(--line, rgba(142,104,36,0.18))]">
      <Lock className="w-9 h-9 mx-auto mb-4 text-gold" />
      <h2 className="text-lg text-cream mb-2" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>{nombre} está guardado para ti</h2>
      <p className="text-sm text-cream/55">Se desbloquea con el <span className="text-goldhi">Cinturón Verde</span> — tu oferta aprobada. Sigue en El Camino: cada micro-sesión te acerca.</p>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPageRaw] = useState<string>(loadCurrentPage);
  // Las pausas del Camino se traen una sola vez y quedan a mano: de ahí sale
  // el día del programa de todo el resto de la app. El estado no se usa para
  // mostrar nada: está para que, cuando la respuesta llegue, las pantallas que
  // ya se pintaron vuelvan a calcular su día con el corrimiento puesto.
  const [pausasListas, setPausasListas] = useState(false);
  useEffect(() => { void cargarVentanas().then(() => setPausasListas(true)); }, []);
  // El comprador de EL NÚMERO —la entrada— entra directo a su tramo corto: Mi Número
  useEffect(() => {
    try {
      const plan = localStorage.getItem('tcd_plan') || JSON.parse(localStorage.getItem('tcd_profile') ?? '{}')?.plan;
    // Todos aterrizan en HOY: ahí vive el director del día (mapa, su viernes, la sesión).
    } catch { /* noop */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pageHistoryRef = useRef<string[]>([]);
  /** Puerta única: ninguna navegación entra a una sección que su plan no compró. */
  const setCurrentPage = useCallback((page: string) => {
    // Las cinco pestañas del plan definitivo. Las rutas viejas llevan a su
    // lugar nuevo para que ningún aviso ni enlace quede sin destino.
    const ALIAS: Record<string, string> = { agentes: 'entrenadores', manualNegocio: 'adn' };
    page = ALIAS[page] ?? page;
    /*
     * El Método salió de acá el 15 de noviembre: pedía pilar 2, y el que
     * entra por Tu nuevo precio compra «los 8 libros y los cinco primeros
     * días» con un plan que llega al pilar 1. Pagaba los libros y la puerta
     * lo devolvía al Camino sin decirle nada.
     *
     * Lo de adentro sigue atado a su día —`loQuePuedeVer(catalogo, {
     * diaActual })`—, así que abrir la puerta no le abre el programa.
     */
    const PAGINA_PILAR: Record<string, number> = {
      metrics: 4, campanas: 4, creador: 4, miclinica: 5,
    };
    const pilarNec = PAGINA_PILAR[page];
    let destino = pilarNec !== undefined && !planActualPermite(pilarNec) ? 'roadmap' : page;
    // El Diario se gana terminando Sanar el Dinero (cinturón 2) — igual que
    // el menú. El Método ya no: son los libros que ya compró.
    if (page === 'diario' && destino === page) {
      try {
        const hechas = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]'));
        if (cinturonDesdeProgreso(hechas).orden < 2) destino = 'roadmap';
      } catch { /* noop */ }
    }
    setCurrentPageRaw((prev) => {
      if (destino !== prev) pageHistoryRef.current.push(prev);
      return destino;
    });
  }, []);
  const goBack = useCallback(() => {
    setCurrentPageRaw((prev) => {
      const target = pageHistoryRef.current.pop() ?? 'dashboard';
      return target === prev ? 'dashboard' : target;
    });
  }, []);
  const [showSettings, setShowSettings] = useState(false);
  /** El día que entregó cada jornada, sacado de hoja_de_ruta. */
  const [entregasReales, setEntregasReales] = useState<Record<string, string>>({});
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('perfil');
  const [profile, setProfile] = useState<Profile>(loadProfile);
  const [profileDraft, setProfileDraft] = useState<Profile>(loadProfile);
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [profileLoading, setProfileLoading] = useState(false);
  const [supabaseProfile, setSupabaseProfile] = useState<SupabaseProfile | null>(null);

  // Con qué palabra lee cada cliente: un coach no tiene pacientes. Se fija
  // cada vez que el perfil cambia, venga de la base o del navegador.
  useEffect(() => {
    let especialidad = supabaseProfile?.especialidad as string | undefined;
    if (!especialidad) {
      try { especialidad = JSON.parse(localStorage.getItem('tcd_profile') ?? '{}')?.especialidad; } catch { /* noop */ }
    }
    setFamiliaActual(especialidad ?? null);
  }, [supabaseProfile?.especialidad]);

  // El avance vive en la base: sin esto, un cliente migrado (o recién logueado en
  // otro teléfono) arranca con el set vacío → cinturón blanco → todo cerrado.
  useEffect(() => {
    const uid = supabaseProfile?.id;
    if (!uid || !supabase) return;
    let vivo = true;
    void (async () => {
      const { data } = await supabase.from('hoja_de_ruta')
        .select('pilar_numero, meta_codigo, completada, fecha_completada')
        .eq('usuario_id', uid);
      if (!vivo || !data) return;
      try {
        const filas = data as Array<{
          pilar_numero: number; meta_codigo: string;
          completada: boolean; fecha_completada: string | null;
        }>;
        const locales = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]'));
        filas.filter((r) => r.completada)
          .forEach((r) => locales.add(`${r.pilar_numero}-${r.meta_codigo}`));

        /* La jornada de la entrega técnica dice «se marca solo: primer
           ingreso» y nadie la marcaba: era la primera tarjeta del Camino,
           abierta para siempre. Acá es donde se sabe qué está cerrado. */
        const primera = await marcarPrimerIngreso(uid, locales);
        if (primera) locales.add(primera);

        localStorage.setItem('tcd_hoja_ruta_v2', JSON.stringify([...locales]));

        /*
         * ═══ EL DÍA QUE ENTREGÓ CADA JORNADA ═══
         *
         * El cierre de cuentas calcula el atraso de cada una contra la fecha
         * que le tocaba, y lo leía de `profiles.entregas` — una columna que
         * NADIE escribe en toda la app. Con el objeto vacío el atraso daba
         * cero siempre, así que a todo cliente que subió sus evidencias se le
         * decía «entregaste todo completo y a tiempo». Es la frase que decide
         * si la garantía corre a nuestro cargo.
         *
         * La fecha ya estaba acá: `hoja_de_ruta.fecha_completada` se guarda
         * cada vez que cierra una jornada. No hace falta una segunda columna,
         * hace falta leer la que ya hay.
         */
        const entregas: Record<string, string> = {};
        for (const r of filas) {
          if (r.completada && r.fecha_completada) {
            entregas[`${r.pilar_numero}-${r.meta_codigo}`] = r.fecha_completada.slice(0, 10);
          }
        }
        setEntregasReales(entregas);
      } catch { /* noop */ }
    })();
    return () => { vivo = false; };
  }, [supabaseProfile?.id]);

  const [avatarUrl, setAvatarUrl] = useState<string>(() => leerFoto());
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Password recovery (post-click en mail de reset)
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [recoveryPassword2, setRecoveryPassword2] = useState('');
  const [recoveryShowPwd, setRecoveryShowPwd] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  // ─── Auth init ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseReady() || !supabase) {
      /*
       * ─── EN PRODUCCIÓN, ESTE MODO NO VA ────────────────────────────────
       *
       * Entrar sin sesión es a propósito y sirve para una sola cosa: medir la
       * app sin una cuenta de verdad (los visores de scripts/visor/ viven de
       * esto). Pero si se publica sin `VITE_SUPABASE_URL` o
       * `VITE_SUPABASE_ANON_KEY`, cualquiera que abra la página entra directo
       * como «Profesional» —sin login— y `guardarFila` devuelve éxito sin
       * cliente, así que todo lo que escriba ese día parece guardado y no
       * existe. Un cliente que acaba de pagar haría su jornada entera contra
       * la nada.
       *
       * En un build de producción se queda afuera y lee, en el login, que el
       * problema no es suyo. En desarrollo no cambia nada.
       */
      if (import.meta.env.PROD) {
        setAuthState('logged_out');
        return;
      }
      // Sin base configurada: se entra directo, sin sesión.
      const existing = localStorage.getItem('tcd_profile');
      if (!existing) localStorage.setItem('tcd_profile', JSON.stringify(profile));
      /*
       * Y el perfil de la memoria pasa a ser EL perfil.
       *
       * Sin esto `supabaseProfile` quedaba en `null` en este modo, y todo lo
       * que lo recibe como prop se comportaba como si el cliente no tuviera
       * nada: el candado comercial del Camino abierto, el cierre de la ventana
       * de acceso sin mostrarse nunca, el ADN completo vacío. Medio producto
       * quedaba invisible en el único modo en que se puede medir sin una
       * cuenta de verdad — y la ventana vencida, que es donde se recupera a
       * alguien que no pagó, no la había visto nadie.
       *
       * Con base configurada no cambia nada: ahí manda la sesión, y si el
       * perfil no llega la app lo dice en vez de entrar a medias (más abajo).
       */
      try {
        const guardado = JSON.parse(existing ?? localStorage.getItem('tcd_profile') ?? '{}');
        if (guardado && typeof guardado === 'object' && Object.keys(guardado).length > 0) {
          setSupabaseProfile(guardado as SupabaseProfile);
        }
      } catch { /* si está roto, se entra igual: este modo no bloquea */ }
      setAuthState('logged_in');
      return;
    }

    // Safety valve: never leave user stuck on spinner
    const safetyTimer = setTimeout(() => {
      setAuthState(prev => prev === 'loading' ? 'logged_out' : prev);
    }, 5000);

    // Single source of truth — handles page load (INITIAL_SESSION) + login + logout
    // TOKEN_REFRESHED is intentionally ignored to avoid UI flicker when switching tabs
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        clearTimeout(safetyTimer);
        setSentryUser(null);
        setSupabaseProfile(null);
        setAuthState('logged_out');
        return;
      }
      if (event === 'TOKEN_REFRESHED') {
        // Token silently refreshed — user is still logged in, no UI update needed
        clearTimeout(safetyTimer);
        return;
      }
      if (event === 'PASSWORD_RECOVERY') {
        // El usuario llegó desde el mail de reset — pedir nueva contraseña antes
        // de cargar el resto de la app.
        clearTimeout(safetyTimer);
        setShowRecoveryModal(true);
        return;
      }
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        // Asociar usuario a Sentry para que los errores muestren quién los disparó.
        setSentryUser({ id: session.user.id, email: session.user.email });
        // Only do a full profile load on real login / first load, not on tab refocus
        setProfileLoading(true);
        await loadSupabaseProfile(session.user.id);
        clearTimeout(safetyTimer);
        setProfileLoading(false);
        setAuthState('logged_in');
        // Registrar el día como "conectado" (no bloqueante, idempotente, máx 1/día).
        void recordTodayActivity(session.user.id);
      }
    });

    return () => {
      clearTimeout(safetyTimer);
      subscription.unsubscribe();
    };
  }, []);

  /*
   * El que paga en otra pestaña vuelve a una app que no sabe que pagó: el
   * alta cambia su plan en la base, pero la pantalla ya cargó el perfil. Al
   * volver a la pestaña se vuelve a pedir el perfil, como mucho cada 15 s y
   * solo mientras su acceso es el de los cinco días.
   */
  useEffect(() => {
    const id = supabaseProfile?.id;
    if (!id || planDelCliente(supabaseProfile) !== 'blanco') return;
    let ultimo = 0;
    const alVolver = () => {
      if (document.visibilityState !== 'visible' || Date.now() - ultimo < 15000) return;
      ultimo = Date.now();
      void loadSupabaseProfile(id);
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseProfile?.id, supabaseProfile?.plan_comercial]);

  async function loadSupabaseProfile(userId: string): Promise<boolean> {
    if (!supabase) return false;
    try {
      const fetchPromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: new Error('Profile fetch timeout') }), 4000)
      );

      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

      if (!error && data) {
        // dia_programa se recalcula del calendario: la columna solo la mueve un
        // trigger al completar metas y se congela si el cliente se frena.
        const diaReal = diaDelPrograma((data as { fecha_inicio?: string }).fecha_inicio);
        if (diaReal !== null) (data as { dia_programa?: number }).dia_programa = diaReal;
        setSupabaseProfile(data as SupabaseProfile);
        guardarLetra((data as { avatar_tipo?: string })?.avatar_tipo);
        syncProfileToLocalStorage(data as SupabaseProfile);
        const p: Profile = {
          nombre: data.nombre,
          email: data.email,
          especialidad: data.especialidad ?? '',
          fecha_inicio: data.fecha_inicio,
          plan: data.plan,
        };
        setProfile(p);
        setProfileDraft(p);
        return true;
      }
      console.warn('loadSupabaseProfile: no data or timeout.', error?.message);
      return false;
    } catch (err) {
      console.error('loadSupabaseProfile exception:', err);
      return false;
    }
  }

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [currentPage]);

  // Persistir la página actual para que sobreviva al refresh
  useEffect(() => {
    try {
      localStorage.setItem(PAGE_STORAGE_KEY, currentPage);
    } catch { /* noop */ }
  }, [currentPage]);

  const openSettings = () => {
    setProfileDraft(loadProfile());
    setShowSettings(true);
  };

  const handleAvatarUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      guardarFoto(dataUrl);
      setAvatarUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }, []);

  const saveProfile = async () => {
    /*
     * La copia local se ACTUALIZA, no se reemplaza.
     *
     * `JSON.stringify(profileDraft)` la pisaba entera. Y `profileDraft` sale
     * de `loadProfile()`, que cuando no encuentra la copia devuelve cinco
     * campos de default. Así que guardar desde un navegador sin copia cargada
     * se llevaba lo que el login había espejado de la base: el `id` —que
     * necesita el cobro de créditos—, `plan_comercial` —sin él la escalera
     * cae en «completo» y un comprador del plan más bajo se lleva la app
     * entera— y `acceso_hasta`, que es su ventana de acceso.
     */
    try {
      const previo = JSON.parse(localStorage.getItem('tcd_profile') ?? '{}') as Record<string, unknown>;
      localStorage.setItem('tcd_profile', JSON.stringify({ ...previo, ...profileDraft }));
    } catch {
      localStorage.setItem('tcd_profile', JSON.stringify(profileDraft));
    }
    setProfile(profileDraft);

    /*
     * SOLO LO QUE ESTA PANTALLA EDITA.
     *
     * Mandaba también `fecha_inicio` y `plan`, que no están en el formulario:
     * salían de `tcd_profile`, la copia en el navegador. O sea que cualquier
     * diferencia entre esa copia y la base se escribía en la base, con la
     * copia ganando, al tocar «Guardar Cambios» para corregirse el nombre.
     *
     * Y `fecha_inicio` es el día desde el que se cuenta TODO: el día del
     * Camino, el color de cada jornada y el atraso con el que se mide la
     * garantía. Un cliente en el día 60 que entra sin esa copia cargada
     * —navegador nuevo, datos borrados— la guardaba con la fecha de hoy y
     * volvía al día 1.
     */
    if (supabase && supabaseProfile) {
      const { error } = await supabase
        .from('profiles')
        .update({
          nombre: profileDraft.nombre,
          especialidad: profileDraft.especialidad,
        })
        .eq('id', supabaseProfile.id);

      if (error) {
        toast.error('Error al guardar en la nube. Los cambios se guardaron localmente.');
      }
    }

    setShowSettings(false);
  };

  const handleSignOut = async () => {
    await signOut();
    localStorage.removeItem('tcd_profile');
    setShowSettings(false);
    setAuthState('logged_out');
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryPassword.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (recoveryPassword !== recoveryPassword2) {
      toast.error('Las contraseñas no coinciden.');
      return;
    }
    setRecoveryLoading(true);
    const { error } = await updatePassword(recoveryPassword);
    setRecoveryLoading(false);
    if (error) {
      toast.error(mensajeDeFalla(error, 'cambiar tu contraseña'));
      return;
    }
    toast.success('Contraseña actualizada. Ya puedes usar la app.');
    setShowRecoveryModal(false);
    setRecoveryPassword('');
    setRecoveryPassword2('');
  };

  const RecoveryModal = showRecoveryModal ? (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-panel border border-[var(--line2, rgba(142,104,36,0.30))] rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="px-5 py-4 border-b border-[var(--line, rgba(142,104,36,0.18))]">
          <h3 className="text-sm font-semibold text-cream">Fijar nueva contraseña</h3>
          <p className="text-sm text-cream/65 mt-0.5">Elige una contraseña nueva para tu cuenta.</p>
        </div>
        <form onSubmit={handleRecoverySubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-bold text-cream/55 uppercase tracking-wider mb-1.5">Nueva contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/55" />
              <input
                type={recoveryShowPwd ? 'text' : 'password'}
                value={recoveryPassword}
                onChange={(e) => setRecoveryPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                required
                minLength={8}
                disabled={recoveryLoading}
                autoFocus
                className="w-full bg-black/20 border border-[var(--line, rgba(142,104,36,0.18))] rounded-xl py-2.5 pl-10 pr-10 text-sm text-cream placeholder-cream/30 focus:outline-none focus:border-gold/50 transition-colors disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setRecoveryShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/55 hover:text-cream/70 transition-colors"
              >
                {recoveryShowPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-cream/55 uppercase tracking-wider mb-1.5">Confirmar contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/55" />
              <input
                type={recoveryShowPwd ? 'text' : 'password'}
                value={recoveryPassword2}
                onChange={(e) => setRecoveryPassword2(e.target.value)}
                placeholder="Repite la contraseña"
                required
                disabled={recoveryLoading}
                className="w-full bg-black/20 border border-[var(--line, rgba(142,104,36,0.18))] rounded-xl py-2.5 pl-10 pr-4 text-sm text-cream placeholder-cream/30 focus:outline-none focus:border-gold/50 transition-colors disabled:opacity-50"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={recoveryLoading || !recoveryPassword || !recoveryPassword2}
            className="w-full py-2.5 rounded-xl bg-gold hover:bg-goldhi disabled:opacity-50 text-black text-sm font-bold transition-all flex items-center justify-center gap-2"
          >
            {recoveryLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Guardando...</> : 'Guardar contraseña'}
          </button>
        </form>
      </div>
    </div>
  ) : null;

  // ─── Loading state ──────────────────────────────────────────────────────────
  // Solo mostramos el loader cuando no tenemos profile todavia. Si Supabase
  // refresca el token al volver el foco al browser, profileLoading pega un
  // flash pero ya tenemos el profile cargado — no hay que re-renderizar el
  // loader en ese caso (sino la app parece que recarga cada vez que cambias
  // de pestaña).
  if (authState === 'loading' || (profileLoading && !supabaseProfile)) {
    return (
      <>
        <LoadingScreen />
        {RecoveryModal}
      </>
    );
  }

  // ─── Not logged in ──────────────────────────────────────────────────────────
  if (authState === 'logged_out') {
    return (
      <>
        <Login onLogin={() => { /* noop: onAuthStateChange handles state */ }} />
        {RecoveryModal}
      </>
    );
  }

  // ─── Admin view ─────────────────────────────────────────────────────────────
  if (supabaseProfile?.rol === 'admin') {
    return (
      <>
        <React.Suspense fallback={<LoadingScreen />}>
          <Admin adminProfile={supabaseProfile} onSignOut={handleSignOut} />
        </React.Suspense>
        {RecoveryModal}
      </>
    );
  }

  /* ─── SIN PERFIL NO SE ENTRA ─────────────────────────────────────────────
   *
   * La guarda de abajo exige `supabaseProfile` para mostrar el wizard. Si la
   * consulta falla, pasa los 4 s de timeout, o la fila de `profiles` no existe
   * —el trigger de alta no corrió, o se borró—, `supabaseProfile` queda null y
   * el cliente entraba DIRECTO a HOY.
   *
   * No se ve roto, y es peor que roto: nunca cambia su contraseña temporal,
   * nunca firma el pacto, nunca carga su medición de entrada. Y como `userId`
   * llega undefined a todas las pantallas, el Camino cae a modo offline y todo
   * su avance del día 1 queda solo en ese navegador. El equipo lo ve como un
   * cliente que no entró nunca.
   *
   * Así que se dice y se ofrece reintentar, en vez de dejarlo entrar a medias.
   */
  if (!supabaseProfile && isSupabaseReady()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-ink">
        <div className="card-panel p-6 max-w-md w-full">
          <p className="text-[19px] font-bold text-cream mb-2">No pude abrir tu cuenta</p>
          <p className="text-[17px] leading-relaxed text-cream/75">
            Tus datos no llegaron. Suele ser la conexión. Toca el botón y lo intento
            de nuevo; si sigue igual, escríbenos y lo resolvemos hoy.
          </p>
          <button onClick={() => window.location.reload()}
            className="mt-4 w-full min-h-[44px] btn-primary rounded-xl text-[17px] font-bold">
            Volver a intentar
          </button>
        </div>
      </div>
    );
  }

  // ─── Onboarding wizard (primer login) ──────────────────────────────────────
  if (supabaseProfile && supabaseProfile.onboarding_completed === false) {
    return (
      <>
        <WelcomeWizard
          profile={supabaseProfile}
          onComplete={(firstPage) => {
            if (firstPage) setCurrentPage(firstPage);
            loadSupabaseProfile(supabaseProfile.id);
          }}
        />
        {RecoveryModal}
      </>
    );
  }

  // ─── Main app ────────────────────────────────────────────────────────────────
  // ═══ La Semana Blanca vencida: modo lectura digno (nada se borra) ═══
  if (supabaseProfile && accesoVencido(supabaseProfile)) {
    return <SemanaCompleta nombre={supabaseProfile.nombre ?? undefined} planReservado={supabaseProfile.plan_reservado} />;
  }

  // ══ Su ventana se cerró: el cierre de cuentas, con su trabajo a la vista ══
  {
    const acceso = accesoDelPerfil(supabaseProfile);
    const estado = acceso ? estadoDeAcceso(acceso) : null;
    if (estado && !estado.abierto) {
      let completadas = new Set<string>();
      try { completadas = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]')); } catch { /* noop */ }
      return (
        <CierreDelCamino
          nombre={supabaseProfile?.nombre ?? undefined}
          motivo={estado.motivo}
          desde={estado.desde}
          completadas={completadas}
          fechaInicio={supabaseProfile?.fecha_inicio}
          entregas={entregasReales}
          userId={supabaseProfile?.id}
          servicio={(supabaseProfile as { servicio_contratado?: string | null } | null)?.servicio_contratado}
          waLink={sePuedeVender() ? waLink('Terminé mi Camino y quiero hablar de lo que sigue') : undefined}
        />
      );
    }
  }

  return (
    <div data-pausas={pausasListas ? 'cargadas' : 'cargando'}
         className="flex h-screen bg-ink text-cream overflow-hidden font-sans selection:bg-gold/30">
      {/*
        ─── ACÁ HABÍA DOS GLOBOS DE ORO DIFUMINADOS ──────────────────────────
        Medio alto y medio ancho de la pantalla cada uno, `blur-[120px]`, uno
        arriba a la izquierda y otro abajo a la derecha, detrás de TODA la app.
        Es un glow, y la regla de la casa lo dice sin excepción: oro mate solo
        en líneas de 1px, versalitas y numerales — nunca relleno, nunca
        degradé, nunca glow. El medidor no los cazaba porque busca sombras
        doradas en los elementos, y esto eran dos divs de fondo.

        ─── Y ACÁ ESTABA LA BARRA LATERAL ───────────────────────────────────
        256 px fijos en la computadora con el logo, la ficha del cliente, doce
        destinos y un botón de contraer. Se fue entera: la navegación es una
        sola —la de abajo— y es la misma en los dos anchos. Lo que vivía en
        «Todo lo demás» ahora vive dentro de El Camino, que es de lo que es
        parte.
      */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <Topbar
              onOpenSettings={openSettings} currentPage={currentPage} onBack={goBack} setCurrentPage={setCurrentPage} userId={supabaseProfile?.id} />
        <BottomTabBar currentPage={currentPage} setCurrentPage={setCurrentPage} userId={supabaseProfile?.id} />
        <main ref={mainRef} className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain scrollbar-hide">
          {/* El aire de abajo lo pide la barra, que ahora flota también en la
              computadora: sin esto, la última tarjeta queda debajo de la isla. */}
          <div className="p-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-28 max-w-6xl mx-auto w-full">
            <CeremoniaCinturon />
            <React.Suspense fallback={<CargandoPantalla />}>
            {currentPage === 'dashboard' && <Dashboard setCurrentPage={setCurrentPage} userId={supabaseProfile?.id}
                perfil={supabaseProfile ?? undefined} />}
            {currentPage === 'roadmap' && <Roadmap userId={supabaseProfile?.id} perfil={supabaseProfile ?? undefined} onNavigate={setCurrentPage} onProfileFieldUpdate={(fields) => setSupabaseProfile(prev => prev ? { ...prev, ...fields } as typeof prev : prev)} />}
            {currentPage === 'coach' && <Coach userId={supabaseProfile?.id} perfil={supabaseProfile ?? undefined} />}
            {currentPage === 'migracion' && (
              <MiMigracion
                clienteId={supabaseProfile?.id}
                onIrACampanas={() => setCurrentPage('campanas')}
              />
            )}
            {currentPage === 'metrics' && <Metrics userId={supabaseProfile?.id} />}
            {/* El destino 'mensajes' ahora abre Acompañamiento, que ADENTRO
                tiene el chat (o el reporte, según lo que contrató) más los
                canales de la comunidad y las mentorías con su link. El menú
                tiene tope de cinco destinos, así que esto no suma uno más:
                absorbe el de Soporte, que era la pantalla del chat sola. */}
            {currentPage === 'mensajes' && (
              <Acompanamiento
                clienteId={supabaseProfile?.id}
                nombre={supabaseProfile?.nombre}
                servicio={supabaseProfile?.servicio_contratado}
              />
            )}
            {/* Mi Clínica dejó de ser un window.open sin aviso: ahora se
                explica qué es y el botón para abrirla va al final. */}
            {currentPage === 'miclinica' && <MiClinica perfil={supabaseProfile} userId={supabaseProfile?.id} />}
            {currentPage === 'diario' && (
              <DiarioDirector
                userId={supabaseProfile?.id}
              />
            )}
            {currentPage === 'entrenadores' && (
              <Entrenadores
                userId={supabaseProfile?.id}
                perfil={supabaseProfile ?? undefined}
                setCurrentPage={setCurrentPage}
                onProfileFieldUpdate={(fields) => setSupabaseProfile(prev => prev ? { ...prev, ...fields } as typeof prev : prev)}
              />
            )}
            {currentPage === 'adn' && <ADN perfil={supabaseProfile ?? {}} userId={supabaseProfile?.id} setCurrentPage={setCurrentPage} onProfileFieldUpdate={(fields) => setSupabaseProfile(prev => prev ? { ...prev, ...fields } as typeof prev : prev)} />}
            {currentPage === 'numero' && <NumeroPanel userId={supabaseProfile?.id} />}
            {currentPage === 'manualNegocio' && <ManualNegocio perfil={supabaseProfile ?? {}} userId={supabaseProfile?.id} setCurrentPage={setCurrentPage} onProfileFieldUpdate={(fields) => setSupabaseProfile(prev => prev ? { ...prev, ...fields } as typeof prev : prev)} />}
            {currentPage === 'biblioteca' && (
              <Biblioteca
                userId={supabaseProfile?.id}
                /* Su día del Camino decide qué material le corresponde, y el
                   permiso del equipo lo abre todo sin esperarlo. */
                diaActual={diaDelPrograma(supabaseProfile?.fecha_inicio)}
                bibliotecaAbierta={Boolean(
                  (supabaseProfile as { biblioteca_abierta?: boolean } | null)?.biblioteca_abierta)}
              />
            )}
            {/* El plan es la única puerta: si compró la sección, entra. El
                orden lo cuida el Camino. Antes esto estaba escrito dentro de
                un bloque que leía el progreso, no lo usaba y devolvía null
                siempre, así que la condición se evaluaba dos veces para nada. */}
            {currentPage === 'campanas' && (
              <Campanas
                userId={supabaseProfile?.id}
                perfil={supabaseProfile ?? undefined}
                onIrAlCamino={() => setCurrentPage('roadmap')}
              />
            )}
            {currentPage === 'creador' && (
              <CreadorContenido
                userId={supabaseProfile?.id}
                perfil={supabaseProfile ?? undefined}
                setCurrentPage={setCurrentPage}
              />
            )}
            </React.Suspense>
          </div>
        </main>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-surface border border-[var(--line, rgba(142,104,36,0.18))] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-[var(--line, rgba(142,104,36,0.18))]">
              <h2 className="text-xl font-medium text-cream">Ajustes de la Cuenta</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="text-cream/75 hover:text-cream transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Settings Sidebar */}
              <div className="w-1/3 border-r border-[var(--line, rgba(142,104,36,0.18))] p-4 space-y-2 bg-surface/50 flex flex-col">
                <div className="flex-1 space-y-2">
                  {([
                    { id: 'perfil' as SettingsTab, label: 'Perfil', icon: User },
                    { id: 'notificaciones' as SettingsTab, label: 'Notificaciones', icon: Bell },
                    { id: 'seguridad' as SettingsTab, label: 'Seguridad', icon: Shield },
                    { id: 'facturacion' as SettingsTab, label: 'Facturación', icon: CreditCard },
                  ]).map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setSettingsTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                        settingsTab === tab.id
                          ? 'bg-gold/10 text-gold font-medium'
                          : 'text-cream/75 hover:bg-gold/5 hover:text-cream'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" /> {tab.label}
                    </button>
                  ))}
                </div>
                {/* Sign out */}
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-danger hover:bg-danger/10 transition-colors mt-auto"
                >
                  <LogOut className="w-4 h-4" /> Cerrar sesión
                </button>
              </div>

              {/* Settings Content */}
              <div className="w-2/3 p-6 overflow-y-auto">
                {settingsTab === 'perfil' && (
                  <div className="space-y-6">
                    {/* Avatar upload */}
                    <div className="flex flex-col items-center gap-3">
                      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                      <button
                        onClick={() => avatarInputRef.current?.click()}
                        className="relative group w-20 h-20 rounded-full border-2 border-dashed border-[var(--line2, rgba(142,104,36,0.30))] hover:border-gold/50 transition-colors overflow-hidden"
                      >
                        {avatarUrl ? (
                          <img loading="lazy" src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gold/10 flex items-center justify-center text-2xl font-bold text-gold">
                            {(profileDraft.nombre || 'P').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Camera className="w-6 h-6 text-white" />
                        </div>
                      </button>
                      <p className="text-xs text-cream/55">Clic para cambiar foto de perfil</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-cream mb-4">Información Personal</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs text-cream/75 mb-1">Nombre Completo</label>
                          <input
                            type="text"
                            value={profileDraft.nombre}
                            onChange={e => setProfileDraft({ ...profileDraft, nombre: e.target.value })}
                            className="w-full bg-black/20 border border-[var(--line, rgba(142,104,36,0.18))] rounded-lg px-4 py-2.5 text-cream focus:outline-none focus:border-gold/50"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-cream/75 mb-1">Correo Electrónico</label>
                          <input
                            type="email"
                            value={profileDraft.email}
                            disabled
                            className="w-full bg-black/20 border border-[var(--line, rgba(142,104,36,0.18))] rounded-lg px-4 py-2.5 text-cream/55 cursor-not-allowed"
                          />
                          <p className="text-xs text-cream/45 mt-1">El email no se puede cambiar desde aquí</p>
                        </div>
                        <div>
                          <label className="block text-xs text-cream/75 mb-1">Especialidad</label>
                          <input
                            type="text"
                            value={profileDraft.especialidad}
                            onChange={e => setProfileDraft({ ...profileDraft, especialidad: e.target.value })}
                            className="w-full bg-black/20 border border-[var(--line, rgba(142,104,36,0.18))] rounded-lg px-4 py-2.5 text-cream focus:outline-none focus:border-gold/50"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="pt-6 border-t border-[var(--line, rgba(142,104,36,0.18))] flex justify-end gap-3">
                      <button onClick={() => setShowSettings(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-cream/75 hover:text-cream transition-colors">
                        Cancelar
                      </button>
                      <button onClick={saveProfile} className="btn-primary">
                        Guardar Cambios
                      </button>
                    </div>
                  </div>
                )}

                {/* QUÉ AVISOS LLEGAN, SIN INTERRUPTORES QUE NO GUARDAN.
                    Había cuatro switches, todos encendidos, sin nada detrás:
                    el cliente apagaba «Mensajes del equipo», cerraba, volvía
                    a abrir, y estaba encendido otra vez. Y entre tanto creía
                    que lo había apagado.
                    Mientras no exista dónde guardar esa preferencia, la
                    pantalla dice la verdad: estos son los avisos que llegan. */}
                {settingsTab === 'notificaciones' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-cream mb-1">Tus avisos</h3>
                    <p className="text-[15px] text-cream/65 leading-relaxed">
                      Te llegan a la campana de arriba, y suenan mientras tienes la app abierta.
                    </p>
                    {[
                      ['Cuando el equipo te responde', 'Tu mensaje de Soporte, respondido.'],
                      ['Cuando se gana un cinturón', 'Al cerrar la jornada que lo entrega.'],
                      ['Cuando una evidencia se revisa', 'Con el motivo, si hace falta subir otra.'],
                      ['Cuando se abre algo nuevo', 'Tu Biblioteca, tu Creador, tu próxima etapa.'],
                    ].map(([titulo, detalle]) => (
                      <div key={titulo} className="py-3 border-b border-[var(--line, rgba(142,104,36,0.18))]">
                        <p className="text-[17px] text-cream/90">{titulo}</p>
                        <p className="text-[15px] text-cream/60 mt-0.5 leading-relaxed">{detalle}</p>
                      </div>
                    ))}
                  </div>
                )}

                {settingsTab === 'seguridad' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium text-cream mb-4">Seguridad</h3>
                    <div>
                      <p className="text-sm text-cream/75 mb-2">Cambia tu contraseña cuando quieras: te enviamos un email con el enlace seguro.</p>
                      <button
                        onClick={async () => {
                          const email = supabaseProfile?.email;
                          if (!email || !supabase) return;
                          const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
                          if (error) toast.error('No pudimos enviar el email. Intenta de nuevo.');
                          else toast.success('Listo: revisa tu correo (' + email + ') y sigue el enlace.');
                        }}
                        className="px-4 py-2 rounded-xl border border-[var(--line2, rgba(142,104,36,0.30))] text-gold text-sm hover:bg-gold/10 transition-colors"
                      >
                        Enviarme el email de restablecimiento
                      </button>
                    </div>
                  </div>
                )}

                {/* LO QUE CONTRATÓ, CON SU NOMBRE.
                    Decía «Tu Clínica Digital — DWY». DWY es un código interno
                    y al cliente no le dice nada; peor, es de la escalera
                    vieja. Lo que compró hoy es La Base, El Ascenso o La
                    Instalación, y eso sí lo reconoce porque es lo que pagó. */}
                {settingsTab === 'facturacion' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-cream mb-1">Lo que contrataste</h3>
                    {(() => {
                      const esc = supabaseProfile?.servicio_contratado;
                      const t = esc ? TICKETS[esc] : null;
                      const dias = diasRestantes(supabaseProfile);
                      return (
                        <>
                          <div className="rounded-2xl border border-gold/25 p-4">
                            <p className="text-[19px] font-bold text-cream">
                              {t ? t.nombre : 'Tu programa de 90 días'}
                            </p>
                            {t && (
                              <p className="text-[17px] text-cream/75 mt-1.5 leading-relaxed">{t.incluye}</p>
                            )}
                          </div>
                          {dias !== null && (
                            <p className="text-[17px] text-cream/70 leading-relaxed">
                              {dias > 0
                                ? `Tu acceso sigue abierto ${dias} ${dias === 1 ? 'día' : 'días'} más.`
                                : 'Tu acceso está para renovar: escríbenos por Soporte y lo abrimos.'}
                            </p>
                          )}
                          {supabaseProfile?.cima_incluida && (
                            <p className="text-[17px] text-cream/70 leading-relaxed">
                              Tienes La Cima incluida: los cuatro días en Bariloche.
                            </p>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {RecoveryModal}
    </div>
  );
}
