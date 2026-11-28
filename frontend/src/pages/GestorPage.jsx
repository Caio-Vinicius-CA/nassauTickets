import { useCallback, useEffect, useState } from 'react';
import { Feedback, Loading } from '../components/Feedback';
import { api } from '../services/api';

const today = new Date().toLocaleDateString('en-CA');
const emptyReport = { quantitativo: {}, senhas: [], auditoria: [] };

function displayDate(value) {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('pt-BR');
}

function ReportTables({ report }) {
  const data = report || emptyReport;
  return (
    <>
      <section className="surface-card table-card">
        <div className="section-title"><div><span className="eyebrow">Operação</span><h2>Relatório Detalhado das Senhas</h2></div><span className="table-count">{data.senhas.length} registros</span></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Senha</th><th>Tipo</th><th>Status</th><th>Emissão</th><th>Guichê</th><th>Atendente</th><th>Início</th><th>Fim</th><th>Tempo (min)</th></tr></thead>
            <tbody>{data.senhas.map((senha) => (
              <tr key={senha.id}>
                <td><strong>{senha.codigo}</strong></td><td><span className={`history-type type-${senha.tipo}`}>{senha.tipo}</span></td><td>{senha.status}</td>
                <td>{displayDate(senha.emitida_em)}</td><td>{senha.guiche_numero ?? '-'}</td><td>{senha.atendente_nome ?? '-'}</td>
                <td>{senha.inicio_atendimento_em ? displayDate(senha.inicio_atendimento_em) : '-'}</td>
                <td>{senha.fim_atendimento_em ? displayDate(senha.fim_atendimento_em) : '-'}</td><td>{senha.tempo_atendimento_min ?? '-'}</td>
              </tr>
            ))}</tbody>
          </table>
          {!data.senhas.length && <p className="empty-table">Nenhuma senha encontrada neste período.</p>}
        </div>
      </section>
      <section className="surface-card table-card">
        <div className="section-title"><div><span className="eyebrow">Rastreabilidade</span><h2>Relatório de Auditoria</h2></div><span className="table-count">{data.auditoria.length} registros</span></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Atendente</th><th>Guichê</th><th>Senha</th><th>Ação</th><th>1ª Chamada</th><th>2ª Chamada</th><th>Início</th><th>Fim</th></tr></thead>
            <tbody>{data.auditoria.map((item) => {
              const senha = data.senhas.find((row) => row.id === item.senha_id);
              const eventTime = (action) => {
                const event = data.auditoria.find((entry) => entry.senha_id === item.senha_id && entry.acao === action);
                return event ? displayDate(event.registrado_em) : '-';
              };
              return <tr key={item.id}><td>{item.atendente_nome ?? '-'}</td><td>{item.guiche_numero ?? '-'}</td><td><strong>{item.senha_codigo}</strong></td><td>{item.acao}</td><td>{senha?.primeira_chamada_em ? displayDate(senha.primeira_chamada_em) : eventTime('CHAMADA')}</td><td>{senha?.segunda_chamada_em ? displayDate(senha.segunda_chamada_em) : eventTime('RECHAMADA')}</td><td>{senha?.inicio_atendimento_em ? displayDate(senha.inicio_atendimento_em) : eventTime('INICIO_ATENDIMENTO')}</td><td>{senha?.fim_atendimento_em ? displayDate(senha.fim_atendimento_em) : eventTime('FIM_ATENDIMENTO')}</td></tr>;
            })}</tbody>
          </table>
          {!data.auditoria.length && <p className="empty-table">Nenhum evento de auditoria neste período.</p>}
        </div>
      </section>
    </>
  );
}

