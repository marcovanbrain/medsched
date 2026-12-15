# medsched
MedSched — Plataforma inteligente de gestão de atendimento médico, integrando agendamento, atendimento clínico, gestão operacional, telemedicina e inteligência artificial.

## Agenda de homologação

Demonstração com profissionais e horários fictícios. Cada navegador recebe uma sessão própria de oito horas. Não use para atendimento real. Não há login, prontuário ou triagem nesta entrega.

Use Node 26 e Python 3.14. Execute npm ci, npm run build e pip install -r requirements.txt em ambiente virtual. Rode python check.py e uvicorn server:app. Acesse http://localhost:8000. Sem DATABASE_URL o teste local usa SQLite. No Railway, configure DATABASE_URL pela referência privada do Postgres e PORT=8080. O endpoint /health verifica conectividade.

Para testar, escolha um horário, confirme, abra Minhas consultas e cancele. Em outro navegador a agenda terá estado independente.
