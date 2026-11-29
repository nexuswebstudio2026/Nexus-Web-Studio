import {
  Bot,
  BriefcaseBusiness,
  Camera,
  ChevronRight,
  Database,
  FolderKanban,
  Globe,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { PoliticalRecord, ProfileSettings, SheetsStatusInfo, SiteSettings } from '../../../shared/types';
import { SiteFooter } from '../../components/SiteFooter';
import { useAuth } from '../../context/AuthContext';
import { usePublicData } from '../../context/PublicDataContext';
import { AdminAcademicCrudTab } from './AdminAcademicCrudTab';
import { AdminAiAgentsTab } from './AdminAiAgentsTab';
import { AdminDatabaseTab } from './AdminDatabaseTab';
import { AdminEmploymentCrudTab } from './AdminEmploymentCrudTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminPoliticalCrudTab } from './AdminPoliticalCrudTab';
import { AdminProjectsCrudTab } from './AdminProjectsCrudTab';
import { AdminPublicSiteTab } from './AdminPublicSiteTab';
import { AdminSettingsTab, type SettingsSection } from './AdminSettingsTab';

type AdminModule =
  | 'inicio'
  | 'vida_politica'
  | 'proyectos'
  | 'vida_academica'
  | 'vida_laboral'
  | 'base_datos'
  | 'agentes_ia'
  | 'sitio_publico'
  | 'configuracion';

type ModuleGroup = 'workspace' | 'contenido' | 'inteligencia' | 'sistema';

interface ModuleDefinition {
  id: AdminModule;
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  group: ModuleGroup;
}

const MODULES: ModuleDefinition[] = [
  {
    id: 'inicio',
    slug: 'inicio',
    label: 'Inicio',
    description: 'Resumen de casos, proyectos web y procesos, con el origen de datos y la configuración editable del sitio público.',
    icon: LayoutDashboard,
    group: 'workspace',
  },
  {
    id: 'vida_politica',
    slug: 'vida-politica',
    label: 'Casos',
    description: 'Gestiona casos de clientes y webapps a medida con control de visibilidad.',
    icon: Landmark,
    group: 'contenido',
  },
  {
    id: 'proyectos',
    slug: 'proyectos',
    label: 'Proyectos',
    description: 'Administra proyectos web, integraciones y casos de Nexus Web Studio en Google Sheets.',
    icon: FolderKanban,
    group: 'contenido',
  },
  {
    id: 'vida_academica',
    slug: 'vida-academica',
    label: 'Proceso',
    description: 'Registra la formación, las áreas técnicas y los hitos del proceso de entrega.',
    icon: GraduationCap,
    group: 'contenido',
  },
  {
    id: 'vida_laboral',
    slug: 'vida-laboral',
    label: 'Experiencia',
    description: 'Consolida experiencia técnica, servicios y casos realizados para clientes.',
    icon: BriefcaseBusiness,
    group: 'contenido',
  },
  {
    id: 'base_datos',
    slug: 'base-datos',
    label: 'Base de datos',
    description: 'Consulta en solo lectura las pestañas del archivo de Google Sheets y su contenido.',
    icon: Database,
    group: 'contenido',
  },
  {
    id: 'agentes_ia',
    slug: 'agentes-ia',
    label: 'Agentes de IA',
    description: 'Perfiles personalizados, auditoría puntual y automatizaciones recurrentes bajo consentimiento explícito.',
    icon: Bot,
    group: 'inteligencia',
  },
  {
    id: 'sitio_publico',
    slug: 'sitio-publico',
    label: 'Sitio público',
    description: 'Accesos directos a las rutas públicas alimentadas por la información aprobada en el panel.',
    icon: Globe,
    group: 'inteligencia',
  },
  {
    id: 'configuracion',
    slug: 'configuracion',
    label: 'Configuración',
    description: 'Datos de la agencia, identidad visual y perfil del administrador.',
    icon: Settings,
    group: 'sistema',
  },
];

const GROUPS: { id: ModuleGroup; label: string }[] = [
  { id: 'workspace', label: 'Panel de agencia' },
  { id: 'contenido', label: 'Contenido y datos' },
  { id: 'inteligencia', label: 'Inteligencia y publicación' },
  { id: 'sistema', label: 'Sistema' },
];

const MOBILE_QUERY = '(max-width: 767px)';

function resolveModule(slug: string | undefined): AdminModule {
  return MODULES.find((module) => module.slug === slug)?.id ?? 'inicio';
}

function moduleSlug(id: AdminModule): string {
  return MODULES.find((module) => module.id === id)?.slug ?? 'inicio';
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_QUERY).matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(MOBILE_QUERY);
    const update = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    setIsMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isMobile;
}

