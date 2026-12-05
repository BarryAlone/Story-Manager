import { useNavigate, useOutletContext, useParams } from 'react-router-dom';

import ProjectTasks from './ProjectTasks';
import useProjectNotes from './useProjectNotes';
import useProjectTasks from './useProjectTasks';
import useStoredViewPreference from './useStoredViewPreference';

const TASK_VIEWS = ['list', 'board'];

export default function ProjectTasksPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { openDetailPanel, searchQuery, setSearchQuery } = useOutletContext();
  const tasksController = useProjectTasks(projectId);
  const notesController = useProjectNotes(projectId);
  const [tasksView, setTasksView] = useStoredViewPreference(
    'story-manager:tasks:view:v1',
    TASK_VIEWS,
    'list',
  );

  return (
    <ProjectTasks
      notesController={notesController}
      tasksController={tasksController}
      searchQuery={searchQuery}
      onSearchReset={() => setSearchQuery('')}
      view={tasksView}
      onViewChange={setTasksView}
      onOpenNote={(noteId) => navigate(`/project/${projectId}/notes/${noteId}`)}
      onOpenTask={(taskId, options) => navigate(`/project/${projectId}/tasks/${taskId}`, options)}
      onOpenTaskPanel={(taskId, event) => openDetailPanel('task', taskId, event)}
    />
  );
}
