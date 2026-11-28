import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import AtendimentoPage from './pages/AtendimentoPage';
import GestorPage from './pages/GestorPage';
import PainelPage from './pages/PainelPage';
import TotemPage from './pages/TotemPage';
import { api } from './services/api';

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem('nassauTickets.session') || 'null');
    return session?.token && session?.usuario ? session : { token: '', usuario: null };
  } catch {
    return { token: '', usuario: null };
  }
}

function Application() {
  const [session, setSession] = useState(readSession);

  async function login(loginName, password) {
    const result = await api.login(loginName, password);
    const nextSession = { token: result.token, usuario: result.usuario };
    localStorage.setItem('nassauTickets.session', JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function logout() {
    localStorage.removeItem('nassauTickets.session');
    setSession({ token: '', usuario: null });
  }

  return (
    <AppShell usuario={session.usuario} onLogout={logout}>
      <Routes>
        <Route path="/" element={<TotemPage />} />
        <Route path="/totem" element={<TotemPage />} />
        <Route path="/painel" element={<PainelPage />} />
        <Route path="/atendimento" element={<AtendimentoPage usuario={session.usuario} token={session.token} onLogin={login} />} />
        <Route path="/gestor" element={<GestorPage usuario={session.usuario} token={session.token} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return <BrowserRouter><Application /></BrowserRouter>;
}
