
function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        <h2>Student Task Manager</h2>
        <p>Academic Planner</p>
      </div>

      <nav className="sidebar-menu">
        <button type="button" className="active">Dashboard</button>
        <button type="button">My Tasks</button>
        <button type="button">Deadlines</button>
      </nav>

      <div className="sidebar-footer">
        <button type="button">Logout</button>
      </div>
    </aside>
  );
}

export default Sidebar;
