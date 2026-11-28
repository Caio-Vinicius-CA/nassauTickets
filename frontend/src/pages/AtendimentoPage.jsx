import { useEffect, useState } from 'react';
import { Feedback, Loading } from '../components/Feedback';
import { api } from '../services/api';

const STATES = {
  CHAMADA: 'Senha chamada',
  CHAMADA_NOVAMENTE: 'Última chamada',
  EM_ATENDIMENTO: 'Em atendimento',
};

function LoginForm({ onLogin }) {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onLogin(login, senha);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-card">
      <span className="eyebrow">Acesso da equipe</span>
      <h1>Terminal do Atendente</h1>
      <p>Entre para iniciar e acompanhar atendimentos.</p>
      <Feedback error={error} />
      <form className="form-stack" onSubmit={submit}>
        <label>Login<input autoComplete="username" value={login} onChange={(event) => setLogin(event.target.value)} required /></label>
        <label>Senha<input type="password" autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} required /></label>
        <button className="button button-primary button-full" disabled={loading}>{loading ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="hint">Acesso de teste: <strong>atendente1</strong> / <strong>123456</strong> ou <strong>gestor</strong> / <strong>123456</strong></p>
    </section>
  );
}

export default function AtendimentoPage({ usuario, token, onLogin }) {
  const [guiches, setGuiches] = useState([]);
  const [guicheId, setGuicheId] = useState('');
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingGuiches, setLoadingGuiches] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoadingGuiches(true);
    api.listarGuiches(token)
      .then((result) => {
        if (!active) return;
        if (!Array.isArray(result)) throw new Error('Formato inesperado recebido ao listar guichês.');
        setGuiches(result.filter((guiche) => Boolean(guiche.ativo)));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoadingGuiches(false); });
    return () => { active = false; };
  }, [token]);

  async function executar(action, message) {
    if (!current?.id) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const updated = await action(current.id, token);
      setCurrent(updated);
      setSuccess(message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function chamarProxima() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const senha = await api.chamarProxima(guicheId, token);
      setCurrent(senha);
      setSuccess(`Senha ${senha.codigo} chamada no guichê selecionado.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  if (!usuario || !token) return <LoginForm onLogin={onLogin} />;

  const canRepeat = current?.status === 'CHAMADA';
  const canStart = ['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(current?.status);
  const canFinish = current?.status === 'EM_ATENDIMENTO';
  const canNoShow = ['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(current?.status);
  return (
    <section className="page service-page">
      <div className="page-heading">
        <span className="eyebrow">Olá, {usuario.nome}</span>
        <h1>Terminal do Atendente</h1>
        <p>Selecione o guichê e gerencie o fluxo da senha atual.</p>
      </div>
      <Feedback error={error} success={success} />
      <div className="terminal-grid">
        <section className="surface-card terminal-controls">
          <label className="field-label" htmlFor="guiche">Guichê ativo</label>
          {loadingGuiches ? <Loading label="Carregando guichês…" /> : (
            <select id="guiche" value={guicheId} onChange={(event) => setGuicheId(event.target.value)}>
              <option value="">Selecione um guichê</option>
              {guiches.map((guiche) => <option value={guiche.id} key={guiche.id}>Guichê {guiche.numero} — {guiche.descricao}</option>)}
            </select>
          )}
          {error.includes('Acesso restrito') && <p className="hint">A listagem de guichês está restrita ao perfil Gestor no backend. Solicite acesso ou ajuste a permissão da rota.</p>}
          <button className="button button-primary button-full" onClick={chamarProxima} disabled={!guicheId || loading || loadingGuiches}>
            {loading ? 'Processando…' : 'Chamar Próxima Senha'}
          </button>
          <div className="control-divider" />
          <p className="muted">Ações da senha em atendimento</p>
          <button className="button button-outline button-full" onClick={() => executar(api.rechamar, 'Senha chamada novamente.')} disabled={!canRepeat || loading}>Chamar Novamente (Última Chamada)</button>
          <button className="button button-outline button-full" onClick={() => executar(api.iniciar, 'Atendimento iniciado.')} disabled={!canStart || loading}>Iniciar Atendimento</button>
          <button className="button button-success button-full" onClick={() => executar(api.finalizar, 'Atendimento finalizado.')} disabled={!canFinish || loading}>Finalizar Atendimento</button>
          <button className="button button-danger-outline button-full" onClick={() => executar(api.naoCompareceu, 'Não comparecimento registrado.')} disabled={!canNoShow || loading}>Não Compareceu (Abandono)</button>
        </section>
        <section className="surface-card active-ticket">
          <span className="eyebrow">Senha atual deste terminal</span>
          {current ? (
            <>
              <span className={`type-pill type-${current.tipo}`}>{current.tipo}</span>
              <strong className="active-ticket-code">{current.codigo}</strong>
              <span className="status-tag">{STATES[current.status] || current.status}</span>
              <p>Guichê {current.guiche_numero ?? guiches.find((item) => String(item.id) === String(guicheId))?.numero ?? '—'}</p>
            </>
          ) : (
            <div className="empty-terminal"><span className="empty-icon" aria-hidden="true">＋</span><strong>Nenhuma senha ativa nesta sessão</strong><p>Chame a próxima senha para começar.</p></div>
          )}
        </section>
      </div>
    </section>
  );
}
