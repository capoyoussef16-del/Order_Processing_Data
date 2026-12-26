import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logout } from '../services/authService';

export default function AdminLayout() {
  const navigate = useNavigate();                 // inside the component, as its first line
  const link = ({ isActive }) => 'md-nav-link' + (isActive ? ' active' : '');

  return (
    <>
      <header className="md-topbar">
        <span className="md-brand">Bookstore Admin</span>
        <nav className="md-nav">
          <NavLink to="/admin/books" className={link}>Books</NavLink>
          <NavLink to="/admin/authors" className={link}>Authors</NavLink>
          <NavLink to="/admin/publishers" className={link}>Publishers</NavLink>
          <NavLink to="/admin/orders" className={link}>Orders</NavLink>
          <NavLink to="/admin/reports" className={link}>Reports</NavLink>
          <NavLink to="/admin/admins" className={link}>Admins</NavLink>
        </nav>
        <button className="btn btn-secondary btn-sm ms-auto"
                onClick={() => { logout(); navigate('/login'); }}>
          Log out
        </button>
      </header>
      <Outlet />
    </>
  );
}