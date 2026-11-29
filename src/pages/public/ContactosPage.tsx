import { ArrowUpRight, Clock3, MessageCircle, Send } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ContactApplicantType } from '../../../shared/types';
import { SocialLinksBar } from '../../components/SocialLinksBar';
import { usePublicData } from '../../context/PublicDataContext';

const APPLICANT_TYPES: Array<{
  value: ContactApplicantType;
  nameLabel: string;
  placeholder: string;
}> = [
  {
    value: 'Persona natural',
    nameLabel: 'Nombre completo',
    placeholder: 'Nombre y apellidos',
  },
  {
    value: 'Persona jurídica',
    nameLabel: 'Nombre de la persona jurídica',
    placeholder: 'Razón social o nombre legal',
  },
  {
    value: 'Establecimiento de comercio',
    nameLabel: 'Nombre del establecimiento de comercio',
    placeholder: 'Nombre comercial registrado',
  },
];

const EMPTY_FORM = {
  applicant_type: 'Persona natural' as ContactApplicantType,
  email: '',
  address: '',
  applicant_name: '',
  phone: '',
  whatsapp: '',
  project_description: '',
};

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

export function ContactosPage() {
  const { settings, loading, error } = usePublicData();
  const formId = useId();
  const fieldId = (name: string) => `${formId}-${name}`;
  const headingId = `${formId}-heading`;

  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [message, setMessage] = useState('');

  const selectedType = APPLICANT_TYPES.find((item) => item.value === form.applicant_type) ?? APPLICANT_TYPES[0];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    setMessage('');
    try {
      const response = await fetch('/api/public/contact-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({})) as {
        error?: string;
        fields?: Record<string, string>;
      };
      if (!response.ok) {
        const firstFieldError = Object.values(payload.fields || {})[0];
        throw new Error(firstFieldError || payload.error || 'No fue posible enviar la solicitud.');
      }
      setStatus('success');
      setMessage('Recibimos tu solicitud. Te contactaremos por los canales que nos indicaste.');
      setForm(EMPTY_FORM);
    } catch (submitError) {
      setStatus('error');
      setMessage(submitError instanceof Error ? submitError.message : 'No fue posible enviar la solicitud.');
    }
  }

  return (
    <>
      <section className="section-pad">
        <div className="page-container">
          <p className="eyebrow">Contactos</p>
          <h1 className="display-title mt-6 max-w-4xl">Cuéntanos cómo quieres tu proyecto web.</h1>
          <p className="lead mt-7">
            Completa el formulario con tus datos y una descripción de lo que necesitas. Guardaremos la
            solicitud para responderte por el correo, teléfono o WhatsApp que nos dejes.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/servicios" className="btn btn-primary">
              Ver servicios
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/precios" className="btn btn-secondary">
              Consultar planes
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y hairline bg-[var(--bg-elevated)]">
        <div className="page-container section-pad grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="surface card-pad">
            <p className="field-label">Formulario de contacto</p>
            <h2 id={headingId} className="card-title mt-2">Cuéntanos sobre ti y tu proyecto.</h2>
            <p className="body-copy mt-3 text-sm">
              Los campos marcados con * son obligatorios. El nombre cambia según el tipo de solicitante.
            </p>

            <form
              onSubmit={handleSubmit}
              aria-labelledby={headingId}
              aria-busy={status === 'sending'}
              className="mt-8 grid gap-5 sm:grid-cols-2"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={fieldId('applicant_type')} className="field-label">Tipo de solicitante *</label>
                <select
                  id={fieldId('applicant_type')}
                  required
                  value={form.applicant_type}
                  onChange={(event) => setForm({
                    ...form,
                    applicant_type: event.target.value as ContactApplicantType,
                  })}
                  className="select"
                >
                  {APPLICANT_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>{item.value}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={fieldId('applicant_name')} className="field-label">{selectedType.nameLabel} *</label>
                <input
                  id={fieldId('applicant_name')}
                  type="text"
                  required
                  minLength={2}
                  maxLength={180}
                  autoComplete="name"
                  placeholder={selectedType.placeholder}
                  value={form.applicant_name}
                  onChange={(event) => setForm({ ...form, applicant_name: event.target.value })}
                  className="input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={fieldId('email')} className="field-label">Correo electrónico *</label>
                <input
                  id={fieldId('email')}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="nombre@ejemplo.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className="input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={fieldId('phone')} className="field-label">Teléfono de contacto *</label>
                <input
                  id={fieldId('phone')}
                  type="tel"
                  required
                  maxLength={40}
                  autoComplete="tel"
                  placeholder="+57 300 123 4567"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  className="input"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={fieldId('whatsapp')} className="field-label">WhatsApp de contacto *</label>
                <input
                  id={fieldId('whatsapp')}
                  type="tel"
                  required
                  maxLength={40}
                  placeholder="300 123 4567"
                  value={form.whatsapp}
                  onChange={(event) => setForm({ ...form, whatsapp: event.target.value })}
                  className="input"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={fieldId('address')} className="field-label">Dirección de residencia *</label>
                <input
                  id={fieldId('address')}
                  type="text"
                  required
                  minLength={5}
                  maxLength={300}
                  autoComplete="street-address"
                  placeholder="Calle, número, ciudad y país"
                  value={form.address}
                  onChange={(event) => setForm({ ...form, address: event.target.value })}
                  className="input"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={fieldId('project_description')} className="field-label">
                  ¿Cómo quieres tu proyecto web? *
                </label>
                <textarea
                  id={fieldId('project_description')}
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={6}
                  placeholder="Cuéntanos qué sitio necesitas, qué secciones debe tener, si requieres panel administrativo, integraciones o una fecha aproximada de entrega."
                  value={form.project_description}
                  onChange={(event) => setForm({ ...form, project_description: event.target.value })}
                  className="textarea"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={status === 'sending'} className="btn btn-primary">
                  <Send className="size-4" aria-hidden="true" />
                  {status === 'sending' ? 'Enviando…' : 'Enviar solicitud'}
                </button>
                <span className="body-copy text-xs">
                  Tu información se usa únicamente para responder y coordinar el proyecto.
                </span>
              </div>

              {message && (
                <p
                  role={status === 'error' ? 'alert' : 'status'}
                  className={`notice sm:col-span-2 ${
                    status === 'error' ? 'notice-error' : status === 'success' ? 'notice-success' : ''
                  }`}
                >
                  {message}
                </p>
              )}
            </form>
          </div>

          <div className="surface-soft card-pad flex flex-col justify-between gap-8">
            <div>
              <p className="field-label">Antes de escribir</p>
              <ul className="mt-4 space-y-4">
                {[
                  'Qué tipo de sitio o cambio necesitas',
                  'Si requieres panel administrativo o integración con hojas de cálculo',
                  'Una fecha aproximada de entrega',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-[var(--text-muted)]">
                    <span aria-hidden="true" className="rule-gold mt-3 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t hairline pt-6">
              <div className="flex items-center gap-3">
                <Clock3 className="size-5 text-[var(--accent-gold)]" aria-hidden="true" />
                <p className="body-copy text-sm">
                  Las respuestas se envían por los canales publicados y se coordinan según disponibilidad.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="page-container">
          <div className="surface card-pad">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="field-label">Canales oficiales</p>
                <h2 className="card-title mt-2">Escríbenos donde prefieras.</h2>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                <MessageCircle className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-7">
              {settings ? (
                <SocialLinksBar links={settings.socialLinks} />
              ) : loading ? (
                <p className="notice" role="status">Cargando canales oficiales…</p>
              ) : (
                <p className={`notice ${error ? 'notice-error' : ''}`} role={error ? 'alert' : 'status'}>
                  {error
                    ? 'No fue posible cargar los canales en este momento. Inténtalo de nuevo más tarde.'
                    : 'Los enlaces aparecerán aquí cuando estén configurados y activados.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t hairline">
        <div className="page-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Explorar más</p>
            <h2 className="section-title mt-4">Conoce el trabajo detrás del sitio.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/proyectos-web" className="btn btn-secondary">Proyectos web</Link>
            <Link to="/sobre-nosotros" className="btn btn-secondary">Sobre nosotros</Link>
          </div>
        </div>
      </section>
    </>
  );
}
