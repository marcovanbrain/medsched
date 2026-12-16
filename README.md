# medsched

## Demonstração 360°

Use /?demo para explorar a clínica fictícia ou /?demo&tour para alternar oito painéis automaticamente. O relógio simula 15/12/2026 a partir de 09h44. Cada dois segundos representam um minuto a 1×. A simulação pausa às 18h. Use Restaurar dados para reiniciar o dia e descartar alterações. Os 2.000 registros cobrem 6 a 25 de dezembro. As demais datas do calendário não têm consultas.

Os sete perfis são perspectivas da mesma base sintética em memória. Não constituem autorização, login ou vínculo com dados da área de gestão. Não são realizadas chamadas, cobranças ou notificações externas. As alterações se perdem ao recarregar. Os relatórios em Agenda e Financeiro são montados localmente com os filtros ativos. O cálculo de espera usa a duração programada do check-in até a triagem. Os repasses são 35% por consulta concluída, arredondados por atendimento. Teste com node demo/test.mjs e npm run build.

## Gestão em homologação

Em /?gestao, escolha Criar clínica. Use apenas dados fictícios. Cada inscrição cria um espaço independente. Escolha um identificador novo e uma senha exclusiva de pelo menos 12 caracteres. Adicione a chave manual em um autenticador TOTP de 6 dígitos e período de 30 segundos. Não compartilhe a chave. Aguarde um novo código se tiver acabado de usá-lo. Ainda não há recuperação de conta.

Cadastre unidade, especialidade, médico e paciente. Em Recepção, selecione paciente e médico para registrar uma chegada espontânea. A fila permite iniciar e concluir. Atualizar busca alterações feitas por outras pessoas. Em Equipe e acessos, crie um convite individual de uma hora. Médico e paciente exigem vínculo com o cadastro correspondente. A pessoa entra pelo mesmo endereço em Usar convite e configura seu próprio autenticador.

O administrador gerencia a organização de teste. Recepção inclui pacientes e registra chegadas. Enfermagem acompanha e movimenta a fila. Médico vê seus atendimentos. Paciente vê a própria fila. Suporte consulta os cadastros operacionais sem acesso a pacientes. A sessão expira após 15 minutos sem chamadas ou 8 horas totais.

Execute python test_office.py após a compilação, sem DATABASE_URL. Os testes usam uma base SQLite temporária. A agenda pública continua independente dos cadastros. Este protótipo usa um documento versionado por clínica, controle de tentativas em memória e segredo TOTP armazenado no banco. Antes de uso real, implementar proteção criptográfica das chaves, recuperação e revogação de acesso, gestão de retenção, revisão clínica e de segurança, testes de carga e migração de dados. Não inserir dados reais.
MedSched — Plataforma inteligente de gestão de atendimento médico, integrando agendamento, atendimento clínico, gestão operacional, telemedicina e inteligência artificial.

## Agenda de homologação

Demonstração com profissionais e horários fictícios. Cada navegador recebe uma sessão própria de oito horas. Não use para atendimento real. Não há login, prontuário ou triagem nesta entrega.

Use Node 26 e Python 3.14. Execute npm ci, npm run build e pip install -r requirements.txt em ambiente virtual. Rode python check.py e uvicorn server:app. Acesse http://localhost:8000. Sem DATABASE_URL o teste local usa SQLite. No Railway, configure DATABASE_URL pela referência privada do Postgres e PORT=8080. O endpoint /health verifica conectividade.

Para testar, escolha um horário, confirme, abra Minhas consultas e cancele. Em outro navegador a agenda terá estado independente.
