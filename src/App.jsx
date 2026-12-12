import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Toasts from './components/Toast.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Production from './pages/Production.jsx';
import Quality from './pages/Quality.jsx';
import Chemicals from './pages/Chemicals.jsx';
import Distribution from './pages/Distribution.jsx';
import Energy from './pages/Energy.jsx';
import Meters from './pages/Meters.jsx';

/** Everything except /login needs a signed-in user. */
function Protected() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return (
    <div className="app">
      <Header />
      <Toasts />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/production" element={<Production />} />
        <Route path="/quality" element={<Quality />} />
        <Route path="/chemicals" element={<Chemicals />} />
        <Route path="/distribution" element={<Distribution />} />
        <Route path="/energy" element={<Energy />} />
        <Route path="/meters" element={<Meters />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
