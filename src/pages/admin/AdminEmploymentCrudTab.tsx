import { BriefcaseBusiness, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import type { EmploymentRecord, EmploymentRecordType, EmploymentSector, RecordVisibility } from '../../../shared/types';
import { sortRecordsById } from '../../../shared/employment';
import { useAuth } from '../../context/AuthContext';

const TYPES: EmploymentRecordType[] = ['Empleado', 'Independiente', 'Contratista', 'Cargo público', 'Emprendimiento', 'Otro'];
const SECTORS: EmploymentSector[] = ['Público', 'Privado', 'Comunitario', 'Sin clasificar'];
const TYPE_LABELS: Record<EmploymentRecordType, string> = {
  Empleado: 'Equipo interno',
  Independiente: 'Trabajo independiente',
  Contratista: 'Contratista',
  'Cargo público': 'Proyecto institucional',
  Emprendimiento: 'Emprendimiento',
  Otro: 'Otro',
};
const SECTOR_LABELS: Record<EmploymentSector, string> = {
  Público: 'Público',
  Privado: 'Privado',
  Comunitario: 'Social',
  'Sin clasificar': 'Sin clasificar',
};
const EMPTY = {
  type: 'Empleado' as EmploymentRecordType,
  sector: 'Sin clasificar' as EmploymentSector,
  title: '',
  organization: '',
  chronology_start: '',
  chronology_end: '',
  status: 'Finalizado',
  detail: '',
  visibility: 'publica' as RecordVisibility,
  sort_order: '10',
};

export function AdminEmploymentCrudTab() {
  const { authFetch } = useAuth();
  const formId = useId();
  const [records, setRecords] = useState<EmploymentRecord[]>([]);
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
      const response = await authFetch('/api/admin/employment-records');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudieron cargar los registros de experiencia.');
      setRecords(sortRecordsById(data.records || []));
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
      const response = await authFetch(editingId ? `/api/admin/employment-records/${editingId}` : '/api/admin/employment-records', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, sort_order: Number(form.sort_order) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el registro de experiencia.');
      setMessage(editingId ? 'Registro de experiencia actualizado en Google Sheets.' : 'Registro de experiencia guardado en Google Sheets.');
      setForm({ ...EMPTY, sort_order: String((records.at(-1)?.sort_order || 0) + 10) });
      setEditingId(null);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error guardando el registro de experiencia.');
    } finally {
      setSaving(false);
    }
  };

  const edit = (record: EmploymentRecord) => {
    setEditingId(record.id);
    setForm({
      type: record.type,
      sector: record.sector,
      title: record.title,
      organization: record.organization,
      chronology_start: record.chronology_start,
      chronology_end: record.chronology_end,
      status: record.status,
      detail: record.detail,
      visibility: record.visibility,
      sort_order: String(record.sort_order),
    });
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (record: EmploymentRecord) => {
    if (!window.confirm(`¿Eliminar “${record.title}” de Experiencia?`)) return;
    setError('');
    setMessage('');
    try {
      const response = await authFetch(`/api/admin/employment-records/${record.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo eliminar el registro.');
      setMessage('Registro eliminado de Google Sheets.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error eliminando el registro de experiencia.');
    }
  };

  const field = (name: keyof typeof EMPTY, label: string, type = 'text') => (
    <div className="space-y-1.5">
      <label htmlFor={`${formId}-${name}`} className="field-label">{label}</label>
      <input
        id={`${formId}-${name}`}
        type={type}
        value={form[name]}
        onChange={(event) => setForm({ ...form, [name]: event.target.value })}
        className={type === 'number' ? 'input font-mono-tabular' : 'input'}
      />
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Google Sheets · Experiencia</p>
          <p className="body-copy text-sm">
            Administra casos, experiencia técnica y servicios prestados a clientes. Los cambios se sincronizan con la hoja “Experiencia”.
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
          <p className="eyebrow">{editingId ? 'Editando registro' : 'Nuevo registro'}</p>
          <h2 className="card-title">{editingId ? 'Editar registro de experiencia' : 'Nuevo registro de experiencia'}</h2>
          <div className="rule-gold" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={`${formId}-type`} className="field-label">Tipo de experiencia</label>
            <select
              id={`${formId}-type`}
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value as EmploymentRecordType })}
              className="select"
            >
              {TYPES.map((type) => <option key={type} value={type}>{TYPE_LABELS[type]}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${formId}-sector`} className="field-label">Sector</label>
            <select
              id={`${formId}-sector`}
              value={form.sector}
              onChange={(event) => setForm({ ...form, sector: event.target.value as EmploymentSector })}
              className="select"
            >
              {SECTORS.map((sector) => <option key={sector} value={sector}>{SECTOR_LABELS[sector]}</option>)}
            </select>
          </div>
          {field('title', 'Caso o actividad')}
          {field('organization', 'Cliente, entidad u organización')}
          {field('chronology_start', 'Inicio (fecha o periodo)')}
          {field('chronology_end', 'Finalización (fecha o periodo)')}
          {field('status', 'Estado')}
          {field('sort_order', 'Orden de visualización', 'number')}
          <div className="space-y-1.5">
            <label htmlFor={`${formId}-visibility`} className="field-label">Visibilidad</label>
            <select
              id={`${formId}-visibility`}
              value={form.visibility}
              onChange={(event) => setForm({ ...form, visibility: event.target.value as RecordVisibility })}
              className="select"
            >
              <option value="publica">Pública</option>
              <option value="privada">Privada</option>
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor={`${formId}-detail`} className="field-label">Detalles</label>
            <textarea
              id={`${formId}-detail`}
              required
              minLength={5}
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
            {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear registro'}
          </button>
        </div>
      </form>

      <section className="space-y-4" aria-labelledby="employment-records-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <h2 id="employment-records-title" className="card-title">Registros almacenados</h2>
          <span className="badge">{records.length}</span>
        </div>

        {loading ? (
          <div className="notice flex items-center gap-3" role="status">
            <RefreshCw className="size-4 animate-spin text-[var(--accent-gold)]" aria-hidden="true" />
            Cargando registros de Google Sheets…
          </div>
        ) : records.length === 0 ? (
          <div className="surface-soft card-pad space-y-2">
            <p className="card-title text-xl">Sin registros de experiencia</p>
            <p className="body-copy text-sm">Aún no hay registros de experiencia en la hoja.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {records.map((record) => (
              <li key={record.id} className="surface-soft card-pad flex flex-col gap-4 sm:flex-row sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge font-mono-tabular">#{record.id}</span>
                    <span className="badge">{TYPE_LABELS[record.type]}</span>
                    <span className="badge">Sector {SECTOR_LABELS[record.sector]}</span>
                    <span className="badge">{record.status}</span>
                    <span className="badge">{record.visibility === 'publica' ? 'Pública' : 'Privada'}</span>
                    <span className="badge font-mono-tabular">Orden {record.sort_order}</span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text-ink)]">{record.title}</h3>
                  <p className="body-copy text-sm">
                    <BriefcaseBusiness className="mr-1 inline size-3.5 align-[-2px] text-[var(--accent-gold)]" aria-hidden="true" />
                    {record.organization} {[record.chronology_start, record.chronology_end].filter(Boolean).join(' – ')}
                  </p>
                  <p className="body-copy text-sm">{record.detail}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => edit(record)}
                    aria-label={`Editar registro de experiencia "${record.title}"`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(record)}
                    aria-label={`Eliminar registro de experiencia "${record.title}"`}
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
