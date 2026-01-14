import React from 'react';

const TaskItem = ({ task, isCurrentUser, onToggleComplete }) => {
  const handleClick = () => {
    if (isCurrentUser) {
      onToggleComplete(task.id, !task.is_completed);
    }
  };

  return (
    <div className={`task-item flex items-start gap-2 py-2 px-3 rounded ${
      task.is_completed ? 'bg-gray-50' : 'bg-white'
    }`}>
      <button
        onClick={handleClick}
        disabled={!isCurrentUser}
        className={`flex-shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
          isCurrentUser ? 'cursor-pointer hover:border-primary' : 'cursor-not-allowed'
        } ${
          task.is_completed
            ? 'bg-success border-success'
            : 'border-gray-300 bg-white'
        }`}
      >
        {task.is_completed && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm ${
          task.is_completed
            ? 'text-gray-400 line-through'
            : 'text-gray-700'
        }`}>
          {task.content}
        </p>
      </div>
    </div>
  );
};

export default TaskItem;
