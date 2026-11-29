export const SITE_URL = 'https://nexuswebstudio.vercel.app';

export interface SeoMetadata {
  path: string;
  title: string;
  description: string;
  home?: boolean;
  noindex?: boolean;
}

const PAGES: Record<string, SeoMetadata> = {
  '/': {
    path: '/',
    title: 'Agencia de desarrollo web fullstack y webapps',
    description:
      'Nexus Web Studio diseña y construye sitios web, webapps y paneles administrativos a medida, con integraciones API y Google Sheets, UI/UX y automatización con IA.',
    home: true,
  },
  '/proyectos-web': {
    path: '/proyectos-web',
    title: 'Proyectos web',
    description:
      'Proyectos web y webapps de Nexus Web Studio: sitios corporativos, editoriales y paneles administrativos con integraciones y datos en Google Sheets.',
  },
  '/servicios': {
    path: '/servicios',
    title: 'Servicios de desarrollo web',
    description:
      'Diseño y desarrollo web, paneles administrativos, integración con Google Sheets y automatización con IA siempre bajo revisión humana.',
  },
  '/precios': {
    path: '/precios',
    title: 'Precios de proyectos web',
    description:
      'Planes Esencial, Profesional y Corporativo para proyectos web a medida. Alcance y cotización personalizada según secciones, integraciones y acompañamiento.',
  },
  '/sobre-nosotros': {
    path: '/sobre-nosotros',
    title: 'Sobre nosotros',
    description:
      'Conoce el enfoque de Nexus Web Studio: diseño editorial, desarrollo fullstack y gestión de contenidos con integraciones y revisión humana.',
  },
  '/contactos': {
    path: '/contactos',
    title: 'Contactos',
    description:
      'Contacta con Nexus Web Studio para proyectos web, paneles administrativos e integraciones. Cuéntanos tu proyecto y recibe una propuesta a medida.',
  },
  '/iniciar-sesion': {
    path: '/iniciar-sesion',
    title: 'Ingresar al panel',
    description: 'Acceso privado al panel administrativo de Nexus Web Studio.',
    noindex: true,
  },
};

const CANONICAL_PATHS: Record<string, string> = {
  '/proyectos': '/proyectos-web',
  '/historia': '/sobre-nosotros',
};

const NOINDEX_PATHS = new Set([
  '/panel',
  '/vida-personal',
  '/vida-academica',
  '/vida-laboral',
  '/vida-politica',
]);

const NOT_FOUND_METADATA: SeoMetadata = {
  path: '/404',
  title: 'Página no encontrada',
  description:
    'La página solicitada no existe o cambió de ubicación. Explora el inicio, los proyectos web y los servicios de Nexus Web Studio.',
  noindex: true,
};

export function getSeoMetadata(pathname: string): SeoMetadata {
  const path = pathname.replace(/\/+$/, '') || '/';
  const canonicalPath = CANONICAL_PATHS[path] ?? path;
  const page = PAGES[canonicalPath];
  const noindex = Boolean(
    page?.noindex ||
      NOINDEX_PATHS.has(path) ||
      path.startsWith('/dashboard')
  );

  if (page) return { ...page, path: canonicalPath, noindex };

  return { ...NOT_FOUND_METADATA, path: canonicalPath };
}

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function applySeoMetadata(metadata: SeoMetadata, brandName: string): void {
  const title = metadata.home
    ? `${brandName} — ${metadata.title}`
    : `${metadata.title} · ${brandName}`;
  const canonicalUrl = `${SITE_URL}${metadata.path}`;

  document.title = title;
  setMeta('name', 'description', metadata.description);
  setMeta('name', 'robots', metadata.noindex ? 'noindex, nofollow' : 'index, follow');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', metadata.description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', metadata.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (metadata.noindex) {
    canonical?.remove();
    return;
  }
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
}
