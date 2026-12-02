import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import EmployeePortal from './pages/EmployeePortal';
import AdminPortal from './pages/AdminPortal';

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/employee" element={<EmployeePortal />} />
            <Route path="/admin" element={<AdminPortal />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