function Management({ token }) {
  const [tab, setTab] = useState('guiches');
  const [guiches, setGuiches] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [guicheForm, setGuicheForm] = useState({ numero: '', descricao: '' });
  const [userForm, setUserForm] = useState({ nome: '', matricula: '', login: '', senha: '', perfil: 'ATENDENTE' });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [guicheData, userData] = await Promise.all([api.listarGuiches(token), api.listarUsuarios(token)]);
      setGuiches(guicheData);
      setUsuarios(userData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token]);
  useEffect(() => { loadData(); }, [loadData]);

  async function submitGuiche(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.criarGuiche({ ...guicheForm, numero: Number(guicheForm.numero) }, token);
      setGuicheForm({ numero: '', descricao: '' });
      setSuccess('Guichê cadastrado.');
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function submitUser(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.criarUsuario(userForm, token);
      setUserForm({ nome: '', matricula: '', login: '', senha: '', perfil: 'ATENDENTE' });
      setSuccess('Atendente cadastrado.');
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function toggleGuiche(item) {
    setError('');
    setSuccess('');
    try {
      await api.atualizarGuiche(item.id, { ativo: item.ativo ? 0 : 1 }, token);
      setSuccess(`Guichê ${item.numero} atualizado.`);
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function toggleUser(item) {
    setError('');
    setSuccess('');
    try {
      await api.atualizarUsuario(item.id, { ativo: item.ativo ? 0 : 1 }, token);
      setSuccess(`Acesso de ${item.nome} atualizado.`);
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  return (
    <section className="management-section">
      <div className="section-title"><div><span className="eyebrow">Administração</span><h2>Guichês e atendentes</h2></div></div>
      <Feedback error={error} success={success} />
      <div className="tabs" role="tablist" aria-label="Cadastros de gestão">
        <button role="tab" aria-selected={tab === 'guiches'} className={tab === 'guiches' ? 'tab-active' : ''} onClick={() => setTab('guiches')}>Guichês</button>
        <button role="tab" aria-selected={tab === 'usuarios'} className={tab === 'usuarios' ? 'tab-active' : ''} onClick={() => setTab('usuarios')}>Atendentes</button>
      </div>
      {loading ? <Loading /> : tab === 'guiches' ? (
        <div className="management-grid">
          <form className="surface-card form-stack management-form" onSubmit={submitGuiche}>
            <h3>Cadastrar guichê</h3>
            <label>Número<input type="number" min="1" value={guicheForm.numero} onChange={(event) => setGuicheForm({ ...guicheForm, numero: event.target.value })} required /></label>
            <label>Descrição<input value={guicheForm.descricao} maxLength="80" onChange={(event) => setGuicheForm({ ...guicheForm, descricao: event.target.value })} required /></label>
            <button className="button button-primary">Salvar guichê</button>
          </form>
          <section className="surface-card management-list">
            <h3>Guichês cadastrados</h3>
            {guiches.map((item) => <div className="manage-row" key={item.id}><span><strong>Guichê {item.numero}</strong><small>{item.descricao}</small></span><button className={`button button-small ${item.ativo ? 'button-outline' : 'button-quiet'}`} onClick={() => toggleGuiche(item)}>{item.ativo ? 'Ativo · Desativar' : 'Inativo · Ativar'}</button></div>)}
            {!guiches.length && <p className="muted">Nenhum guichê cadastrado.</p>}
          </section>
        </div>
      ) : (
        <div className="management-grid">
          <form className="surface-card form-stack management-form" onSubmit={submitUser}>
            <h3>Cadastrar atendente</h3>
            <label>Nome<input value={userForm.nome} onChange={(event) => setUserForm({ ...userForm, nome: event.target.value })} required /></label>
            <label>Matrícula<input value={userForm.matricula} onChange={(event) => setUserForm({ ...userForm, matricula: event.target.value })} required /></label>
            <label>Login<input value={userForm.login} onChange={(event) => setUserForm({ ...userForm, login: event.target.value })} required /></label>
            <label>Senha inicial<input type="password" minLength="6" value={userForm.senha} onChange={(event) => setUserForm({ ...userForm, senha: event.target.value })} required /></label>
            <label>Perfil<select value={userForm.perfil} onChange={(event) => setUserForm({ ...userForm, perfil: event.target.value })}><option value="ATENDENTE">Atendente</option><option value="GESTOR">Gestor</option></select></label>
            <button className="button button-primary">Salvar atendente</button>
          </form>
          <section className="surface-card management-list">
            <h3>Equipe cadastrada</h3>
            {usuarios.map((item) => <div className="manage-row" key={item.id}><span><strong>{item.nome}</strong><small>{item.login} · {item.perfil}</small></span><button className={`button button-small ${item.ativo ? 'button-outline' : 'button-quiet'}`} onClick={() => toggleUser(item)}>{item.ativo ? 'Ativo · Desativar' : 'Inativo · Ativar'}</button></div>)}
            {!usuarios.length && <p className="muted">Nenhum atendente cadastrado.</p>}
          </section>
        </div>
      )}
    </section>
  );
}

export default function GestorPage({ usuario, token }) {
  const [periodo, setPeriodo] = useState('diario');
  const [data, setData] = useState(today);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setReport(await api.relatorio(periodo, data, token));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [periodo, data, token]);
  useEffect(() => { loadReport(); }, [loadReport]);

  if (usuario?.perfil !== 'GESTOR') {
    return <section className="page"><div className="surface-card access-denied"><span className="eyebrow">Acesso restrito</span><h1>Área do Gestor</h1><p>Entre com um usuário de perfil Gestor para consultar relatórios e cadastros.</p></div></section>;
  }

  const totals = report?.quantitativo || {};
  const avg = totals.tempo_medio_minutos || {};
  return (
    <section className="page manager-page">
      <div className="page-heading">
        <span className="eyebrow">Gestão do laboratório</span>
        <h1>Relatórios &amp; Gestão</h1>
        <p>Indicadores do atendimento, auditoria e administração da equipe.</p>
      </div>
      <div className="report-filters">
        <label>Período<select value={periodo} onChange={(event) => setPeriodo(event.target.value)}><option value="diario">Diário</option><option value="mensal">Mensal</option></select></label>
        <label>Data de referência<input type="date" value={data} onChange={(event) => setData(event.target.value)} /></label>
      </div>
      <Feedback error={error} />
      {loading ? <Loading label="Atualizando relatório…" /> : (
        <>
          <div className="kpi-grid">
            <article className="kpi-card"><span>Total emitidas</span><strong>{totals.emitidas ?? 0}</strong><small>No período selecionado</small></article>
            <article className="kpi-card"><span>Total atendidas</span><strong>{totals.atendidas ?? 0}</strong><small>Concluídas com sucesso</small></article>
            {['SP', 'SE', 'SG'].map((type) => <article className={`kpi-card kpi-${type}`} key={type}><span>TM · {type}</span><strong>{avg[type] == null ? '—' : `${avg[type]} min`}</strong><small>Tempo médio de atendimento</small></article>)}
          </div>
          <ReportTables report={report} />
        </>
      )}
      <Management key={token} token={token} />
    </section>
  );
}
