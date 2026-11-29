import { ExternalLink, FolderKanban, Github } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectRecord } from '../../../shared/types';
import { githubRepoLabel, normalizeGithubUrl, normalizeHttpUrl, sortProjectRecords } from '../../../shared/projects';
import { useBusinessBrand } from '../../context/BusinessBrand';

const TYPE_LABELS: Record<string, string> = {
  'Sitio web': 'Sitio web',
  Webapp: 'Webapp a medida',
  Integración: 'Integración',
  Auditoría: 'Auditoría',
  Mantenimiento: 'Mantenimiento',
  'Nexus Web Studio': 'Nexus Web Studio',
  Otro: 'Proyecto web',
};

function chronology(record: ProjectRecord) {
  return [record.chronology_start, record.chronology_end].filter(Boolean).join(' – ');
}

export function ProyectosPage() {
  const { brand } = useBusinessBrand();
  const [records, setRecords] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/public/project-records', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
          throw new Error('El servidor respondió con una página web en lugar de los proyectos.');
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No fue posible cargar los proyectos.');
        if (active) setRecords(sortProjectRecords(data.records || []));
      })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Error de conexión.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <article className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Portafolio · Proyectos web y webapps</p>
          <h1 className="section-title">Proyectos web y webapps</h1>
          <p className="lead">
            Sitios editoriales, paneles administrativos, integraciones y automatizaciones. Cada ficha
            muestra los datos publicados en la hoja «Proyectos» de Google Sheets y se actualiza desde
            el panel administrativo.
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
          <span className="stat-label">Desarrollo web</span>
        </div>
      </header>

      <div className="mt-12 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <p className="stat-label">{records.length} proyectos publicados</p>
          <div className="h-px flex-1 bg-[var(--border-hairline)]" aria-hidden="true" />
        </div>

        {loading && (
          <p role="status" className="notice">Cargando proyectos desde Google Sheets…</p>
        )}
        {error && (
          <p role="alert" className="notice notice-error">{error}</p>
        )}
        {!loading && !error && (records.length ? (
          <ol className="grid gap-4 md:grid-cols-2">
            {records.map((record, index) => {
              const dates = chronology(record);
              const href = normalizeHttpUrl(record.url);
              const repo = normalizeGithubUrl(record.github_url);
              return (
                <li key={record.id} className="surface-soft card-pad flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="font-editorial text-2xl font-semibold text-[var(--accent-gold)]" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="badge inline-flex items-center gap-1.5">
                        <FolderKanban className="size-3.5" aria-hidden="true" />
                        {TYPE_LABELS[record.type] ?? 'Proyecto web'}
                      </span>
                    </div>
                    <span className="badge">{record.status || 'Sin estado'}</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="card-title">{record.title}</h2>
                    {record.organization && (
                      <p className="text-sm font-medium text-[var(--accent-gold)]">{record.organization}</p>
                    )}
                    {dates && <p className="font-mono-tabular text-xs text-[var(--text-muted)]">{dates}</p>}
                  </div>

                  <p className="body-copy flex-1 text-sm">
                    {record.detail || 'Sin descripción publicada en la hoja de proyectos.'}
                  </p>

                  {(href || repo) && (
                    <div className="border-t hairline pt-4">
                      <div className="flex flex-col gap-2">
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-link inline-flex max-w-full items-center gap-2 text-sm font-semibold"
                          >
                            <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                            Visitar proyecto
                            <span className="truncate text-[var(--text-muted)]">
                              {record.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                            </span>
                          </a>
                        )}
                        {repo && (
                          <a
                            href={repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-link inline-flex max-w-full items-center gap-2 text-sm font-semibold"
                          >
                            <Github className="size-3.5 shrink-0" aria-hidden="true" />
                            Repositorio
                            <span className="truncate text-[var(--text-muted)]">{githubRepoLabel(repo)}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <p role="status" className="notice">Aún no hay proyectos web publicados.</p>
        ))}
      </div>
    </article>
  );
}
