import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import UserColumn from './components/UserColumn';
import AddTaskModal from './components/AddTaskModal';
import { getUsers, getProjects, getTasks, createTask, updateTask, createProject } from './api';

function App() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalContext, setModalContext] = useState({ userId: null, projectId: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [usersData, projectsData, tasksData] = await Promise.all([
        getUsers(),
        getProjects(),
        getTasks(),
      ]);

      setUsers(usersData);
      setProjects(projectsData);
      setTasks(tasksData);

      // Set default current user to first user
      if (usersData.length > 0 && !currentUserId) {
        setCurrentUserId(usersData[0].id);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError('加载数据失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };

  // Handle add task button click
  const handleAddTask = (userId, projectId = null) => {
    setModalContext({ userId, projectId });
    setShowAddModal(true);
  };

  // Handle task submission
  const handleSubmitTask = async (projectId, content) => {
    try {
      const newTask = await createTask({
        project_id: projectId,
        user_id: modalContext.userId,
        content,
      });

      setTasks([newTask, ...tasks]);
    } catch (err) {
      console.error('Error creating task:', err);
      throw err;
    }
  };

  // Handle project creation
  const handleCreateProject = async (name) => {
    try {
      const newProject = await createProject(name);
      setProjects([...projects, newProject]);
      return newProject;
    } catch (err) {
      console.error('Error creating project:', err);
      throw err;
    }
  };

  // Handle toggle task completion
  const handleToggleComplete = async (taskId, isCompleted) => {
    try {
      const updatedTask = await updateTask(taskId, { is_completed: isCompleted ? 1 : 0 });

      setTasks(tasks.map(task => task.id === taskId ? updatedTask : task));
    } catch (err) {
      console.error('Error updating task:', err);
      alert('更新任务失败，请重试');
    }
  };

  // Filter tasks based on completion status
  const getFilteredTasks = (userId) => {
    return tasks.filter(task => {
      if (task.user_id !== userId) return false;
      if (!showCompleted && task.is_completed) return false;
      return true;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        users={users}
        currentUserId={currentUserId}
        onUserChange={setCurrentUserId}
        showCompleted={showCompleted}
        onShowCompletedChange={setShowCompleted}
      />

      <main className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-4 p-6 h-full">
          {users.map((user) => (
            <UserColumn
              key={user.id}
              user={user}
              projects={projects}
              tasks={getFilteredTasks(user.id)}
              isCurrentUser={user.id === currentUserId}
              onAddTask={handleAddTask}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>
      </main>

      <AddTaskModal
        isOpen={showAddModal}
        projects={projects}
        currentUserId={modalContext.userId}
        defaultProjectId={modalContext.projectId}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleSubmitTask}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
}

export default App;
