import { FolderKanban } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectRecord } from '../../../shared/types';
import { sortProjectRecords } from '../../../shared/projects';
import { useBusinessBrand } from '../../context/BusinessBrand';

function chronology(record: ProjectRecord) {
  return [record.chronology_start, record.chronology_end].filter(Boolean).join(' – ') || 'Fecha no especificada';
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
            Sitios editoriales, paneles administrativos, integraciones y automatizaciones desarrollados
            por Nexus Web Studio. Esta sección se actualiza con la información publicada desde el
            panel administrativo.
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

      <div className="mt-12 space-y-4">
        {loading && (
          <p role="status" className="notice">Cargando proyectos desde Google Sheets…</p>
        )}
        {error && (
          <p role="alert" className="notice notice-error">{error}</p>
        )}
        {!loading && !error && (records.length ? (
          <ol className="space-y-4">
            {records.map((record, index) => (
              <li key={record.id} className="surface-soft card-pad space-y-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                  <FolderKanban className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span className="badge">Proyecto web</span>
                  <span className="font-mono-tabular" aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{chronology(record)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{record.status}</span>
                </div>
                <h2 className="card-title">{`Caso de trabajo ${String(index + 1).padStart(2, '0')}`}</h2>
                <p className="body-copy max-w-prose text-sm sm:text-base">
                  Diseño y desarrollo de una experiencia web a medida, con estructura clara y
                  contenidos fáciles de gestionar.
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p role="status" className="notice">Aún no hay proyectos web publicados.</p>
        ))}
      </div>
    </article>
  );
}
