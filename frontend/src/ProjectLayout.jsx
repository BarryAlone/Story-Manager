import { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';

import logoIcon from './assets/icons/logo.png';
import charactersIcon from "./assets/icons/woman.png"; 
import chaptersIcon from './assets/icons/chapter.png';
import relationshipsIcon from './assets/icons/relationship.png';
import UserMenu from './UserMenu';
import { apiFetch } from './api';
import TaskReminderBanner from './features/task-reminders/TaskReminderBanner';
import TaskReminderBell from './features/task-reminders/TaskReminderBell';
import useTaskReminders from './features/task-reminders/useTaskReminders';
import './features/task-reminders/taskReminders.css';

const REMINDER_BANNER_PREFERENCE_KEY = 'story-manager:show-task-reminder-banner';

function initialReminderBannerVisibility() {
  try {
    return window.localStorage.getItem(REMINDER_BANNER_PREFERENCE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function ProjectLayout() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isCharacterList = location.pathname === `/project/${projectId}/characters`;
  const isCharacterView = location.pathname.startsWith(`/project/${projectId}/characters`);
  const isNotesView = location.pathname.startsWith(`/project/${projectId}/notes`)
    || location.pathname.startsWith(`/project/${projectId}/tasks`);
  const isFullscreenView = isCharacterList || isNotesView || [
    `/project/${projectId}/inspirations`,
    `/project/${projectId}/world-elements`,
  ].includes(location.pathname);
  const [projectName, setProjectName] = useState('Ładowanie...');
  const [reminderPanelState, setReminderPanelState] = useState({ projectId, isOpen: false });
  const [isReminderBannerVisible, setIsReminderBannerVisible] = useState(initialReminderBannerVisibility);
  const { reminders, error: remindersError } = useTaskReminders(projectId);
  const isReminderPanelOpen = reminderPanelState.projectId === projectId
    && reminderPanelState.isOpen;
  const setIsReminderPanelOpen = (isOpen) => {
    setReminderPanelState({ projectId, isOpen });
  };
  const updateReminderBannerVisibility = (isVisible) => {
    setIsReminderBannerVisible(isVisible);
    try {
      window.localStorage.setItem(REMINDER_BANNER_PREFERENCE_KEY, String(isVisible));
    } catch {
      // Brak dostępu do storage nie blokuje zmiany w bieżącej sesji.
    }
  };

  useEffect(() => {
    apiFetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        const currentProject = data.find(p => p.id === parseInt(projectId));
        if (currentProject) setProjectName(currentProject.name);
      })
      .catch(() => setProjectName(`Projekt ID: ${projectId}`));
  }, [projectId]);

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', backgroundColor: '#ffffff' }}>
      
      {/* efekty hover w sidebarze */}
      <style>{`
        .sidebar-icon {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 50px;
          height: 50px;
          border-radius: 12px;
          margin-bottom: 15px;
          text-decoration: none;
          color: black;
          transition: background-color 0.2s ease;
        }
        .sidebar-icon:hover {
          background-color: #f3f4f6; /* Jasnoszary hover a'la Pinterest */
        }
      `}</style>

      {/* SIDEBAR */}
      <nav style={{ 
        width: '80px',
        flexShrink: 0,
        borderRight: '1px solid #e5e7eb', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px 0' 
      }}>
        
        {/* ICONA LOGA PROJEKTU / POWRÓT DO STRONY GŁÓWNEJ */}
        <Link to="/" title="Strona główna" style={{ textDecoration: 'none', marginBottom: '40px' }}>
            <img src={logoIcon} alt="Logo" style={{ width: '70px', height: '70px' }} />
        </Link>

        {/* LINKI Z IKONAMI (Zastosowanie NavLink dla stanu active) */}
        <NavLink to={`/project/${projectId}/characters`} title="Postacie" className="sidebar-icon">
          {({ isActive }) => (
            <img
             src={charactersIcon}
            alt="Postacie"
            style={{ fontSize: '48px', opacity: isActive ? 1 : 0.4, width: '32px', height: '32px' }}
            />
          )}
        </NavLink>

        <NavLink to={`/project/${projectId}/chapters`} title="Rozdziały" className="sidebar-icon">
          {({ isActive }) => (
            <img
             src={chaptersIcon}
            alt="Rozdziały"
            style={{ fontSize: '48px', opacity: isActive ? 1 : 0.4, width: '32px', height: '32px' }}
            />
          )}
        </NavLink>

        <NavLink to={`/project/${projectId}/relationships`} title="Relacje" className="sidebar-icon">
        {({ isActive }) => (
            <img
             src={relationshipsIcon}
            alt="Relacje"
            style={{ fontSize: '48px', opacity: isActive ? 1 : 0.4, width: '32px', height: '32px' }}
            />
        )}
        </NavLink>

        <NavLink to={`/project/${projectId}/inspirations`} title="Inspiracje" className="sidebar-icon">
          {({ isActive }) => <InspirationsIcon isActive={isActive} />}
        </NavLink>

        <NavLink to={`/project/${projectId}/world-elements`} title="Elementy świata" className="sidebar-icon">
          {({ isActive }) => <WorldElementsIcon isActive={isActive} />}
        </NavLink>

        <NavLink to={`/project/${projectId}/notes`} title="Notatki" className="sidebar-icon">
          {({ isActive }) => (
            <NotesIcon isActive={isActive || location.pathname.startsWith(`/project/${projectId}/tasks`)} />
          )}
        </NavLink>
        
      </nav>

      {/* 2. PRAWA STRONA (Header + Kontent) */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        <header style={{ 
          height: '65px', 
          flexShrink: 0,
          borderBottom: '1px solid #e5e7eb', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '0 24px' 
        }}>
          {/* Nazwa obecnego projektu */}
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#111827' }}>
            {projectName}
          </h2>

          <div className="project-header-actions">
            <TaskReminderBell
              error={remindersError}
              isBannerVisible={isReminderBannerVisible}
              isOpen={isReminderPanelOpen}
              reminders={reminders}
              onBannerVisibilityChange={updateReminderBannerVisibility}
              onOpenChange={setIsReminderPanelOpen}
              onOpenTask={(taskId) => navigate(`/project/${projectId}/tasks/${taskId}`)}
            />
            <UserMenu />
          </div>
        </header>

        {isReminderBannerVisible && (
          <TaskReminderBanner
            reminders={reminders}
            onOpenAll={() => setIsReminderPanelOpen(true)}
            onOpenTask={(taskId) => navigate(`/project/${projectId}/tasks/${taskId}`)}
          />
        )}

        {/* GŁÓWNY OBSZAR ROBOCZY */}
        <main style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: isFullscreenView ? 0 : '30px',
          scrollbarGutter: isCharacterView ? 'stable' : undefined,
        }}>
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default ProjectLayout;

function InspirationsIcon({ isActive }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Inspiracje"
      style={{
        width: '32px',
        height: '32px',
        opacity: isActive ? 1 : 0.4,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    >
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v5h4M9 12h7M9 16h7" />
    </svg>
  );
}

function WorldElementsIcon({ isActive }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Elementy świata"
      style={{
        width: '32px',
        height: '32px',
        opacity: isActive ? 1 : 0.4,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.3 2.5 3.5 5.5 3.5 9S14.3 18.5 12 21M12 3C9.7 5.5 8.5 8.5 8.5 12S9.7 18.5 12 21" />
    </svg>
  );
}

function NotesIcon({ isActive }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Notatki"
      style={{
        width: '32px',
        height: '32px',
        opacity: isActive ? 1 : 0.4,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    >
      <path d="M5 3h14v18H5z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}
