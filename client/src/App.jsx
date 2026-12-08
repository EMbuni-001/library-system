import { Navigate, Route, Routes } from 'react-router-dom';
import BackToTop from './components/BackToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Navbar from './components/Navbar';

function PlaceholderPage({ title }) {
  return <main className="mx-auto min-h-[60vh] w-full max-w-7xl px-4 py-10 sm:px-6"><h1 className="text-3xl font-semibold text-charcoal">{title}</h1><p className="mt-3 text-charcoal/70">This section is ready for its library features.</p></main>;
}
export default function App() {
  return <ErrorBoundary><div className="flex min-h-screen flex-col"><Navbar/><Routes><Route path="/" element={<Navigate to="/catalog" replace/>}/><Route path="/catalog" element={<PlaceholderPage title="Catalog"/>}/><Route path="/spaces" element={<PlaceholderPage title="Study Spaces"/>}/><Route path="/reading-list" element={<PlaceholderPage title="Reading List"/>}/><Route path="/my-activity" element={<PlaceholderPage title="Borrowed Books & Booked Spaces"/>}/><Route path="/settings" element={<PlaceholderPage title="Settings"/>}/><Route path="/login" element={<PlaceholderPage title="Sign in"/>}/><Route path="*" element={<PlaceholderPage title="Page not found"/>}/></Routes><Footer/><BackToTop/></div></ErrorBoundary>;
}
