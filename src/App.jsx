import { useState, useEffect } from 'react';
import { ShiftsPage } from './features/shifts/ShiftCalendar';
import { LoginPage } from './features/auth/LoginPage';
import { getStoredUser, logout } from './shared/auth';
import { Button } from './components/ui/Button';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const handleLoginSuccess = () => {
    setUser(getStoredUser());
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-800">Shift Management</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">
              {user.id} <span className="text-slate-400">({user.role})</span>
            </span>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="p-6">
        <ShiftsPage />
      </main>
    </div>
  );
}

export default App;
