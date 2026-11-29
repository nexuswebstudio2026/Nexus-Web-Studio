import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  Database,
  FolderKanban,
  Layers3,
  PenTool,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBusinessBrand } from '../../context/BusinessBrand';
import { usePublicData } from '../../context/PublicDataContext';

const CAPABILITIES = [
  {
    label: 'Construcción',
    value: 'Fullstack',
    description: 'Sitios y webapps con frontend y backend pensados para crecer.',
  },
  {
    label: 'Gestión',
    value: 'Paneles',
    description: 'Espacios privados para editar contenidos sin tocar código.',
  },
  {
    label: 'Datos',
    value: 'API',
    description: 'Integraciones con Google Sheets y servicios externos.',
  },
  {
    label: 'Mejora',
    value: 'IA',
    description: 'Automatización y auditoría siempre bajo revisión humana.',
  },
];

const SERVICES = [
  {
    to: '/servicios',
    Icon: PenTool,
    title: 'Diseño y desarrollo web',
    description: 'Sitios editoriales rápidos, accesibles y adaptados a móvil, con identidad visual coherente.',
  },
  {
    to: '/servicios',
    Icon: Layers3,
    title: 'Paneles administrativos',
    description: 'Gestión de contenidos, imágenes y visibilidad sin depender de editar código.',
  },
  {
    to: '/servicios',
    Icon: Database,
    title: 'Integración con Google Sheets',
    description: 'Hojas de cálculo como fuente de datos editable, con sincronización y respaldo local.',
  },
  {
    to: '/servicios',
    Icon: Bot,
    title: 'Automatización con IA',
    description: 'Auditoría del sitio y tareas repetitivas agilizadas con supervisión humana.',
  },
];

const CASES = [
  {
    title: 'Sitio editorial con panel',
    summary: 'Contenidos claros, modo día y noche y gestión desde un espacio privado.',
  },
  {
    title: 'Webapp de gestión',
    summary: 'Flujos y formularios a medida con roles y visibilidad controlada.',
  },
  {
    title: 'Integración de datos',
    summary: 'Google Sheets y APIs como fuente de información, con caché y respaldo.',
  },
];

const AREAS = [
  {
    to: '/vida-personal',
    Icon: Users,
    title: 'Equipo',
    description: 'Disciplinas y roles que intervienen en cada proyecto web.',
    action: 'Conocer el equipo',
  },
  {
    to: '/vida-academica',
    Icon: Compass,
    title: 'Proceso',
    description: 'Descubrimiento, diseño, desarrollo y entrega, etapa por etapa.',
    action: 'Ver el proceso',
  },
  {
    to: '/vida-laboral',
    Icon: FolderKanban,
    title: 'Casos',
    description: 'Experiencia de la agencia en sitios, webapps e integraciones.',
    action: 'Ver casos',
  },
  {
    to: '/vida-politica',
    Icon: Layers3,
    title: 'Trayectoria',
    description: 'Hitos de Nexus Web Studio y su forma de trabajar.',
    action: 'Ver hitos',
  },
  {
    to: '/sobre-nosotros',
    Icon: BookOpen,
    title: 'Sobre nosotros',
    description: 'Qué hacemos, cómo trabajamos y qué principios nos guían.',
    action: 'Leer más',
  },
] as const;

