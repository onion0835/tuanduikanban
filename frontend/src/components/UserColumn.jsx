import React from 'react';
import ProjectCard from './ProjectCard';

const UserColumn = ({ user, projects, tasks, isCurrentUser, onAddTask, onToggleComplete }) => {
  // Group tasks by project
  const tasksByProject = tasks.reduce((acc, task) => {
    if (!acc[task.project_id]) {
      acc[task.project_id] = [];
    }
    acc[task.project_id].push(task);
    return acc;
  }, {});

  // Get projects that have tasks for this user
  const projectsWithTasks = projects.filter(
    (project) => tasksByProject[project.id] && tasksByProject[project.id].length > 0
  );

  return (
    <div className={`w-72 min-w-[18rem] bg-gray-50 rounded-lg p-4 ${
      isCurrentUser ? 'ring-2 ring-primary' : ''
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
        {isCurrentUser && (
          <span className="text-xs bg-primary text-white px-2 py-1 rounded">当前</span>
        )}
      </div>

      <div className="space-y-3 max-h-[calc(100vh-180px)] overflow-y-auto pr-1">
        {projectsWithTasks.length > 0 ? (
          projectsWithTasks.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasksByProject[project.id] || []}
              isCurrentUser={isCurrentUser}
              onAddTask={() => onAddTask(user.id, project.id)}
              onToggleComplete={onToggleComplete}
            />
          ))
        ) : (
          <div className="text-center py-8 text-gray-400 text-sm">
            暂无任务
          </div>
        )}

        {isCurrentUser && projectsWithTasks.length > 0 && (
          <button
            onClick={() => onAddTask(user.id, null)}
            className="w-full py-3 px-4 text-center text-sm font-medium text-primary hover:text-primary-hover bg-white hover:bg-blue-50 border-2 border-dashed border-gray-300 hover:border-primary rounded-lg transition-colors"
          >
            + 新建任务
          </button>
        )}

        {isCurrentUser && projectsWithTasks.length === 0 && (
          <button
            onClick={() => onAddTask(user.id, null)}
            className="w-full py-4 px-4 text-center text-sm font-medium text-primary hover:text-primary-hover bg-white hover:bg-blue-50 border-2 border-dashed border-gray-300 hover:border-primary rounded-lg transition-colors"
          >
            + 创建第一个任务
          </button>
        )}
      </div>
    </div>
  );
};

export default UserColumn;
