import { ArrowUpRight, Database, Eye, EyeOff, Clock3 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { PoliticalRecord, SheetsStatusInfo, SiteSettings } from '../../../shared/types';
import { useAuth } from '../../context/AuthContext';

interface Props {
  records: PoliticalRecord[];
  sheetsStatus: SheetsStatusInfo | null;
  settings: SiteSettings;
  onSettingsSaved: (next: SiteSettings) => Promise<void>;
}

const DEFAULT_SOCIAL_LINKS = [
  'Facebook',
  'Instagram',
  'X',
  'TikTok',
  'Threads',
  'YouTube',
  'WhatsApp',
].map((network) => ({
  id: `social-${network.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  network,
  label: 'Perfil oficial',
  url: '',
  enabled: false,
}));

function withDefaultSocialLinks(links: SiteSettings['socialLinks']): SiteSettings['socialLinks'] {
  const defaults = DEFAULT_SOCIAL_LINKS.map((item) => {
    const saved = links.find((link) => link.network.toLowerCase() === item.network.toLowerCase());
    return saved ? { ...item, ...saved, enabled: Boolean(saved.url.trim()) } : item;
  });
  const custom = links.filter(
    (link) => !link.network.toLowerCase().includes('messenger') &&
      !DEFAULT_SOCIAL_LINKS.some((item) => item.network.toLowerCase() === link.network.toLowerCase())
  ).map((link) => ({ ...link, enabled: Boolean(link.url.trim()) }));
  return [...defaults, ...custom];
}

export function AdminOverviewTab({ records, sheetsStatus, settings, onSettingsSaved }: Props) {
  const { authFetch } = useAuth();
  const [form, setForm] = useState<SiteSettings>(() => ({
    ...settings,
    socialLinks: withDefaultSocialLinks(settings.socialLinks),
  }));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setForm({ ...settings, socialLinks: withDefaultSocialLinks(settings.socialLinks) });
  }, [settings]);

  const publicCount = records.filter((r) => r.visibility === 'publica').length;
  const privateCount = records.filter((r) => r.visibility === 'privada').length;
  const pendingCount = records.filter((r) =>
    r.status.toLowerCase().includes('pendiente')
  ).length;

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstErr = data.fields ? Object.values(data.fields)[0] : data.error;
        setFeedback({ type: 'error', text: String(firstErr || 'No se pudo guardar.') });
        return;
      }
      await onSettingsSaved(data.settings as SiteSettings);
      setFeedback({
        type: data.sheetsWarning ? 'error' : 'success',
        text: data.sheetsWarning
          ? `La configuración quedó guardada localmente, pero Google Sheets no se actualizó: ${String(data.sheetsWarning)}`
          : 'Configuración guardada y redes sincronizadas con Google Sheets.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar la configuración.' });
    } finally {
      setSaving(false);
    }
  };

  const metrics = [
    { label: 'Registros públicos', value: String(publicCount), icon: Eye },
    { label: 'Registros privados', value: String(privateCount), icon: EyeOff },
    { label: 'Pendientes de confirmar', value: String(pendingCount), icon: Clock3 },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Resumen ejecutivo</p>
          <p className="body-copy text-sm">
            Cifras calculadas sobre los registros reales y configuración editable del sitio público.
          </p>
        </div>
        <Link to="/dashboard/configuracion?seccion=business" className="text-link inline-flex items-center gap-1.5 text-sm">
          Configuración avanzada
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </header>

      <section aria-labelledby="overview-metrics" className="space-y-4">
        <h2 id="overview-metrics" className="stat-label">Indicadores del archivo</h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="surface-soft card-pad space-y-3">
              <div className="flex items-center justify-between gap-3">
                <dt className="stat-label">{label}</dt>
                <Icon className="size-4 text-[var(--accent-gold)]" aria-hidden="true" />
              </div>
              <dd className="stat-value font-mono-tabular">{value}</dd>
            </div>
          ))}
          <div className="surface-soft card-pad space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="stat-label">Origen de datos</p>
              <Database className="size-4 text-[var(--accent-gold)]" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[var(--text-ink)]">
              {sheetsStatus?.source === 'google-sheets' ? 'Google Sheets activo' : 'Almacenamiento local'}
            </p>
            <p className="body-copy text-xs">
              {sheetsStatus?.lastSyncAt
                ? `Última sincronización: ${new Date(sheetsStatus.lastSyncAt).toLocaleString('es-CO')}`
                : sheetsStatus?.cacheBehavior || 'Sincronización bajo demanda desde el panel.'}
            </p>
          </div>
        </dl>
      </section>

      <form onSubmit={handleSaveSettings} className="surface card-pad space-y-6">
        <header className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
          <p className="eyebrow">Canales y medios</p>
          <h2 className="card-title">Configuración de proyectos web, redes e imagen de marca</h2>
          <p className="body-copy text-sm">
            Los cambios se reflejan en Inicio, Proceso, Proyectos web y el pie de página público.
          </p>
          <div className="rule-gold" aria-hidden="true" />
        </header>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`notice ${feedback.type === 'error' ? 'notice-error' : 'notice-success'}`}
          >
            {feedback.text}
          </div>
        )}

        <section className="space-y-3" aria-labelledby="overview-social">
          <h3 id="overview-social" className="card-title text-xl">Enlaces editables a redes sociales</h3>
          <p className="body-copy text-xs">
            Solo se publican los enlaces con una URL válida; el campo queda listo para completar los demás.
          </p>
          <div className="space-y-3">
            {form.socialLinks.map((link, idx) => (
              <div
                key={link.id}
                className="surface-soft grid grid-cols-1 items-center gap-3 p-3 md:grid-cols-12"
              >
                <div className="md:col-span-3">
                  <label htmlFor={`social-url-${link.id}`} className="field-label mb-0">
                    {link.network}
                  </label>
                </div>
                <div className="md:col-span-9">
                  <input
                    id={`social-url-${link.id}`}
                    type="url"
                    value={link.url}
                    onChange={(e) => {
                      const next = form.socialLinks.slice();
                      next[idx] = { ...link, url: e.target.value, enabled: Boolean(e.target.value.trim()) };
                      setForm({ ...form, socialLinks: next });
                    }}
                    placeholder={link.network === 'WhatsApp' ? 'https://wa.me/573...' : 'https://...'}
                    className="input font-mono-tabular"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-5" aria-labelledby="overview-photo">
          <h3 id="overview-photo" className="card-title text-xl">Imagen autorizada de la agencia</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="auth-photo-url" className="field-label">
                URL de imagen autorizada (opcional)
              </label>
              <input
                id="auth-photo-url"
                type="text"
                value={form.authorizedPhotoUrl}
                onChange={(e) => setForm({ ...form, authorizedPhotoUrl: e.target.value })}
                placeholder="https://… o /profile-photo.png"
                className="input"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auth-photo-caption" className="field-label">
                Pie de imagen o leyenda
              </label>
              <input
                id="auth-photo-caption"
                type="text"
                value={form.authorizedPhotoCaption}
                onChange={(e) => setForm({ ...form, authorizedPhotoCaption: e.target.value })}
                className="input"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end border-t border-[var(--border-hairline)] pt-5">
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
            {saving ? 'Guardando…' : 'Guardar configuración'}
          </button>
        </div>
      </form>
    </div>
  );
}
