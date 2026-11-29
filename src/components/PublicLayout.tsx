import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBusinessBrand } from '../context/BusinessBrand';
import { usePublicData } from '../context/PublicDataContext';
import { SiteFooter } from './SiteFooter';

const NAV_ITEMS = [
  { to: '/', label: 'Inicio' },
  { to: '/proyectos-web', label: 'Proyectos web' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/precios', label: 'Precios' },
  { to: '/sobre-nosotros', label: 'Sobre nosotros' },
  { to: '/contactos', label: 'Contactos' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { brand } = useBusinessBrand();
  const { session, logout } = useAuth();
  const { settings, loading, error } = usePublicData();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setMobileMenuOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/');
  };

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        toggleRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        closeMenu();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileMenuOpen]);

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `shrink-0 whitespace-nowrap border-b py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] transition-colors xl:text-[0.78rem] ${
      isActive
        ? 'border-[var(--accent-gold)] text-[var(--text-ink)]'
        : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:text-[var(--text-ink)]'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[var(--accent-gold-soft)] text-[var(--text-ink)]'
        : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-ink)]'
    }`;

  return (
    <div className="site-shell">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--brand-primary)] focus:px-5 focus:py-3 focus:text-[var(--brand-primary-ink)]"
      >
        Ir al contenido principal
      </a>

      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b hairline bg-[var(--bg-surface)] shadow-[var(--shadow-soft)]"
      >
        <div className="page-container flex h-[4.5rem] items-center justify-between gap-4 xl:gap-6">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-3"
            aria-label={`${brand.name} — inicio`}
          >
            {brand.logo ? (
              <img src={brand.logo} alt="" className="size-10 shrink-0 object-contain" />
            ) : (
              <span aria-hidden="true" className="rule-gold shrink-0" />
            )}
            <span className="min-w-0 max-w-[12rem] xl:max-w-none">
              <span className="block truncate font-editorial text-lg font-semibold leading-tight tracking-tight text-[var(--text-ink)] xl:text-xl">
                {brand.name}
              </span>
              <span className="hidden text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-[var(--accent-gold)] sm:block">
                Desarrollo web fullstack
              </span>
            </span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-3 lg:flex xl:gap-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={desktopLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            {session.authenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className={desktopLinkClass({ isActive: false })}
              >
                Cerrar sesión
              </button>
            ) : (
              <NavLink to="/iniciar-sesion" className={desktopLinkClass}>
                Ingresar
              </NavLink>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="menu-movil"
              aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              className="btn btn-ghost size-11 shrink-0 rounded-full border hairline p-0 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="menu-movil"
          aria-label="Navegación móvil"
          className={`${mobileMenuOpen ? 'block' : 'hidden'} border-t hairline bg-[var(--bg-surface)] lg:hidden`}
        >
          <div className="page-container flex flex-col gap-1 py-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                <span>{item.label}</span>
                {isActiveRule(item.to === location.pathname)}
              </NavLink>
            ))}

            <div className="mt-3 border-t hairline pt-4">
              {session.authenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${mobileLinkClass({ isActive: false })} w-full`}
                >
                  <span>Cerrar sesión</span>
                </button>
              ) : (
                <NavLink
                  to="/iniciar-sesion"
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  <span>Ingresar</span>
                  {isActiveRule(location.pathname === '/iniciar-sesion')}
                </NavLink>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main id="contenido-principal" tabIndex={-1} className="flex-1">
        {children}
      </main>

      <SiteFooter session={session} settings={settings} loading={loading} error={error} />
    </div>
  );
}

function isActiveRule(isActive: boolean) {
  return isActive ? <span aria-hidden="true" className="rule-gold" /> : null;
}
