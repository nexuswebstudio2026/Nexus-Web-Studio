import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { PoliticalRecord, RecordVisibility } from '../../../shared/types';
import { formatRecordChronology } from '../../../shared/records';
import { useAuth } from '../../context/AuthContext';

const STATUS_OPTIONS = [
  'Confirmado',
  'En curso',
  'Concluido anticipadamente',
  'Pendiente de confirmación',
  'Aspiración futura',
  'Etapa condicional',
];
const STATUS_LABELS: Record<string, string> = {
  Confirmado: 'Confirmado',
  'En curso': 'En curso',
  'Concluido anticipadamente': 'Finalizado anticipadamente',
  'Pendiente de confirmación': 'Pendiente de validación',
  'Aspiración futura': 'Planificado',
  'Etapa condicional': 'Condicionado',
};

interface FormState {
  title: string;
  chronology_start: string;
  chronology_end: string;
  status: string;
  detail: string;
  visibility: RecordVisibility;
  sort_order: string;
}

const EMPTY_FORM: FormState = {
  title: '',
  chronology_start: '',
  chronology_end: '',
  status: 'Confirmado',
  detail: '',
  visibility: 'publica',
  sort_order: '',
};

interface Props {
  records: PoliticalRecord[];
  onRefreshAll: () => Promise<void>;
}

