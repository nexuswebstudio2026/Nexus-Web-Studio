import { Link } from 'react-router-dom';
import type { AuthSessionState, SiteSettings } from '../../shared/types';
import { SocialLinksBar } from './SocialLinksBar';

interface SiteFooterProps {
  session: AuthSessionState;
  settings: SiteSettings | null;
  loading?: boolean;
  error?: string | null;
}

const FOOTER_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/proyectos-web', label: 'Proyectos web' },
  { to: '/proyectos', label: 'Proyectos' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/precios', label: 'Precios' },
  { to: '/sobre-nosotros', label: 'Sobre nosotros' },
  { to: '/contactos', label: 'Contactos' },
];

const AGENCY_LINKS = [
  { to: '/vida-personal', label: 'Equipo' },
  { to: '/vida-academica', label: 'Proceso' },
  { to: '/vida-laboral', label: 'Casos' },
  { to: '/vida-politica', label: 'Trayectoria' },
];

export function SiteFooter({ session, settings, loading = false, error = null }: SiteFooterProps) {
  return (
    <footer className="mt-auto border-t hairline bg-[var(--bg-surface)]">
      <div className="page-container py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <p className="eyebrow">Estudio de desarrollo web</p>
            <div aria-hidden="true" className="rule-gold" />
            <p className="font-editorial text-2xl font-semibold leading-tight text-[var(--text-ink)]">
              Nexus Web Studio
            </p>
            <p className="body-copy text-sm">
              Agencia de desarrollo web fullstack y webapps a medida: sitios, paneles administrativos,
              integraciones API y automatización con IA. Información administrada desde el panel
              oficial.
            </p>
          </div>

          <div className="space-y-8">
            <nav aria-label="Enlaces del sitio" className="space-y-3">
              <p className="field-label">Navegación</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {FOOTER_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-link text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Secciones de la agencia" className="space-y-3">
              <p className="field-label">La agencia</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {AGENCY_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-link text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="space-y-4">
            <p className="field-label">Canales públicos</p>
            {settings ? (
              <SocialLinksBar links={settings.socialLinks} />
            ) : loading ? (
              <p className="notice" role="status">
                Cargando canales...
              </p>
            ) : (
              <p className="notice notice-error" role={error ? 'status' : undefined}>
                No se pudieron cargar los canales públicos.
              </p>
            )}
            <Link
              to={session.authenticated ? '/dashboard' : '/iniciar-sesion'}
              className="btn btn-secondary btn-sm"
            >
              {session.authenticated ? 'Panel privado' : 'Acceso administrativo'}
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t hairline pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nexus Web Studio. Todos los derechos reservados.</p>
          <p className="font-mono-tabular">Desarrollo web fullstack y webapps a medida</p>
        </div>
      </div>
    </footer>
  );
}
