import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBusinessBrand } from '../../context/BusinessBrand';

const PRINCIPLES = [
  {
    title: 'Calidad',
    text: 'Código claro, revisiones cuidadosas y decisiones técnicas documentadas en cada entrega.',
  },
  {
    title: 'Claridad',
    text: 'Alcance comprensible, comunicación sencilla y entregables que se pueden evaluar.',
  },
  {
    title: 'Mantenibilidad',
    text: 'Proyectos que se ajustan y crecen sin tener que reconstruirlos desde cero.',
  },
];

export function HistoriaPage() {
  const { brand } = useBusinessBrand();

  return (
    <article className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Sobre nosotros · Nexus Web Studio</p>
          <h1 className="section-title">Sobre Nexus Web Studio</h1>
          <p className="lead">
            Somos una agencia de desarrollo web fullstack enfocada en sitios y webapps a medida.
            Combinamos diseño editorial, paneles administrativos e integraciones para construir
            productos útiles, claros y sostenibles.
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
          <span className="stat-label">Estudio web</span>
        </div>
      </header>

      <section aria-labelledby="enfoque-titulo" className="mt-14 space-y-6">
        <div className="space-y-3">
          <h2 id="enfoque-titulo" className="section-title">Nuestro enfoque</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <div className="body-copy max-w-prose space-y-5">
          <p>
            Cada proyecto empieza con una conversación sobre lo que debe resolver: una presencia web
            clara, un espacio para gestionar contenidos o una aplicación que apoye un proceso concreto.
            A partir de ahí definimos la estructura, la interfaz y las integraciones necesarias.
          </p>
          <p>
            Trabajamos con tecnología web moderna, accesibilidad y diseño adaptable. Nuestro objetivo
            es que cada sitio o webapp pueda mantenerse y evolucionar con el tiempo, sin depender de
            soluciones opacas ni de cambios difíciles de aplicar.
          </p>
        </div>
      </section>

      <section aria-labelledby="principios-titulo" className="mt-14 space-y-7 border-t border-[var(--border-hairline)] pt-12">
        <div className="space-y-3">
          <h2 id="principios-titulo" className="section-title">Principios que nos guían</h2>
          <p className="body-copy text-sm">
            Tres criterios presentes en cada decisión, desde el primer boceto hasta el mantenimiento.
          </p>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((principle) => (
            <li key={principle.title} className="surface card-pad space-y-3">
              <Check className="size-5 text-[var(--accent-gold)]" aria-hidden="true" />
              <h3 className="card-title">{principle.title}</h3>
              <p className="body-copy text-sm">{principle.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contacto-titulo" className="mt-14 space-y-6 border-t border-[var(--border-hairline)] pt-12">
        <div className="space-y-3">
          <h2 id="contacto-titulo" className="section-title">¿Necesitas un proyecto web?</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>
        <p className="body-copy max-w-prose">
          Cuéntanos qué quieres construir o qué necesita mejorar tu sitio actual. Podemos revisar el
          alcance, proponer una solución y acompañarte durante la entrega.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/contactos" className="btn btn-primary">Ir a contactos</Link>
          <Link to="/servicios" className="btn btn-secondary">Ver servicios</Link>
        </div>
      </section>
    </article>
  );
}
