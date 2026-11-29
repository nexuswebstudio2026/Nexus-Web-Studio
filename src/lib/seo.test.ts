import test from 'node:test';
import assert from 'node:assert/strict';
import { getSeoMetadata, SITE_URL } from './seo';

test('public routes expose canonical paths and indexable metadata', () => {
  const home = getSeoMetadata('/');
  assert.equal(home.path, '/');
  assert.equal(home.noindex, false);
  assert.equal(`${SITE_URL}${home.path}`, 'https://nexuswebstudio.vercel.app/');

  const projects = getSeoMetadata('/proyectos-web');
  assert.equal(projects.title, 'Proyectos web');
  assert.equal(projects.noindex, false);
});

test('legacy aliases resolve to their canonical route', () => {
  assert.equal(getSeoMetadata('/proyectos').path, '/proyectos-web');
  assert.equal(getSeoMetadata('/historia').path, '/sobre-nosotros');
});

test('private and legacy personal pages are excluded from search indexes', () => {
  assert.equal(getSeoMetadata('/dashboard/inicio').noindex, true);
  assert.equal(getSeoMetadata('/iniciar-sesion').noindex, true);
  assert.equal(getSeoMetadata('/vida-personal').noindex, true);
  assert.equal(getSeoMetadata('/vida-politica').noindex, true);
});

test('unknown routes use not-found metadata without being indexed', () => {
  const fallback = getSeoMetadata('/ruta-inexistente');
  assert.equal(fallback.title, 'Página no encontrada');
  assert.match(fallback.description, /no existe/);
  assert.equal(fallback.noindex, true);
});
