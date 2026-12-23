import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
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
        </nav>
      </header>
      <Outlet />
    </>
  );
}