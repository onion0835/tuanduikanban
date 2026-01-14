import React from 'react';

const Header = ({ users, currentUserId, onUserChange, showCompleted, onShowCompletedChange }) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-full mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">团队任务看板</h1>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <label htmlFor="user-select" className="text-sm font-medium text-gray-700">
                当前用户:
              </label>
              <select
                id="user-select"
                value={currentUserId}
                onChange={(e) => onUserChange(Number(e.target.value))}
                className="block w-32 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-sm"
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => onShowCompletedChange(e.target.checked)}
                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
              />
              <span className="text-sm text-gray-700">显示已完成</span>
            </label>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
