import React, { useState, useEffect } from 'react';

const AddTaskModal = ({ isOpen, projects, currentUserId, defaultProjectId, onClose, onSubmit, onCreateProject }) => {
  const [selectedProjectId, setSelectedProjectId] = useState(defaultProjectId || '');
  const [taskContent, setTaskContent] = useState('');
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedProjectId(defaultProjectId || '');
      setTaskContent('');
      setIsCreatingProject(false);
      setNewProjectName('');
    }
  }, [isOpen, defaultProjectId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      let projectId = selectedProjectId;

      // If creating a new project
      if (isCreatingProject) {
        if (!newProjectName.trim()) {
          alert('请输入项目名称');
          setIsSubmitting(false);
          return;
        }
        const newProject = await onCreateProject(newProjectName.trim());
        projectId = newProject.id;
      } else if (!projectId) {
        alert('请选择项目');
        setIsSubmitting(false);
        return;
      }

      if (!taskContent.trim()) {
        alert('请输入任务内容');
        setIsSubmitting(false);
        return;
      }

      await onSubmit(projectId, taskContent.trim());
      onClose();
    } catch (error) {
      console.error('Error submitting task:', error);
      alert('创建任务失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProjectChange = (e) => {
    const value = e.target.value;
    if (value === 'new') {
      setIsCreatingProject(true);
      setSelectedProjectId('');
    } else {
      setIsCreatingProject(false);
      setSelectedProjectId(value);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">添加新任务</h2>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label htmlFor="project" className="block text-sm font-medium text-gray-700 mb-2">
              选择项目
            </label>
            <select
              id="project"
              value={isCreatingProject ? 'new' : selectedProjectId}
              onChange={handleProjectChange}
              className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
              disabled={isSubmitting}
            >
              <option value="">-- 请选择项目 --</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
              <option value="new">+ 新建项目</option>
            </select>
          </div>

          {isCreatingProject && (
            <div>
              <label htmlFor="newProject" className="block text-sm font-medium text-gray-700 mb-2">
                新项目名称
              </label>
              <input
                type="text"
                id="newProject"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="输入项目名称"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
                autoFocus
                disabled={isSubmitting}
              />
            </div>
          )}

          <div>
            <label htmlFor="taskContent" className="block text-sm font-medium text-gray-700 mb-2">
              任务内容
            </label>
            <textarea
              id="taskContent"
              value={taskContent}
              onChange={(e) => setTaskContent(e.target.value)}
              placeholder="输入任务内容"
              rows={4}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary resize-none"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              disabled={isSubmitting}
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? '创建中...' : '确认'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;
