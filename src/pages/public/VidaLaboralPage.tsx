import { useEffect, useState } from 'react';
import type { EmploymentRecord, EmploymentRecordType, EmploymentSector } from '../../../shared/types';
import { sortRecordsById } from '../../../shared/employment';
import { useBusinessBrand } from '../../context/BusinessBrand';

const TYPE_LABELS = ['Proyecto', 'Servicio', 'Colaboración', 'Encargo', 'Caso'];
const SECTOR_LABELS = ['General', 'Empresa', 'Organización', 'Sin clasificar'];

export function VidaLaboralPage() {
  const { brand } = useBusinessBrand();
  const [records, setRecords] = useState<EmploymentRecord[]>([]);
  const [selectedType, setSelectedType] = useState<EmploymentRecordType | 'Todos'>('Todos');
  const [selectedSector, setSelectedSector] = useState<EmploymentSector | 'Todos'>('Todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/public/employment-records', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) {
          const fallback = `No fue posible cargar los casos de la agencia. (HTTP ${response.status})`;
          if (response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
            const errorData = (await response.json()) as { error?: string };
            throw new Error(errorData.error || fallback);
          }
          throw new Error(fallback);
        }
        if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
          throw new Error('El servidor respondió con una página web en lugar de los casos.');
        }
        const data = (await response.json()) as { records?: EmploymentRecord[] };
        if (active) setRecords(sortRecordsById(Array.isArray(data.records) ? data.records : []));
      })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Error de conexión.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const availableTypes = Array.from(new Set(records.map((record) => record.type)));
  const availableSectors = Array.from(new Set(records.map((record) => record.sector)));
  const filteredRecords = records.filter((record) =>
    (selectedType === 'Todos' || record.type === selectedType) &&
    (selectedSector === 'Todos' || record.sector === selectedSector));
  const countForType = (type: EmploymentRecordType | 'Todos') => records.filter((record) =>
    (type === 'Todos' || record.type === type) &&
    (selectedSector === 'Todos' || record.sector === selectedSector)).length;
  const countForSector = (sector: EmploymentSector | 'Todos') => records.filter((record) =>
    (sector === 'Todos' || record.sector === sector) &&
    (selectedType === 'Todos' || record.type === selectedType)).length;

  return (
    <article className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Experiencia · Casos de Nexus Web Studio</p>
          <h1 className="section-title">Experiencia y casos</h1>
          <p className="lead">
            Trayectoria de la agencia en desarrollo web fullstack, webapps, paneles administrativos e
            integraciones. Cada caso se presenta de forma general, sin datos de clientes ni cifras
            no verificadas.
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
          <span className="stat-label">Casos web</span>
        </div>
      </header>

      <div className="mt-12 space-y-8">
        {loading && <p role="status" className="notice">Cargando casos desde Google Sheets…</p>}
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        {!loading && !error && (records.length ? (
          <>
            <div className="space-y-6">
              <section aria-labelledby="filtro-tipo-titulo" className="space-y-3">
                <p id="filtro-tipo-titulo" className="field-label">Filtrar por tipo de caso</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de caso">
                  {(['Todos', ...availableTypes] as Array<EmploymentRecordType | 'Todos'>).map((type, index) => {
                    const label = type === 'Todos' ? 'Todos' : TYPE_LABELS[(index - 1) % TYPE_LABELS.length];
                    const count = countForType(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={selectedType === type}
                        aria-label={`${label}, ${count} casos`}
                        onClick={() => setSelectedType(type)}
                        className="chip"
                      >
                        <span>{label}</span>
                        <span className="font-mono-tabular opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section aria-labelledby="filtro-sector-titulo" className="space-y-3">
                <p id="filtro-sector-titulo" className="field-label">Filtrar por ámbito</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Ámbito del caso">
                  {(['Todos', ...availableSectors] as Array<EmploymentSector | 'Todos'>).map((sector, index) => {
                    const label = sector === 'Todos'
                      ? 'Todos los ámbitos'
                      : SECTOR_LABELS[(index - 1) % SECTOR_LABELS.length];
                    const count = countForSector(sector);
                    return (
                      <button
                        key={sector}
                        type="button"
                        aria-pressed={selectedSector === sector}
                        aria-label={`${label}, ${count} casos`}
                        onClick={() => setSelectedSector(sector)}
                        className="chip"
                      >
                        <span>{label}</span>
                        <span className="font-mono-tabular opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {filteredRecords.length ? (
              <ol className="space-y-4">
                {filteredRecords.map((record, index) => (
                  <li key={record.id} className="surface-soft card-pad space-y-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                      <span className="badge">{TYPE_LABELS[availableTypes.indexOf(record.type) % TYPE_LABELS.length]}</span>
                      <span className="font-mono-tabular" aria-hidden="true">·</span>
                      <span>{SECTOR_LABELS[availableSectors.indexOf(record.sector) % SECTOR_LABELS.length]}</span>
                      <span className="font-mono-tabular" aria-hidden="true">·</span>
                      <span>{record.status}</span>
                    </div>
                    <h2 className="card-title">{`Caso ${String(index + 1).padStart(2, '0')}`}</h2>
                    <p className="body-copy max-w-prose text-sm sm:text-base">
                      Desarrollo web a medida con foco en claridad, rendimiento y mantenimiento.
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p role="status" className="notice">No hay casos publicados para la combinación seleccionada.</p>
            )}
          </>
        ) : (
          <p role="status" className="notice">Aún no hay casos publicados.</p>
        ))}
      </div>
    </article>
  );
}
