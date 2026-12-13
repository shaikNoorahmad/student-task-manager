import { useState, useEffect, useRef } from 'react';
import Auth from './pages/Auth';

import {
  getProfile,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus
} from './services/api';

import './App.css';

const emptyTask = {
  title: '',
  description: '',
  subject: '',
  priority: 'Medium',
  dueDate: '',
  status: 'Pending'
};

function formatDate(date) {
  return date ? date.slice(0, 10) : '';
}

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('token') || ''
  );

  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState({ ...emptyTask });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate');
  const [activePage, setActivePage] = useState('Dashboard');
  const [loading, setLoading] = useState(Boolean(token));
  const [saving, setSaving] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(Boolean(token));
  const [taskLoadError, setTaskLoadError] = useState('');
  const [pendingIds, setPendingIds] = useState([]);
  const savingRef = useRef(false);
  const pendingRef = useRef(new Set());
  const sessionRef = useRef(0);

  function lockTask(id) {
    if (pendingRef.current.has(id)) return false;
    pendingRef.current.add(id);
    setPendingIds([...pendingRef.current]);
    return true;
  }

  function unlockTask(id) {
    pendingRef.current.delete(id);
    setPendingIds([...pendingRef.current]);
  }

  function resetRequests() {
    sessionRef.current += 1;
    savingRef.current = false;
    pendingRef.current.clear();
    setSaving(false);
    setPendingIds([]);
  }
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const session = sessionRef.current;
    const isCurrent = () => !cancelled && sessionRef.current === session;

    function handleLoadError(error, isProfile) {
      if (!isCurrent()) return;
      if (error.status === 401) {
        sessionRef.current += 1;
        localStorage.removeItem('token');
        setToken('');
        setUser(null);
        setTasks([]);
        setLoading(false);
        setTasksLoading(false);
        savingRef.current = false;
        pendingRef.current.clear();
        setSaving(false);
        setPendingIds([]);
        setShowForm(false);
      } else if (isProfile) {
        setError(error.message || 'Unable to load your account.');
      } else {
        setTaskLoadError(error.message || 'Unable to load tasks.');
      }
    }

    async function loadProfile() {
      try {
        const profile = await getProfile(token);
        if (isCurrent()) setUser(profile);
      } catch (error) {
        handleLoadError(error, true);
      } finally {
        if (isCurrent()) setLoading(false);
      }
    }

    async function loadTasks() {
      try {
        const taskList = await getTasks(token);
        if (isCurrent()) setTasks(taskList);
      } catch (error) {
        handleLoadError(error, false);
      } finally {
        if (isCurrent()) setTasksLoading(false);
      }
    }

    loadProfile();
    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleLogin(userData, userToken) {
    resetRequests();
    setTasksLoading(true);
    setTaskLoadError('');
    localStorage.setItem('token', userToken);
    setUser(userData);
    setTasks([]);
    setError('');
    setSuccess('');
    setLoading(true);
    setToken(userToken);
  }

  function handleLogout() {
    resetRequests();
    setTasksLoading(false);
    setTaskLoadError('');
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setTasks([]);
    setActivePage('Dashboard');
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('dueDate');
    setError('');
    setSuccess('');
    setLoading(false);
    closeForm();
  }

  function handleApiError(error, isForm = false) {
    if (error.status === 401) {
      handleLogout();
      return;
    }

    if (isForm) {
      setFormError(error.message);
    } else {
      setError(error.message);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setTask(previousTask => ({
      ...previousTask,
      [name]: value
    }));
  }

  function openAddForm() {
    if (savingRef.current || tasksLoading || taskLoadError) return;
    setTask({ ...emptyTask });
    setEditingId(null);
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setTask({ ...emptyTask });
    setEditingId(null);
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (savingRef.current || tasksLoading || taskLoadError) return;

    setFormError('');
    setError('');
    setSuccess('');

    if (!task.title.trim() ||
        !task.subject.trim() ||
        !task.dueDate) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const taskData = {
      ...task,
      title: task.title.trim(),
      subject: task.subject.trim(),
      description: task.description.trim()
    };

    const session = sessionRef.current;
    const id = editingId;
    if (id && !lockTask(id)) return;
    savingRef.current = true;
    setSaving(true);

    try {
      if (editingId) {
        const updatedTask = await updateTask(
          editingId,
          taskData,
          token
        );

        if (sessionRef.current !== session) return;

        setTasks(previousTasks =>
          previousTasks.map(item =>
            item._id === editingId ? updatedTask : item
          )
        );

        setSuccess('Task updated successfully.');

      } else {
        const newTask = await createTask(taskData, token);
        if (sessionRef.current !== session) return;

        setTasks(previousTasks => [
          ...previousTasks,
          newTask
        ]);

        setSuccess('Task created successfully.');
      }

      closeForm();

    } catch (error) {
      if (sessionRef.current === session) handleApiError(error, true);
    } finally {
      if (sessionRef.current === session) {
        savingRef.current = false;
        setSaving(false);
        if (id) unlockTask(id);
      }
    }
  }

  function editTask(selectedTask) {
    if (savingRef.current || pendingRef.current.has(selectedTask._id)) return;
    setTask({
      title: selectedTask.title,
      description: selectedTask.description || '',
      subject: selectedTask.subject,
      priority: selectedTask.priority,
      dueDate: formatDate(selectedTask.dueDate),
      status: selectedTask.status
    });

    setEditingId(selectedTask._id);
    setFormError('');
    setShowForm(true);
  }

  async function removeTask(id) {
    if (pendingRef.current.has(id)) return;
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    if (!lockTask(id)) return;
    const session = sessionRef.current;
    setError('');
    setSuccess('');

    try {
      await deleteTask(id, token);
      if (sessionRef.current !== session) return;

      setTasks(previousTasks =>
        previousTasks.filter(item => item._id !== id)
      );

      setSuccess('Task deleted successfully.');

    } catch (error) {
      if (sessionRef.current === session) handleApiError(error);
    } finally {
      if (sessionRef.current === session) unlockTask(id);
    }
  }

  async function changeStatus(id, status) {
    if (!lockTask(id)) return;
    const session = sessionRef.current;
    setError('');
    setSuccess('');

    try {
      const updatedTask = await updateTaskStatus(
        id,
        status,
        token
      );

      if (sessionRef.current !== session) return;

      setTasks(previousTasks =>
        previousTasks.map(item =>
          item._id === id ? updatedTask : item
        )
      );

      setSuccess('Task status updated.');

    } catch (error) {
      if (sessionRef.current === session) handleApiError(error);
    } finally {
      if (sessionRef.current === session) unlockTask(id);
    }
  }

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    item => item.status === 'Pending'
  ).length;

  const inProgressTasks = tasks.filter(
    item => item.status === 'In Progress'
  ).length;

  const completedTasks = tasks.filter(
    item => item.status === 'Completed'
  ).length;

  const today = new Date();

  const todayDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const upcomingTasks = tasks
    .filter(item =>
      item.status !== 'Completed' &&
      formatDate(item.dueDate) >= todayDate
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const overdueTasks = tasks
    .filter(item =>
      item.status !== 'Completed' &&
      formatDate(item.dueDate) < todayDate
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3
  };

  const filteredTasks = tasks
    .filter(item => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All' ||
        item.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }

      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }

      return a.dueDate.localeCompare(b.dueDate);
    });

  const displayedTasks = activePage === 'Deadlines'
    ? [...overdueTasks, ...upcomingTasks]
    : filteredTasks;

  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="loading-page">
        <h2>Loading your dashboard...</h2>
        <p>Please wait.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="loading-page">
        <p>{error || 'Unable to load your account.'}</p>
        <button
          className="add-task-btn"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
        <button className="cancel-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="sidebar-title">
          <h2>Student Task Manager</h2>
          <p>Academic Planner</p>
        </div>

        <nav className="sidebar-menu">
          {['Dashboard', 'My Tasks', 'Deadlines'].map(page => (
            <button
              key={page}
              type="button"
              className={activePage === page ? 'active' : ''}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <strong>{user.name}</strong>
            <p>{user.email}</p>
          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">

        <header className="dashboard-header">
          <div>
            <h1>{activePage}</h1>
            <p>
              Welcome, {user.name}! Manage your academic tasks.
            </p>
          </div>

          <button
            className="add-task-btn"
            onClick={openAddForm}
            disabled={tasksLoading || Boolean(taskLoadError) || saving}
          >
            + Add Task
          </button>
        </header>

        {tasksLoading && <p role="status">Loading tasks...</p>}

        {taskLoadError && (
          <div className="error-message" role="alert">
            Unable to load tasks: {taskLoadError}
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {success && (
          <div className="success-message" role="status">
            {success}
            <button onClick={() => setSuccess('')}>×</button>
          </div>
        )}

        {!tasksLoading && !taskLoadError && activePage === 'Dashboard' && (
          <section className="stats-container">
            <div className="stat-card total">
              <p>Total Tasks</p>
              <h2>{totalTasks}</h2>
            </div>

            <div className="stat-card pending">
              <p>Pending</p>
              <h2>{pendingTasks}</h2>
            </div>

            <div className="stat-card progress">
              <p>In Progress</p>
              <h2>{inProgressTasks}</h2>
            </div>

            <div className="stat-card completed">
              <p>Completed</p>
              <h2>{completedTasks}</h2>
            </div>
          </section>
        )}

        {!tasksLoading && !taskLoadError && activePage === 'Dashboard' && (
          <section className="upcoming-section">
            <h2>Upcoming Deadlines</h2>

            {upcomingTasks.length === 0 ? (
              <p>No upcoming deadlines.</p>
            ) : (
              upcomingTasks.slice(0, 3).map(item => (
                <div className="deadline-item" key={item._id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.subject}</p>
                  </div>
                  <span>{formatDate(item.dueDate)}</span>
                </div>
              ))
            )}
          </section>
        )}

        {!tasksLoading && !taskLoadError && activePage === 'Dashboard' && overdueTasks.length > 0 && (
          <section className="upcoming-section overdue-section">
            <h2>Overdue Tasks ({overdueTasks.length})</h2>

            {overdueTasks.slice(0, 3).map(item => (
              <div className="deadline-item" key={item._id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.subject}</p>
                </div>
                <span>{formatDate(item.dueDate)}</span>
              </div>
            ))}
          </section>
        )}

        {!tasksLoading && !taskLoadError && (
        <section className="tasks-section">

          <div className="section-heading">
            <h2>
              {activePage === 'Deadlines'
                ? 'Task Deadlines'
                : 'My Tasks'}
            </h2>

            <span>
              {displayedTasks.length}{' '}
              {displayedTasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>

          {activePage !== 'Deadlines' && (
            <div className="filters">
              <input
                type="search"
                placeholder="Search tasks..."
                aria-label="Search tasks"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={event => setPriorityFilter(event.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={event => setSortBy(event.target.value)}
              >
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
                <option value="newest">Newest First</option>
                <option value="title">Task Name</option>
              </select>
            </div>
          )}

          {displayedTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Add a task or change your filters.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Subject</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {displayedTasks.map(item => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.title}</strong>
                        <p className="task-description">
                          {item.description}
                        </p>
                      </td>

                      <td>{item.subject}</td>

                      <td>
                        <span className={
                          `priority ${item.priority.toLowerCase()}`
                        }>
                          {item.priority}
                        </span>
                      </td>

                      <td>
                        {formatDate(item.dueDate)}

                        {item.status !== 'Completed' &&
                          formatDate(item.dueDate) < todayDate && (
                            <p className="overdue-label">Overdue</p>
                          )}
                      </td>

                      <td>
                        <select
                          aria-label={`Status of ${item.title}`}
                          className="status-select"
                          value={item.status}
                          disabled={pendingIds.includes(item._id)}
                          onChange={event =>
                            changeStatus(item._id, event.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>

                      <td>
                        <div className="task-actions">
                          <button
                            className="edit-btn"
                            onClick={() => editTask(item)}
                            disabled={pendingIds.includes(item._id) || saving}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => removeTask(item._id)}
                            disabled={pendingIds.includes(item._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="form-title"
          >
            <div className="modal-header">
              <h2 id="form-title">
                {editingId ? 'Edit Task' : 'Add New Task'}
              </h2>

              <button
                type="button"
                className="close-btn"
                aria-label="Close form"
                onClick={closeForm}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {formError && (
              <div className="error-message" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <label htmlFor="title">Task Title</label>
              <input
                id="title"
                type="text"
                name="title"
                placeholder="Enter task title"
                value={task.title}
                onChange={handleChange}
                maxLength={150}
                required
              />

              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Enter task description"
                value={task.description}
                onChange={handleChange}
                maxLength={1000}
                rows="3"
              />

              <label htmlFor="subject">Subject</label>
              <input
                id="subject"
                type="text"
                name="subject"
                placeholder="Enter subject name"
                value={task.subject}
                onChange={handleChange}
                maxLength={100}
                required
              />

              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={task.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label htmlFor="dueDate">Due Date</label>
              <input
                id="dueDate"
                type="date"
                name="dueDate"
                value={task.dueDate}
                onChange={handleChange}
                required
              />

              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={task.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId ? 'Update Task' : 'Save Task'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
