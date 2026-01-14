import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import TaskTable from './components/TaskTable';
import { getUsers, getProjects, getTasks, createTask, updateTask, createProject } from './api';

function App() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);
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

  // Handle task creation
  const handleCreateTask = async (userId, projectId, content) => {
    try {
      const newTask = await createTask({
        project_id: projectId,
        user_id: userId,
        content,
      });

      setTasks([newTask, ...tasks]);
    } catch (err) {
      console.error('Error creating task:', err);
      throw err;
    }
  };

  // Handle task update
  const handleUpdateTask = async (taskId, updates) => {
    try {
      const updatedTask = await updateTask(taskId, updates);
      setTasks(tasks.map(task => task.id === taskId ? updatedTask : task));
    } catch (err) {
      console.error('Error updating task:', err);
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
      await handleUpdateTask(taskId, { is_completed: isCompleted ? 1 : 0 });
    } catch (err) {
      console.error('Error updating task:', err);
      alert('更新任务失败，请重试');
    }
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
    <div className="flex flex-col h-screen bg-white">
      <Header
        users={users}
        currentUserId={currentUserId}
        onUserChange={setCurrentUserId}
        showCompleted={showCompleted}
        onShowCompletedChange={setShowCompleted}
      />

      <main className="flex-1 overflow-hidden p-4">
        <TaskTable
          users={users}
          tasks={tasks}
          projects={projects}
          currentUserId={currentUserId}
          showCompleted={showCompleted}
          onToggleComplete={handleToggleComplete}
          onCreateTask={handleCreateTask}
          onUpdateTask={handleUpdateTask}
          onCreateProject={handleCreateProject}
        />
      </main>
    </div>
  );
}

export default App;
