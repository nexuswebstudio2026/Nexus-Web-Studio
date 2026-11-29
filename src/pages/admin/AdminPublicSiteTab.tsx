import { ArrowUpRight, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const PUBLIC_ROUTES = [
  { path: '/', title: 'Inicio', desc: 'Portada de la agencia, servicios destacados y marco visual de marca.' },
  { path: '/vida-personal', title: 'Equipo', desc: 'Integrantes de Nexus Web Studio y sus funciones.' },
  { path: '/vida-academica', title: 'Proceso', desc: 'Formación, áreas técnicas y etapas del proceso de trabajo.' },
  { path: '/vida-politica', title: 'Casos', desc: 'Casos de clientes, webapps y resultados publicados.' },
  { path: '/vida-laboral', title: 'Trayectoria', desc: 'Experiencia técnica, servicios y proyectos realizados.' },
  { path: '/proyectos-web', title: 'Proyectos web', desc: 'Proyectos web y webapps desarrollados por la agencia.' },
  { path: '/servicios', title: 'Servicios', desc: 'Desarrollo fullstack, integraciones, auditoría y mantenimiento.' },
  { path: '/precios', title: 'Precios', desc: 'Planes y alcances de los servicios de la agencia.' },
  { path: '/sobre-nosotros', title: 'Sobre nosotros', desc: 'Historia, propósito y equipo de Nexus Web Studio.' },
  { path: '/contactos', title: 'Contactos', desc: 'Canales de contacto y formulario para nuevos proyectos.' },
];

export function AdminPublicSiteTab() {
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Inteligencia y publicación · Rutas</p>
          <p className="body-copy text-sm">
            Navegación directa hacia todas las rutas públicas. Solo se muestran los registros marcados con visibilidad pública.
          </p>
        </div>
        <span className="badge self-start sm:self-end">{PUBLIC_ROUTES.length} rutas</span>
      </header>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PUBLIC_ROUTES.map((route) => (
          <li key={route.path}>
            <Link
              to={route.path}
              aria-label={`Abrir ruta pública ${route.title} (${route.path})`}
              className="surface card-pad group flex h-full flex-col justify-between gap-6 transition-colors hover:border-[var(--accent-gold)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="font-mono-tabular text-xs text-[var(--accent-gold)]">{route.path}</p>
                  <h2 className="card-title">{route.title}</h2>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                  <Globe className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
                <p className="body-copy text-xs">{route.desc}</p>
                <ArrowUpRight className="size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
