import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import HomePage from './pages/HomePage';
import DepartmentsPage from './pages/DepartmentsPage';
import EventsPage from './pages/EventsPage';
import ChatPage from './pages/ChatPage';
import AdminPage from './pages/AdminPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  return (
    <>
      <NavBar />
      <main className="main">
        <Routes>
          <Route path="/"            element={<HomePage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/events"      element={<EventsPage />} />
          <Route path="/chat"        element={<ChatPage />} />
          <Route path="/admin"       element={<AdminPage />} />
          <Route path="/contact"     element={<ContactPage />} />
        </Routes>
      </main>
    </>
  );
}
