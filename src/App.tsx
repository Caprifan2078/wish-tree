import AdminPage from './components/AdminPage';
import HomePage from './components/home/HomePage';

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminPage />;
  }
  return <HomePage />;
}
