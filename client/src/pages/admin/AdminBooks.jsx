
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import AdminNav from './AdminNav';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function AdminBooks() {
  const { showToast } = useToast();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    totalCopies: 3,
    genreId: '',
    coverImage: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [booksRes, genresRes] = await Promise.all([
        api.get('/books', { params: { page: 1, limit: 100 } }),
        api.get('/genres'),
      ]);
      const items = Array.isArray(booksRes.data) ? booksRes.data : booksRes.data.items || [];
      setBooks(items);
      setGenres(Array.isArray(genresRes.data) ? genresRes.data : []);
    } catch {
      showToast('Failed to load catalog records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateBook = async (e) => {
    e.preventDefault();
    if (!form.genreId) {
      showToast('Please select a genre.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/books', {
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        totalCopies: Number(form.totalCopies),
        genreId: Number(form.genreId),
        ...(form.coverImage.trim() ? { coverImage: form.coverImage.trim() } : {}),
      });
      showToast('Book added to catalog.', 'success');
      setForm({ title: '', author: '', isbn: '', totalCopies: 3, genreId: '', coverImage: '' });
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not add book.';
      showToast(Array.isArray(msg) ? msg.join(', ') : msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBook = async (id, title) => {
    try {
      await api.delete(`/books/${id}`);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      showToast(`Deleted "${title}".`, 'info');
    } catch (err) {
      const msg = err.response?.data?.message || 'Cannot delete book with active borrow records.';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Librarian Admin Portal</h1>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          Add new books, manage inventory, and oversee library operations
        </p>
      </div>

      <AdminNav />

      {/* Add New Book Form */}
      <form
        onSubmit={handleCreateBook}
        className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-charcoal dark:text-linen">Add New Book</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Book Title"
            required
            className="px-3.5 py-2.5 text-sm"
          />
          <input
            name="author"
            value={form.author}
            onChange={handleChange}
            placeholder="Author Name"
            required
            className="px-3.5 py-2.5 text-sm"
          />
          <input
            name="isbn"
            value={form.isbn}
            onChange={handleChange}
            placeholder="Unique ISBN (e.g. 978-0140449136)"
            required
            className="px-3.5 py-2.5 text-sm"
          />
          <select
            name="genreId"
            value={form.genreId}
            onChange={handleChange}
            required
            className="px-3.5 py-2.5 text-sm"
          >
            <option value="">Select Genre</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="totalCopies"
            min={1}
            value={form.totalCopies}
            onChange={handleChange}
            placeholder="Total Copies"
            required
            className="px-3.5 py-2.5 text-sm"
          />
          <input
            name="coverImage"
            value={form.coverImage}
            onChange={handleChange}
            placeholder="Cover Image URL (optional)"
            className="px-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold disabled:opacity-50 transition"
        >
          {submitting ? 'Adding Book...' : 'Add Book to Catalog'}
        </button>
      </form>

      {/* Catalog Table */}
      {loading ? (
        <SkeletonLoader count={3} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-linen dark:bg-charcoal">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-charcoal-slate text-xs uppercase text-charcoal-muted dark:text-gray-400">
              <tr>
                <th className="px-4 py-3.5">Title</th>
                <th className="px-4 py-3.5">Author</th>
                <th className="px-4 py-3.5">Genre</th>
                <th className="px-4 py-3.5">Copies</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {books.map((book) => (
                <tr key={book.id}>
                  <td className="px-4 py-3.5 font-semibold text-charcoal dark:text-linen">{book.title}</td>
                  <td className="px-4 py-3.5 text-charcoal-muted dark:text-gray-300">{book.author}</td>
                  <td className="px-4 py-3.5">{book.genre?.name || '-'}</td>
                  <td className="px-4 py-3.5">
                    {book.availableCopies} / {book.totalCopies}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteBook(book.id, book.title)}
                      className="px-3 py-1.5 rounded-lg bg-terracotta/15 text-terracotta hover:bg-terracotta hover:text-white text-xs font-semibold transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}