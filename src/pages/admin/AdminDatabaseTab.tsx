import { Database, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';

interface Props {
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  onSync: () => Promise<void>;
  syncing: boolean;
}

interface SheetTable {
  title: string;
  headers: string[];
  rows: string[][];
}

async function readApiResponse(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error('El servidor local aún no cargó las rutas nuevas. Reinicia el servidor y vuelve a actualizar la lectura.');
  }
}

export function AdminDatabaseTab({ authFetch, onSync, syncing }: Props) {
  const [tabs, setTabs] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState('');
  const [table, setTable] = useState<SheetTable | null>(null);
  const [loadingTabs, setLoadingTabs] = useState(true);
  const [loadingTable, setLoadingTable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const loadTabs = useCallback(async (preferredTab?: string) => {
    setLoadingTabs(true);
    setError(null);
    try {
      const response = await authFetch('/api/admin/sheets/tabs');
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'No fue posible consultar las hojas.');
      const nextTabs = Array.isArray(data.tabs) ? data.tabs as string[] : [];
      setTabs(nextTabs);
      const nextSelected = preferredTab && nextTabs.includes(preferredTab)
        ? preferredTab
        : nextTabs[0] || '';
      setSelectedTab(nextSelected);
      if (!nextSelected) setTable(null);
      return nextSelected;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible consultar las hojas.');
      setTabs([]);
      setTable(null);
      return '';
    } finally {
      setLoadingTabs(false);
    }
  }, [authFetch]);

  const loadTable = useCallback(async (title: string) => {
    if (!title) return;
    setLoadingTable(true);
    setError(null);
    try {
      const response = await authFetch(`/api/admin/sheets/tab?name=${encodeURIComponent(title)}`);
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'No fue posible leer la pestaña.');
      setTable({
        title: String(data.title || title),
        headers: Array.isArray(data.headers) ? data.headers.map(String) : [],
        rows: Array.isArray(data.rows) ? data.rows as string[][] : [],
      });
    } catch (cause) {
      setTable(null);
      setError(cause instanceof Error ? cause.message : 'No fue posible leer la pestaña.');
    } finally {
      setLoadingTable(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadTabs();
  }, [loadTabs]);

  useEffect(() => {
    if (selectedTab) void loadTable(selectedTab);
  }, [selectedTab, loadTable]);

  const refresh = async () => {
    const tab = await loadTabs(selectedTab);
    if (tab) await loadTable(tab);
  };

  const handleSync = async () => {
    await onSync();
    await refresh();
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setSelectedTab(tabs[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  const selectedTabId = `${baseId}-tab-${tabs.indexOf(selectedTab)}`;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Google Sheets · Solo lectura</p>
          <p className="body-copy text-sm">
            Consulta en solo lectura las pestañas de la base de datos de la agencia y su contenido, sin modificar las hojas originales.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSync()}
          disabled={syncing || loadingTabs || loadingTable}
          aria-label="Sincronizar datos del panel con Google Sheets"
          className="btn btn-secondary btn-sm shrink-0"
        >
          <RefreshCw className={`size-3.5 ${syncing || loadingTabs || loadingTable ? 'animate-spin' : ''}`} aria-hidden="true" />
          Sincronizar
        </button>
      </header>

      {error && (
        <div className="notice notice-error space-y-3" role="alert">
          <p className="font-semibold">No se pudo completar la lectura</p>
          <p className="text-sm">{error}</p>
          <button type="button" onClick={() => void refresh()} className="text-link text-sm">
            Reintentar consulta
          </button>
        </div>
      )}

      <section aria-labelledby={`${baseId}-tabs-title`} className="space-y-3">
        <h2 id={`${baseId}-tabs-title`} className="stat-label">Hojas disponibles</h2>
        {loadingTabs ? (
          <div className="notice flex items-center gap-3" role="status">
            <Database className="size-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
            Consultando pestañas del archivo…
          </div>
        ) : tabs.length > 0 ? (
          <div
            role="tablist"
            aria-label="Hojas del archivo"
            aria-labelledby={`${baseId}-tabs-title`}
            className="flex flex-wrap gap-2"
          >
            {tabs.map((tab, index) => {
              const isSelected = selectedTab === tab;
              return (
                <button
                  key={tab}
                  ref={(node) => { tabRefs.current[index] = node; }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${index}`}
                  aria-selected={isSelected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedTab(tab)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`chip ${isSelected ? 'chip-active' : ''}`}
                >
                  <Database className="size-3.5 shrink-0" aria-hidden="true" />
                  {tab}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="surface-soft card-pad space-y-2">
            <p className="card-title text-xl">Sin pestañas disponibles</p>
            <p className="body-copy text-sm">No se encontraron pestañas en el archivo de Google Sheets.</p>
          </div>
        )}
      </section>

      {selectedTab && (
        <section
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={selectedTabId}
          tabIndex={0}
          className="space-y-3 focus:outline-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="card-title">{selectedTab}</h2>
            {!loadingTable && table && <span className="badge">{table.rows.length} filas</span>}
          </div>
          <div className="table-wrap max-h-[65vh] overflow-auto">
            {loadingTable ? (
              <div className="card-pad flex items-center gap-3" role="status">
                <RefreshCw className="size-4 animate-spin text-[var(--accent-gold)]" aria-hidden="true" />
                <p className="body-copy text-sm">Cargando datos de la hoja…</p>
              </div>
            ) : table && table.headers.length > 0 ? (
              <table className="data-table">
                <thead className="sticky top-0 z-10 bg-[var(--bg-surface)]">
                  <tr>
                    {table.headers.map((header, index) => (
                      <th key={`${header}-${index}`} scope="col" className="font-mono-tabular">
                        {header || `Columna ${index + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.length === 0 ? (
                    <tr>
                      <td colSpan={table.headers.length} className="py-8 text-center text-[var(--text-muted)]">
                        Esta hoja no tiene filas con datos.
                      </td>
                    </tr>
                  ) : table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {table.headers.map((_, columnIndex) => (
                        <td key={columnIndex} className="min-w-24 max-w-sm whitespace-pre-wrap break-words font-mono-tabular">
                          {row[columnIndex] || <span className="text-[var(--text-muted)]">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="card-pad">
                <p className="body-copy text-sm">La hoja seleccionada está vacía o no expone encabezados.</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
