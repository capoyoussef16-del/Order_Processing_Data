import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  // NavLink adds the "active" class to the link of the current page
  const link = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <>
      <nav className="navbar navbar-expand navbar-dark bg-dark px-3">
        <span className="navbar-brand">Bookstore Admin</span>
        <div className="navbar-nav">
          <NavLink to="/admin/books" className={link}>Books</NavLink>
          <NavLink to="/admin/authors" className={link}>Authors</NavLink>
          <NavLink to="/admin/publishers" className={link}>Publishers</NavLink>
        </div>
      </nav>
      <Outlet />   {/* the current page appears here */}
    </>
  );
}