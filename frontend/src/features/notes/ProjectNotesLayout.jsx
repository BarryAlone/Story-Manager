import { useCallback, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

import './projectNotes.css';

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
  const beforeNavigationRef = useRef(async () => true);
  const searchQuery = queries[activeArea];

  const registerBeforeNavigation = useCallback((handler) => {
    beforeNavigationRef.current = handler || (async () => true);
  }, []);

  const navigateWithinModule = async (path) => {
    if (await beforeNavigationRef.current()) navigate(path);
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

      <Outlet context={{
        activeArea,
        registerBeforeNavigation,
        searchQuery,
        setSearchQuery: changeSearch,
      }} />
    </div>
  );
}
