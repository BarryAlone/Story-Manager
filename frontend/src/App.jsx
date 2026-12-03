import { BrowserRouter as Router, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';

// Importujemy nasze ramki i strony
import GlobalLayout from './GlobalLayout';
import ProjectLayout from './ProjectLayout';
import ProjectList from './ProjectList';
import CharacterList from './CharacterList';
import CharacterDetail from './CharacterDetail';
import ChapterList from './ChapterList';
import RelationshipList from './RelationshipList';
import ChapterDetail from './ChapterDetail';
import AuthProvider from './AuthProvider';
import Login from './Login';
import Register from './Register';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import Profile from './Profile';
import InspirationsPage from './features/inspirations/InspirationsPage';
import WorldElementsPage from './features/world/WorldElementsPage';
import ProjectNotesLayout from './features/notes/ProjectNotesLayout';
import ProjectNotesPage from './features/notes/ProjectNotesPage';
import ProjectNotePage from './features/notes/ProjectNotePage';
import ProjectTaskPage from './features/notes/ProjectTaskPage';
import ProjectTasksPage from './features/notes/ProjectTasksPage';
import useAuth from './useAuth';

function ProtectedRoutes() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Sprawdzanie sesji...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route element={<ProtectedRoutes />}>
            {/* --- GLOBAL --- */}
            <Route element={<GlobalLayout />}>
              <Route path="/" element={<ProjectList />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* --- PROJECT (Parent) --- */}
            <Route path="/project/:projectId" element={<ProjectLayout />}>
              {/* Childs */}
              <Route path="characters" element={<CharacterList />} />
              <Route path="characters/:characterId" element={<CharacterDetail />} />
              <Route path="chapters" element={<ChapterList />} />
              <Route path="chapters/:chapterId" element={<ChapterDetail />} />
              <Route path="relationships" element={<RelationshipList />} />
              <Route path="inspirations" element={<InspirationsPage />} />
              <Route path="world-elements" element={<WorldElementsPage />} />
              <Route element={<ProjectNotesLayout />}>
                <Route path="notes" element={<ProjectNotesPage />} />
                <Route path="notes/:noteId" element={<ProjectNotePage />} />
                <Route path="tasks" element={<ProjectTasksPage />} />
                <Route path="tasks/:taskId" element={<ProjectTaskPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
