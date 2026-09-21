import { useEffect, useState } from "react";
import Panel from "./components/Panel";
import IconButton from "./components/IconButton";
import StatusBar from "./components/StatusBar";
import {
  BulbIcon,
  MinusIcon,
  PlusIcon,
  PresentationIcon,
  SpeakerIcon,
  SpeakerMuteIcon,
} from "./components/icons";
import { JOIN_MAP, analogicoMapeado, digitalMapeado } from "./config/joinMap";
import { useAv2 } from "./hooks/useAv2";
import "./App.css";

const AVISO_NAO_MAPEADO =
  "Join ainda não mapeado. Preencha src/config/joinMap.js com o resultado " +
  "da sessão de campo.";

export default function App() {
  const av2 = useAv2();
  const {
    status,
    erro,
    carregando,
    registrado,
    travado,
    podeComandar,
    pendentes,
    pulsar,
    definirVolume,
    recarregar,
    digital,
    analogicoPercentual,
  } = av2;

  /**
   * Dispara um controle digital. Nao altera estado local: quem acende o botao e
   * o feedback da controladora, na proxima consulta.
   */
  function acionar(controle) {
    if (!digitalMapeado(controle)) return;
    pulsar(controle.press);
  }

  function propsDigital(controle, rotulo) {
    const mapeado = digitalMapeado(controle);
    return {
      active: mapeado && digital(controle.feedback),
      disabled: !mapeado || !podeComandar,
      pending: mapeado ? Boolean(pendentes[`d${controle.press}`]) : false,
      onClick: () => acionar(controle),
      ariaLabel: rotulo,
      title: mapeado ? `${rotulo} (join ${controle.press})` : AVISO_NAO_MAPEADO,
    };
  }

  // ------------------------------------------------------------------ volume
  const volumeJoin = JOIN_MAP.audio.volume;
  const volumeMapeado = analogicoMapeado(volumeJoin);
  const volumeDaControladora = analogicoPercentual(volumeJoin.feedback);
  const mudo = digitalMapeado(JOIN_MAP.audio.mute)
    ? digital(JOIN_MAP.audio.mute.feedback)
    : false;

  // valor mostrado enquanto o dedo esta no slider; fora disso manda a AV2
  const [arrastando, setArrastando] = useState(null);
  useEffect(() => {
    if (arrastando === null) return;
    const t = setTimeout(() => setArrastando(null), 4000);
    return () => clearTimeout(t);
  }, [arrastando]);

  // so ha valor real se o dedo esta no slider ou se a controladora reportou
  const temValorDeVolume = arrastando !== null || volumeDaControladora !== null;
  const volumeExibido = arrastando ?? volumeDaControladora ?? 0;

  function comitarVolume(valor) {
    if (!volumeMapeado) return;
    definirVolume(volumeJoin.analog, valor);
    setArrastando(null);
  }

  function ajustarVolume(delta) {
    if (!volumeMapeado) return;
    const base = volumeDaControladora ?? 0;
    comitarVolume(Math.min(100, Math.max(0, base + delta)));
  }

  const volumeIndisponivel = !volumeMapeado || !podeComandar;

  return (
    <div className="app">
      <div className="stage">
        <StatusBar
          status={status}
          erro={erro}
          carregando={carregando}
          registrado={registrado}
          travado={travado}
          onRecarregar={recarregar}
        />

        <div className="grid">
          {/* Preview / espaco reservado */}
          <Panel title="" className="p-preview">
            <div className="previewBox" />
          </Panel>

          {/* Apresentacao */}
          <Panel
            title="Apresentação"
            className="p-presentation"
            footer={
              digitalMapeado(JOIN_MAP.apresentacao.ligar) ? null : (
                <span className="semMapa">sem join mapeado</span>
              )
            }
          >
            <div className="stack">
              <PillButton
                rotulo="LIGAR"
                controle={JOIN_MAP.apresentacao.ligar}
                av2={av2}
                onAcionar={acionar}
              />
              <PillButton
                rotulo="DESLIGAR"
                controle={JOIN_MAP.apresentacao.desligar}
                av2={av2}
                onAcionar={acionar}
              />
            </div>
          </Panel>

          {/* Controle de audio */}
          <Panel
            title="Controle de Áudio"
            className="p-audio"
            footer={
              volumeMapeado ? null : <span className="semMapa">sem join mapeado</span>
            }
          >
            <div className="audioTop">
              <input
                className="slider"
                type="range"
                min="0"
                max="100"
                value={volumeExibido}
                disabled={volumeIndisponivel}
                aria-label="Volume"
                onChange={(e) => setArrastando(Number(e.target.value))}
                onPointerUp={(e) => comitarVolume(Number(e.currentTarget.value))}
                onKeyUp={(e) => comitarVolume(Number(e.currentTarget.value))}
              />
              <div className="percent">
                {temValorDeVolume ? `${volumeExibido} %` : "--"}
              </div>
            </div>

            <div className="audioBtns">
              <IconButton {...propsDigital(JOIN_MAP.audio.mute, "Mudo")}>
                {mudo ? <SpeakerMuteIcon /> : <SpeakerIcon />}
              </IconButton>

              <IconButton
                onClick={() => ajustarVolume(5)}
                disabled={volumeIndisponivel}
                pending={Boolean(pendentes[`a${volumeJoin.analog}`])}
                ariaLabel="Aumentar volume"
                title={volumeMapeado ? "Volume +5%" : AVISO_NAO_MAPEADO}
              >
                <PlusIcon />
              </IconButton>

              <IconButton
                onClick={() => ajustarVolume(-5)}
                disabled={volumeIndisponivel}
                pending={Boolean(pendentes[`a${volumeJoin.analog}`])}
                ariaLabel="Diminuir volume"
                title={volumeMapeado ? "Volume -5%" : AVISO_NAO_MAPEADO}
              >
                <MinusIcon />
              </IconButton>
            </div>
          </Panel>

          {/* Matriz HDMI */}
          <Panel
            title="Matriz HDMI"
            className="p-hdmi"
            footer={
              JOIN_MAP.hdmi.cenas.some(digitalMapeado) ? null : (
                <span className="semMapa">sem join mapeado</span>
              )
            }
          >
            <div className="row3">
              {JOIN_MAP.hdmi.cenas.map((cena, i) => (
                <IconButton key={i} {...propsDigital(cena, `HDMI ${cena.label}`)}>
                  <PresentationIcon />
                </IconButton>
              ))}
            </div>
          </Panel>

          {/* Luz */}
          <Panel title="Luz" className="p-light">
            <div className="lightWrap">
              <div className="row3">
                {JOIN_MAP.luz.cenas.map((cena, i) => (
                  <IconButton key={i} {...propsDigital(cena, `Luz ${cena.label}`)}>
                    <BulbIcon />
                  </IconButton>
                ))}
              </div>

              <LuzStatus av2={av2} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/** Botao em pilula, com os mesmos estados do IconButton. */
function PillButton({ rotulo, controle, av2, onAcionar }) {
  const mapeado = digitalMapeado(controle);
  const ativo = mapeado && av2.digital(controle.feedback);
  const pendente = mapeado && Boolean(av2.pendentes[`d${controle.press}`]);
  const desabilitado = !mapeado || !av2.podeComandar;

  const classes = [
    "pillBtn",
    ativo ? "is-primary" : "",
    pendente ? "is-pending" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      disabled={desabilitado || pendente}
      aria-pressed={ativo}
      aria-busy={pendente}
      title={mapeado ? `${rotulo} (join ${controle.press})` : AVISO_NAO_MAPEADO}
      onClick={() => onAcionar(controle)}
    >
      {rotulo}
    </button>
  );
}

/**
 * Estado da luz segundo a controladora -- nao um texto fixo.
 *
 * Antes era a constante "LIGADO" num useState que ninguem atualizava: dizia
 * LIGADO com a luz apagada.
 */
function LuzStatus({ av2 }) {
  const cenaAtiva = JOIN_MAP.luz.cenas.find(
    (c) => digitalMapeado(c) && av2.digital(c.feedback),
  );

  if (!av2.registrado) {
    return <div className="statusPill statusPill--off">SEM CONEXÃO</div>;
  }
  if (cenaAtiva) {
    return <div className="statusPill">{cenaAtiva.label.toUpperCase()}</div>;
  }
  if (JOIN_MAP.luz.cenas.some(digitalMapeado)) {
    return <div className="statusPill statusPill--off">NENHUMA CENA</div>;
  }
  return <div className="statusPill statusPill--off">NÃO MAPEADO</div>;
}
