export type Journey = {
 id:string, title:string, patient:string, area:string, doctor:string, place:string,
 panel:string, stages:string[], events:[number,string,string,string,string][],
}
export const journeys:Journey[]=[
{
 id:'triagem',title:'Triagem',patient:'Lívia Duarte',area:'Demanda espontânea',doctor:'Enf. Joana Alves',place:'Unidade Centro',
 panel:'Ficha de enfermagem · T018',
 stages:['Chegada','Acolhimento','Entrevista','Registro','Encaminhamento','Vínculo com a consulta'],
 events:[
 [0,'08:02','Paciente','Cheguei sem consulta marcada. Onde faço meu cadastro?','Atendimento espontâneo'],
 [0,'08:03','Recepção','Já localizei seu cadastro de teste, Lívia. Sua senha é T018.','Senha T018 emitida'],
 [1,'08:05','Enfermagem','Lívia, sou a Joana. Vamos conversar em uma sala reservada.','Sala de acolhimento 1'],
 [2,'08:07','Enfermagem','Qual é o motivo da visita de hoje?','Entrevista em andamento'],
 [2,'08:08','Paciente','Vim trazer os resultados dos exames que a equipe solicitou na última consulta.','Motivo registrado'],
 [3,'08:10','Enfermagem','Registrei seu relato e a chegada dos documentos na ficha de enfermagem.','Ficha T018 preenchida'],
 [4,'08:12','Enfermagem','Vou encaminhar sua ficha ao profissional que fará a avaliação.','Encaminhada à equipe médica'],
 [5,'08:14','Sistema','A ficha T018 foi vinculada à consulta fictícia C104. A classificação clínica fica com a equipe habilitada.','Vínculo T018 → C104']]
},
{
 id:'telemedicina',title:'Telemedicina',patient:'Caio Lima',area:'Retorno virtual',doctor:'Dra. Laura Dias',place:'Sala virtual 04',
 panel:'Teleconsulta · V004',
 stages:['Convite','Identificação','Permissão','Sala de espera','Videochamada','Sessão encerrada'],
 events:[
 [0,'13:48','MedSched','Caio, seu retorno virtual está marcado para as 14h. A sala de espera está disponível.','Convite disponível'],
 [1,'13:49','Paciente','Entrei no portal com minha conta de teste.','Identidade simulada'],
 [2,'13:50','MedSched','Vamos simular a verificação de som e imagem. O navegador não vai ativar a câmera nem o microfone.','Teste de conexão'],
 [2,'13:51','Paciente','Tudo pronto. Posso entrar na sala virtual.','Teste concluído'],
 [3,'13:52','Recepção','Você está na sala de espera. A médica será avisada da sua chegada.','Aguardando profissional'],
 [4,'14:00','Dra. Laura','Olá, Caio. Vamos começar o retorno.','Chamada simulada em curso'],
 [4,'14:18','Paciente','Obrigado, doutora. Vou acompanhar o resumo pelo portal.','Retorno finalizado'],
 [5,'14:19','Sistema','A sala foi encerrada e o convite da demonstração expirou. Nenhuma mídia foi capturada.','Acesso encerrado']]
},
{
 id:'prontuario',title:'Prontuário',patient:'Iara Rocha',area:'Retorno presencial',doctor:'Dr. Hugo Melo',place:'Unidade Jardim',
 panel:'Prontuário fictício · P033',
 stages:['Consulta','Relato','Rascunho','Revisão médica','Assinatura simulada','Histórico'],
 events:[
 [0,'10:00','Dr. Hugo','Abri a consulta C033 e conferi o vínculo com a ficha de Iara.','Consulta C033 aberta'],
 [1,'10:02','Paciente','Trouxe a documentação da consulta anterior para a revisão de hoje.','Relato recebido'],
 [2,'10:03','MedSched','Rascunho para revisão: paciente trouxe documentos anteriores. Nenhum diagnóstico foi gerado.','Rascunho · versão 1'],
 [3,'10:12','Dr. Hugo','Revisei o texto e acrescentei a referência aos documentos apresentados.','Revisado pelo profissional'],
 [4,'10:14','Sistema','O profissional concluiu o registro no roteiro. A assinatura é ilustrativa, sem validade jurídica.','Versão 1 preservada'],
 [5,'10:18','Dr. Hugo','Acrescentei uma nota complementar. A versão original continua disponível no histórico.','1 registro + 1 complemento']]
},
{
 id:'avisos',title:'Notificações',patient:'Diego Nunes',area:'Confirmação de presença',doctor:'Dra. Marina Alves',place:'Unidade Centro',
 panel:'Central de avisos · N021',
 stages:['Preferências','E-mail','WhatsApp','SMS alternativo','Resposta','Conferência'],
 events:[
 [0,'09:00','Paciente','Prefiro receber o comprovante por e-mail e os lembretes por WhatsApp. Se falhar, pode usar SMS.','Preferências registradas'],
 [1,'09:01','E-mail','Comprovante fictício disponível no portal.','E-mail · entregue'],
 [2,'Dia seguinte · 08:00','WhatsApp','A tentativa de enviar o lembrete falhou neste cenário.','WhatsApp · indisponível'],
 [3,'08:03','SMS','Você tem um compromisso amanhã. Entre no portal para confirmar.','SMS · entregue'],
 [4,'08:06','Paciente','Confirmei minha presença pelo portal.','Presença confirmada'],
 [5,'08:07','Sistema','O reenvio pelo WhatsApp foi cancelado para evitar duplicidade. Nenhuma mensagem saiu do simulador.','2 entregas simuladas · 1 falha']]
},
{
 id:'financeiro',title:'Financeiro',patient:'Marta Luz',area:'Consulta particular',doctor:'Dr. Rafael Lima',place:'Unidade Jardim',
 panel:'Extrato fictício · F028',
 stages:['Orçamento','Aceite','Lançamento','Pagamento simulado','Conciliação','Fechamento'],
 events:[
 [0,'11:00','Recepção','Marta, o valor fictício da consulta particular é R$ 180,00.','Valor previsto · R$ 180,00'],
 [1,'11:01','Paciente','Concordo com o valor apresentado.','Orçamento aceito'],
 [2,'11:02','Financeiro','O lançamento F028 foi incluído nas contas a receber da demonstração.','Em aberto · R$ 180,00'],
 [3,'11:05','Sistema','O simulador gerou um evento de pagamento. Nenhum cartão, banco ou chave Pix foi utilizado.','A conferir · R$ 180,00'],
 [4,'11:06','Financeiro','A referência e o valor correspondem ao lançamento F028.','Conciliado · R$ 180,00'],
 [5,'11:07','Sistema','O lançamento foi baixado uma única vez. Não houve cobrança nem emissão de documento fiscal.','Saldo em aberto · R$ 0,00']]
},
{
 id:'cancelamento',title:'Cancelamento',patient:'Renata Cruz',area:'Lista de espera',doctor:'Dra. Helena Costa',place:'Unidade Centro',
 panel:'Agenda · Sexta às 10h',
 stages:['Solicitação','Conferência','Cancelamento','Vaga liberada','Lista de espera','Nova reserva'],
 events:[
 [0,'15:00','Paciente','Não vou conseguir ir à minha consulta de sexta às 10h. Quero cancelar.','Consulta localizada'],
 [1,'15:01','MedSched','Renata, ao cancelar, a vaga voltará à agenda. Você confirma?','Aguardando confirmação'],
 [2,'15:02','Paciente','Sim, confirmo o cancelamento.','Solicitação confirmada'],
 [3,'15:02','MedSched','Consulta cancelada, Renata. A vaga das 10h está livre novamente.','1 vaga disponível'],
 [4,'15:03','Sistema','O primeiro cadastro da lista recebeu uma oferta de horário, sem acesso aos dados da paciente anterior.','Oferta enviada · senha L003'],
 [4,'15:06','Pessoa da lista','Aceito a vaga de sexta às 10h.','Oferta aceita'],
 [5,'15:06','Sistema','A simulação confirmou o novo agendamento. A consulta anterior continua cancelada.','Vaga preenchida · L003']]
},
{
 id:'suporte',title:'Suporte e auditoria',patient:'Paula Ramos',area:'Recepção virtual',doctor:'Equipe de suporte',place:'Unidade Sul',
 panel:'Chamado · S042',
 stages:['Abertura','Identificação','Permissões','Investigação','Correção','Auditoria'],
 events:[
 [0,'16:00','Recepção','Minha fila da Unidade Sul aparece vazia, mesmo com uma chegada registrada.','Chamado aberto'],
 [1,'16:01','Suporte','Vou conferir sua unidade e os filtros ativos. Não preciso de nomes de pacientes.','Unidade Sul identificada'],
 [2,'16:02','Sistema','O suporte tem acesso à configuração operacional desta unidade. O prontuário permanece restrito.','Acesso clínico bloqueado'],
 [3,'16:03','Suporte','O painel está filtrando somente atendimentos concluídos.','Filtro incorreto localizado'],
 [4,'16:04','Recepção','Mudei o filtro para “Aguardando” e a senha voltou a aparecer.','Fila restaurada'],
 [5,'16:05','Sistema','O roteiro registrou a ação, o perfil responsável e a hora de encerramento, sem informações clínicas.','S042 encerrado · 16:05']]
}]
