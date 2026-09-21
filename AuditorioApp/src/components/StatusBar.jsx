import { contarNaoMapeados } from "../config/joinMap";

/**
 * Barra de estado da conexao com a AV2.
 *
 * Existe porque, sem ela, um operador aperta um botao, nada acontece e nao ha
 * como saber por que: backend fora do ar, painel nao registrado, trava de
 * escrita ativa ou join ainda nao mapeado dao todos o mesmo silencio.
 */
export default function StatusBar({
  status,
  erro,
  carregando,
  registrado,
  travado,
  onRecarregar,
}) {
  const faltamMapear = contarNaoMapeados();

  let tom = "neutro";
  let titulo = "Verificando conexão...";
  let detalhe = "";

  if (carregando && !status) {
    tom = "neutro";
    titulo = "Verificando conexão...";
  } else if (erro?.offline) {
    tom = "ruim";
    titulo = "Backend fora do ar";
    detalhe = "Suba com scripts\\run-backend.ps1 e recarregue a página.";
  } else if (!status?.enabled) {
    tom = "ruim";
    titulo = "Cliente CIP desabilitado no backend";
    detalhe = "Defina crestron.cip.enabled=true e o IP-ID no application.yaml.";
  } else if (!registrado) {
    tom = "ruim";
    titulo = `Não registrado na AV2 (IP-ID ${status?.ipid ?? "?"})`;
    detalhe =
      status?.lastError ||
      "Confira a rede e rode GET /api/cip/scan para achar o IP-ID certo.";
  } else if (travado) {
    tom = "atencao";
    titulo = "Registrado, mas em modo somente leitura";
    detalhe =
      "Os botões não vão acionar nada. Libere com POST /api/cip/unlock " +
      "quando a sala estiver segura.";
  } else {
    tom = "bom";
    titulo = `Conectado à AV2 no IP-ID ${status?.ipid}`;
    detalhe = `${status?.digitalJoinsKnown ?? 0} joins digitais conhecidos.`;
  }

  return (
    <div className={`statusBar statusBar--${tom}`} role="status">
      <div className="statusBar__main">
        <span className="statusBar__dot" aria-hidden="true" />
        <div className="statusBar__texto">
          <strong>{titulo}</strong>
          {detalhe ? <span className="statusBar__detalhe">{detalhe}</span> : null}
        </div>
      </div>

      <div className="statusBar__acoes">
        {faltamMapear > 0 ? (
          <span
            className="statusBar__aviso"
            title="Preencha src/config/joinMap.js com os joins descobertos em campo"
          >
            {faltamMapear} controle(s) sem join mapeado
          </span>
        ) : null}

        {erro && !erro.offline ? (
          <span className="statusBar__aviso" title={erro.corpo || ""}>
            {erro.message}
          </span>
        ) : null}

        <button
          type="button"
          className="statusBar__botao"
          onClick={onRecarregar}
          disabled={!registrado}
        >
          Recarregar estado
        </button>
      </div>
    </div>
  );
}
