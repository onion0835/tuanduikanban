import React, { useState, useEffect, useRef } from 'react';

const ProjectCombobox = ({ value, projects, onSelect, onCreate, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || '');
  const [showCreateOption, setShowCreateOption] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    setShowCreateOption(false);
    // Reset to current value if not confirmed
    if (!projects.find(p => p.name === inputValue)) {
      setInputValue(value || '');
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsOpen(true);

    // Check if input matches any existing project
    const exactMatch = projects.find(p => p.name.toLowerCase() === newValue.toLowerCase());
    setShowCreateOption(!exactMatch && newValue.trim() !== '');
  };

  const handleSelect = (project) => {
    setInputValue(project.name);
    onSelect(project.id, project.name);
    setIsOpen(false);
    setShowCreateOption(false);
  };

  const handleCreate = async () => {
    if (inputValue.trim()) {
      try {
        await onCreate(inputValue.trim());
        setIsOpen(false);
        setShowCreateOption(false);
      } catch (err) {
        console.error('Error creating project:', err);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && showCreateOption) {
      e.preventDefault();
      handleCreate();
    } else if (e.key === 'Escape') {
      handleClose();
    }
  };

  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="选择或输入项目"
        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
      />

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => handleSelect(project)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 focus:outline-none focus:bg-blue-50"
              >
                {project.name}
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-gray-500">
              {inputValue ? '没有匹配的项目' : '开始输入以搜索'}
            </div>
          )}

          {showCreateOption && (
            <button
              type="button"
              onClick={handleCreate}
              className="w-full px-3 py-2 text-left text-sm text-primary hover:bg-blue-50 border-t border-gray-200 font-medium focus:outline-none focus:bg-blue-50"
            >
              + 创建项目 "{inputValue}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const TaskTable = ({
  users,
  tasks,
  projects,
  currentUserId,
  showCompleted,
  onToggleComplete,
  onCreateTask,
  onUpdateTask,
  onCreateProject
}) => {
  const [newTaskRows, setNewTaskRows] = useState({});
  const [editingProject, setEditingProject] = useState({});

  const handleAddNewRow = (userId) => {
    setNewTaskRows({
      ...newTaskRows,
      [userId]: {
        content: '',
        projectId: null,
        projectName: ''
      }
    });
  };

  const handleNewTaskChange = (userId, field, value) => {
    setNewTaskRows({
      ...newTaskRows,
      [userId]: {
        ...newTaskRows[userId],
        [field]: value
      }
    });
  };

  const handleCreateTask = async (userId) => {
    const newTask = newTaskRows[userId];
    if (!newTask?.content?.trim() || !newTask?.projectId) {
      alert('请输入任务内容和选择项目');
      return;
    }

    try {
      await onCreateTask(userId, newTask.projectId, newTask.content.trim());
      // Clear the new task row
      const updated = { ...newTaskRows };
      delete updated[userId];
      setNewTaskRows(updated);
    } catch (err) {
      alert('创建任务失败');
    }
  };

  const handleCancelNewTask = (userId) => {
    const updated = { ...newTaskRows };
    delete updated[userId];
    setNewTaskRows(updated);
  };

  const handleProjectChange = async (taskId, projectId, projectName) => {
    try {
      // Find the project or create it
      let selectedProjectId = projectId;

      if (!projectId && projectName) {
        // Need to create new project
        const newProject = await onCreateProject(projectName);
        selectedProjectId = newProject.id;
      }

      // Update the task with new project
      await onUpdateTask(taskId, { project_id: selectedProjectId });
    } catch (err) {
      console.error('Error updating task project:', err);
      alert('更新项目失败');
    }
  };

  const getUserTasks = (userId) => {
    return tasks
      .filter(task => {
        if (task.user_id !== userId) return false;
        if (!showCompleted && task.is_completed) return false;
        return true;
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  return (
    <div className="h-full overflow-auto bg-white">
      <table className="w-full border-collapse">
        <thead className="bg-gray-100 sticky top-0 z-10">
          <tr>
            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700 w-32">
              成员
            </th>
            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700 w-48">
              项目
            </th>
            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">
              任务内容
            </th>
            <th className="border border-gray-300 px-4 py-3 text-center text-sm font-semibold text-gray-700 w-20">
              状态
            </th>
            <th className="border border-gray-300 px-4 py-3 text-center text-sm font-semibold text-gray-700 w-32">
              操作
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const userTasks = getUserTasks(user.id);
            const isCurrentUser = user.id === currentUserId;
            const hasNewRow = newTaskRows[user.id];

            return (
              <React.Fragment key={user.id}>
                {userTasks.map((task, index) => (
                  <tr
                    key={task.id}
                    className={`${
                      task.is_completed ? 'bg-gray-50' : 'hover:bg-blue-50'
                    } ${isCurrentUser ? 'bg-blue-50/30' : ''}`}
                  >
                    {index === 0 && (
                      <td
                        rowSpan={userTasks.length + (hasNewRow ? 1 : 0) + 1}
                        className={`border border-gray-300 px-4 py-2 text-sm font-medium align-top ${
                          isCurrentUser ? 'bg-primary text-white' : 'bg-gray-50'
                        }`}
                      >
                        {user.name}
                        {isCurrentUser && (
                          <div className="text-xs mt-1 opacity-90">当前用户</div>
                        )}
                      </td>
                    )}
                    <td className="border border-gray-300 px-4 py-2 text-sm">
                      <ProjectCombobox
                        value={task.project_name}
                        projects={projects}
                        onSelect={(projectId, projectName) =>
                          handleProjectChange(task.id, projectId, projectName)
                        }
                        onCreate={async (projectName) => {
                          const newProject = await onCreateProject(projectName);
                          await handleProjectChange(task.id, newProject.id, newProject.name);
                        }}
                        disabled={!isCurrentUser}
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">
                      <span className={task.is_completed ? 'line-through text-gray-400' : ''}>
                        {task.content}
                      </span>
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button
                        onClick={() => onToggleComplete(task.id, !task.is_completed)}
                        disabled={!isCurrentUser}
                        className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                          isCurrentUser ? 'cursor-pointer' : 'cursor-not-allowed'
                        } ${
                          task.is_completed
                            ? 'bg-success border-success'
                            : 'border-gray-300 hover:border-primary'
                        }`}
                      >
                        {task.is_completed && (
                          <svg
                            className="w-4 h-4 text-white"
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
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center text-xs text-gray-500">
                      {new Date(task.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}

                {/* New task row for current user */}
                {hasNewRow && (
                  <tr className="bg-yellow-50">
                    <td className="border border-gray-300 px-4 py-2 text-sm">
                      <ProjectCombobox
                        value={newTaskRows[user.id].projectName}
                        projects={projects}
                        onSelect={(projectId, projectName) => {
                          handleNewTaskChange(user.id, 'projectId', projectId);
                          handleNewTaskChange(user.id, 'projectName', projectName);
                        }}
                        onCreate={async (projectName) => {
                          const newProject = await onCreateProject(projectName);
                          handleNewTaskChange(user.id, 'projectId', newProject.id);
                          handleNewTaskChange(user.id, 'projectName', newProject.name);
                        }}
                        disabled={false}
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-sm">
                      <input
                        type="text"
                        value={newTaskRows[user.id].content}
                        onChange={(e) => handleNewTaskChange(user.id, 'content', e.target.value)}
                        placeholder="输入任务内容"
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        autoFocus
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <div className="w-6 h-6 mx-auto border-2 border-dashed border-gray-300 rounded"></div>
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <div className="flex gap-1 justify-center">
                        <button
                          onClick={() => handleCreateTask(user.id)}
                          className="px-2 py-1 text-xs bg-primary text-white rounded hover:bg-primary-hover"
                          title="保存"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => handleCancelNewTask(user.id)}
                          className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                          title="取消"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Add new task button row */}
                {isCurrentUser && !hasNewRow && (
                  <tr>
                    <td colSpan="4" className="border border-gray-300 px-4 py-2">
                      <button
                        onClick={() => handleAddNewRow(user.id)}
                        className="w-full text-left text-sm text-primary hover:text-primary-hover py-1"
                      >
                        + 添加任务
                      </button>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