export function AdminPoliticalCrudTab({ records, onRefreshAll }: Props) {
  const { authFetch } = useAuth();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<PoliticalRecord['section'] | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteRecord, setConfirmDeleteRecord] = useState<PoliticalRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const nextSortOrder = records.reduce((max, record) => Math.max(max, record.sort_order), 0) + 10;

  useEffect(() => {
    if (!confirmDeleteRecord) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmDeleteRecord(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDeleteRecord]);

  const validateClient = (): boolean => {
    const errs: Record<string, string> = {};
    if (form.title.trim().length < 3) errs.title = 'El título debe tener al menos 3 caracteres.';
    if (!form.chronology_start.trim()) errs.chronology_start = 'Indica la cronología de inicio.';
    if (!form.status.trim()) errs.status = 'Selecciona el estado.';
    if (form.detail.trim().length < 10) {
      errs.detail = 'Los detalles deben tener al menos 10 caracteres.';
    }
    const orderNum = form.sort_order.trim() ? Number(form.sort_order) : nextSortOrder;
    if (!Number.isFinite(orderNum) || orderNum < 0 || orderNum > 9999) {
      errs.sort_order = 'Ingresa un número entre 0 y 9999.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleStartEdit = (rec: PoliticalRecord) => {
    setEditingId(rec.id);
    setEditingSection(rec.section);
    setForm({
      title: rec.title,
      chronology_start: rec.chronology_start,
      chronology_end: rec.chronology_end,
      status: rec.status,
      detail: rec.detail,
      visibility: rec.visibility,
      sort_order: String(rec.sort_order),
    });
    setFieldErrors({});
    setFeedback(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingSection(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...(editingSection ? { section: editingSection } : {}),
        title: form.title,
        chronology_start: form.chronology_start,
        chronology_end: form.chronology_end,
        status: form.status,
        detail: form.detail,
        visibility: form.visibility,
        sort_order: form.sort_order.trim() ? Number(form.sort_order) : nextSortOrder,
      };

      const url = editingId ? `/api/admin/records/${editingId}` : '/api/admin/records';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) setFieldErrors(data.fields);
        setFeedback({ type: 'error', text: data.error || 'No se pudo guardar el registro.' });
        return;
      }

      await onRefreshAll();
      setFeedback({
        type: 'success',
        text: data.sheetsWarning
          ? `Registro guardado localmente, con advertencia de Google Sheets: ${data.sheetsWarning}`
          : editingId
            ? 'Registro actualizado y rutas públicas sincronizadas.'
            : 'Nuevo registro creado y publicado según su visibilidad.',
      });
      setEditingId(null);
      setEditingSection(null);
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar el registro.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteRecord) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/records/${confirmDeleteRecord.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo eliminar el registro.' });
      } else {
        await onRefreshAll();
        if (editingId === confirmDeleteRecord.id) {
          handleCancelEdit();
        }
        setFeedback({
          type: 'success',
          text: `Registro "${confirmDeleteRecord.title}" eliminado correctamente.`,
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error de red intentando eliminar el registro.' });
    } finally {
      setDeleting(false);
      setConfirmDeleteRecord(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Contenido y datos · CRUD</p>
          <p className="body-copy text-sm">
            Crea, edita o elimina casos de clientes, webapps y proyectos de la agencia. Solo la visibilidad pública se refleja en el sitio.
          </p>
        </div>
        <span className="badge self-start sm:self-end">{records.length} registros</span>
      </header>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`notice ${feedback.type === 'error' ? 'notice-error' : 'notice-success'}`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="surface card-pad space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
          <div className="space-y-2">
            <p className="eyebrow">{editingId ? 'Editando registro' : 'Nuevo registro'}</p>
            <h2 className="card-title">
              {editingId ? 'Editar registro existente' : 'Nuevo caso o webapp'}
            </h2>
          </div>
          {editingId && (
            <button type="button" onClick={handleCancelEdit} className="btn btn-ghost btn-sm">
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="rec-title" className="field-label">Título</label>
            <input
              id="rec-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej. Webapp de gestión para un cliente"
              className="input"
            />
            {fieldErrors.title && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rec-chronology-start" className="field-label">Cronología de inicio</label>
            <input
              id="rec-chronology-start"
              type="text"
              value={form.chronology_start}
              onChange={(e) => setForm({ ...form, chronology_start: e.target.value })}
              placeholder="Ej. Abril de 2022"
              className="input"
            />
            {fieldErrors.chronology_start && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.chronology_start}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rec-chronology-end" className="field-label">Cronología final</label>
            <input
              id="rec-chronology-end"
              type="text"
              value={form.chronology_end}
              onChange={(e) => setForm({ ...form, chronology_end: e.target.value })}
              placeholder="Opcional, por ejemplo: 2026"
              className="input"
            />
            {fieldErrors.chronology_end && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.chronology_end}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rec-status" className="field-label">Estado</label>
            <select
              id="rec-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="select"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{STATUS_LABELS[st]}</option>
              ))}
            </select>
            {fieldErrors.status && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.status}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rec-visibility" className="field-label">Visibilidad</label>
            <p id="rec-visibility-help" className="body-copy text-xs">
              Pública aparece en el sitio; privada queda solo en el panel.
            </p>
            <select
              id="rec-visibility"
              value={form.visibility}
              aria-describedby="rec-visibility-help"
              onChange={(e) => setForm({ ...form, visibility: e.target.value as RecordVisibility })}
              className="select"
            >
              <option value="publica">Pública (visible en el sitio)</option>
              <option value="privada">Privada (solo en panel)</option>
            </select>
            {fieldErrors.visibility && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.visibility}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rec-order" className="field-label">Orden cronológico</label>
            <input
              id="rec-order"
              type="number"
              min={0}
              max={9999}
              value={form.sort_order || String(nextSortOrder)}
              onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              className="input font-mono-tabular"
            />
            <p className="body-copy text-xs">Se propone el siguiente orden disponible; puedes ajustarlo.</p>
            {fieldErrors.sort_order && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.sort_order}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="rec-detail" className="field-label">Detalles</label>
          <textarea
            id="rec-detail"
            rows={3}
            value={form.detail}
            onChange={(e) => setForm({ ...form, detail: e.target.value })}
            placeholder="Describe el caso con datos confirmados, sin inventar cifras ni resultados."
            className="textarea"
          />
          {fieldErrors.detail && <p role="alert" className="text-xs text-[var(--status-error)]">{fieldErrors.detail}</p>}
        </div>

        <div className="flex justify-end border-t border-[var(--border-hairline)] pt-5">
          <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            {submitting ? 'Guardando…' : editingId ? 'Actualizar registro' : 'Crear registro'}
          </button>
        </div>
      </form>

      <section className="space-y-4" aria-labelledby="political-records-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <h2 id="political-records-title" className="card-title">Registros almacenados</h2>
          <span className="badge">{records.length}</span>
        </div>

        {records.length === 0 ? (
          <div className="surface-soft card-pad space-y-2">
            <p className="card-title text-xl">Aún no hay registros</p>
            <p className="body-copy text-sm">Usa el formulario superior para crear el primero.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {records.map((rec) => (
              <li key={rec.id} className="surface-soft card-pad flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge font-mono-tabular">#{rec.id}</span>
                    <span className="badge">{formatRecordChronology(rec)}</span>
                    <span className="badge">Orden {rec.sort_order}</span>
                    <span className="badge">{STATUS_LABELS[rec.status] ?? rec.status}</span>
                    <span className={rec.visibility === 'publica'
                      ? 'badge text-[var(--status-success)]'
                      : 'badge text-[var(--status-warning)]'}>
                      {rec.visibility === 'publica' ? 'Pública' : 'Privada'}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text-ink)]">{rec.title}</h3>
                  <p className="body-copy text-sm">{rec.detail}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(rec)}
                    aria-label={`Editar "${rec.title}"`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteRecord(rec)}
                    aria-label={`Eliminar "${rec.title}"`}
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

      {confirmDeleteRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-confirmar-eliminacion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--text-ink)]/50 p-4"
        >
          <div className="surface card-pad w-full max-w-md space-y-4">
            <div className="space-y-2">
              <p className="eyebrow">Confirmación requerida</p>
              <h3 id="titulo-confirmar-eliminacion" className="card-title">Confirmar eliminación</h3>
            </div>
            <p className="body-copy text-sm">
              ¿Deseas eliminar el registro{' '}
              <strong className="text-[var(--text-ink)]">“{confirmDeleteRecord.title}”</strong>? Esta acción actualizará la base de datos y las rutas públicas.
            </p>
            <div className="flex justify-end gap-3 border-t border-[var(--border-hairline)] pt-4">
              <button
                type="button"
                onClick={() => setConfirmDeleteRecord(null)}
                disabled={deleting}
                className="btn btn-secondary btn-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="btn btn-primary btn-sm text-[var(--status-error)]"
              >
                {deleting ? 'Eliminando…' : 'Sí, eliminar registro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
