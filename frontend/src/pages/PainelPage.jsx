import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const CACHE_KEY = 'nassauTickets.painel.senhas';
const TYPE_NAMES = { SP: 'Senha prioritária', SE: 'Retirada de exames', SG: 'Senha geral' };

function timeOf(value) {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function findPortugueseVoice(synthesis) {
  const voices = synthesis.getVoices();
  return voices.find((voice) => voice.lang?.toLowerCase().includes('pt-br'))
    || voices.find((voice) => voice.lang?.toLowerCase().startsWith('pt'));
}

function speakInPortuguese(utterance) {
  const synthesis = window.speechSynthesis;
  utterance.lang = 'pt-BR';

  const speak = () => {
    const voice = findPortugueseVoice(synthesis);
    if (voice) utterance.voice = voice;
    synthesis.speak(utterance);
  };

  if (synthesis.getVoices().length) {
    speak();
    return;
  }

  let timeoutId;
  let spoken = false;
  const speakWhenReady = () => {
    if (spoken) return;
    spoken = true;
    synthesis.removeEventListener('voiceschanged', speakWhenReady);
    window.clearTimeout(timeoutId);
    speak();
  };
  synthesis.addEventListener('voiceschanged', speakWhenReady);
  timeoutId = window.setTimeout(speakWhenReady, 1500);
}

function spokenCode(code) {
  const match = String(code || '').match(/-([A-Z]{2})(\d+)$/i);
  if (!match) return String(code || '').split('').join(' ');
  return `${match[1].toUpperCase().split('').join(' ')}, ${match[2].split('').join(' ')}`;
}

function announceCall(senha) {
  if (!('speechSynthesis' in window) || !senha) return;
  const type = TYPE_NAMES[senha.tipo] || 'Senha';
  const counter = senha.guiche_numero == null ? '' : `, guichê ${senha.guiche_numero}`;
  const message = senha.status === 'CHAMADA_NOVAMENTE'
    ? `Última chamada. ${type}, ${spokenCode(senha.codigo)}${counter}`
    : `${type}, ${spokenCode(senha.codigo)}${counter}`;
  const utterance = new SpeechSynthesisUtterance(message);
  window.speechSynthesis.cancel();
  speakInPortuguese(utterance);
}

export default function PainelPage() {
  const [senhas, setSenhas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
      return Array.isArray(saved) ? saved.slice(0, 5) : [];
    } catch {
      return [];
    }
  });
  const [offline, setOffline] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const lastCallRef = useRef(null);
  const audioEnabledRef = useRef(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const data = await api.painel();
        if (!Array.isArray(data.senhas)) throw new Error('Formato inesperado recebido do painel.');
        if (!active) return;
        const next = data.senhas.slice(0, 5);
        const current = next[0];
        const signature = current ? `${current.id}:${current.status}` : null;
        if (lastCallRef.current !== null && signature && signature !== lastCallRef.current &&
          ['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(current.status) && audioEnabledRef.current) {
          announceCall(current);
        }
        lastCallRef.current = signature;
        setSenhas(next);
        setOffline(false);
        localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch {
        if (active) setOffline(true);
      }
    }
    refresh();
    const intervalId = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  function ativarAudio() {
    if ('speechSynthesis' in window) {
      const unlock = new SpeechSynthesisUtterance('Áudio do painel ativado.');
      window.speechSynthesis.cancel();
      speakInPortuguese(unlock);
      setAudioEnabled(true);
      audioEnabledRef.current = true;
    }
  }

  const current = senhas[0];
  return (
    <section className="page panel-page">
      <div className="panel-toolbar">
        <div>
          <span className="eyebrow">Laboratório Nassau</span>
          <h1>Painel de chamadas</h1>
        </div>
        <button className="button button-primary" onClick={ativarAudio} aria-label="Ativar áudio do painel">
          {audioEnabled ? 'Áudio ativado' : 'Ativar Áudio do Painel'}
        </button>
      </div>
      {offline && <div className="connection-banner" role="status">Conexão instável com o servidor — tentando reconectar...</div>}
      <div className="panel-layout">
        <section className={`current-call ${current?.status === 'CHAMADA_NOVAMENTE' ? 'current-call-last' : ''}`} aria-live="polite">
          <div className="call-heading">
            <span className="eyebrow">Senha chamada</span>
            {current?.status === 'CHAMADA_NOVAMENTE' && <span className="last-call-badge">ÚLTIMA CHAMADA</span>}
          </div>
          {current ? (
            <>
              <span className={`type-pill type-${current.tipo}`}>{current.tipo} · {TYPE_NAMES[current.tipo]}</span>
              <strong className="current-code">{current.codigo}</strong>
              <div className="counter-number">Guichê <strong>{current.guiche_numero ?? '—'}</strong></div>
            </>
          ) : (
            <div className="empty-call"><span className="empty-icon" aria-hidden="true">◷</span><strong>Aguardando chamada</strong><p>As próximas senhas serão exibidas aqui.</p></div>
          )}
        </section>
        <aside className="call-history">
          <div className="history-heading"><span className="eyebrow">Chamadas recentes</span><span>Últimas 5</span></div>
          {senhas.length ? (
            <ol className="history-list">
              {senhas.map((senha) => (
                <li className="history-item" key={`${senha.id}-${senha.status}`}>
                  <span className={`history-type type-${senha.tipo}`}>{senha.tipo}</span>
                  <span className="history-copy"><strong>{senha.codigo}</strong><small>{timeOf(senha.segunda_chamada_em || senha.primeira_chamada_em)} · Guichê {senha.guiche_numero ?? '—'}</small></span>
                  {senha.status === 'CHAMADA_NOVAMENTE' && <span className="history-repeat" aria-label="Última chamada">2ª</span>}
                </li>
              ))}
            </ol>
          ) : <p className="empty-history">Nenhuma senha chamada ainda.</p>}
        </aside>
      </div>
      <p className="panel-footer"><span className={`connection-dot ${offline ? 'dot-offline' : ''}`} />{offline ? 'Reconectando ao servidor' : 'Sistema conectado'} · Painel atualizado automaticamente</p>
    </section>
  );
}
