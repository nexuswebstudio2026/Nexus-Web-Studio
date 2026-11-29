import { Bot, Plus, Save, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import type { AiAgentProfile } from '../../../shared/types';
import { useAuth } from '../../context/AuthContext';

type AgentForm = Pick<AiAgentProfile, 'name' | 'description' | 'instructions' | 'trainingMaterial'>;

const EMPTY_FORM: AgentForm = { name: '', description: '', instructions: '', trainingMaterial: '' };

function toForm(agent: AiAgentProfile): AgentForm {
  return {
    name: agent.name,
    description: agent.description,
    instructions: agent.instructions,
    trainingMaterial: agent.trainingMaterial,
  };
}

export function AdminCustomAgentsTab() {
  const { authFetch } = useAuth();
  const formId = useId();
  const [agents, setAgents] = useState<AiAgentProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<AgentForm>(EMPTY_FORM);
  const [openAiAvailable, setOpenAiAvailable] = useState(false);
  const [providerModel, setProviderModel] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [task, setTask] = useState('');
  const [consentToSend, setConsentToSend] = useState(false);
  const [answer, setAnswer] = useState('');
  const [answerModel, setAnswerModel] = useState('');
  const [proposalId, setProposalId] = useState('');
  const [proposalPatch, setProposalPatch] = useState('');
  const [approveChanges, setApproveChanges] = useState(false);
  const [applyingChanges, setApplyingChanges] = useState(false);
  const isCodeAgent = selectedId === 'agent-fullstack-developer';

  const loadAgents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await authFetch('/api/admin/ai/agents');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudieron cargar los agentes.');
      const loaded = (data.agents || []) as AiAgentProfile[];
      setAgents(loaded);
      setOpenAiAvailable(Boolean(data.openAiAvailable));
      setProviderModel(typeof data.model === 'string' ? data.model : '');
      if (loaded.length) {
        const selected = loaded.find((agent) => agent.id === selectedId) || loaded[0];
        setSelectedId(selected.id);
        setForm(toForm(selected));
      } else {
        setSelectedId(null);
        setForm(EMPTY_FORM);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error cargando agentes.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, selectedId]);

  useEffect(() => { void loadAgents(); }, [loadAgents]);

  const selectAgent = (agent: AiAgentProfile) => {
    setSelectedId(agent.id);
    setForm(toForm(agent));
    setTask('');
    setConsentToSend(false);
    setAnswer('');
    setProposalId('');
    setProposalPatch('');
    setApproveChanges(false);
    setError('');
    setFeedback('');
  };

  const startNewAgent = () => {
    setSelectedId(null);
    setForm(EMPTY_FORM);
    setTask('');
    setConsentToSend(false);
    setAnswer('');
    setProposalId('');
    setProposalPatch('');
    setApproveChanges(false);
    setError('');
    setFeedback('');
  };

  const saveAgent = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const response = await authFetch(selectedId ? `/api/admin/ai/agents/${selectedId}` : '/api/admin/ai/agents', {
        method: selectedId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el agente.');
      const saved = data.agent as AiAgentProfile;
      setAgents((current) => selectedId
        ? current.map((agent) => agent.id === saved.id ? saved : agent)
        : [saved, ...current]);
      setSelectedId(saved.id);
      setForm(toForm(saved));
      setFeedback(selectedId ? 'Instrucciones y material de entrenamiento guardados.' : 'Agente creado y guardado en este servidor.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error guardando el agente.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAgent = async () => {
    if (!selectedId || !window.confirm(`¿Eliminar el agente “${form.name}” y su material de entrenamiento?`)) return;
    setError('');
    setFeedback('');
    try {
      const response = await authFetch(`/api/admin/ai/agents/${selectedId}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo eliminar el agente.');
      const remaining = agents.filter((agent) => agent.id !== selectedId);
      setAgents(remaining);
      if (remaining.length) selectAgent(remaining[0]);
      else startNewAgent();
      setFeedback('Agente eliminado del almacenamiento local.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error eliminando el agente.');
    }
  };

  const runAgent = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setFeedback('');
    setAnswer('');
    setProposalId('');
    setProposalPatch('');
    setApproveChanges(false);
    if (!selectedId) {
      setError('Guarda el agente antes de probarlo.');
      return;
    }
    if (!consentToSend) {
      setError(isCodeAgent
        ? 'Confirma que autorizas el envío de la solicitud, el material guardado y los archivos de código permitidos a OpenAI.'
        : 'Confirma que autorizas el envío de la solicitud y del material guardado a OpenAI.');
      return;
    }
    setRunning(true);
    try {
      const response = await authFetch(`/api/admin/ai/agents/${selectedId}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo generar una respuesta.');
      setAnswer(data.text || 'El agente no devolvió contenido.');
      setAnswerModel(data.model || '');
      setProposalId(typeof data.proposalId === 'string' ? data.proposalId : '');
      setProposalPatch(typeof data.proposalPatch === 'string' ? data.proposalPatch : '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Error al comunicarse con OpenAI.');
    } finally {
      setRunning(false);
      setConsentToSend(false);
    }
  };

  const applyProposal = async () => {
    if (!selectedId || !proposalId || !approveChanges) return;
    setApplyingChanges(true);
    setError('');
    setFeedback('');
    try {
      const response = await authFetch(`/api/admin/ai/agents/${selectedId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo aplicar el diff.');
      const files = Array.isArray(data.files) ? data.files.join(', ') : '';
      setFeedback(`Diff aplicado al código local${files ? `: ${files}` : ''}. Revisa los cambios y reinicia el servidor si modifican el backend.`);
      setProposalId('');
      setProposalPatch('');
      setApproveChanges(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo aplicar el diff.');
    } finally {
      setApplyingChanges(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
        <div className="space-y-2">
          <p className="eyebrow">Perfiles personalizados</p>
          <h2 className="card-title">Agentes personalizados</h2>
          <p className="body-copy text-sm">
            Crea perfiles, guarda instrucciones y agrega material de referencia para cada agente.
          </p>
        </div>
        <button type="button" onClick={startNewAgent} className="btn btn-primary btn-sm">
          <Plus className="size-4 shrink-0" aria-hidden="true" />
          Nuevo agente
        </button>
      </header>

      <div className="notice space-y-1">
        <p className="field-label">Qué significa “entrenar” aquí</p>
        <p className="body-copy text-sm leading-relaxed">
          Guardar instrucciones y referencias que se adjuntan a cada consulta; no cambia los pesos del modelo ni realiza ajuste fino. Los agentes generan borradores y análisis, pero no publican en las redes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="space-y-3" aria-label="Lista de agentes">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-2">
            <p className="stat-label">Agentes de la agencia</p>
            <span className="badge">{agents.length}</span>
          </div>
          {loading ? (
            <div className="notice flex items-center gap-3" role="status">
              <Bot className="size-4 animate-pulse text-[var(--accent-gold)]" aria-hidden="true" />
              Cargando agentes…
            </div>
          ) : agents.length === 0 ? (
            <div className="surface-soft card-pad space-y-2">
              <p className="card-title text-xl">Sin agentes</p>
              <p className="body-copy text-sm">Crea tu primer agente para comenzar.</p>
            </div>
          ) : agents.map((agent) => {
            const isSelected = selectedId === agent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => selectAgent(agent)}
                aria-pressed={isSelected}
                className={`surface card-pad w-full space-y-2 text-left transition-colors ${isSelected ? 'border-[var(--accent-gold)]' : ''}`}
              >
                <span className="flex size-8 items-center justify-center rounded-[var(--radius-card)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                  <Bot className="size-4" aria-hidden="true" />
                </span>
                <span className="block text-sm font-semibold text-[var(--text-ink)]">{agent.name}</span>
                <span className="body-copy block line-clamp-2 text-xs">{agent.description}</span>
              </button>
            );
          })}
        </aside>

        <div className="min-w-0 space-y-5">
          <form onSubmit={saveAgent} className="surface card-pad space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
              <div className="space-y-2">
                <p className="eyebrow">{selectedId ? 'Editando agente' : 'Nuevo agente'}</p>
                <h3 className="card-title">{selectedId ? 'Configurar y entrenar' : 'Crear agente'}</h3>
                <p className="body-copy text-xs">La configuración se guarda localmente en el servidor.</p>
              </div>
              {selectedId && (
                <button
                  type="button"
                  onClick={() => void deleteAgent()}
                  aria-label={`Eliminar agente ${form.name}`}
                  className="btn btn-secondary btn-sm text-[var(--status-error)]"
                >
                  <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                  Eliminar
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${formId}-name`} className="field-label">Nombre del agente</label>
              <input
                id={`${formId}-name`}
                required
                minLength={3}
                maxLength={100}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Ej. Estratega de Redes y Marketing Digital"
                className="input"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor={`${formId}-description`} className="field-label">Funciones principales</label>
              <textarea
                id={`${formId}-description`}
                required
                minLength={5}
                maxLength={500}
                rows={2}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Qué tareas debe ayudar a realizar"
                className="textarea"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor={`${formId}-instructions`} className="field-label">Instrucciones del agente</label>
              <textarea
                id={`${formId}-instructions`}
                required
                minLength={30}
                maxLength={8000}
                rows={8}
                value={form.instructions}
                onChange={(event) => setForm({ ...form, instructions: event.target.value })}
                placeholder="Define el rol, el tono, las tareas permitidas y los límites"
                className="textarea"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor={`${formId}-training`} className="field-label">Material para entrenar (referencias aprobadas)</label>
              <textarea
                id={`${formId}-training`}
                maxLength={24000}
                rows={7}
                value={form.trainingMaterial}
                onChange={(event) => setForm({ ...form, trainingMaterial: event.target.value })}
                placeholder="Pega pautas de marca, información confirmada, servicios, enlaces y ejemplos aprobados. No agregues contraseñas ni datos sensibles."
                className="textarea"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
              <span className={openAiAvailable
                ? 'badge text-[var(--status-success)]'
                : 'badge text-[var(--status-warning)]'}>
                {openAiAvailable
                  ? `OpenAI configurado${providerModel ? ` · ${providerModel}` : ''}`
                  : 'Falta configurar OPENAI_API_KEY para generar respuestas'}
              </span>
              <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                <Save className="size-4 shrink-0" aria-hidden="true" />
                {saving ? 'Guardando…' : selectedId ? 'Guardar y entrenar' : 'Crear agente'}
              </button>
            </div>
          </form>

          {selectedId && (
            <form onSubmit={runAgent} className="surface card-pad space-y-4">
              <div className="space-y-2">
                <p className="eyebrow">Prueba controlada</p>
                <h3 className="card-title">Probar agente</h3>
                <p className="body-copy text-xs">
                  La respuesta se genera con OpenAI y queda para revisión; no se publica automáticamente.
                </p>
              </div>
              <div className="notice space-y-3">
                <label className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-ink)]">
                  <input
                    type="checkbox"
                    checked={consentToSend}
                    onChange={(event) => setConsentToSend(event.target.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--brand-primary)]"
                  />
                  <span>
                    <strong className="block">Antes de generar, autoriza el envío a OpenAI.</strong>{' '}
                    {isCodeAgent
                      ? 'Se compartirán tu solicitud, el material guardado y los archivos de código permitidos del sitio; se excluyen .env, secretos y datos locales.'
                      : 'Se compartirán tu solicitud y el material de referencia guardado.'}{' '}
                    No incluyas contraseñas ni datos confidenciales.
                  </span>
                </label>
                {!consentToSend && (
                  <p className="body-copy ml-6 text-xs">Marca esta casilla para habilitar “Generar respuesta”.</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label htmlFor={`${formId}-task`} className="field-label">¿Qué tarea quieres pedirle?</label>
                <textarea
                  id={`${formId}-task`}
                  required
                  minLength={3}
                  maxLength={6000}
                  rows={3}
                  value={task}
                  onChange={(event) => setTask(event.target.value)}
                  placeholder="Ej. Propón un calendario informativo de publicaciones para esta semana con los datos aprobados."
                  className="textarea"
                />
              </div>
              <div className="flex justify-end border-t border-[var(--border-hairline)] pt-4">
                <button
                  type="submit"
                  disabled={running || !openAiAvailable || !consentToSend || task.trim().length < 3}
                  className="btn btn-primary btn-sm"
                >
                  <Send className="size-4 shrink-0" aria-hidden="true" />
                  {running ? 'Generando…' : 'Generar respuesta'}
                </button>
              </div>

              {answer && (
                <section aria-live="polite" className="surface-soft card-pad space-y-2">
                  <p className="field-label">Borrador generado{answerModel ? ` · ${answerModel}` : ''}</p>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-ink)]">{answer}</div>
                </section>
              )}

              {proposalId && proposalPatch && (
                <section className="notice space-y-3">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-[var(--text-ink)]">Cambios de código propuestos</h4>
                      <p className="body-copy text-sm">
                        Revisa el diff. Solo se aplicarán archivos de código permitidos; no se despliega ni publica el sitio.
                      </p>
                    </div>
                  </div>
                  <details>
                    <summary className="text-link cursor-pointer text-sm">Ver diff completo</summary>
                    <pre className="surface-soft mt-2 max-h-80 overflow-auto p-3 font-mono-tabular text-xs leading-relaxed text-[var(--text-ink)]">
                      {proposalPatch}
                    </pre>
                  </details>
                  <label className="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-ink)]">
                    <input
                      type="checkbox"
                      checked={approveChanges}
                      onChange={(event) => setApproveChanges(event.target.checked)}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--brand-primary)]"
                    />
                    <span>He revisado este diff y autorizo aplicarlo al código local.</span>
                  </label>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void applyProposal()}
                      disabled={!approveChanges || applyingChanges}
                      className="btn btn-primary btn-sm"
                    >
                      {applyingChanges ? 'Aplicando…' : 'Aprobar y aplicar cambios'}
                    </button>
                  </div>
                </section>
              )}
            </form>
          )}

          {error && <div className="notice notice-error" role="alert">{error}</div>}
          {feedback && <div className="notice notice-success" role="status">{feedback}</div>}
        </div>
      </div>
    </div>
  );
}
