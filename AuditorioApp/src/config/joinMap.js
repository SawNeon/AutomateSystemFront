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

export function digitalMapeado(controle) {
  return Boolean(controle) && Number.isInteger(controle.press);
}

export function analogicoMapeado(controle) {
  return Boolean(controle) && Number.isInteger(controle.analog);
}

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
