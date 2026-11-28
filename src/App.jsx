import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Toasts from './components/Toast.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Production from './pages/Production.jsx';
import Quality from './pages/Quality.jsx';
import Chemicals from './pages/Chemicals.jsx';
import Distribution from './pages/Distribution.jsx';
import Energy from './pages/Energy.jsx';

export default function App() {
  return (
    <div className="app">
      <Header />
      <Toasts />
      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/production" element={<Production />} />
          <Route path="/quality" element={<Quality />} />
          <Route path="/chemicals" element={<Chemicals />} />
          <Route path="/distribution" element={<Distribution />} />
          <Route path="/energy" element={<Energy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
