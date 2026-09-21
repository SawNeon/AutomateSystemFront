import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "../api/av2Client";

const INTERVALO_MS = 1500;

/**
 * Liga a tela ao estado real da controladora.
 *
 * A regra desta camada: **o estado dos controles vem do feedback da AV2, nunca
 * do clique.** A versao anterior da tela alternava estado local no onClick, o
 * que fazia tudo parecer funcionando mesmo sem nada chegar na controladora --
 * o mesmo defeito que o backend tinha ao devolver HTTP 200 sem conexao.
 *
 * O clique so envia. Quem muda o botao e a resposta do equipamento.
 */
export function useAv2() {
  const [status, setStatus] = useState(null);
  const [feedback, setFeedback] = useState({
    digitais: {},
    analogicos: {},
    seriais: {},
  });
  const [erro, setErro] = useState(null);
  const [pendentes, setPendentes] = useState({});
  const [carregando, setCarregando] = useState(true);

  const montado = useRef(true);
  const jaRecarregou = useRef(false);

  const consultar = useCallback(async () => {
    try {
      const [novoStatus, novoFeedback] = await Promise.all([
        api.obterStatus(),
        api.obterFeedback(),
      ]);
      if (!montado.current) return;

      setStatus(novoStatus);
      setFeedback({
        digitais: novoFeedback?.digitais ?? {},
        analogicos: novoFeedback?.analogicos ?? {},
        seriais: novoFeedback?.seriais ?? {},
      });
      setErro(null);

      // ao registrar pela primeira vez, pede o estado completo dos joins
      if (novoStatus?.registered && !jaRecarregou.current) {
        jaRecarregou.current = true;
        api.recarregarFeedback().catch(() => {});
      }
      if (!novoStatus?.registered) {
        jaRecarregou.current = false;
      }
    } catch (e) {
      if (!montado.current) return;
      setErro(e);
    } finally {
      if (montado.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    consultar();
    const timer = setInterval(consultar, INTERVALO_MS);
    return () => {
      montado.current = false;
      clearInterval(timer);
    };
  }, [consultar]);

  /** Marca um controle como "enviado, aguardando feedback". */
  const marcarPendente = useCallback((chave, ativo) => {
    setPendentes((anterior) => {
      if (ativo) return { ...anterior, [chave]: true };
      const copia = { ...anterior };
      delete copia[chave];
      return copia;
    });
  }, []);

  const executar = useCallback(
    async (chave, acao) => {
      marcarPendente(chave, true);
      setErro(null);
      try {
        await acao();
        // nao mexe no estado do botao: espera o feedback da controladora
        await consultar();
      } catch (e) {
        setErro(e);
      } finally {
        marcarPendente(chave, false);
      }
    },
    [consultar, marcarPendente],
  );

  const pulsar = useCallback(
    (join, chave = `d${join}`) => executar(chave, () => api.pulsarJoin(join)),
    [executar],
  );

  const definirVolume = useCallback(
    (join, percentual) =>
      executar(`a${join}`, () => api.definirAnalogico(join, percentual)),
    [executar],
  );

  const recarregar = useCallback(
    () => executar("refresh", () => api.recarregarFeedback()),
    [executar],
  );

  /** Estado de um join digital segundo a controladora. */
  const digital = useCallback(
    (join) => {
      if (!Number.isInteger(join)) return false;
      return feedback.digitais?.[join] === true;
    },
    [feedback],
  );

  /** Valor de um join analogico, em 0..100. */
  const analogicoPercentual = useCallback(
    (join) => {
      if (!Number.isInteger(join)) return null;
      const bruto = feedback.analogicos?.[join];
      if (bruto === undefined || bruto === null) return null;
      return api.analogicoParaPercentual(bruto);
    },
    [feedback],
  );

  const registrado = status?.registered === true;
  const travado = status?.readOnly === true;

  return {
    status,
    feedback,
    erro,
    carregando,
    registrado,
    travado,
    /** Da para enviar comando agora? */
    podeComandar: registrado && !travado,
    pendentes,
    pulsar,
    definirVolume,
    recarregar,
    digital,
    analogicoPercentual,
  };
}
