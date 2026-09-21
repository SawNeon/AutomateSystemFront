# Auditório — front de controle

Interface React (Vite) para o sistema de automação do auditório. Conversa com o
backend em `BackAuditorio/automation-backend`, que por sua vez fala **CIP** com a
controladora Crestron AV2.

## A regra que rege esta tela

**O estado dos controles vem do feedback da AV2, nunca do clique.**

O clique só envia o comando. Quem acende o botão é a resposta do equipamento, na
próxima consulta (a cada 1,5 s). Se a controladora não responder, o botão não
acende — e você descobre na hora que não funcionou.

A versão anterior alternava estado local no `onClick`, então tudo parecia
funcionar mesmo sem nada chegar na controladora. Era o mesmo defeito que o
backend tinha ao devolver HTTP 200 sem conexão.

## Rodar

Pré-requisito: backend no ar (veja `BackAuditorio/automation-backend`).

```bash
npm install
```

```bash
npm run dev
```

Abre em `http://localhost:5173`. O Vite faz proxy de `/api` para
`http://localhost:8080` — por isso **não há CORS para configurar**.

Backend em outra máquina:

```bash
BACKEND_URL=http://192.168.1.50:8080 npm run dev
```

O dev server escuta em todas as interfaces (`host: true`), então o tablet na
mesma rede abre pelo IP do notebook.

## O mapa de joins

Todos os controles começam **desabilitados**, com "sem join mapeado" no rodapé do
painel. Isso é deliberado: a AV2 não entende "ligar a luz", ela entende "join
digital 12 apertado". Enquanto não se souber qual join é qual, um botão
habilitado seria mentira.

O mapa vive em um arquivo só: [src/config/joinMap.js](src/config/joinMap.js).
Cada controle precisa de dois números:

- `press` — o join que o painel antigo apertava (o que **enviamos**)
- `feedback` — o join que a controladora devolve (o que **lemos**)

Os números saem da sessão de campo descrita em
`BackAuditorio/automation-backend/TESTE-EM-CAMPO.md`:

1. `GET /api/cip/feedback` — quais joins a controladora reporta (leitura pura)
2. `POST /api/cip/journal/probe/N` — testa o join N e registra o efeito
3. `GET /api/cip/journal` — o diário com tudo que foi descoberto

Preencha, comite, e os controles se habilitam sozinhos.

## Testar sem o auditório

Existe um simulador de AV2 no backend. Em três terminais:

```bash
python ../../../BackAuditorio/automation-backend/scripts/fake-av2.py
```

```bash
powershell -File ../../../BackAuditorio/automation-backend/scripts/run-backend.ps1 --crestron.cip.enabled=true --crestron.cip.host=127.0.0.1 --crestron.cip.ipid=3 --crestron.cip.read-only=false
```

```bash
npm run dev
```

O simulador põe "lâmpadas" nos joins digitais 1 a 8 (um pulso alterna o estado) e
o volume no join analógico 1. Para ver a tela viva, preencha `joinMap.js`
temporariamente com esses números — e **reverta antes de comitar**, senão o mapa
passa a mentir sobre o sistema real.

## Estados da barra de status

A barra existe porque, sem ela, o operador aperta um botão, nada acontece e não
há como saber por quê.

| Cor | Significado | O que fazer |
|---|---|---|
| cinza | verificando | aguardar |
| vermelho | backend fora do ar | subir com `run-backend.ps1` |
| vermelho | CIP desabilitado | `crestron.cip.enabled=true` no `application.yaml` |
| vermelho | não registrado | conferir rede e IP-ID (`GET /api/cip/scan`) |
| âmbar | somente leitura | os botões não acionam nada; `POST /api/cip/unlock` quando a sala estiver segura |
| verde | conectado | operar |

O aviso "N controle(s) sem join mapeado" fica visível até o mapa estar completo.

## Build para produção

Servir o front pelo próprio Spring Boot deixa tudo na mesma origem — sem proxy e
sem CORS:

```bash
npm run build
```

Copie o conteúdo de `dist/` para
`BackAuditorio/automation-backend/src/main/resources/static/`, gere o jar e o
sistema inteiro roda em `http://<ip>:8080`.

## Estrutura

```
src/
  api/av2Client.js      chamadas HTTP; traduz 503/409/offline em erro com significado
  hooks/useAv2.js       consulta status + feedback; única fonte de estado
  config/joinMap.js     o mapa de joins — fonte única de verdade
  components/
    StatusBar.jsx       diagnóstico da conexão
    Panel.jsx           painel com título e rodapé
    IconButton.jsx      botão com estados active/disabled/pending
    icons.jsx           ícones SVG
  App.jsx               composição da tela
```
