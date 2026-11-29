import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { BusinessSettings } from '../../shared/types';
import { applySeoMetadata, getSeoMetadata } from '../lib/seo';

type Brand = Pick<BusinessSettings, 'name' | 'logo'>;
const fallbackName = 'Nexus Web Studio';
const BrandContext = createContext<{ brand: Brand; updateBrand: (value: Brand) => void } | null>(null);

export function BusinessBrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<Brand>({ name: fallbackName, logo: '' });
  const revision = useRef(0);
  const defaultIconHref = useRef('');
  const location = useLocation();
  const updateBrand = useCallback(({ name, logo }: Brand) => {
    revision.current++;
    setBrand({ name: name.trim() || fallbackName, logo });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const initialRevision = revision.current;
    async function loadBrand() {
      const response = await fetch('/api/public/brand', { signal: controller.signal });
      if (!response.ok) return;
      const data = await response.json();
      if (!controller.signal.aborted && revision.current === initialRevision &&
          typeof data.name === 'string' && typeof data.logo === 'string') updateBrand(data);
    }
    void loadBrand().catch(() => { /* Keep the initial brand when Sheets is unavailable. */ });
    return () => controller.abort();
  }, [updateBrand]);

  useEffect(() => {
    applySeoMetadata(getSeoMetadata(location.pathname), brand.name);
  }, [brand.name, location.pathname]);

  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) return;
    if (!defaultIconHref.current) defaultIconHref.current = icon.href;
    icon.href = brand.logo || defaultIconHref.current;
  }, [brand.logo]);

  return <BrandContext.Provider value={{ brand, updateBrand }}>{children}</BrandContext.Provider>;
}

export function useBusinessBrand() {
  const context = useContext(BrandContext);
  if (!context) throw new Error('Falta el proveedor de marca del negocio.');
  return context;
}
