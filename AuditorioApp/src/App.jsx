import { useMemo, useState } from "react";
import Panel from "./components/Panel";
import IconButton from "./components/IconButton";
import "./App.css";

function BulbIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 21h6M10 17h4M8.5 14.5c-1.6-1.3-2.5-3-2.5-5
           a6 6 0 1 1 12 0c0 2-1 3.7-2.5 5
           -.7.6-1.2 1.2-1.5 2H10c-.3-.8-.8-1.4-1.5-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PresentationIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 4h16v10H4V4Zm8 10v6m-4 0h8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SpeakerMuteIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M11 5 7 9H4v6h3l4 4V5Zm7 4 2 2m0-2-2 2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 12h.01M12 12h.01M18 12h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function App() {
  const [presentationOn, setPresentationOn] = useState(false);

  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);

  const [hdmiScene, setHdmiScene] = useState(0); // 0..2
  const [lightScene, setLightScene] = useState(0); // 0..2
  const lightStatus = useMemo(() => (lightScene === 0 ? "LIGADO" : "LIGADO"), [lightScene]);

  const shownVolume = muted ? 0 : volume;

  return (
    <div className="app">
      <div className="stage">
        <div className="grid">
          {/* Preview / Placeholder */}
          <Panel title="" className="p-preview">
            <div className="previewBox" />
          </Panel>

          {/* Apresentação */}
          <Panel title="Apresentação" className="p-presentation">
            <div className="stack">
              <button
                className={`pillBtn ${presentationOn ? "is-primary" : ""}`}
                onClick={() => setPresentationOn(true)}
              >
                LIGAR
              </button>
              <button
                className={`pillBtn ${!presentationOn ? "is-primary" : ""}`}
                onClick={() => setPresentationOn(false)}
              >
                DESLIGAR
              </button>
            </div>
          </Panel>

          {/* Controle de Áudio */}
          <Panel title="Controle de Audio" className="p-audio">
            <div className="audioTop">
              <input
                className="slider"
                type="range"
                min="0"
                max="100"
                value={shownVolume}
                onChange={(e) => setVolume(Number(e.target.value))}
                disabled={muted}
              />
              <div className="percent">{shownVolume} %</div>
            </div>

            <div className="audioBtns">
              <IconButton
                active={muted}
                onClick={() => setMuted((v) => !v)}
                ariaLabel="Mute"
              >
                <SpeakerMuteIcon />
              </IconButton>

              <IconButton
                onClick={() => setVolume((v) => Math.min(100, v + 5))}
                ariaLabel="Volume +"
              >
                <PlusIcon />
              </IconButton>

              <IconButton
                onClick={() => setVolume((v) => Math.max(0, v - 5))}
                ariaLabel="Volume -"
              >
                <MinusIcon />
              </IconButton>

              <IconButton onClick={() => {}} ariaLabel="Mais opções">
                <DotsIcon />
              </IconButton>
            </div>
          </Panel>

          {/* Matriz HDMI */}
          <Panel title="Matriz HDMI" className="p-hdmi">
            <div className="row3">
              <IconButton
                active={hdmiScene === 0}
                onClick={() => setHdmiScene(0)}
                ariaLabel="HDMI Cena 1"
              >
                <PresentationIcon />
              </IconButton>
              <IconButton
                active={hdmiScene === 1}
                onClick={() => setHdmiScene(1)}
                ariaLabel="HDMI Cena 2"
              >
                <PresentationIcon />
              </IconButton>
              <IconButton
                active={hdmiScene === 2}
                onClick={() => setHdmiScene(2)}
                ariaLabel="HDMI Cena 3"
              >
                <PresentationIcon />
              </IconButton>
            </div>
          </Panel>

          {/* Luz */}
          <Panel title="Luz" className="p-light">
            <div className="lightWrap">
              <div className="row3">
                <IconButton
                  active={lightScene === 0}
                  onClick={() => setLightScene(0)}
                  ariaLabel="Luz Cena 1"
                >
                  <BulbIcon />
                </IconButton>
                <IconButton
                  active={lightScene === 1}
                  onClick={() => setLightScene(1)}
                  ariaLabel="Luz Cena 2"
                >
                  <BulbIcon />
                </IconButton>
                <IconButton
                  active={lightScene === 2}
                  onClick={() => setLightScene(2)}
                  ariaLabel="Luz Cena 3"
                >
                  <BulbIcon />
                </IconButton>
              </div>

              <div className="statusPill">{lightStatus}</div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
