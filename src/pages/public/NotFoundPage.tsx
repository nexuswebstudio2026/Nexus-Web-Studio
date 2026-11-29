import { Compass, FolderKanban, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

function GuideCharacter() {
  return (
    <div className="not-found-character">
      <svg
        className="nws-guide"
        viewBox="0 0 120 140"
        role="presentation"
        focusable="false"
        aria-hidden="true"
      >
        <ellipse className="nws-guide-shadow" cx="60" cy="131" rx="30" ry="5" />
        <g className="nws-guide-body">
          <path className="nws-guide-antenna" d="M60 24 V10" />
          <circle className="nws-guide-antenna-tip" cx="60" cy="8" r="4" />
          <rect className="nws-guide-head" x="30" y="22" width="60" height="44" rx="16" />
          <rect className="nws-guide-screen" x="38" y="30" width="44" height="26" rx="10" />
          <circle className="nws-guide-eye nws-guide-eye-left" cx="50" cy="43" r="4" />
          <circle className="nws-guide-eye nws-guide-eye-right" cx="70" cy="43" r="4" />
          <path className="nws-guide-mouth" d="M52 52 Q60 58 68 52" />
          <rect className="nws-guide-neck" x="53" y="64" width="14" height="9" rx="3" />
          <path className="nws-guide-torso" d="M38 73 Q60 65 82 73 L86 112 Q60 122 34 112 Z" />
          <rect className="nws-guide-panel" x="46" y="82" width="28" height="18" rx="6" />
          <circle className="nws-guide-core" cx="60" cy="91" r="4" />
          <g className="nws-guide-arm nws-guide-arm-left">
            <path d="M38 79 L21 93" />
          </g>
          <g className="nws-guide-arm nws-guide-arm-right">
            <path d="M82 79 L98 67" />
          </g>
          <path className="nws-guide-leg" d="M48 116 L44 128" />
          <path className="nws-guide-leg" d="M72 116 L76 128" />
        </g>
      </svg>
    </div>
  );
}

export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <article className="page-container section-pad not-found-page">
      <div className="not-found-stage">
        <div className="not-found-visual" aria-hidden="true">
          <span className="not-found-glow" />
          <span className="not-found-orbit not-found-orbit-outer" />
          <span className="not-found-orbit not-found-orbit-inner" />
          <span className="not-found-code">404</span>
          <span className="not-found-spark not-found-spark-one" />
          <span className="not-found-spark not-found-spark-two" />
          <span className="not-found-spark not-found-spark-three" />
          <GuideCharacter />
        </div>

        <h1 className="not-found-heading">ESTA PAGINA NO EXISTA</h1>
      </div>

      <div className="not-found-copy">
        <p className="eyebrow">Señal perdida · Error 404</p>
        <p className="lead">
          La ruta <code className="not-found-path">{pathname}</code> no corresponde a ninguna
          sección de Nexus Web Studio. Puede que el enlace haya cambiado o que la dirección esté mal
          escrita.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary btn-sm">
            <Home className="size-4 shrink-0" aria-hidden="true" />
            Volver al inicio
          </Link>
          <Link to="/proyectos-web" className="btn btn-secondary btn-sm">
            <FolderKanban className="size-4 shrink-0" aria-hidden="true" />
            Ver proyectos web
          </Link>
          <Link to="/contactos" className="btn btn-ghost btn-sm">
            <Compass className="size-4 shrink-0" aria-hidden="true" />
            Contactar
          </Link>
        </div>

        <p className="body-copy text-xs">
          Si llegaste desde un enlace antiguo, revisa la dirección o vuelve al inicio para encontrar
          el contenido actual.
        </p>
      </div>
    </article>
  );
}
