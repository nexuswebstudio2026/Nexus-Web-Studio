import { useState } from 'react';
import type { CommunityManagementRecord, PoliticalRecord } from '../../../shared/types';
import { useBusinessBrand } from '../../context/BusinessBrand';
import { usePublicData } from '../../context/PublicDataContext';

type AgencyStage = 'inicio' | 'consolidacion' | 'proyeccion';

const STAGE_KEYS: AgencyStage[] = ['inicio', 'consolidacion', 'proyeccion'];

const STAGE_CONTENT: Record<AgencyStage, { title: string; description: string }> = {
  inicio: {
    title: 'Inicio del estudio',
    description: 'Primeros proyectos y definición de una forma de trabajar centrada en la claridad.',
  },
  consolidacion: {
    title: 'Consolidación del trabajo',
    description: 'Ampliación de capacidades en paneles administrativos, integraciones y mantenimiento.',
  },
  proyeccion: {
    title: 'Proyección y mejora continua',
    description: 'Automatización con IA, auditorías y acompañamiento para proyectos que siguen creciendo.',
  },
};

function stageForIndex(index: number, total: number): AgencyStage {
  const perStage = Math.max(1, Math.ceil(total / STAGE_KEYS.length));
  return STAGE_KEYS[Math.min(STAGE_KEYS.length - 1, Math.floor(index / perStage))];
}

function RecordRow({ item, label }: { item: PoliticalRecord; label: string }) {
  return (
    <li className="space-y-2 py-6 first:pt-2 last:pb-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
        <span className="font-mono-tabular font-semibold text-[var(--accent-gold)]">
          {label}
        </span>
        <span aria-hidden="true">·</span>
        <span className="badge">{item.status}</span>
      </div>
      <h3 className="card-title">{label}</h3>
      <p className="body-copy max-w-prose text-sm sm:text-base">
        Hito documentado en la trayectoria de Nexus Web Studio.
      </p>
    </li>
  );
}

export function VidaPoliticaPage() {
  const { brand } = useBusinessBrand();
  const { records, loading, error } = usePublicData();
  const [showManagements, setShowManagements] = useState(false);
  const [managements, setManagements] = useState<CommunityManagementRecord[]>([]);
  const [managementsLoading, setManagementsLoading] = useState(false);
  const [managementsError, setManagementsError] = useState('');

  const toggleManagements = async () => {
    if (showManagements) {
      setShowManagements(false);
      return;
    }

    setShowManagements(true);
    setManagementsLoading(true);
    setManagementsError('');
    try {
      const response = await fetch('/api/public/community-managements', {
        headers: { Accept: 'application/json' },
      });
      if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
        throw new Error('El servidor no devolvió los hitos de Google Sheets.');
      }
      const data = (await response.json()) as { records?: CommunityManagementRecord[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'No fue posible cargar los hitos de la agencia.');
      setManagements(Array.isArray(data.records) ? data.records : []);
    } catch (reason) {
      setManagementsError(reason instanceof Error ? reason.message : 'No fue posible cargar los hitos de la agencia.');
    } finally {
      setManagementsLoading(false);
    }
  };

  const orderedRecords = [...records]
    .filter((r) => r.visibility === 'publica')
    .sort((a, b) => a.sort_order - b.sort_order);

  const stageRecords: Record<AgencyStage, PoliticalRecord[]> = {
    inicio: [],
    consolidacion: [],
    proyeccion: [],
  };
  orderedRecords.forEach((record, index) => {
    stageRecords[stageForIndex(index, orderedRecords.length)].push(record);
  });

  const stageList = (stage: AgencyStage) => stageRecords[stage].map((item, index) => (
    <RecordRow key={item.id} item={item} label={`Hito ${String(index + 1).padStart(2, '0')}`} />
  ));

  return (
    <div className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Trayectoria · Nexus Web Studio</p>
          <h1 className="section-title">Trayectoria de Nexus Web Studio</h1>
          <p className="lead">
            Hitos del estudio en desarrollo web fullstack, webapps e integraciones. Una mirada a cómo
            se ha consolidado nuestra forma de trabajar y a los siguientes pasos del proyecto.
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
          <span className="stat-label">Nuestra historia</span>
        </div>
      </header>

      {loading && (
        <p role="status" className="notice mt-12">Cargando trayectoria de la agencia…</p>
      )}

      {error && (
        <p role="alert" className="notice notice-error mt-12">{error}</p>
      )}

      {!loading && !error && (
        <div className="mt-14 space-y-16">
          {STAGE_KEYS.map((stage, stageIndex) => (
            <section key={stage} aria-labelledby={`etapa-${stage}`} className="space-y-5">
              <div className="space-y-3">
                <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-[var(--accent-gold)]">
                  {`Etapa 0${stageIndex + 1} · ${STAGE_CONTENT[stage].title}`}
                </p>
                <h2 id={`etapa-${stage}`} className="section-title">
                  {STAGE_CONTENT[stage].title}
                </h2>
                <p className="body-copy max-w-prose text-sm">
                  {STAGE_CONTENT[stage].description}
                </p>
                <div className="rule-gold" aria-hidden="true" />
              </div>

              {stage === 'consolidacion' && (
                <div className="surface-soft card-pad space-y-4">
                  <button
                    type="button"
                    onClick={() => void toggleManagements()}
                    aria-expanded={showManagements}
                    aria-controls="hitos-nexus"
                    className="btn btn-secondary w-full justify-between"
                  >
                    <span className="font-editorial text-lg font-semibold">Hitos de Nexus Web Studio</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {showManagements ? 'Ocultar hitos del equipo' : 'Ver hitos del equipo'}
                    </span>
                    <span aria-hidden="true" className="text-lg text-[var(--accent-gold)]">
                      {showManagements ? '−' : '+'}
                    </span>
                  </button>
                  {showManagements && (
                    <div id="hitos-nexus" className="border-t border-[var(--border-hairline)] pt-2">
                      {managementsLoading ? (
                        <p role="status" className="py-5 text-sm text-[var(--text-muted)]">Cargando hitos desde Google Sheets…</p>
                      ) : managementsError ? (
                        <p role="alert" className="notice notice-error my-5">{managementsError}</p>
                      ) : managements.length === 0 ? (
                        <p role="status" className="py-5 text-sm text-[var(--text-muted)]">No hay hitos públicos registrados.</p>
                      ) : (
                        <ul className="divide-y divide-[var(--border-hairline)]">
                          {managements.map((item, index) => (
                            <li key={item.id} className="space-y-2 py-5">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                                <span className="font-mono-tabular font-semibold text-[var(--accent-gold)]">
                                  {`Hito ${String(index + 1).padStart(2, '0')}`}
                                </span>
                                {(item.chronology || item.status) && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular">{item.chronology || item.status}</span>
                                  </>
                                )}
                              </div>
                              <h3 className="card-title">{`Hito ${String(index + 1).padStart(2, '0')}`}</h3>
                              <p className="body-copy max-w-prose text-sm sm:text-base">
                                Avance documentado en el desarrollo de soluciones web de Nexus Web Studio.
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {stageRecords[stage].length === 0 ? (
                <p role="status" className="notice">No hay hitos públicos disponibles en esta etapa.</p>
              ) : (
                <ul className="surface divide-y divide-[var(--border-hairline)] px-5 sm:px-6">
                  {stageList(stage)}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
