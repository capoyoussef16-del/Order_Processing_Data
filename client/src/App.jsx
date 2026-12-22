import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import BookList from './pages/admin/BookList';
import PublisherList from './pages/admin/PublisherList';
import AuthorList from './pages/admin/AuthorList';
import BookBrowse from './pages/customer/BookBrowse';
import BookDetails from './pages/customer/BookDetails';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/books" replace />} />
      <Route path="/books" element={<BookBrowse />} />
      <Route path="/books/:id" element={<BookDetails />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="books" replace />} />
        <Route path="books" element={<BookList />} />
        <Route path="authors" element={<AuthorList />} />
        <Route path="publishers" element={<PublisherList />} />
      </Route>
    </Routes>
  );
}