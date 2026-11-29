import { Link } from 'react-router-dom';
import { useBusinessBrand } from '../../context/BusinessBrand';

const DISCIPLINES = [
  'Desarrollo fullstack',
  'Diseño UI/UX',
  'Arquitectura de datos',
  'Integraciones API',
  'Automatización con IA',
  'Auditoría y mantenimiento',
];

export function VidaPersonalPage() {
  const { brand } = useBusinessBrand();

  return (
    <article className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Equipo · Disciplinas de Nexus Web Studio</p>
          <h1 className="section-title">Equipo</h1>
          <p className="lead">
            Nuestro trabajo reúne disciplinas complementarias: diseño, desarrollo, datos y
            acompañamiento. No publicamos nombres personales; cada proyecto se beneficia de una
            mirada conjunta y de responsabilidades claras.
          </p>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <div className="surface card-pad flex min-h-40 flex-col items-center justify-center gap-3 text-center">
          {brand.logo ? (
            <img src={brand.logo} alt="" className="max-h-20 w-auto object-contain" />
          ) : (
            <span
              className="font-editorial text-4xl font-semibold tracking-[0.08em] text-[var(--accent-gold)]"
              aria-hidden="true"
            >
              NWS
            </span>
          )}
          <span className="stat-label">Equipo NWS</span>
        </div>
      </header>

      <section aria-labelledby="disciplinas-titulo" className="mt-14 space-y-6">
        <div className="space-y-3">
          <h2 id="disciplinas-titulo" className="section-title">Disciplinas que intervienen</h2>
          <p className="body-copy text-sm">
            Cada etapa del proyecto cuenta con una mirada especializada, coordinada dentro de un
            mismo equipo de trabajo.
          </p>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DISCIPLINES.map((discipline, index) => (
            <div key={discipline} className="surface flex items-start gap-4 p-4">
              <dt className="font-mono-tabular text-xs font-semibold text-[var(--accent-gold)]">
                0{index + 1}
              </dt>
              <dd className="text-sm font-semibold text-[var(--text-ink)]">{discipline}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="roles-titulo" className="mt-14 space-y-7 border-t border-[var(--border-hairline)] pt-12">
        <div className="space-y-3">
          <h2 id="roles-titulo" className="section-title">Cómo se organiza el trabajo</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <div className="surface-soft card-pad space-y-4">
          <h3 className="card-title">Diseño y desarrollo, en coordinación</h3>
          <p className="body-copy max-w-prose text-sm">
            La interfaz, la lógica del producto y la fuente de datos se definen de forma conjunta para
            que lo que se vea coincida con lo que el proyecto necesita hacer. Las decisiones se
            documentan y se revisan antes de publicar.
          </p>
        </div>
        <div className="surface-soft card-pad space-y-4">
          <h3 className="card-title">Datos, automatización y acompañamiento</h3>
          <p className="body-copy max-w-prose text-sm">
            Las integraciones con Google Sheets y las automatizaciones con IA se implementan con
            revisión humana. Después de la entrega, el equipo acompaña los primeros ajustes y el uso
            del panel administrativo.
          </p>
        </div>
      </section>

      <section aria-labelledby="nota-titulo" className="mt-14 space-y-6 border-t border-[var(--border-hairline)] pt-12">
        <div className="space-y-3">
          <h2 id="nota-titulo" className="section-title">Nota del equipo</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <p className="body-copy max-w-prose">
          Preferimos procesos transparentes y resultados que se puedan mantener. Las novedades sobre
          el equipo se publican desde el panel administrativo de Nexus Web Studio.
        </p>
        <div className="pt-2">
          <Link to="/vida-academica" className="text-link text-sm">
            Continuar hacia Proceso →
          </Link>
        </div>
      </section>
    </article>
  );
}
