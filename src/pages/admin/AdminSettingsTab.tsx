import { Building2, ImagePlus, Save, UserRound } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type { BusinessSettings, ProfileSettings } from '../../../shared/types';
import { useAuth } from '../../context/AuthContext';
import { useBusinessBrand } from '../../context/BusinessBrand';

export type SettingsSection = 'business' | 'profile';
type SettingName = keyof BusinessSettings | keyof ProfileSettings;
type SettingsValues = Partial<Record<SettingName, string>>;

interface AdminSettingsTabProps {
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  onProfileSaved: (profile: ProfileSettings) => void;
}

interface SettingField {
  name: SettingName;
  label: string;
  type?: 'email' | 'tel' | 'url' | 'textarea';
  autoComplete?: string;
  readOnly?: boolean;
  maxLength?: number;
}

const sections: Record<SettingsSection, {
  title: string;
  icon: typeof Building2;
  image: 'logo' | 'photo';
  imageLabel: string;
  groups: { title: string; fields: SettingField[] }[];
}> = {
  business: {
    title: 'Configuración de la agencia',
    icon: Building2,
    image: 'logo',
    imageLabel: 'Logo de la agencia',
    groups: [
      {
        title: 'Información general',
        fields: [
          { name: 'name', label: 'Nombre comercial', autoComplete: 'organization', maxLength: 180 },
          { name: 'legalName', label: 'Nombre tal como figura en el Registro Único Tributario (RUT)', maxLength: 180 },
          { name: 'nit', label: 'NIT', maxLength: 40 },
          { name: 'slogan', label: 'Eslogan', maxLength: 250 },
          { name: 'description', label: 'Descripción de la agencia', type: 'textarea', maxLength: 4000 },
        ],
      },
      {
        title: 'Contacto y ubicación',
        fields: [
          { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email', maxLength: 254 },
          { name: 'phone', label: 'Teléfono', type: 'tel', autoComplete: 'tel', maxLength: 60 },
          { name: 'website', label: 'Sitio web', type: 'url', autoComplete: 'url', maxLength: 1000 },
          { name: 'address', label: 'Dirección', autoComplete: 'street-address', maxLength: 300 },
          { name: 'city', label: 'Ciudad o municipio', autoComplete: 'address-level2', maxLength: 120 },
          { name: 'region', label: 'Departamento o región', autoComplete: 'address-level1', maxLength: 120 },
          { name: 'country', label: 'País', autoComplete: 'country-name', maxLength: 120 },
          { name: 'postalCode', label: 'Código postal', autoComplete: 'postal-code', maxLength: 30 },
        ],
      },
    ],
  },
  profile: {
    title: 'Configuración del perfil',
    icon: UserRound,
    image: 'photo',
    imageLabel: 'Foto del administrador',
    groups: [
      {
        title: 'Datos del administrador',
        fields: [
          { name: 'username', label: 'Usuario de acceso', readOnly: true },
          { name: 'fullName', label: 'Nombre completo', autoComplete: 'name', maxLength: 180 },
          { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email', maxLength: 254 },
          { name: 'phone', label: 'Teléfono', type: 'tel', autoComplete: 'tel', maxLength: 60 },
          { name: 'role', label: 'Cargo', autoComplete: 'organization-title', maxLength: 120 },
          { name: 'address', label: 'Dirección', autoComplete: 'street-address', maxLength: 300 },
          { name: 'bio', label: 'Información adicional', type: 'textarea', maxLength: 4000 },
        ],
      },
    ],
  },
};

const sectionKeys: SettingsSection[] = ['business', 'profile'];
const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const inputClass = 'input read-only:text-[var(--text-muted)]';

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });
}

