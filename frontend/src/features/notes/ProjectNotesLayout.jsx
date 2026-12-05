import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

import DetailPanel from './DetailPanel';
import './projectNotes.css';

const PANEL_RATIO_KEY = 'story-manager:detail-panel:ratio';
const MIN_PANEL = 420;
const MIN_COLLECTION = 480;

function storedRatio() {
  try {
    const value = Number(window.localStorage.getItem(PANEL_RATIO_KEY));
    return Number.isFinite(value) && value >= 0.3 && value <= 0.68 ? value : 0.48;
  } catch {
    return 0.48;
  }
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

export default function ProjectNotesLayout() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const activeArea = location.pathname.startsWith(`/project/${projectId}/tasks`) ? 'tasks' : 'notes';
  const isNoteDocument = location.pathname !== `/project/${projectId}/notes` && activeArea === 'notes';
  const [queries, setQueries] = useState({ notes: '', tasks: '' });
  const [panelRatio, setPanelRatio] = useState(storedRatio);
  const [wideScreen, setWideScreen] = useState(() => window.matchMedia('(min-width: 960px)').matches);
  const beforeNavigationRef = useRef(async () => true);
  const workspaceRef = useRef(null);
  const panelOpenerRef = useRef(null);
  const searchQuery = queries[activeArea];
  const params = new URLSearchParams(location.search);
  const panelType = params.get('panel');
  const panelItemId = params.get('item');
  const hasPanel = wideScreen && (params.has('panel') || params.has('item'));

  const registerBeforeNavigation = useCallback((handler) => {
    beforeNavigationRef.current = handler || (async () => true);
  }, []);

  const navigateWithinModule = async (path) => {
    if (await beforeNavigationRef.current()) navigate(path);
  };

  const updatePanelParams = useCallback((type, itemId, options = {}) => {
    const next = new URLSearchParams(location.search);
    if (type && itemId) {
      next.set('panel', type);
      next.set('item', String(itemId));
    } else {
      next.delete('panel');
      next.delete('item');
    }
    navigate({ pathname: location.pathname, search: next.toString() }, options);
  }, [location.pathname, location.search, navigate]);

  const openDetailPanel = useCallback(async (type, itemId, opener) => {
    const fullPath = `/project/${projectId}/${type === 'note' ? 'notes' : 'tasks'}/${itemId}`;
    if (!wideScreen) {
      if (await beforeNavigationRef.current()) navigate(fullPath);
      return;
    }
    if (!(await beforeNavigationRef.current())) return;
    panelOpenerRef.current = opener?.currentTarget || opener || document.activeElement;
    updatePanelParams(type, itemId);
  }, [navigate, projectId, updatePanelParams, wideScreen]);

  const closeDetailPanel = useCallback(async () => {
    if (!(await beforeNavigationRef.current())) return;
    updatePanelParams(null, null);
    window.requestAnimationFrame(() => panelOpenerRef.current?.focus?.({ preventScroll: true }));
  }, [updatePanelParams]);

  const openPanelItemFullPage = useCallback(async () => {
    if (!(await beforeNavigationRef.current())) return;
    navigate(`/project/${projectId}/${panelType === 'note' ? 'notes' : 'tasks'}/${panelItemId}`);
  }, [navigate, panelItemId, panelType, projectId]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 960px)');
    const change = () => setWideScreen(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const previousUrl = `${location.pathname}${location.search}${location.hash}`;
    const handleHistoryNavigation = () => {
      Promise.resolve(beforeNavigationRef.current()).then((canLeave) => {
        if (!canLeave) navigate(previousUrl, { replace: true });
      });
    };
    window.addEventListener('popstate', handleHistoryNavigation);
    return () => window.removeEventListener('popstate', handleHistoryNavigation);
  }, [location.hash, location.pathname, location.search, navigate]);

  useEffect(() => {
    const interceptModuleExit = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const destination = new URL(anchor.href, window.location.href);
      const staysInModule = destination.origin === window.location.origin
        && (destination.pathname.startsWith(`/project/${projectId}/notes`)
          || destination.pathname.startsWith(`/project/${projectId}/tasks`));
      if (staysInModule) return;
      event.preventDefault();
      event.stopPropagation();
      Promise.resolve(beforeNavigationRef.current()).then((canLeave) => {
        if (canLeave) navigate(`${destination.pathname}${destination.search}${destination.hash}`);
      });
    };
    document.addEventListener('click', interceptModuleExit, true);
    return () => document.removeEventListener('click', interceptModuleExit, true);
  }, [navigate, projectId]);

  const resizePanel = useCallback((clientX) => {
    const rect = workspaceRef.current?.getBoundingClientRect();
    if (!rect) return;
    const maxPanel = Math.min(rect.width * 0.68, rect.width - MIN_COLLECTION);
    const panelWidth = Math.max(MIN_PANEL, Math.min(rect.right - clientX, maxPanel));
    const ratio = panelWidth / rect.width;
    setPanelRatio(ratio);
    try { window.localStorage.setItem(PANEL_RATIO_KEY, String(ratio)); } catch { /* storage is optional */ }
  }, []);

  const startResize = (event) => {
    event.preventDefault();
    const move = (moveEvent) => resizePanel(moveEvent.clientX);
    const stop = () => {
      document.body.classList.remove('is-resizing-detail-panel');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    document.body.classList.add('is-resizing-detail-panel');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop, { once: true });
  };

  const resizeWithKeyboard = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const rect = workspaceRef.current?.getBoundingClientRect();
    if (!rect) return;
    const step = event.shiftKey ? 48 : 16;
    const currentPanelWidth = rect.width * panelRatio;
    resizePanel(rect.right - currentPanelWidth + (event.key === 'ArrowLeft' ? -step : step));
  };

  const changeSearch = (value) => {
    setQueries((current) => ({ ...current, [activeArea]: value }));
    if (isNoteDocument) navigateWithinModule(`/project/${projectId}/notes`);
  };

  return (
    <div className="project-notes-page">
      <header className="project-notes-toolbar">
        <label className="project-notes-toolbar__search">
          <span className="sr-only">
            {activeArea === 'notes' ? 'Szukaj notatek po tytule' : 'Szukaj zadań po tytule'}
          </span>
          <SearchIcon />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder={activeArea === 'notes' ? 'Szukaj notatek…' : 'Szukaj zadań…'}
          />
          {searchQuery && (
            <button
              type="button"
              className="project-notes-toolbar__clear"
              onClick={() => changeSearch('')}
              aria-label="Wyczyść wyszukiwanie"
              title="Wyczyść wyszukiwanie"
            >
              ×
            </button>
          )}
        </label>

        <div className="project-notes-segmented" aria-label="Obszar modułu">
          <button
            type="button"
            className={activeArea === 'notes' ? 'is-active' : ''}
            aria-pressed={activeArea === 'notes'}
            onClick={() => navigateWithinModule(`/project/${projectId}/notes`)}
          >
            Notatki
          </button>
          <button
            type="button"
            className={activeArea === 'tasks' ? 'is-active' : ''}
            aria-pressed={activeArea === 'tasks'}
            onClick={() => navigateWithinModule(`/project/${projectId}/tasks`)}
          >
            Zadania
          </button>
        </div>
      </header>

      <div
        ref={workspaceRef}
        className={`project-notes-workspace${hasPanel ? ' has-detail-panel' : ''}`}
        style={hasPanel ? {
          '--detail-panel-width': `${panelRatio * 100}%`,
          '--detail-collection-width': `${(1 - panelRatio) * 100}%`,
        } : undefined}
      >
        <div className="project-notes-workspace__collection">
          <Outlet context={{
            activeArea,
            closeDetailPanel,
            openDetailPanel,
            registerBeforeNavigation,
            searchQuery,
            setSearchQuery: changeSearch,
          }} />
        </div>
        {hasPanel && (
          <>
            <div
              className="detail-panel-resizer"
              role="separator"
              aria-label="Zmień szerokość panelu szczegółów"
              aria-orientation="vertical"
              aria-valuemin="30"
              aria-valuemax="68"
              aria-valuenow={Math.round(panelRatio * 100)}
              tabIndex="0"
              onPointerDown={startResize}
              onKeyDown={resizeWithKeyboard}
            />
            <DetailPanel
              key={`${projectId}:${panelType}:${panelItemId}`}
              type={panelType}
              itemId={panelItemId}
              onClose={closeDetailPanel}
              onOpenFullPage={openPanelItemFullPage}
              registerBeforeNavigation={registerBeforeNavigation}
            />
          </>
        )}
      </div>
    </div>
  );
}
