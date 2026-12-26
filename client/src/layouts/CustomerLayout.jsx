import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { logout } from '../services/authService';

export default function CustomerLayout() {
  const { cartCount, clearCart } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await clearCart();   // the project requires logout to empty the cart
    } catch (err) {
      // offline or expired login: still log out
      console.error('Could not clear the cart:', err.message);
    }
    logout();
    navigate('/login');
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
        <Link className="navbar-brand fw-bold" to="/books">
          B. BOOKSTORE
        </Link>

        <div className="ms-auto d-flex align-items-center gap-3">
          <Link className="nav-link text-white" to="/books">
            Books
          </Link>

          <Link className="nav-link text-white" to="/cart">
            Cart ({cartCount})
          </Link>

          <Link className="nav-link text-white" to="/orders">
            My Orders
          </Link>

          <Link className="nav-link text-white" to="/profile">
            Profile
          </Link>

          <button
            className="btn btn-outline-light btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <Outlet />
    </>
  );
}