export function AdminSettingsTab({ section, onSectionChange, onProfileSaved }: AdminSettingsTabProps) {
  const [openedSections, setOpenedSections] = useState<SettingsSection[]>([section]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  useEffect(() => {
    setOpenedSections((current) => current.includes(section) ? current : [...current, section]);
  }, [section]);

  const handleTabKeyDown = useCallback((event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % sectionKeys.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + sectionKeys.length) % sectionKeys.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = sectionKeys.length - 1;
    else return;

    event.preventDefault();
    onSectionChange(sectionKeys[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  }, [onSectionChange]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="eyebrow">Panel privado · Configuración</p>
        <p className="body-copy text-sm">
          La identidad de la agencia y el perfil de acceso se guardan de forma independiente en el servidor.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Secciones de configuración"
        className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-4"
      >
        {sectionKeys.map((key, index) => {
          const { title, icon: Icon } = sections[key];
          const isSelected = section === key;
          return (
            <button
              key={key}
              ref={(node) => { tabRefs.current[index] = node; }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${key}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${key}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSectionChange(key)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`chip ${isSelected ? 'chip-active' : ''}`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {title}
            </button>
          );
        })}
      </div>

      {openedSections.map((key) => (
        <div
          key={key}
          role="tabpanel"
          id={`${baseId}-panel-${key}`}
          aria-labelledby={`${baseId}-tab-${key}`}
          hidden={section !== key}
          tabIndex={0}
          className="focus:outline-none"
        >
          <SettingsForm section={key} onProfileSaved={key === 'profile' ? onProfileSaved : undefined} />
        </div>
      ))}
    </div>
  );
}

function SettingsForm({ section, onProfileSaved }: {
  section: SettingsSection;
  onProfileSaved?: (profile: ProfileSettings) => void;
}) {
  const { authFetch } = useAuth();
  const { updateBrand } = useBusinessBrand();
  const formId = useId();
  const imageInput = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<SettingsValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [readingImage, setReadingImage] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const settings = sections[section];
  const fields = settings.groups.flatMap((group) => group.fields);
  const endpoint = `/api/admin/settings/${section}`;
  const imageId = `${formId}-image`;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await authFetch(endpoint, { signal: controller.signal });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.settings) {
          throw new Error(data.error || 'No se pudo cargar la configuración.');
        }
        if (!controller.signal.aborted) setValues(data.settings);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar la configuración.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [authFetch, endpoint, attempt]);

  const editValue = (name: SettingName, value: string) => {
    setValues((current) => current && { ...current, [name]: value });
    setSaved(false);
  };

  const selectImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    setSaved(false);
    if (!acceptedImageTypes.includes(file.type)) {
      input.value = '';
      setError('Selecciona una imagen PNG, JPG, WebP o GIF.');
      return;
    }
    if (file.size > 1024 * 1024) {
      input.value = '';
      setError('La imagen debe pesar como máximo 1 MB.');
      return;
    }
    setReadingImage(true);
    try {
      editValue(settings.image, await readImage(file));
    } catch (err) {
      input.value = '';
      setError(err instanceof Error ? err.message : 'No se pudo leer la imagen.');
    } finally {
      setReadingImage(false);
    }
  };

  const removeImage = () => {
    if (imageInput.current) imageInput.current.value = '';
    setError(null);
    editValue(settings.image, '');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values || saving || readingImage) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    const body = Object.fromEntries(fields.filter((field) => !field.readOnly).map(({ name }) => [name, values[name] ?? '']));
    body[settings.image] = values[settings.image] ?? '';

    try {
      const response = await authFetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({})) as {
        settings?: BusinessSettings | ProfileSettings;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        throw new Error(data.error || 'No se pudieron guardar los cambios.');
      }
      setValues(data.settings);
      setSaved(true);
      if (section === 'business' && 'name' in data.settings && 'logo' in data.settings) {
        updateBrand({ name: data.settings.name ?? '', logo: data.settings.logo ?? '' });
      }
      if (onProfileSaved && 'username' in data.settings) onProfileSaved(data.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby={`${formId}-title`} className="surface card-pad space-y-6">
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
            <settings.icon className="size-5" aria-hidden="true" />
          </span>
          <h2 id={`${formId}-title`} className="card-title">{settings.title}</h2>
        </div>
        <div className="rule-gold" aria-hidden="true" />
      </div>

      {loading && (
        <div className="notice flex items-center gap-3" role="status">
          <span className="size-2 animate-pulse rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
          Cargando configuración…
        </div>
      )}

      {!loading && !values && error && (
        <div className="notice notice-error space-y-3">
          <p role="alert" className="text-sm font-semibold">{error}</p>
          <button type="button" onClick={() => setAttempt((current) => current + 1)} className="text-link text-sm">
            Reintentar carga
          </button>
        </div>
      )}

      {values && (
        <form onSubmit={save} className="space-y-6">
          <fieldset disabled={saving || readingImage} className="min-w-0 space-y-6">
            <div className="surface-soft flex flex-wrap items-center gap-4 p-4">
              <div className={`flex size-20 shrink-0 items-center justify-center overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${section === 'profile' ? 'rounded-full' : 'rounded-[var(--radius-card)]'}`}>
                {values[settings.image] ? (
                  <img src={values[settings.image]} alt={settings.imageLabel} className={section === 'profile' ? 'size-full object-cover' : 'size-full object-contain'} />
                ) : (
                  <ImagePlus className="size-6 text-[var(--text-muted)]" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-48 space-y-1.5">
                <label htmlFor={imageId} className="field-label">{settings.imageLabel}</label>
                <p id={`${imageId}-help`} className="body-copy text-xs">PNG, JPG, WebP o GIF de hasta 1 MB.</p>
                <input
                  id={imageId}
                  ref={imageInput}
                  type="file"
                  accept={acceptedImageTypes.join(',')}
                  aria-describedby={`${imageId}-help`}
                  onChange={(event) => void selectImage(event)}
                  className="block w-full max-w-xs text-sm text-[var(--text-muted)] file:mr-2 file:cursor-pointer file:rounded-full file:border file:border-[var(--border-hairline)] file:bg-[var(--bg-canvas)] file:px-3 file:py-1.5 file:font-semibold file:text-[var(--text-ink)]"
                />
                {values[settings.image] && (
                  <button type="button" onClick={removeImage} className="text-link text-sm">
                    {section === 'business' ? 'Quitar logo' : 'Quitar foto'}
                  </button>
                )}
              </div>
            </div>

            {settings.groups.map((group) => (
              <fieldset key={group.title} className="min-w-0 space-y-4">
                <legend className="stat-label border-b border-[var(--border-hairline)] pb-2">{group.title}</legend>
                <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                  {group.fields.map((field) => (
                    <SettingsField
                      key={field.name}
                      id={`${formId}-${field.name}`}
                      field={field}
                      value={values[field.name] ?? ''}
                      onChange={(value) => editValue(field.name, value)}
                    />
                  ))}
                </div>
              </fieldset>
            ))}
          </fieldset>

          {error && (
            <div className="notice notice-error" role="alert">{error}</div>
          )}
          {saved && (
            <div className="notice notice-success" role="status">Cambios guardados en Google Sheets.</div>
          )}
          <div className="flex justify-end border-t border-[var(--border-hairline)] pt-5">
            <button
              type="submit"
              disabled={saving || readingImage}
              className="btn btn-primary btn-sm"
            >
              <Save className="size-4 shrink-0" aria-hidden="true" />
              {saving ? 'Guardando…' : readingImage ? 'Leyendo imagen…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function SettingsField({ id, field, value, onChange }: {
  id: string;
  field: SettingField;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={field.type === 'textarea' ? 'min-w-0 space-y-1.5 lg:col-span-2' : 'min-w-0 space-y-1.5'}>
      <label htmlFor={id} className="field-label">{field.label}</label>
      {field.type === 'textarea' ? (
        <textarea
          id={id}
          rows={4}
          maxLength={field.maxLength}
          className="textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          type={field.type || 'text'}
          autoComplete={field.autoComplete}
          maxLength={field.maxLength}
          className={inputClass}
          readOnly={field.readOnly}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
