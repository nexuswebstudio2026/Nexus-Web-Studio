import { ArrowUpRight, Clock3, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SocialLinksBar } from '../../components/SocialLinksBar';
import { usePublicData } from '../../context/PublicDataContext';

export function ContactosPage() {
  const { settings, loading, error } = usePublicData();

  return (
    <>
      <section className="section-pad">
        <div className="page-container">
          <p className="eyebrow">Contactos</p>
          <h1 className="display-title mt-6 max-w-4xl">Hablemos de tu proyecto.</h1>
          <p className="lead mt-7">
            Cuéntanos qué necesitas y te responderemos por los canales oficiales publicados más abajo.
            Si ya sabes qué buscas, revisa primero los servicios y los planes.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/servicios" className="btn btn-primary">
              Ver servicios
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/precios" className="btn btn-secondary">
              Consultar planes
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="surface card-pad">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="field-label">Canales oficiales</p>
                <h2 className="card-title mt-2">Escríbenos donde prefieras.</h2>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                <MessageCircle className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-7">
              {settings ? (
                <SocialLinksBar links={settings.socialLinks} />
              ) : loading ? (
                <p className="notice" role="status">Cargando canales oficiales…</p>
              ) : (
                <p className={`notice ${error ? 'notice-error' : ''}`} role={error ? 'alert' : 'status'}>
                  {error
                    ? 'No fue posible cargar los canales en este momento. Inténtalo de nuevo más tarde.'
                    : 'Los enlaces aparecerán aquí cuando estén configurados y activados.'}
                </p>
              )}
            </div>
          </div>

          <div className="surface-soft card-pad flex flex-col justify-between gap-8">
            <div>
              <p className="field-label">Antes de escribir</p>
              <ul className="mt-4 space-y-4">
                {[
                  'Qué tipo de sitio o cambio necesitas',
                  'Si requieres panel administrativo o integración con hojas de cálculo',
                  'Una fecha aproximada de entrega',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-[var(--text-muted)]">
                    <span aria-hidden="true" className="rule-gold mt-3 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t hairline pt-6">
              <div className="flex items-center gap-3">
                <Clock3 className="size-5 text-[var(--accent-gold)]" aria-hidden="true" />
                <p className="body-copy text-sm">
                  Las respuestas se envían por los canales publicados y se coordinan según disponibilidad.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="page-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Explorar más</p>
            <h2 className="section-title mt-4">Conoce el trabajo detrás del sitio.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/proyectos-web" className="btn btn-secondary">Proyectos web</Link>
            <Link to="/sobre-nosotros" className="btn btn-secondary">Sobre nosotros</Link>
          </div>
        </div>
      </section>
    </>
  );
}
