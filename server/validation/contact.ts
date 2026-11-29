import type { ContactApplicantType, ContactInquiry } from '../../shared/types';

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors?: Record<string, string>;
}

export const CONTACT_APPLICANT_TYPES: ContactApplicantType[] = [
  'Persona natural',
  'Persona jurídica',
  'Establecimiento de comercio',
];

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

function validPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateContactInquiryInput(
  raw: Record<string, unknown>
): ValidationResult<Omit<ContactInquiry, 'id' | 'created_at'>> {
  const errors: Record<string, string> = {};

  const applicantType = sanitizeText(raw.applicant_type, 60) as ContactApplicantType;
  const email = sanitizeText(raw.email, 254).toLowerCase();
  const address = sanitizeText(raw.address, 300);
  const applicantName = sanitizeText(raw.applicant_name, 180);
  const phone = sanitizeText(raw.phone, 40);
  const whatsapp = sanitizeText(raw.whatsapp, 40);
  const projectDescription = sanitizeText(raw.project_description, 4000);

  if (!CONTACT_APPLICANT_TYPES.includes(applicantType)) {
    errors.applicant_type = 'Selecciona un tipo de solicitante válido.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Escribe un correo electrónico válido.';
  }
  if (address.length < 5) {
    errors.address = 'Escribe la dirección de residencia o ubicación del solicitante.';
  }
  if (applicantName.length < 2) {
    errors.applicant_name = 'Escribe el nombre solicitado según el tipo seleccionado.';
  }
  if (!validPhone(phone)) {
    errors.phone = 'Escribe un teléfono de contacto válido (7 a 15 dígitos).';
  }
  if (!validPhone(whatsapp)) {
    errors.whatsapp = 'Escribe un WhatsApp de contacto válido (7 a 15 dígitos).';
  }
  if (projectDescription.length < 10) {
    errors.project_description = 'Cuéntanos con al menos 10 caracteres cómo quieres tu proyecto web.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      applicant_type: applicantType,
      email,
      address,
      applicant_name: applicantName,
      phone,
      whatsapp,
      project_description: projectDescription,
    },
  };
}
