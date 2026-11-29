import { Clock, Pause, Play, ShieldCheck, Trash2 } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type { AuditReport, AutomationTask } from '../../../shared/types';
import { useAuth } from '../../context/AuthContext';
import { AdminCustomAgentsTab } from './AdminCustomAgentsTab';

interface ManifestData {
  agentName: string;
  role: string;
  mode: string;
  model: string;
  includedFiles: string[];
  excludedPatterns: string[];
  providerNotice: string;
}

type SubView = 'agentes' | 'auditoria' | 'automatizaciones';
const SUB_VIEWS: { id: SubView; label: string }[] = [
  { id: 'agentes', label: 'Agentes de la agencia' },
  { id: 'auditoria', label: 'Auditoría puntual' },
  { id: 'automatizaciones', label: 'Automatizaciones recurrentes' },
];

export function AdminAiAgentsTab() {
  const { authFetch } = useAuth();
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [subView, setSubView] = useState<SubView>('agentes');

  // Auditor state
  const [manifest, setManifest] = useState<ManifestData | null>(null);
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<AuditReport | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [runningAudit, setRunningAudit] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  // Automations state
  const [tasks, setTasks] = useState<AutomationTask[]>([]);
  const [runtimeNotice, setRuntimeNotice] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [taskFeedback, setTaskFeedback] = useState<string | null>(null);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskType, setNewTaskType] = useState<'auditoria_sitio' | 'sincronizacion_sheets'>(
    'sincronizacion_sheets'
  );
  const [newTaskInterval, setNewTaskInterval] = useState('1440');
  const [newTaskTz, setNewTaskTz] = useState('America/Bogota');
  const [creatingTask, setCreatingTask] = useState(false);
  const [runningTaskId, setRunningTaskId] = useState<string | null>(null);

  const loadAuditData = useCallback(async () => {
    setLoadingAudit(true);
    try {
      const res = await authFetch('/api/admin/ai/manifest');
      if (res.ok) {
        const data = await res.json();
        setManifest(data.manifest);
        const list = (data.reports || []) as AuditReport[];
        setReports(list);
        if (list.length > 0 && !selectedReport) {
          setSelectedReport(list[0]);
        }
      }
    } finally {
      setLoadingAudit(false);
    }
  }, [authFetch, selectedReport]);

  const loadAutomations = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const res = await authFetch('/api/admin/automations');
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
        setRuntimeNotice(data.runtimeNotice || '');
      }
    } finally {
      setLoadingTasks(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadAuditData();
    void loadAutomations();
  }, [loadAuditData, loadAutomations]);

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % SUB_VIEWS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + SUB_VIEWS.length) % SUB_VIEWS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = SUB_VIEWS.length - 1;
    else return;

    event.preventDefault();
    setSubView(SUB_VIEWS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleRunAudit = async () => {
    setAuditError(null);
    if (!consentChecked) {
      setAuditError(
        'Debes confirmar la revisión de la lista de archivos permitidos y la advertencia de privacidad antes de enviar código al proveedor de IA.'
      );
      return;
    }
    setRunningAudit(true);
    try {
      const res = await authFetch('/api/admin/ai/audit', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setAuditError(data.error || 'No se pudo completar la auditoría.');
        await loadAuditData();
        return;
      }
      const created = data.report as AuditReport;
      setSelectedReport(created);
      await loadAuditData();
    } catch {
      setAuditError('Error de red al comunicarse con el endpoint de auditoría.');
    } finally {
      setRunningAudit(false);
    }
  };

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    setTaskError(null);
    setTaskFeedback(null);
    if (newTaskName.trim().length < 3) {
      setTaskError('Ingresa un nombre descriptivo de al menos 3 caracteres.');
      return;
    }
    setCreatingTask(true);
    try {
      const res = await authFetch('/api/admin/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTaskName,
          type: newTaskType,
          intervalMinutes: Number(newTaskInterval),
          timezone: newTaskTz,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTaskError(data.error || 'No se pudo crear la automatización.');
        return;
      }
      setNewTaskName('');
      setTaskFeedback('Automatización programada correctamente.');
      await loadAutomations();
    } catch {
      setTaskError('Error de red al crear la automatización.');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleToggleTask = async (id: string) => {
    setTaskError(null);
    setTaskFeedback(null);
    const res = await authFetch(`/api/admin/automations/${id}/toggle`, {
      method: 'POST',
    });
    if (res.ok) {
      await loadAutomations();
    }
  };

  const handleRunTaskNow = async (id: string) => {
    setRunningTaskId(id);
    setTaskError(null);
    setTaskFeedback(null);
    try {
      const res = await authFetch(`/api/admin/automations/${id}/run`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setTaskError(data.error || 'Falló la ejecución manual de la tarea.');
      } else {
        setTaskFeedback('Ejecución manual completada.');
      }
      await loadAutomations();
    } finally {
      setRunningTaskId(null);
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTaskError(null);
    setTaskFeedback(null);
    const res = await authFetch(`/api/admin/automations/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setTaskFeedback('Automatización eliminada.');
      await loadAutomations();
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Inteligencia y publicación · Agentes</p>
          <p className="body-copy text-sm">
            Separación estricta entre auditoría puntual de solo lectura y tareas programadas recurrentes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de operación de agentes"
          className="flex flex-wrap gap-2"
        >
          {SUB_VIEWS.map((view, index) => {
            const isSelected = subView === view.id;
            return (
              <button
                key={view.id}
                ref={(node) => { tabRefs.current[index] = node; }}
                role="tab"
                type="button"
                id={`${baseId}-tab-${view.id}`}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${view.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSubView(view.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`chip ${isSelected ? 'chip-active' : ''}`}
              >
                {view.label}
              </button>
            );
          })}
        </div>
      </header>

      <div
        role="tabpanel"
        id={`${baseId}-panel-agentes`}
        aria-labelledby={`${baseId}-tab-agentes`}
        hidden={subView !== 'agentes'}
        tabIndex={0}
        className="focus:outline-none"
      >
        <AdminCustomAgentsTab />
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-auditoria`}
        aria-labelledby={`${baseId}-tab-auditoria`}
        hidden={subView !== 'auditoria'}
        tabIndex={0}
        className="space-y-6 focus:outline-none"
      >
        {loadingAudit || !manifest ? (
          <div className="surface card-pad flex items-center gap-3" role="status">
            <ShieldCheck className="size-4 animate-pulse text-[var(--accent-gold)]" aria-hidden="true" />
            <p className="body-copy text-sm">Cargando manifiesto de archivos permitidos…</p>
          </div>
        ) : (
          <section aria-labelledby={`${baseId}-audit-title`} className="surface card-pad space-y-5">
            <header className="flex items-start gap-3 border-b border-[var(--border-hairline)] pb-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-2">
                <p className="eyebrow">Manifiesto de solo lectura</p>
                <h2 id={`${baseId}-audit-title`} className="card-title">{manifest.agentName}</h2>
                <p className="body-copy text-sm">
                  {manifest.role} · Modelo configurado: <span className="font-mono-tabular">{manifest.model}</span>
                </p>
                <span className="badge">{manifest.mode}</span>
              </div>
            </header>

            <div className="grid grid-cols-1 gap-4 text-sm lg:grid-cols-2">
              <div className="surface-soft card-pad space-y-2">
                <p className="field-label">Archivos fuente que se enviarán ({manifest.includedFiles.length})</p>
                <ul className="max-h-40 space-y-1 overflow-y-auto font-mono-tabular text-xs text-[var(--text-muted)]">
                  {manifest.includedFiles.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="surface-soft card-pad space-y-2">
                <p className="field-label">Excluidos estrictamente (nunca se envían)</p>
                <ul className="space-y-1 text-xs text-[var(--text-muted)]">
                  {manifest.excludedPatterns.map((ex) => (
                    <li key={ex}>· {ex}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="notice space-y-3">
              <p className="body-copy text-sm leading-relaxed">{manifest.providerNotice}</p>
              <label className="flex items-start gap-2.5 text-sm text-[var(--text-ink)]">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-[var(--brand-primary)]"
                />
                <span>
                  He verificado la lista de archivos fuente permitidos y autorizo esta inspección puntual de solo lectura (sin editar archivos ni desplegar).
                </span>
              </label>
            </div>

            {auditError && (
              <div className="notice notice-error" role="alert">{auditError}</div>
            )}

            <div className="flex justify-end border-t border-[var(--border-hairline)] pt-5">
              <button
                type="button"
                onClick={handleRunAudit}
                disabled={runningAudit}
                className="btn btn-primary btn-sm"
              >
                {runningAudit ? 'Ejecutando auditoría de solo lectura…' : 'Ejecutar auditoría ahora'}
              </button>
            </div>
          </section>
        )}

        <section aria-labelledby={`${baseId}-reports-title`} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <h2 id={`${baseId}-reports-title`} className="card-title">Informes guardados</h2>
            <span className="badge">{reports.length}</span>
          </div>

          {reports.length === 0 ? (
            <div className="surface-soft card-pad space-y-2">
              <p className="card-title text-xl">Sin auditorías previas</p>
              <p className="body-copy text-sm">
                Cuando generes una auditoría, podrás consultarla aquí.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <ul className="space-y-2 lg:col-span-4">
                {reports.map((rep) => {
                  const isSelected = selectedReport?.id === rep.id;
                  return (
                    <li key={rep.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedReport(rep)}
                        aria-pressed={isSelected}
                        className={`surface-soft card-pad w-full space-y-1 text-left transition-colors ${
                          isSelected ? 'border-[var(--accent-gold)]' : ''
                        }`}
                      >
                        <p className="font-mono-tabular text-xs text-[var(--accent-gold)]">
                          {new Date(rep.createdAt).toLocaleString('es-CO')}
                        </p>
                        <p className="text-sm font-semibold text-[var(--text-ink)]">Informe {rep.id}</p>
                        <span className="badge">
                          {rep.status === 'completado' ? 'Completado' : 'Error reportado'} · {rep.includedFiles.length} archivos
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="surface card-pad lg:col-span-8">
                {selectedReport ? (
                  selectedReport.status === 'error' ? (
                    <div className="notice notice-error space-y-2" role="alert">
                      <p className="font-semibold">La ejecución presentó un error:</p>
                      <p className="text-sm">{selectedReport.errorMessage}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3 text-xs text-[var(--text-muted)]">
                        <span className="font-mono-tabular">
                          {selectedReport.id} · Modelo {selectedReport.model}
                        </span>
                        <span>Modo solo lectura · No se aplicaron cambios</span>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--text-ink)]">
                        {selectedReport.markdownReport}
                      </pre>
                    </div>
                  )
                ) : (
                  <p className="body-copy text-sm">Selecciona un informe para leer su contenido.</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-automatizaciones`}
        aria-labelledby={`${baseId}-tab-automatizaciones`}
        hidden={subView !== 'automatizaciones'}
        tabIndex={0}
        className="space-y-6 focus:outline-none"
      >
        <div className="notice space-y-1.5">
          <p className="field-label">Advertencia de consumo y alcance de ejecución</p>
          <p className="body-copy text-sm">
            Cada ejecución automática del auditor de IA puede consumir cuota del proveedor o generar cargos según tu plan de facturación.
          </p>
          {runtimeNotice && <p className="body-copy text-sm">{runtimeNotice}</p>}
        </div>

        {taskError && (
          <div className="notice notice-error" role="alert">{taskError}</div>
        )}
        {taskFeedback && (
          <div className="notice notice-success" role="status">{taskFeedback}</div>
        )}

        <form onSubmit={handleCreateTask} className="surface card-pad space-y-4">
          <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
            <p className="eyebrow">Programación recurrente</p>
            <h2 className="card-title">Programar nueva tarea recurrente</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="auto-name" className="field-label">Nombre de la tarea</label>
              <input
                id="auto-name"
                type="text"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                placeholder="Ej. Verificación diaria Sheets"
                className="input"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auto-type" className="field-label">Acción</label>
              <select
                id="auto-type"
                value={newTaskType}
                onChange={(e) => setNewTaskType(e.target.value as 'auditoria_sitio' | 'sincronizacion_sheets')}
                className="select"
              >
                <option value="sincronizacion_sheets">Sincronizar lectura Google Sheets</option>
                <option value="auditoria_sitio">Auditoría solo lectura con IA (consume cuota)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auto-interval" className="field-label">Frecuencia</label>
              <select
                id="auto-interval"
                value={newTaskInterval}
                onChange={(e) => setNewTaskInterval(e.target.value)}
                className="select"
              >
                <option value="60">Cada hora</option>
                <option value="1440">Diaria (cada 24 horas)</option>
                <option value="10080">Semanal (cada 7 días)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auto-tz" className="field-label">Zona horaria</label>
              <input
                id="auto-tz"
                type="text"
                value={newTaskTz}
                onChange={(e) => setNewTaskTz(e.target.value)}
                className="input font-mono-tabular"
              />
            </div>
          </div>
          <div className="flex justify-end border-t border-[var(--border-hairline)] pt-5">
            <button type="submit" disabled={creatingTask} className="btn btn-primary btn-sm">
              {creatingTask ? 'Guardando…' : 'Crear automatización'}
            </button>
          </div>
        </form>

        <section aria-labelledby={`${baseId}-tasks-title`} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <h2 id={`${baseId}-tasks-title`} className="card-title">Tareas programadas</h2>
            <span className="badge">{tasks.length}</span>
          </div>

          {loadingTasks ? (
            <div className="notice flex items-center gap-3" role="status">
              <Clock className="size-4 animate-pulse text-[var(--accent-gold)]" aria-hidden="true" />
              Cargando automatizaciones…
            </div>
          ) : tasks.length === 0 ? (
            <div className="surface-soft card-pad space-y-2">
              <p className="card-title text-xl">Sin tareas programadas</p>
              <p className="body-copy text-sm">No hay tareas programadas actualmente.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((task) => (
                <li key={task.id} className="surface-soft card-pad flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Clock className="size-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                      <span className="badge">{task.cronLabel}</span>
                      <span className="badge font-mono-tabular">{task.timezone}</span>
                      <span className={task.status === 'activa'
                        ? 'badge text-[var(--status-success)]'
                        : 'badge text-[var(--status-warning)]'}>
                        {task.status === 'activa' ? 'Activa' : 'Pausada'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-ink)]">{task.name}</h3>
                    <p className="body-copy text-xs">
                      Última ejecución:{' '}
                      {task.lastRunAt ? new Date(task.lastRunAt).toLocaleString('es-CO') : 'Nunca'}{' '}
                      {task.lastResult ? `· ${task.lastResult}` : ''}
                      {task.lastError ? `· Error: ${task.lastError}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleRunTaskNow(task.id)}
                      disabled={runningTaskId === task.id}
                      className="btn btn-secondary btn-sm"
                    >
                      {runningTaskId === task.id ? 'Ejecutando…' : 'Ejecutar ahora'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(task.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      {task.status === 'activa' ? (
                        <><Pause className="size-3.5 shrink-0" aria-hidden="true" /> Pausar</>
                      ) : (
                        <><Play className="size-3.5 shrink-0" aria-hidden="true" /> Reanudar</>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteTask(task.id)}
                      aria-label={`Eliminar automatización "${task.name}"`}
                      className="btn btn-secondary btn-sm text-[var(--status-error)]"
                    >
                      <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
