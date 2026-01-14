import React from 'react';
import TaskItem from './TaskItem';

const ProjectCard = ({ project, tasks, isCurrentUser, onAddTask, onToggleComplete }) => {
  return (
    <div className="bg-gray-100 rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-900">{project.name}</h3>
        <span className="text-xs text-gray-500">{tasks.length}</span>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            isCurrentUser={isCurrentUser}
            onToggleComplete={onToggleComplete}
          />
        ))}

        {isCurrentUser && (
          <button
            onClick={onAddTask}
            className="w-full py-2 px-3 text-left text-sm text-primary hover:text-primary-hover hover:bg-blue-50 rounded transition-colors"
          >
            + 添加任务
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
