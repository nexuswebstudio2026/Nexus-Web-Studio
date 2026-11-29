import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const PLANS = [
  {
    name: 'Esencial',
    audience: 'Presencia digital clara y bien estructurada.',
    features: [
      'Sitio de una sola página o hasta 5 secciones',
      'Diseño editorial adaptable a móvil',
      'Formulario de contacto o enlaces oficiales',
      'Optimización básica para buscadores',
    ],
  },
  {
    name: 'Profesional',
    audience: 'Contenido que cambia con frecuencia.',
    features: [
      'Todo lo del plan Esencial',
      'Panel privado para gestionar contenidos',
      'Integración con Google Sheets',
      'Carga de imágenes y control de visibilidad',
      'Modo día y noche automático',
    ],
    featured: true,
  },
  {
    name: 'Corporativo',
    audience: 'Operación con procesos y equipos varios.',
    features: [
      'Todo lo del plan Profesional',
      'Múltiples roles y flujos de aprobación',
      'Automatizaciones y auditorías con IA',
      'Documentación y acompañamiento continuo',
    ],
  },
];

const ALWAYS_INCLUDED = [
  'Código entregable y documentado',
  'Accesibilidad y contraseñas verificadas',
  'Revisión conjunta antes de publicar',
  'Soporte para los primeros ajustes',
];

export function PreciosPage() {
  return (
    <>
      <section className="section-pad">
        <div className="page-container">
          <p className="eyebrow">Inversión</p>
          <h1 className="display-title mt-6 max-w-4xl">Inversión clara, alcance a medida.</h1>
          <p className="lead mt-7">
            No trabajamos con listas de precios genéricas: cada propuesta responde al número de
            secciones, las integraciones y el acompañamiento que tu proyecto necesita.
          </p>
          <p className="notice mt-8 max-w-3xl" role="note">
            Los planes siguientes describen el alcance. El valor final se define en una conversación
            breve y se entrega por escrito antes de comenzar.
          </p>
        </div>
      </section>

      <section className="border-y hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad">
          <div className="grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <article
                key={plan.name}
                className={`surface card-pad flex flex-col gap-6 ${
                  plan.featured ? 'border-[var(--accent-gold)]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="card-title">{plan.name}</h2>
                    {plan.featured && <span className="badge">Recomendado</span>}
                  </div>
                  <p className="body-copy mt-2 text-sm">{plan.audience}</p>
                </div>
                <div className="border-y hairline py-5">
                  <p className="stat-label">Modalidad</p>
                  <p className="font-editorial mt-2 text-3xl font-semibold">A medida</p>
                  <p className="body-copy mt-1 text-xs">Cotización personalizada</p>
                </div>
                <ul className="flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm text-[var(--text-muted)]">
                      <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/contactos" className="btn btn-secondary w-full">
                  Consultar este plan
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="page-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="eyebrow">Siempre incluido</p>
            <h2 className="section-title mt-5">Lo que no es negociable.</h2>
          </div>
          <div className="surface-soft card-pad">
            <ul className="grid gap-4 sm:grid-cols-2">
              {ALWAYS_INCLUDED.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-[var(--text-muted)]">
                  <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t hairline pt-6">
              <p className="body-copy text-sm">
                Si ya tienes un sitio, también podemos evaluarlo y proponer mejoras puntuales sin
                reconstruirlo por completo.
              </p>
              <Link to="/contactos" className="text-link mt-4 inline-flex text-sm font-semibold">
                Solicitar una evaluación
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
