const BASE = (import.meta.env.VITE_API_BASE ?? "").replace(/\/+$/, "");

const TIMEOUT_MS = 8000;

export class Av2Error extends Error {
  constructor(status, mensagem, corpo) {
    super(mensagem);
    this.name = "Av2Error";
    this.status = status;
    this.corpo = corpo;
  }

  get semConexao() {
    return this.status === 503;
  }

  get travado() {
    return this.status === 409;
  }

  get offline() {
    return this.status === 0;
  }
}

function explicar(status, corpo) {
  if (status === 503) {
    return "Sem conexao com a controladora AV2.";
  }
  if (status === 409) {
    return "Trava de escrita ativa no backend: o comando nao foi enviado.";
  }
  if (status === 0) {
    return "Backend nao respondeu. Ele esta rodando?";
  }
  return corpo ? `HTTP ${status}: ${corpo}` : `HTTP ${status}`;
}

async function pedir(metodo, caminho, { timeoutMs = TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch (causa) {
    clearTimeout(timer);

    throw new Av2Error(0, explicar(0), String(causa));
  }
  clearTimeout(timer);

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Av2Error(resposta.status, explicar(resposta.status, texto), texto);
  }

  if (!texto) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export function obterStatus() {
  return pedir("GET", "/api/cip/status");
}

export function obterFeedback() {
  return pedir("GET", "/api/cip/feedback");
}

export function recarregarFeedback() {
  return pedir("POST", "/api/cip/refresh");
}

export function pulsarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/pulse`);
}

export function apertarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/press`);
}

export function soltarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/release`);
}

export function percentualParaAnalogico(percentual) {
  const limitado = Math.min(100, Math.max(0, Number(percentual) || 0));
  return Math.round((limitado / 100) * 65535);
}

export function analogicoParaPercentual(valor) {
  const limitado = Math.min(65535, Math.max(0, Number(valor) || 0));
  return Math.round((limitado / 65535) * 100);
}

export function definirAnalogico(join, percentual) {
  const valor = percentualParaAnalogico(percentual);
  return pedir("POST", `/api/cip/analog/${join}?value=${valor}`);
}
