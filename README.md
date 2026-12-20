<div align="center">
  <img src="public/assets/logo.png" width="420" alt="ARA 510">
  <h1>ARA 510 · Voice Operations</h1>
  <p><strong>Conversas que resolvem, com a voz da sua operação.</strong></p>
  <p>Uma central para chamadas de confirmação, lembretes e follow-up por voz — com agenda, resumo e histórico no mesmo lugar.</p>
  <p>
    <img src="https://img.shields.io/badge/status-prot%C3%B3tipo%20funcional-ff5b35?style=flat-square" alt="Status: protótipo funcional">
    <img src="https://img.shields.io/badge/idioma-Portugu%C3%AAs%20BR-805be7?style=flat-square" alt="Português BR">
    <img src="https://img.shields.io/badge/Node.js-20%2B-43853d?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20+">
    <img src="https://img.shields.io/badge/telefonia-Twilio%20(opcional)-f22f46?style=flat-square&logo=twilio&logoColor=white" alt="Twilio opcional">
  </p>
</div>

---

## Prévia do painel

<p align="center"><img src="public/assets/dashboard-preview.svg" alt="Prévia do painel ARA 510: métricas de ligações, chamadas recentes, agenda e agente de voz" width="100%"></p>

## Ouça a amostra

**Lembrete de consulta · voz sintética gerada para esta demonstração**

<audio controls preload="none" src="public/assets/demo-lembrete.wav">Seu navegador não oferece reprodução de áudio.</audio>

> A amostra é um arquivo de voz sintética, não uma gravação de atendimento real. O áudio usa uma voz de demonstração; idioma e pronúncia podem soar diferentes de uma voz neural em português.

**Número demo:** `+1 (202) 555-0142` — número fictício reservado para exemplos, não atende chamadas. O pacote não inclui uma linha telefônica ativa. No modo demonstração, nenhuma ligação sai para a rede telefônica.

---

## O que já funciona

- **Visão geral:** indicadores, atividade recente, volume de chamadas e estado do agente.
- **Agenda:** criação de consultas e estados de confirmação.
- **Chamadas:** formulário de ligação ativa, histórico, detalhes e resumo/transcrição de exemplo.
- **Modo demo:** fluxo utilizável sem contas externas; simulações ficam em memória enquanto o servidor está rodando.
- **Telefonia Twilio:** rotas de webhook para chamadas recebidas e originadas, com resposta de voz e captura básica de fala em português.
- **Interface responsiva:** painel para desktop e celular, com navegação e modais funcionais.

## Fluxo do produto

```mermaid
flowchart LR
  A[Contato liga ou recebe chamada] --> B[Telefonia Twilio]
  B --> C[Agente ARA 510]
  C --> D[Entende o objetivo e responde]
  D --> E[Agenda ou confirma]
  E --> F[Resumo e histórico]
```

## Stack

| Camada | Tecnologia |
|---|---|
| Interface | HTML, CSS e JavaScript sem framework |
| API | Node.js, Express |
| Telefonia preparada | Twilio Voice e TwiML |
| Voz inteligente | Estrutura preparada para expansão com OpenAI Realtime ou ElevenLabs |
| Transcrição | Ponto de integração previsto para Deepgram |
| Fluxo conversacional | Base organizada para evoluir para LangGraph |

O protótipo já tem o fluxo de voz básico via Twilio. OpenAI Realtime, ElevenLabs, Deepgram e LangGraph estão no escopo de evolução; suas chaves de configuração aparecem no `.env.example`, mas ainda não são usadas pelo fluxo atual. A rota de demonstração por voz coleta uma fala e confirma o que foi entendido, sem persistir transcrição de chamada real.

## Executar localmente

Requer Node.js 20 ou superior.

```bash
npm install
npm start
```

Abra `http://localhost:3000`. O painel e as simulações funcionam sem credenciais de provedores.

Para habilitar chamadas Twilio, defina `ENABLE_LIVE_CALLS=true`, credenciais Twilio, um número com voz e `PUBLIC_BASE_URL` HTTPS no ambiente do servidor. Aponte o webhook de voz recebida para `/api/voice/incoming`. Esse modo executa a saudação e a captura básica de fala implementadas neste protótipo; não conecta ainda um modelo Realtime nem grava transcrições.

## Estrutura

```text
ara-510/
├── public/
│   ├── assets/          # Logo, prévia do painel e áudio demo
│   ├── app.js           # Interações do painel e chamadas à API
│   ├── index.html       # Dashboard
│   └── styles.css       # Interface responsiva
├── server.js            # API, dados demo e webhooks Twilio
├── .env.example         # Variáveis de ambiente
└── package.json
```

## Testes

```bash
npm test
```

A suíte (`tests/guards.test.mjs`, Node test runner, sem dependências novas) confere as guardas do servidor: chamadas reais só com `ENABLE_LIVE_CALLS=true` e configuração Twilio completa, `/api/health` expondo apenas booleanos dos provedores (nunca valores de segredo), teto de payload JSON de 1 MB, fala capturada limitada a 500 caracteres, validação de campos obrigatórios com HTTP 400 e `.env` protegido pelo `.gitignore`. CI: o workflow ainda precisa ser adicionado manualmente pela interface do GitHub.

## Próximas evoluções

1. Conectar conversa em tempo real ao OpenAI Realtime ou ElevenLabs.
2. Persistir chamadas, transcrições e agendamentos em banco de dados.
3. Adicionar sumarização, classificação de intenção e transferência para humano.
4. Incluir consentimento, políticas de tentativas, horários permitidos e gestão de opt-out.
5. Integrar agenda externa e métricas por equipe.

---

<div align="center"><sub>ARA 510 · Voice Operations · 2026</sub></div>
