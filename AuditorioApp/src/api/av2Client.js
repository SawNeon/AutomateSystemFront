/**
 * Cliente HTTP do backend de automacao.
 *
 * Base de URL: por padrao caminhos relativos (`/api/...`). Em desenvolvimento o
 * Vite faz proxy de `/api` para o backend (veja vite.config.js); em producao o
 * front e servido pelo proprio Spring Boot, mesma origem. Nos dois casos nao ha
 * CORS para configurar -- que era o que quebrava o fetch direto para
 * `http://localhost:8080`.
 *
 * Sobrescreva com VITE_API_BASE se precisar apontar para outra maquina.
 */

const BASE = (import.meta.env.VITE_API_BASE ?? "").replace(/\/+$/, "");

const TIMEOUT_MS = 8000;

/** Erro com o significado do status HTTP do backend traduzido. */
export class Av2Error extends Error {
  constructor(status, mensagem, corpo) {
    super(mensagem);
    this.name = "Av2Error";
    this.status = status;
    this.corpo = corpo;
  }

  /** Comando descartado por falta de conexao com a controladora. */
  get semConexao() {
    return this.status === 503;
  }

  /** Trava de escrita ativa no backend. */
  get travado() {
    return this.status === 409;
  }

  /** O backend nao respondeu (desligado, rede, timeout). */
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
    // aborto e falha de rede caem aqui: para a tela, o backend esta fora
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
    return texto; // alguns endpoints devolvem texto simples
  }
}

// ---------------------------------------------------------------- leitura

export function obterStatus() {
  return pedir("GET", "/api/cip/status");
}

export function obterFeedback() {
  return pedir("GET", "/api/cip/feedback");
}

/** Faz a controladora reenviar o estado de todos os joins. */
export function recarregarFeedback() {
  return pedir("POST", "/api/cip/refresh");
}

// ---------------------------------------------------------------- escrita

/** Toque completo num botao: aperta e solta. E o caso normal. */
export function pulsarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/pulse`);
}

export function apertarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/press`);
}

export function soltarJoin(join) {
  return pedir("POST", `/api/cip/digital/${join}/release`);
}

/** Escala da tela (0..100) para a escala analogica da Crestron (0..65535). */
export function percentualParaAnalogico(percentual) {
  const limitado = Math.min(100, Math.max(0, Number(percentual) || 0));
  return Math.round((limitado / 100) * 65535);
}

/** Escala da Crestron (0..65535) para a da tela (0..100). */
export function analogicoParaPercentual(valor) {
  const limitado = Math.min(65535, Math.max(0, Number(valor) || 0));
  return Math.round((limitado / 65535) * 100);
}

export function definirAnalogico(join, percentual) {
  const valor = percentualParaAnalogico(percentual);
  return pedir("POST", `/api/cip/analog/${join}?value=${valor}`);
}
