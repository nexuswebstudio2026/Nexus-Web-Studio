import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { AcademicRecord, AcademicRecordType } from '../../../shared/types';
import { useBusinessBrand } from '../../context/BusinessBrand';

const STAGES = [
  {
    label: 'Descubrimiento',
    description: 'Definimos el objetivo, el público y los contenidos que debe publicar el proyecto.',
  },
  {
    label: 'Diseño',
    description: 'Definimos la estructura, la interfaz y el sistema visual con vistas validadas.',
  },
  {
    label: 'Desarrollo',
    description: 'Construimos el sitio o la webapp con componentes claros y datos integrados.',
  },
  {
    label: 'Entrega',
    description: 'Publicamos, documentamos el uso del panel y acompañamos los primeros cambios.',
  },
  {
    label: 'Validación',
    description: 'Revisamos accesibilidad, rendimiento y funcionamiento antes de publicar.',
  },
  {
    label: 'Acompañamiento',
    description: 'Atendemos ajustes posteriores y proponemos mejoras continuas.',
  },
] as const;

function stageAt(index: number) {
  return STAGES[((index % STAGES.length) + STAGES.length) % STAGES.length];
}

function drivePreviewUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !['drive.google.com', 'docs.google.com'].includes(parsed.hostname)) return '';
    const fileId = parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || parsed.searchParams.get('id');
    return fileId ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview` : url;
  } catch {
    return '';
  }
}

export function VidaAcademicaPage() {
  const { brand } = useBusinessBrand();
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [selectedType, setSelectedType] = useState<AcademicRecordType | 'Todos'>('Todos');
  const [previewRecord, setPreviewRecord] = useState<AcademicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previewTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/public/academic-records', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) {
          const fallback = `No fue posible cargar las etapas del proceso. (HTTP ${response.status})`;
          if (response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
            const errorData = (await response.json()) as { error?: string };
            throw new Error(errorData.error || fallback);
          }
          throw new Error(fallback);
        }
        if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
          throw new Error('El servidor respondió con una página web en lugar de las etapas del proceso.');
        }
        const data = (await response.json()) as { records?: AcademicRecord[] };
        if (active) setRecords(Array.isArray(data.records) ? data.records : []);
      })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Error de conexión.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const isPreviewOpen = previewRecord !== null;

  useEffect(() => {
    if (!isPreviewOpen) return;

    const trigger = previewTriggerRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const focusableSelector = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
    const getFocusable = () => dialog
      ? Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector))
      : [];

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setPreviewRecord(null);
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;

      const focusables = getFocusable();
      if (focusables.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (dialog && !dialog.contains(event.target as Node)) {
        getFocusable()[0]?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocusIn);
      document.body.style.overflow = previousOverflow;
      (trigger ?? previouslyFocused)?.focus();
    };
  }, [isPreviewOpen]);

  const openPreview = (record: AcademicRecord, event: MouseEvent<HTMLButtonElement>) => {
    previewTriggerRef.current = event.currentTarget;
    setPreviewRecord(record);
  };

  const availableTypes = Array.from(new Set(records.map((record) => record.type)));
  const filteredRecords = selectedType === 'Todos'
    ? records
    : records.filter((record) => record.type === selectedType);
  const countForType = (type: AcademicRecordType | 'Todos') => type === 'Todos'
    ? records.length
    : records.filter((record) => record.type === type).length;
  const previewStage = stageAt(previewRecord ? records.findIndex((record) => record.id === previewRecord.id) : 0);

  return (
    <article className="page-container section-pad">
      <header className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 md:grid-cols-[minmax(0,1fr)_15rem] md:items-center">
        <div className="space-y-5">
          <p className="eyebrow">Proceso · Metodología de Nexus Web Studio</p>
          <h1 className="section-title">Proceso</h1>
          <p className="lead">
            Descubrimiento, diseño, desarrollo y entrega: así organizamos cada proyecto web para que
            cada etapa tenga un propósito claro y un resultado revisable.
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
          <span className="stat-label">Metodología</span>
        </div>
      </header>

      <div className="mt-12 space-y-8">
        {loading && <p role="status" className="notice">Cargando etapas del proceso desde Google Sheets…</p>}
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        {!loading && !error && (records.length ? (
          <>
            <section aria-labelledby="filtro-proceso-titulo" className="space-y-3">
              <p id="filtro-proceso-titulo" className="field-label">Filtrar por etapa</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Etapa del proceso">
                {(['Todos', ...availableTypes] as Array<AcademicRecordType | 'Todos'>).map((type, index) => {
                  const selected = selectedType === type;
                  const count = countForType(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${type === 'Todos' ? 'Todas las etapas' : stageAt(index - 1).label}, ${count} etapas`}
                      onClick={() => setSelectedType(type)}
                      className="chip"
                    >
                      <span>{type === 'Todos' ? 'Todas' : stageAt(index - 1).label}</span>
                      <span className="font-mono-tabular opacity-75">{count}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {filteredRecords.length ? (
              <ol className="space-y-4">
                {filteredRecords.map((record) => {
                  const stageIndex = availableTypes.indexOf(record.type);
                  const stage = stageAt(stageIndex);
                  return (
                    <li key={record.id} className="surface-soft card-pad space-y-4">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                        <span className="badge">{stage.label}</span>
                        <span className="font-mono-tabular" aria-hidden="true">·</span>
                        <span>{record.status}</span>
                      </div>
                      <h2 className="card-title">{stage.label}</h2>
                      <p className="body-copy max-w-prose text-sm sm:text-base">{stage.description}</p>
                      {record.support_url && (
                        <button
                          type="button"
                          onClick={(event) => openPreview(record, event)}
                          className="btn btn-secondary btn-sm"
                        >
                          Ver documento de la etapa
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p role="status" className="notice">No hay etapas publicadas con este filtro.</p>
            )}
          </>
        ) : (
          <p role="status" className="notice">Aún no hay etapas publicadas</p>
        ))}
      </div>

      {previewRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-canvas)] p-3 sm:p-6"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewRecord(null); }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="etapa-pdf-title"
            tabIndex={-1}
            className="surface flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden"
          >
            <header className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] p-4 sm:p-5">
              <div className="space-y-1">
                <p className="eyebrow">Documento de la etapa</p>
                <h2 id="etapa-pdf-title" className="card-title">{previewStage.label}</h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setPreviewRecord(null)}
                aria-label="Cerrar visor del documento"
                className="btn btn-secondary btn-sm shrink-0"
              >
                Cerrar
              </button>
            </header>
            {drivePreviewUrl(previewRecord.support_url) ? (
              <iframe
                src={drivePreviewUrl(previewRecord.support_url)}
                title={`Documento: ${previewStage.label}`}
                className="min-h-[55vh] flex-1 bg-[var(--bg-surface)]"
                allow="autoplay"
              />
            ) : (
              <p role="status" className="notice m-4 sm:m-6">
                El enlace del documento no es una URL válida de Google Drive.
              </p>
            )}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] p-4 text-xs text-[var(--text-muted)]">
              <span>Google Drive conserva los permisos actuales del archivo. Si solicita acceso, ábrelo con una cuenta autorizada.</span>
              <a href={previewRecord.support_url} target="_blank" rel="noreferrer" className="text-link">
                Abrir en Google Drive
              </a>
            </footer>
          </div>
        </div>
      )}
    </article>
  );
}
