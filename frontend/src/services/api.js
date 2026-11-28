const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Não foi possível conectar à API. Verifique a conexão e tente novamente.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.erro || `A solicitação falhou (${response.status}).`, response.status);
  }
  return data;
}

export const api = {
  emitir: (tipo) => request('/senhas/emitir', { method: 'POST', body: { tipo } }),
  painel: () => request('/senhas/painel'),
  login: (login, senha) => request('/auth/login', { method: 'POST', body: { login, senha } }),
  listarGuiches: (token) => request('/guiches', { token }),
  chamarProxima: (guiche_id, token) =>
    request('/senhas/chamar-proxima', { method: 'POST', body: { guiche_id }, token }),
  rechamar: (id, token) => request(`/senhas/${id}/rechamar`, { method: 'POST', token }),
  iniciar: (id, token) => request(`/senhas/${id}/iniciar`, { method: 'POST', token }),
  finalizar: (id, token) => request(`/senhas/${id}/finalizar`, { method: 'POST', token }),
  naoCompareceu: (id, token) =>
    request(`/senhas/${id}/nao-compareceu`, { method: 'POST', token }),
  relatorio: (periodo, data, token) =>
    request(`/relatorios?periodo=${encodeURIComponent(periodo)}&data=${encodeURIComponent(data)}`, { token }),
  listarUsuarios: (token) => request('/usuarios', { token }),
  criarUsuario: (dados, token) => request('/usuarios', { method: 'POST', body: dados, token }),
  atualizarUsuario: (id, dados, token) =>
    request(`/usuarios/${id}`, { method: 'PATCH', body: dados, token }),
  criarGuiche: (dados, token) => request('/guiches', { method: 'POST', body: dados, token }),
  atualizarGuiche: (id, dados, token) =>
    request(`/guiches/${id}`, { method: 'PATCH', body: dados, token }),
};
