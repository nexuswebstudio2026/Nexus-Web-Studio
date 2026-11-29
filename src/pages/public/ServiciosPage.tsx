import { ArrowUpRight, Bot, Database, Layers3, PenTool } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SocialLinksBar } from '../../components/SocialLinksBar';
import { usePublicData } from '../../context/PublicDataContext';

const SERVICES = [
  {
    icon: PenTool,
    title: 'Diseño y desarrollo web',
    description:
      'Sitios editoriales rápidos, accesibles y adaptados a móvil, con una identidad visual coherente en cada sección.',
    tags: ['React', 'TypeScript', 'Diseño responsive'],
  },
  {
    icon: Layers3,
    title: 'Paneles administrativos',
    description:
      'Espacios privados para gestionar contenidos, imágenes y visibilidad sin depender de editar código.',
    tags: ['CRUD', 'Sesiones seguras', 'Panel a medida'],
  },
  {
    icon: Database,
    title: 'Integración con Google Sheets',
    description:
      'Google Sheets como fuente de datos editable, con sincronización, caché y respaldo local cuando la conexión falla.',
    tags: ['API v4', 'Sincronización', 'Respaldo local'],
  },
  {
    icon: Bot,
    title: 'Automatización y auditoría con IA',
    description:
      'Agentes que revisan el sitio, sugieren mejoras y agilizan tareas repetitivas siempre bajo revisión humana.',
    tags: ['Auditoría', 'Agentes', 'Revisión humana'],
  },
];

const PROCESS = [
  {
    step: '01',
    title: 'Conversación inicial',
    description: 'Definimos el objetivo, el público y los contenidos que realmente deben publicarse.',
  },
  {
    step: '02',
    title: 'Propuesta y alcance',
    description: 'Acordamos secciones, integraciones, plazos y una inversión ajustada al proyecto.',
  },
  {
    step: '03',
    title: 'Diseño y construcción',
    description: 'Construimos la experiencia con el sistema visual definido y validamos cada vista.',
  },
  {
    step: '04',
    title: 'Entrega y acompañamiento',
    description: 'Publicamos, documentamos el uso del panel y acompañamos los primeros cambios.',
  },
];

export function ServiciosPage() {
  const { settings } = usePublicData();

  return (
    <>
      <section className="section-pad">
        <div className="page-container">
          <p className="eyebrow">Nexus Web Studio</p>
          <h1 className="display-title mt-6 max-w-4xl">
            Sitios que informan, gestionan y perduran.
          </h1>
          <p className="lead mt-7">
            Combinamos diseño editorial, desarrollo web y gestión de contenidos para que cada proyecto
            tenga una presencia profesional, fácil de mantener y preparada para crecer.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/contactos" className="btn btn-primary">
              Solicitar propuesta
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/proyectos-web" className="btn btn-secondary">
              Ver proyectos
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad">
          <div className="max-w-2xl">
            <p className="eyebrow">Qué hacemos</p>
            <h2 className="section-title mt-5">Cuatro capacidades, una sola experiencia.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article key={service.title} className="surface card-pad flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-11 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="badge">Servicio</span>
                  </div>
                  <div>
                    <h3 className="card-title">{service.title}</h3>
                    <p className="body-copy mt-3 text-sm">{service.description}</p>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <li key={tag} className="badge font-normal normal-case tracking-normal">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="page-container grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Metodología</p>
            <h2 className="section-title mt-5">Un proceso claro, sin sorpresas.</h2>
            <p className="body-copy mt-5 text-sm">
              Cada etapa tiene un entregable concreto y una decisión tuya antes de avanzar.
            </p>
            <div className="mt-8">
              {settings ? (
                <SocialLinksBar links={settings.socialLinks} />
              ) : (
                <p className="notice" role="status">Cargando canales oficiales…</p>
              )}
            </div>
          </div>
          <div className="timeline">
            {PROCESS.map((item) => (
              <div key={item.step} className="timeline-item">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-tabular text-xs text-[var(--accent-gold)]">{item.step}</span>
                  <h3 className="card-title">{item.title}</h3>
                </div>
                <p className="body-copy mt-2 pl-9 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t hairline">
        <div className="page-container section-pad flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Siguiente paso</p>
            <h2 className="section-title mt-4">Cuéntanos qué necesitas.</h2>
          </div>
          <Link to="/contactos" className="btn btn-primary">
            Ir a contactos
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
