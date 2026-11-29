import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactInquiryInput } from './contact';

const VALID_INPUT = {
  applicant_type: 'Persona jurídica',
  email: 'Contacto@Ejemplo.com',
  address: 'Calle 10 # 20-30, Bogotá',
  applicant_name: 'Nexus Web Studio S.A.S.',
  phone: '+57 300 123 4567',
  whatsapp: '3001234567',
  project_description: 'Queremos un sitio corporativo con panel administrativo e integración con hojas de cálculo.',
};

test('validateContactInquiryInput accepts valid input and normalizes email', () => {
  const result = validateContactInquiryInput(VALID_INPUT);
  assert.equal(result.ok, true);
  assert.equal(result.data?.email, 'contacto@ejemplo.com');
  assert.equal(result.data?.applicant_type, 'Persona jurídica');
});

test('validateContactInquiryInput sanitizes angle brackets from free text', () => {
  const result = validateContactInquiryInput({
    ...VALID_INPUT,
    applicant_name: 'Comercio <script>alert(1)</script>',
    project_description: 'Quiero una web <b>moderna</b> con catálogo y formulario de contacto.',
  });
  assert.equal(result.ok, true);
  assert.equal(result.data?.applicant_name, 'Comercio alert(1)');
  assert.equal(result.data?.project_description, 'Quiero una web moderna con catálogo y formulario de contacto.');
});

test('validateContactInquiryInput rejects invalid type, email and short description', () => {
  const result = validateContactInquiryInput({
    ...VALID_INPUT,
    applicant_type: 'Otro',
    email: 'correo-invalido',
    project_description: 'Muy corto',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors?.applicant_type);
  assert.ok(result.errors?.email);
  assert.ok(result.errors?.project_description);
});

test('validateContactInquiryInput requires 7 to 15 digits in phone numbers', () => {
  assert.equal(validateContactInquiryInput({ ...VALID_INPUT, phone: '123' }).ok, false);
  assert.equal(validateContactInquiryInput({ ...VALID_INPUT, whatsapp: '12345678901234567890' }).ok, false);
});
