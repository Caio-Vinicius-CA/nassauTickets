import { Link, NavLink } from 'react-router-dom';

export default function AppShell({ children, usuario, onLogout }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="nassauTickets — página inicial">
          <span className="brand-mark" aria-hidden="true">N</span>
          <span><strong>nassauTickets</strong><small>Atendimento laboratorial</small></span>
        </Link>
        <nav className="main-nav" aria-label="Navegação principal">
          <NavLink to="/totem">Totem (Cliente)</NavLink>
          <NavLink to="/painel">Painel TV</NavLink>
          <NavLink to="/atendimento">Terminal do Atendente</NavLink>
          {usuario?.perfil === 'GESTOR' && <NavLink to="/gestor">Relatórios &amp; Gestão</NavLink>}
        </nav>
        <div className="header-account">
          {usuario ? (
            <>
              <span className="account-name">{usuario.nome}</span>
              <button className="button button-quiet button-small" onClick={onLogout} aria-label="Encerrar sessão">
                Sair
              </button>
            </>
          ) : <span className="privacy-note">Atendimento anônimo</span>}
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <span>Laboratório Nassau</span>
        <span>Atendimento presencial · 07:00–17:00</span>
      </footer>
    </div>
  );
}