export function HomePage() {
  const { brand } = useBusinessBrand();
  const { loading, error } = usePublicData();

  return (
    <div>
      <section aria-labelledby="inicio-titulo" className="border-b hairline">
        <div className="page-container section-pad grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow">Nexus Web Studio · Desarrollo web fullstack y webapps</p>
            <h1 id="inicio-titulo" className="display-title mt-7">
              Sitios y webapps que trabajan por tu proyecto.
            </h1>
            <p className="lead mt-7">
              Diseñamos y desarrollamos sitios web, paneles administrativos y aplicaciones a medida.
              Integramos datos, automatizamos procesos y acompañamos cada entrega con claridad.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/proyectos-web" className="btn btn-primary">
                Ver proyectos
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/contactos" className="btn btn-secondary">
                Solicitar propuesta
              </Link>
            </div>
            <p className="font-mono-tabular mt-8 text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
              UI/UX · Integraciones API · Mantenimiento
            </p>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="surface card-pad flex aspect-[4/5] w-full max-w-[20rem] flex-col items-center justify-center gap-5 text-center">
              {brand.logo ? (
                <img
                  src={brand.logo}
                  alt={`Logotipo de ${brand.name}`}
                  className="max-h-28 w-auto object-contain"
                />
              ) : (
                <span
                  className="font-editorial text-6xl font-semibold tracking-[0.08em] text-[var(--accent-gold)]"
                  aria-hidden="true"
                >
                  NWS
                </span>
              )}
              <div className="rule-gold" aria-hidden="true" />
              <p className="body-copy text-sm">
                {error
                  ? 'No fue posible cargar la información de la marca en este momento.'
                  : loading
                    ? 'Cargando información de la marca…'
                    : 'Desarrollo web fullstack y webapps a medida.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="capacidades-titulo" className="border-b hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad">
          <div className="max-w-2xl">
            <p className="eyebrow">Capacidades</p>
            <h2 id="capacidades-titulo" className="section-title mt-5">
              Cuatro frentes, una misma forma de trabajar.
            </h2>
          </div>
          <dl className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CAPABILITIES.map((capability) => (
              <div key={capability.value} className="surface card-pad flex flex-col gap-3">
                <dt className="stat-label">{capability.label}</dt>
                <dd>
                  <span className="stat-value">{capability.value}</span>
                  <span className="body-copy mt-3 block text-sm">{capability.description}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="servicios-titulo" className="section-pad">
        <div className="page-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Servicios</p>
              <h2 id="servicios-titulo" className="section-title mt-5">
                Lo que podemos construir juntos.
              </h2>
            </div>
            <Link to="/servicios" className="text-link inline-flex text-sm font-semibold">
              Ver todos los servicios
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map(({ to, Icon, title, description }) => (
              <Link key={title} to={to} className="surface card-pad group flex flex-col gap-6 hover:border-[var(--accent-gold)]">
                <span className="flex size-11 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="card-title">{title}</h3>
                  <p className="body-copy mt-3 text-sm">{description}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-gold)] transition-transform group-hover:translate-x-1">
                  Conocer más <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="casos-titulo" className="border-y hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Casos de trabajo</p>
              <h2 id="casos-titulo" className="section-title mt-5">
                Cada proyecto responde a una necesidad concreta.
              </h2>
            </div>
            <Link to="/proyectos-web" className="text-link inline-flex text-sm font-semibold">
              Ver proyectos web
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {CASES.map((project, index) => (
              <article key={project.title} className="surface-soft card-pad">
                <p className="font-mono-tabular text-xs text-[var(--accent-gold)]">
                  0{index + 1}
                </p>
                <h3 className="card-title mt-4">{project.title}</h3>
                <p className="body-copy mt-3 text-sm">{project.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="agencia-titulo" className="section-pad">
        <div className="page-container">
          <div className="max-w-2xl">
            <p className="eyebrow">La agencia</p>
            <h2 id="agencia-titulo" className="section-title mt-5">
              Explora cómo trabajamos.
            </h2>
            <p className="lead mt-5">
              Equipo, proceso, casos y trayectoria: una mirada completa a Nexus Web Studio y su
              enfoque de desarrollo web.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {AREAS.map(({ to, Icon, title, description, action }) => (
              <Link
                key={to}
                to={to}
                className="surface card-pad group flex flex-col justify-between gap-6 hover:border-[var(--accent-gold)]"
              >
                <div className="space-y-3">
                  <Icon className="size-5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <h3 className="card-title">{title}</h3>
                  <p className="body-copy text-sm">{description}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-gold)] transition-transform group-hover:translate-x-1">
                  {action} <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t hairline">
        <div className="page-container section-pad flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Siguiente paso</p>
            <h2 className="section-title mt-4">Hablemos de tu proyecto.</h2>
            <p className="lead mt-4">
              Cuéntanos qué necesitas y te responderemos por los canales oficiales de Nexus Web Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contactos" className="btn btn-primary">
              Ir a contactos
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/precios" className="btn btn-secondary">
              Ver planes
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
