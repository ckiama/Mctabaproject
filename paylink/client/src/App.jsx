import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import CreateLink from './pages/CreateLink';
import PayPage from './pages/PayPage';
import Dashboard from './pages/Dashboard';
import { NotificationProvider } from './context/NotificationContext';
import NotificationBell from './components/NotificationBell';
import ToastNotification from './components/ToastNotification';

function AppShell() {
  const location = useLocation();
  const isPayerRoute = location.pathname.startsWith('/pay/');

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#e9ec9b]' : 'text-zinc-400 hover:text-white'
    }`;

  if (isPayerRoute) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#e6e6de] flex flex-col">
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/pay/:slug" element={<PayPage />} />
          </Routes>
        </main>
      </div>
    );
  }

  return (
    <NotificationProvider userId="default-merchant">
      <div className="min-h-screen bg-[#050505] text-[#e6e6de] flex flex-col">
        <nav className="bg-[#0c0c0c]/90 backdrop-blur border-b border-white/10 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2.5 text-xl font-bold text-[#e6e6de]">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#e9ec9b] text-[#111111] text-sm font-extrabold">
                P
              </span>
              PayLink
            </Link>
            <div className="flex items-center gap-4">
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink
                to="/create"
                className={({ isActive }) =>
                  `text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                    isActive
                      ? 'bg-[#e9ec9b] text-[#111111]'
                      : 'bg-[#a6bfd9] text-[#111111] hover:bg-[#b8cde3]'
                  }`
                }
              >
                Create Link
              </NavLink>
              <NotificationBell />
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create" element={<CreateLink />} />
          </Routes>
        </main>

        <ToastNotification />
      </div>
    </NotificationProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
