import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import BookList from './pages/admin/BookList';
import PublisherList from './pages/admin/PublisherList';
import AuthorList from './pages/admin/AuthorList';

// temporary pages, replaced when we build them
const Soon = ({ name }) => <div className="container mt-4"><h2>{name}</h2><p>Coming soon.</p></div>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/books" replace />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="books" replace />} />
        <Route path="books" element={<BookList />} />
        <Route path="authors" element={<AuthorList />} />
        <Route path="publishers" element={<PublisherList />} />
      </Route>
    </Routes>
  );
}