export function DashboardPage() {
  const { session, loading: authLoading, logout, authFetch } = useAuth();
  const { refreshPublicData } = usePublicData();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const isMobile = useIsMobile();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [records, setRecords] = useState<PoliticalRecord[]>([]);
  const [sheetsStatus, setSheetsStatus] = useState<SheetsStatusInfo | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileSettings | null>(null);

  const rawSlug = params.modulo ?? params['*'] ?? '';
  const activeModule = resolveModule(rawSlug || undefined);
  const activeDefinition = MODULES.find((module) => module.id === activeModule) ?? MODULES[0];
  const settingsSection: SettingsSection = searchParams.get('seccion') === 'profile' ? 'profile' : 'business';
  const showLabels = isMobile || !collapsed;

  const loadAdminData = useCallback(async (forceSync = false) => {
    setDataError(null);
    try {
      const url = forceSync ? '/api/admin/records?sync=1' : '/api/admin/records';
      const res = await authFetch(url);
      if (res.status === 401) {
        navigate('/iniciar-sesion?motivo=sesion', { replace: true });
        return;
      }
      if (!res.ok) {
        throw new Error('No fue posible cargar los datos del panel.');
      }
      const data = await res.json();
      setRecords(data.records || []);
      setSheetsStatus(data.sheetsStatus || null);
      setSettings(data.settings || null);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Error cargando el panel.');
    } finally {
      setLoadingData(false);
    }
  }, [authFetch, navigate]);

  useEffect(() => {
    if (session.authenticated) {
      void loadAdminData(false);
    }
  }, [session.authenticated, loadAdminData]);

  useEffect(() => {
    const username = session.username;
    if (!session.authenticated || !username) return;

    const controller = new AbortController();
    const loadProfile = async () => {
      try {
        const response = await authFetch('/api/admin/settings/profile', { signal: controller.signal });
        if (!response.ok) return;
        const { settings: savedProfile } = await response.json() as { settings?: ProfileSettings };
        if (controller.signal.aborted || savedProfile?.username !== username) return;
        setProfile((current) => current?.username === username ? current : savedProfile);
      } catch {
        // The sidebar can still show the username while the profile is unavailable.
      }
    };
    void loadProfile();
    return () => controller.abort();
  }, [authFetch, session.authenticated, session.username]);

  useEffect(() => {
    if (rawSlug && rawSlug !== activeDefinition.slug) {
      navigate(`/dashboard/${activeDefinition.slug}`, { replace: true });
    }
  }, [rawSlug, activeDefinition.slug, navigate]);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const handleSettingsSaved = useCallback(async (next: SiteSettings) => {
    setSettings(next);
    await refreshPublicData();
  }, [refreshPublicData]);

  const goToModule = (id: AdminModule) => {
    navigate(`/dashboard/${moduleSlug(id)}`);
    setMobileOpen(false);
  };

  const openSettings = (section: SettingsSection) => {
    navigate(`/dashboard/configuracion?seccion=${section}`);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const footerSettings = useMemo<SiteSettings>(() => settings
    ? { ...settings, socialLinks: [] }
    : {
        socialLinks: [],
        projects: { jacSummary: '', nexusSummary: '', edilSummary: '' },
        personalNote: '',
        authorizedPhotoUrl: '',
        authorizedPhotoCaption: '',
      }, [settings]);

  if (authLoading) {
    return (
      <div className="admin-shell items-center justify-center p-6">
        <div className="surface card-pad w-full max-w-sm space-y-3 text-center">
          <div className="flex justify-center"><p className="eyebrow">Acceso privado</p></div>
          <p className="body-copy text-sm">Verificando credenciales de acceso…</p>
        </div>
      </div>
    );
  }

  if (!session.authenticated) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  const adminProfile = profile?.username === session.username ? profile : null;
  const fullName = adminProfile?.fullName.trim();
  const displayName = fullName || session.username || 'Administrador';
  const initials = displayName.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join('').toUpperCase();
  const photoActionLabel = adminProfile?.photo ? 'Cambiar foto' : 'Cargar foto';
  const activeGroup = GROUPS.find((group) => group.id === activeDefinition.group);

  return (
    <div className="admin-shell">
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--brand-primary-ink)]"
      >
        Saltar al contenido principal
      </a>

      <div className="flex min-h-screen">
        {isMobile && mobileOpen && (
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-[var(--text-ink)]/50 md:hidden"
          />
        )}

        <aside
          id="admin-sidebar"
          aria-label="Navegación del panel privado"
          inert={isMobile && !mobileOpen}
          className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex h-dvh w-[19rem] max-w-[85vw] flex-col transition-[transform,width] duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          } ${collapsed ? 'md:w-20' : 'md:w-72'}`}
        >
          <div className={`flex items-center gap-3 border-b border-[var(--border-hairline)] p-4 ${showLabels ? 'justify-between' : 'justify-center'}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setCollapsed((value) => !value)}
                  aria-expanded={!collapsed}
                  aria-controls="admin-sidebar-nav"
                  aria-label={collapsed ? 'Expandir barra lateral del panel' : 'Contraer barra lateral del panel'}
                  title="Pulsa el avatar para abrir o cerrar la barra lateral"
                  className="flex size-11 items-center justify-center overflow-hidden rounded-full border border-[var(--accent-gold)] bg-[var(--brand-primary)] font-editorial text-base font-semibold tracking-wider text-[var(--brand-primary-ink)] transition-colors hover:bg-[var(--brand-primary-hover)]"
                >
                  {adminProfile?.photo ? (
                    <img src={adminProfile.photo} alt="" className="size-full object-cover" />
                  ) : (
                    initials
                  )}
                </button>
                {!showLabels && (
                  <button
                    type="button"
                    onClick={() => openSettings('profile')}
                    aria-label={`${photoActionLabel} del administrador`}
                    title={photoActionLabel}
                    className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border border-[var(--bg-canvas)] bg-[var(--accent-gold)] text-[var(--brand-primary-ink)]"
                  >
                    <Camera className="size-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showLabels && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-ink)]">{displayName}</p>
                  {adminProfile?.role && <p className="truncate text-xs text-[var(--text-muted)]">{adminProfile.role}</p>}
                  {fullName && <p className="truncate text-xs text-[var(--text-muted)]">{session.username}</p>}
                  <button
                    type="button"
                    onClick={() => openSettings('profile')}
                    className="text-link text-xs"
                  >
                    {photoActionLabel}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú lateral"
              className="btn btn-ghost btn-sm px-2 md:hidden"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className={`flex-1 overflow-y-auto p-4 ${collapsed && !isMobile ? 'px-2' : ''}`}>
            <nav id="admin-sidebar-nav" aria-label="Módulos del panel" className="space-y-6">
              {GROUPS.map((group) => {
                const items = MODULES.filter((module) => module.group === group.id);
                if (items.length === 0) return null;
                return (
                  <div key={group.id} className="space-y-2">
                    <p className={`stat-label px-3 ${showLabels ? '' : 'sr-only'}`}>{group.label}</p>
                    <ul className="space-y-1.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeModule === item.id;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => goToModule(item.id)}
                              data-active={isActive ? 'true' : 'false'}
                              aria-current={isActive ? 'page' : undefined}
                              aria-label={item.label}
                              title={showLabels ? undefined : item.label}
                              className={`admin-nav-item ${showLabels ? '' : 'justify-center'}`}
                            >
                              <Icon className="size-4 shrink-0" aria-hidden="true" />
                              <span className={showLabels ? 'truncate' : 'sr-only'}>{item.label}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-[var(--border-hairline)] p-4">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className={`btn btn-ghost btn-sm w-full ${showLabels ? '' : 'justify-center'}`}
              aria-label="Cerrar sesión"
            >
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              <span className={showLabels ? '' : 'sr-only'}>Cerrar sesión</span>
            </button>
            <div className="mt-3 flex items-center justify-center gap-2">
              {collapsed && !isMobile ? (
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  aria-label="Mostrar etiquetas de navegación"
                  className="btn btn-ghost btn-sm px-2"
                >
                  <PanelLeftOpen className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Ocultar etiquetas de navegación"
                  className="hidden items-center gap-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-ink)] md:inline-flex"
                >
                  <PanelLeftClose className="size-4" aria-hidden="true" />
                  Contraer menú
                </button>
              )}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menú de navegación"
                aria-controls="admin-sidebar"
                aria-expanded={mobileOpen}
                className="btn btn-ghost btn-sm px-2 md:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
              <nav aria-label="Ruta de navegación" className="min-w-0">
                <ol className="flex min-w-0 items-center gap-2 text-xs">
                  <li className="shrink-0 text-[var(--text-muted)]">Panel privado</li>
                  <li aria-hidden="true" className="shrink-0 text-[var(--text-muted)]">
                    <ChevronRight className="size-3.5" />
                  </li>
                  <li aria-current="page" className="truncate font-semibold text-[var(--text-ink)]">
                    {activeDefinition.label}
                  </li>
                </ol>
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => void loadAdminData(true)}
                disabled={loadingData}
                aria-label="Sincronizar datos del panel con Google Sheets"
                className="btn btn-secondary btn-sm"
              >
                <RefreshCw className={`size-3.5 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span className="hidden sm:inline">Sincronizar</span>
              </button>
              <span className="badge hidden max-w-[10rem] truncate lg:inline-flex">{displayName}</span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Cerrar sesión"
                className="btn btn-ghost btn-sm"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </header>

          <main id="admin-content" tabIndex={-1} className="page-container section-pad flex-1 focus:outline-none">
            <header className="mb-8 flex flex-col gap-5 border-b border-[var(--border-hairline)] pb-7 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-3">
                <p className="eyebrow">Panel de agencia · {activeGroup?.label ?? 'Panel'}</p>
                <h1 className="section-title">{activeDefinition.label}</h1>
                <p className="lead">{activeDefinition.description}</p>
                <div className="rule-gold" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge">Módulo {MODULES.findIndex((module) => module.id === activeModule) + 1} de {MODULES.length}</span>
                <span className="badge">
                  {sheetsStatus?.source === 'google-sheets' ? 'Google Sheets activo' : 'Almacenamiento local'}
                </span>
              </div>
            </header>

            {activeModule === 'configuracion' ? (
              <AdminSettingsTab
                section={settingsSection}
                onSectionChange={openSettings}
                onProfileSaved={setProfile}
              />
            ) : loadingData ? (
              <div className="surface card-pad space-y-4" role="status" aria-live="polite">
                <div className="flex justify-center"><p className="eyebrow">Cargando panel de agencia</p></div>
                <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--bg-elevated)]" aria-hidden="true" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--bg-elevated)]" aria-hidden="true" />
                <p className="body-copy text-sm">Cargando información administrativa…</p>
              </div>
            ) : dataError ? (
              <div className="notice notice-error flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
                <div>
                  <p className="font-semibold">No se pudo cargar el panel</p>
                  <p className="mt-1 text-sm">{dataError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadAdminData(false)}
                  className="btn btn-secondary btn-sm shrink-0"
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                {activeModule === 'inicio' && (settings ? (
                  <AdminOverviewTab
                    records={records}
                    sheetsStatus={sheetsStatus}
                    settings={settings}
                    onSettingsSaved={handleSettingsSaved}
                  />
                ) : (
                  <div className="surface card-pad space-y-4">
                    <p className="card-title">Configuración no disponible</p>
                    <p className="body-copy text-sm">
                      El panel cargó los registros, pero no se pudo leer la configuración del sitio. Puedes reintentar sin perder los datos ya consultados.
                    </p>
                    <button type="button" onClick={() => void loadAdminData(false)} className="btn btn-secondary btn-sm">
                      Reintentar lectura
                    </button>
                  </div>
                ))}

                {activeModule === 'vida_politica' && (
                  <AdminPoliticalCrudTab records={records} onRefreshAll={() => loadAdminData(false)} />
                )}
                {activeModule === 'proyectos' && <AdminProjectsCrudTab />}
                {activeModule === 'vida_academica' && <AdminAcademicCrudTab />}
                {activeModule === 'vida_laboral' && <AdminEmploymentCrudTab />}
                {activeModule === 'base_datos' && <AdminDatabaseTab authFetch={authFetch} />}
                {activeModule === 'agentes_ia' && <AdminAiAgentsTab />}
                {activeModule === 'sitio_publico' && <AdminPublicSiteTab />}
              </>
            )}
          </main>
        </div>
      </div>

      <SiteFooter session={session} settings={footerSettings} loading={false} error={null} />
    </div>
  );
}
