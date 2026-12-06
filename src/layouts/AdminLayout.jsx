
import { Outlet } from "react-router-dom";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>PC Expert Admin</h2>

        <nav>
          <a href="/admin">Dashboard</a>
          <a href="/admin/symptoms">Kelola Gejala</a>
          <a href="/admin/damages">Kelola Kerusakan</a>
          <a href="/admin/rules">Kelola Aturan</a>
        </nav>
      </aside>

      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
