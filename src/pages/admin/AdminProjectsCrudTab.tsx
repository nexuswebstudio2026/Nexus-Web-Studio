import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import type { ProjectRecord, ProjectRecordType, RecordVisibility } from '../../../shared/types';
import { sortProjectRecords } from '../../../shared/projects';
import { useAuth } from '../../context/AuthContext';

const TYPES: ProjectRecordType[] = [
  'Sitio web', 'Webapp', 'Integración', 'Auditoría', 'Mantenimiento', 'Otro',
];
const TYPE_LABELS: Record<string, string> = {
  'Sitio web': 'Sitio web',
  Webapp: 'Webapp a medida',
  Integración: 'Integración',
  Auditoría: 'Auditoría',
  Mantenimiento: 'Mantenimiento',
  'Nexus Web Studio': 'Nexus Web Studio',
  Otro: 'Otro',
};
const typeLabel = (type: ProjectRecordType) => TYPE_LABELS[type] ?? 'Proyecto web';
const EMPTY = {
  type: 'Sitio web' as ProjectRecordType,
  title: '',
  organization: '',
  chronology_start: '',
  chronology_end: '',
  status: 'En curso',
  detail: '',
  url: '',
  visibility: 'publica' as RecordVisibility,
  sort_order: '10',
};

export function AdminProjectsCrudTab() {
  const { authFetch } = useAuth();
  const formId = useId();
  const [records, setRecords] = useState<ProjectRecord[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await authFetch('/api/admin/project-records');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudieron cargar los proyectos.');
      setRecords(sortProjectRecords(data.records || []));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error consultando Google Sheets.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => { void load(); }, [load]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await authFetch(editingId ? `/api/admin/project-records/${editingId}` : '/api/admin/project-records', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, sort_order: Number(form.sort_order) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el proyecto.');
      setMessage(editingId ? 'Proyecto actualizado en Google Sheets.' : 'Proyecto añadido a Google Sheets.');
      setForm({ ...EMPTY, sort_order: String((records.reduce((max, record) => Math.max(max, record.sort_order), 0) || 0) + 10) });
      setEditingId(null);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error guardando el proyecto.');
    } finally {
      setSaving(false);
    }
  };

  const edit = (record: ProjectRecord) => {
    setEditingId(record.id);
    setForm({
      type: record.type,
      title: record.title,
      organization: record.organization,
      chronology_start: record.chronology_start,
      chronology_end: record.chronology_end,
      status: record.status,
      detail: record.detail,
      url: record.url,
      visibility: record.visibility,
      sort_order: String(record.sort_order),
    });
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (record: ProjectRecord) => {
    if (!window.confirm(`¿Eliminar “${record.title}” de Proyectos?`)) return;
    setError('');
    setMessage('');
    try {
      const response = await authFetch(`/api/admin/project-records/${record.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo eliminar el proyecto.');
      setMessage('Proyecto eliminado de Google Sheets.');
      if (editingId === record.id) {
        setEditingId(null);
        setForm(EMPTY);
      }
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error eliminando el proyecto.');
    }
  };

  const fieldId = (name: string) => `${formId}-${name}`;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Google Sheets · Proyectos web</p>
          <p className="body-copy text-sm">
            Crea proyectos web y consulta los ya registrados. Los cambios se guardan directamente en la hoja “Proyectos” de Google Sheets.
          </p>
        </div>
        <button type="button" onClick={() => void load()} className="btn btn-secondary btn-sm shrink-0">
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Actualizar
        </button>
      </header>

      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {message && <div className="notice notice-success" role="status">{message}</div>}

      <form onSubmit={submit} className="surface card-pad space-y-6">
        <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
          <p className="eyebrow">{editingId ? 'Editando proyecto web' : 'Nuevo proyecto web'}</p>
          <h2 className="card-title">{editingId ? 'Editar proyecto web' : 'Crear proyecto web'}</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={fieldId('type')} className="field-label">Tipo de proyecto</label>
            <select
              id={fieldId('type')}
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value as ProjectRecordType })}
              className="select"
            >
              {TYPES.map((type) => <option key={type} value={type}>{TYPE_LABELS[type]}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('title')} className="field-label">Título</label>
            <input
              id={fieldId('title')}
              required
              minLength={2}
              maxLength={180}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className="input"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('organization')} className="field-label">Cliente u organización</label>
            <input
              id={fieldId('organization')}
              value={form.organization}
              onChange={(event) => setForm({ ...form, organization: event.target.value })}
              className="input"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor={fieldId('url')} className="field-label">URL del proyecto</label>
            <input
              id={fieldId('url')}
              type="url"
              maxLength={500}
              placeholder="https://ejemplo.com"
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              className="input"
            />
            <p className="body-copy text-xs">Enlace público mostrado en la ficha del proyecto. Solo http o https.</p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('chronology_start')} className="field-label">Cronología de inicio</label>
            <input
              id={fieldId('chronology_start')}
              value={form.chronology_start}
              onChange={(event) => setForm({ ...form, chronology_start: event.target.value })}
              className="input"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('chronology_end')} className="field-label">Cronología final</label>
            <input
              id={fieldId('chronology_end')}
              value={form.chronology_end}
              onChange={(event) => setForm({ ...form, chronology_end: event.target.value })}
              className="input"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('status')} className="field-label">Estado</label>
            <input
              id={fieldId('status')}
              required
              maxLength={100}
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value })}
              className="input"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('sort_order')} className="field-label">Orden de visualización</label>
            <input
              id={fieldId('sort_order')}
              required
              type="number"
              min="0"
              max="9999"
              value={form.sort_order}
              onChange={(event) => setForm({ ...form, sort_order: event.target.value })}
              className="input font-mono-tabular"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={fieldId('visibility')} className="field-label">Visibilidad</label>
            <select
              id={fieldId('visibility')}
              value={form.visibility}
              onChange={(event) => setForm({ ...form, visibility: event.target.value as RecordVisibility })}
              className="select"
            >
              <option value="publica">Pública</option>
              <option value="privada">Privada</option>
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor={fieldId('detail')} className="field-label">Detalles</label>
            <textarea
              id={fieldId('detail')}
              required
              minLength={5}
              maxLength={2500}
              rows={4}
              value={form.detail}
              onChange={(event) => setForm({ ...form, detail: event.target.value })}
              className="textarea"
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border-hairline)] pt-5">
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm(EMPTY); }}
              className="btn btn-ghost btn-sm"
            >
              Cancelar
            </button>
          )}
          <button disabled={saving} className="btn btn-primary btn-sm">
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear proyecto web'}
          </button>
        </div>
      </form>

      <section className="space-y-4" aria-labelledby="projects-records-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <h2 id="projects-records-title" className="card-title">Proyectos web registrados en Google Sheets</h2>
          <span className="badge">{records.length}</span>
        </div>

        {loading ? (
          <div className="notice flex items-center gap-3" role="status">
            <RefreshCw className="size-4 animate-spin text-[var(--accent-gold)]" aria-hidden="true" />
            Cargando registros de Google Sheets…
          </div>
        ) : records.length === 0 ? (
          <div className="surface-soft card-pad space-y-2">
            <p className="card-title text-xl">Sin proyectos registrados</p>
            <p className="body-copy text-sm">Aún no hay proyectos registrados en la hoja.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {records.map((record) => (
              <li key={record.id} className="surface-soft card-pad flex flex-col gap-4 sm:flex-row sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge font-mono-tabular">#{record.id}</span>
                    <span className="badge">{typeLabel(record.type)}</span>
                    <span className="badge">{record.status}</span>
                    <span className="badge">{record.visibility === 'publica' ? 'Pública' : 'Privada'}</span>
                    <span className="badge font-mono-tabular">Orden {record.sort_order}</span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text-ink)]">{record.title}</h3>
                  <p className="body-copy text-sm">
                    {[record.organization, record.chronology_start, record.chronology_end].filter(Boolean).join(' · ')}
                  </p>
                  {record.url && (
                    <a
                      href={record.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link inline-flex text-sm font-medium"
                    >
                      {record.url}
                    </a>
                  )}
                  <p className="body-copy text-sm">{record.detail}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => edit(record)}
                    aria-label={`Editar proyecto "${record.title}"`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(record)}
                    aria-label={`Eliminar proyecto "${record.title}"`}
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
  );
}
