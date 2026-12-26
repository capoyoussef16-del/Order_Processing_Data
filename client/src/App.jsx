import { Routes, Route, Navigate } from 'react-router-dom';

import AdminLayout from './layouts/AdminLayout';

import BookList from './pages/admin/BookList';
import PublisherList from './pages/admin/PublisherList';
import AuthorList from './pages/admin/AuthorList';
import OrderList from './pages/admin/OrderList';
import OrderDetails from './pages/admin/OrderDetails';
import Reports from './pages/admin/Reports';
import AdminList from './pages/admin/AdminList';

import BookBrowse from './pages/customer/BookBrowse';
import BookDetails from './pages/customer/BookDetails';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import ProtectedRoute from './components/ProtectedRoute';

import Cart from './pages/customer/Cart';
import CustomerLayout from './layouts/CustomerLayout';

import Checkout from './pages/customer/Checkout';
import OrderHistory from './pages/customer/OrderHistory';

import CustomerOrderDetails from './pages/customer/OrderDetails';

import Profile from './pages/customer/Profile';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Customer-only routes */}
      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/books" element={<BookBrowse />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/orders/:id" element={<CustomerOrderDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="books" replace />} />
          <Route path="books" element={<BookList />} />
          <Route path="authors" element={<AuthorList />} />
          <Route path="publishers" element={<PublisherList />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="orders/:id" element={<OrderDetails />} />
          <Route path="reports" element={<Reports />} />
          <Route path="admins" element={<AdminList />} />
        </Route>
      </Route>

      {/* Default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
