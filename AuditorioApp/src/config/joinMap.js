/**
 * MAPA DE JOINS -- fonte unica de verdade da interface.
 *
 * A AV2 nao entende "ligar a luz". Ela entende "join digital 12 apertado", e o
 * programa SIMPL decide o resto. Cada controle desta tela precisa saber:
 *
 *   press    -> join digital que o painel antigo apertava (o que ENVIAMOS)
 *   feedback -> join digital que a controladora devolve (o que LEMOS)
 *
 * Enquanto `press` for null, o controle aparece desabilitado na tela, com o
 * aviso de que ainda nao foi mapeado. Isso e deliberado: botao que nao faz nada
 * e pior que botao que nem existe.
 *
 * COMO PREENCHER
 * --------------
 * O mapeamento sai da sessao de campo descrita em
 * BackAuditorio/automation-backend/TESTE-EM-CAMPO.md:
 *
 *   1. GET  /api/cip/feedback          -> quais joins a controladora reporta
 *   2. POST /api/cip/journal/probe/N   -> testa o join N e registra o efeito
 *   3. GET  /api/cip/journal           -> o diario com tudo que foi descoberto
 *
 * Achou que o join 12 acende a luz da plateia e que o feedback dela e o 12?
 * Preencha aqui e comite. Este arquivo e a documentacao viva do sistema.
 *
 * Analogicos (volume) vao de 0 a 65535 na Crestron; a tela trabalha em 0..100 e
 * a conversao e feita em av2Client.js.
 */

/** Um controle nao mapeado. Use como placeholder legivel. */
const naoMapeado = { press: null, feedback: null };

export const JOIN_MAP = {
  luz: {
    ligar: { ...naoMapeado },
    desligar: { ...naoMapeado },
    cenas: [
      { label: "Cena 1", ...naoMapeado },
      { label: "Cena 2", ...naoMapeado },
      { label: "Cena 3", ...naoMapeado },
    ],
  },

  apresentacao: {
    ligar: { ...naoMapeado },
    desligar: { ...naoMapeado },
  },

  audio: {
    /** Join analogico do nivel de volume. */
    volume: { analog: null, feedback: null },
    mute: { ...naoMapeado },
  },

  hdmi: {
    cenas: [
      { label: "Entrada 1", ...naoMapeado },
      { label: "Entrada 2", ...naoMapeado },
      { label: "Entrada 3", ...naoMapeado },
    ],
  },
};

/** Um controle digital esta usavel? */
export function digitalMapeado(controle) {
  return Boolean(controle) && Number.isInteger(controle.press);
}

/** O analogico de volume esta usavel? */
export function analogicoMapeado(controle) {
  return Boolean(controle) && Number.isInteger(controle.analog);
}

/** Quantos controles ainda faltam mapear -- mostrado na barra de status. */
export function contarNaoMapeados() {
  const digitais = [
    JOIN_MAP.luz.ligar,
    JOIN_MAP.luz.desligar,
    ...JOIN_MAP.luz.cenas,
    JOIN_MAP.apresentacao.ligar,
    JOIN_MAP.apresentacao.desligar,
    JOIN_MAP.audio.mute,
    ...JOIN_MAP.hdmi.cenas,
  ];
  const faltando = digitais.filter((c) => !digitalMapeado(c)).length;
  return faltando + (analogicoMapeado(JOIN_MAP.audio.volume) ? 0 : 1);
}
