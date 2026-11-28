import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Feedback } from '../components/Feedback';

const RECEIPT_DURATION_SECONDS = 8;

const TYPES = [
  { code: 'SP', title: 'Senha Prioritária', description: 'Idosos, gestantes e pessoas com deficiência', color: 'priority' },
  { code: 'SE', title: 'Retirada de Exames', description: 'Retirada de resultados de exames', color: 'exam' },
  { code: 'SG', title: 'Senha Geral', description: 'Atendimento geral do laboratório', color: 'general' },
];

function formatDate(value) {
  const date = value ? new Date(String(value).replace(' ', 'T')) : new Date();
  return Number.isNaN(date.getTime())
    ? new Date().toLocaleString('pt-BR')
    : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function TotemPage() {
  const [senha, setSenha] = useState(null);
  const [loadingType, setLoadingType] = useState('');
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RECEIPT_DURATION_SECONDS);

  useEffect(() => {
    if (!senha) return undefined;

    setSecondsLeft(RECEIPT_DURATION_SECONDS);
    const timeoutId = window.setTimeout(() => setSenha(null), RECEIPT_DURATION_SECONDS * 1000);
    const intervalId = window.setInterval(() => {
      setSecondsLeft((remaining) => Math.max(remaining - 1, 0));
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [senha]);

  async function emitir(tipo) {
    setLoadingType(tipo);
    setError('');
    setSenha(null);
    try {
      const resultado = await api.emitir(tipo);
      setSenha(resultado);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingType('');
    }
  }

  return (
    <section className="page totem-page">
      <div className="page-heading centered">
        <span className="eyebrow">Bem-vindo ao Laboratório Nassau</span>
        <h1>Como podemos ajudar?</h1>
        <p>Selecione o tipo de atendimento para retirar sua senha.</p>
      </div>
      <Feedback error={error} />
      {senha ? (
        <section className="ticket-receipt" aria-live="polite" aria-label="Comprovante da senha">
          <span className={`ticket-type type-${senha.tipo}`}>{senha.tipo}</span>
          <p className="receipt-label">Sua senha</p>
          <strong className="receipt-code">{senha.codigo}</strong>
          <p className="receipt-date">{formatDate(senha.emitida_em)}</p>
          <p className="receipt-instruction">Aguarde sua chamada no painel de atendimento.</p>
          <p className="receipt-countdown">Retornando à tela inicial em {secondsLeft}s...</p>
          <button className="button button-primary" onClick={() => setSenha(null)}>Emitir outra senha</button>
        </section>
      ) : (
        <div className="ticket-options">
          {TYPES.map((type) => (
            <button
              className={`ticket-option option-${type.color}`}
              key={type.code}
              onClick={() => emitir(type.code)}
              disabled={Boolean(loadingType)}
              aria-label={`Emitir ${type.title}`}
            >
              <span className="option-code">{loadingType === type.code ? '…' : type.code}</span>
              <span className="option-copy"><strong>{type.title} ({type.code})</strong><small>{type.description}</small></span>
              <span className="option-arrow" aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      )}
      <p className="privacy-callout"><span aria-hidden="true">●</span> Não solicitamos dados pessoais para emitir sua senha.</p>
    </section>
  );
}
