import type { BusinessSettings, ProfileSettings } from '../../shared/types';

type ProfileInput = Omit<ProfileSettings, 'username'>;

const businessFields = {
  name: 180,
  legalName: 180,
  nit: 40,
  slogan: 250,
  description: 4000,
  email: 254,
  phone: 60,
  website: 1000,
  address: 300,
  city: 120,
  region: 120,
  country: 120,
  postalCode: 30,
} satisfies Record<Exclude<keyof BusinessSettings, 'logo'>, number>;

const profileFields = {
  fullName: 180,
  email: 254,
  phone: 60,
  role: 120,
  address: 300,
  bio: 4000,
} satisfies Record<Exclude<keyof ProfileInput, 'photo'>, number>;

const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_IMAGE_DATA_URL_LENGTH = 4 * Math.ceil(MAX_IMAGE_BYTES / 3) + 40;

type Validation<T> = { ok: true; data: T } | { ok: false; error: string };

function isFormBody(body: unknown): body is Record<string, unknown> {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function readTextFields<K extends string>(
  body: Record<string, unknown>,
  limits: Record<K, number>,
): Validation<Record<K, string>> {
  const data = {} as Record<K, string>;
  for (const key of Object.keys(limits) as K[]) {
    const input = body[key];
    if (typeof input !== 'string' || input.length > limits[key] || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(input)) {
      return { ok: false, error: 'Revisa los datos. Uno de los campos tiene un valor inválido o demasiado largo.' };
    }
    data[key] = input.trim();
  }
  return { ok: true, data };
}

function readImage(input: unknown): Validation<string> {
  if (input === '') return { ok: true, data: '' };
  const error = 'Selecciona una imagen JPG, PNG, WebP o GIF de hasta 1 MB.';
  if (typeof input !== 'string' || input.length > MAX_IMAGE_DATA_URL_LENGTH) return { ok: false, error };

  const match = /^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(input);
  if (!match || match[2].length % 4 !== 0) return { ok: false, error };
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES || bytes.toString('base64') !== match[2]) {
    return { ok: false, error };
  }

  const signatures: Record<string, boolean> = {
    jpeg: bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
    png: bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    webp: bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
    gif: ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6)),
  };
  return signatures[match[1]] ? { ok: true, data: input } : { ok: false, error };
}

function validEmail(email: string): boolean {
  return !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateBusinessSettings(body: unknown): Validation<BusinessSettings> {
  if (!isFormBody(body)) return { ok: false, error: 'Envía los datos del negocio.' };
  const fields = readTextFields(body, businessFields);
  if (!fields.ok) return fields;
  if (!validEmail(fields.data.email)) return { ok: false, error: 'Escribe un correo del negocio válido.' };
  if (fields.data.website && !URL.canParse(fields.data.website)) {
    return { ok: false, error: 'Escribe una dirección web completa que empiece por https:// o http://.' };
  }
  if (fields.data.website && !['https:', 'http:'].includes(new URL(fields.data.website).protocol)) {
    return { ok: false, error: 'Escribe una dirección web que empiece por https:// o http://.' };
  }
  const logo = readImage(body.logo);
  return logo.ok ? { ok: true, data: { ...fields.data, logo: logo.data } } : logo;
}

export function validateProfileSettings(body: unknown): Validation<ProfileInput> {
  if (!isFormBody(body)) return { ok: false, error: 'Envía los datos del perfil.' };
  const fields = readTextFields(body, profileFields);
  if (!fields.ok) return fields;
  if (!validEmail(fields.data.email)) return { ok: false, error: 'Escribe un correo del perfil válido.' };
  const photo = readImage(body.photo);
  return photo.ok ? { ok: true, data: { ...fields.data, photo: photo.data } } : photo;
}
