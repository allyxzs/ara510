import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import twilio from 'twilio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const calls = [
  { id: 'CA-1028', name: 'Mariana Costa', phone: '+55 11 9****-4821', purpose: 'Confirmação de consulta', status: 'Concluída', time: 'Hoje, 09:42', duration: '1m 24s', summary: 'Consulta confirmada para amanhã às 14h. Solicitou lembrete por WhatsApp.', transcript: 'Agente: Olá, Mariana! Aqui é a assistente virtual da Clínica Aurora. Estou ligando para confirmar sua consulta amanhã às 14h.\nMariana: Sim, confirmo.\nAgente: Perfeito. Posso ajudar com mais alguma coisa?\nMariana: Pode mandar um lembrete também.\nAgente: Claro! Anotei seu pedido. Até amanhã!' },
  { id: 'CA-1027', name: 'Rafael Mendes', phone: '+55 21 9****-1106', purpose: 'Follow-up pós-atendimento', status: 'Concluída', time: 'Hoje, 09:18', duration: '2m 03s', summary: 'Cliente avaliou o atendimento com nota 9 e elogiou a equipe.', transcript: 'Agente: Oi, Rafael! Gostaria de saber como foi sua experiência com nosso atendimento.\nRafael: Foi ótimo, nota 9. A equipe foi muito atenciosa.\nAgente: Obrigado pelo retorno! Vamos compartilhar seu elogio com a equipe.' },
  { id: 'CA-1026', name: 'Camila Oliveira', phone: '+55 31 9****-7320', purpose: 'Agendamento', status: 'Agendada', time: 'Hoje, 10:30', duration: '—', summary: 'Ligação ativa programada para qualificar solicitação e oferecer horários.', transcript: 'A transcrição ficará disponível após a chamada.' },
  { id: 'CA-1025', name: 'João Ferreira', phone: '+55 11 9****-9034', purpose: 'Lembrete de consulta', status: 'Não atendeu', time: 'Hoje, 08:55', duration: '—', summary: 'Sem resposta. Nova tentativa prevista conforme política de tentativas.', transcript: 'Sem transcrição: a chamada não foi atendida.' }
];
const appointments = [
  { id: 1, name: 'Mariana Costa', type: 'Retorno clínico', date: 'Amanhã', time: '14:00', status: 'Confirmada' },
  { id: 2, name: 'Camila Oliveira', type: 'Primeira consulta', date: 'Amanhã', time: '15:30', status: 'Aguardando' },
  { id: 3, name: 'João Ferreira', type: 'Avaliação', date: '02 dez', time: '09:00', status: 'Aguardando' },
  { id: 4, name: 'Rafael Mendes', type: 'Retorno clínico', date: '02 dez', time: '10:30', status: 'Confirmada' }
];

app.get('/api/health', (_req, res) => res.json({ ok: true, mode: process.env.ENABLE_LIVE_CALLS === 'true' ? 'live-configured' : 'demo', providers: { twilio: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN), openai: Boolean(process.env.OPENAI_API_KEY), deepgram: Boolean(process.env.DEEPGRAM_API_KEY), elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY) } }));
app.get('/api/dashboard', (_req, res) => res.json({ calls, appointments, stats: { callsToday: 38, resolved: 31, confirmRate: 82, avgDuration: '1m 42s' } }));
app.get('/api/calls', (_req, res) => res.json(calls));
app.post('/api/appointments', (req, res) => {
  const { name, type, date, time, phone } = req.body || {};
  if (![name, type, date, time, phone].every(v => typeof v === 'string' && v.trim())) return res.status(400).json({ error: 'Preencha todos os campos.' });
  const appt = { id: Date.now(), name: name.trim(), type: type.trim(), date: date.trim(), time: time.trim(), status: 'Aguardando', phone: phone.trim() };
  appointments.unshift(appt); res.status(201).json(appt);
});
app.post('/api/calls', async (req, res) => {
  const { name, phone, purpose } = req.body || {};
  if (![name, phone, purpose].every(v => typeof v === 'string' && v.trim())) return res.status(400).json({ error: 'Informe nome, telefone e objetivo da ligação.' });
  const live = process.env.ENABLE_LIVE_CALLS === 'true' && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER && process.env.PUBLIC_BASE_URL;
  if (live) {
    try {
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      const call = await client.calls.create({ to: phone.trim(), from: process.env.TWILIO_PHONE_NUMBER, url: `${process.env.PUBLIC_BASE_URL}/api/voice/outgoing?name=${encodeURIComponent(name.trim())}&purpose=${encodeURIComponent(purpose.trim())}`, method: 'POST' });
      const row = { id: call.sid, name: name.trim(), phone: phone.trim(), purpose: purpose.trim(), status: 'Ligando', time: 'Agora', duration: '—', summary: 'Ligação iniciada via Twilio.', transcript: 'Transcrição será associada quando a chamada terminar.' };
      calls.unshift(row); return res.status(201).json({ call: row, mode: 'live' });
    } catch (err) { return res.status(502).json({ error: `Não foi possível iniciar a chamada: ${err.message}` }); }
  }
  const row = { id: `DEMO-${Date.now().toString().slice(-5)}`, name: name.trim(), phone: phone.trim(), purpose: purpose.trim(), status: 'Simulação', time: 'Agora', duration: '—', summary: 'Simulação local criada. Nenhuma ligação telefônica foi realizada.', transcript: 'Modo demonstração: conecte a telefonia para realizar uma chamada real.' };
  calls.unshift(row); res.status(201).json({ call: row, mode: 'demo' });
});
app.post('/api/voice/incoming', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const gather = twiml.gather({ input: 'speech', language: 'pt-BR', action: '/api/voice/collect', method: 'POST', timeout: 5 });
  gather.say({ language: 'pt-BR' }, 'Olá! Você está falando com a assistente virtual. Como posso ajudar?');
  twiml.say({ language: 'pt-BR' }, 'Não consegui ouvir sua resposta. Até logo.');
  res.type('text/xml').send(twiml.toString());
});
app.post('/api/voice/collect', (req, res) => {
  const speech = (req.body.SpeechResult || '').slice(0, 500);
  const twiml = new twilio.twiml.VoiceResponse();
  twiml.say({ language: 'pt-BR' }, speech ? `Entendi. Você disse: ${speech}. Um atendente virtual vai registrar sua solicitação. Obrigado por ligar.` : 'Não consegui identificar o motivo. Por favor, tente novamente mais tarde.');
  twiml.hangup(); res.type('text/xml').send(twiml.toString());
});
app.post('/api/voice/outgoing', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const name = String(req.query.name || '');
  const purpose = String(req.query.purpose || '');
  twiml.say({ language: 'pt-BR' }, `Olá${name ? `, ${name}` : ''}. Esta é uma ligação automática de demonstração do ARA 510 sobre ${purpose || 'um lembrete'}. Esta ligação está sendo realizada por um agente virtual.`);
  twiml.hangup(); res.type('text/xml').send(twiml.toString());
});
app.listen(port, () => console.log(`ARA 510 running at http://localhost:${port}`));
