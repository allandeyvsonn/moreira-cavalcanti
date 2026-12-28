export const SITE = 'https://moreira-cavalcanti.pages.dev';
export const ESCRITORIO = 'Moreira & Cavalcanti Advogados Associados';
export const EMAIL = 'contato@moreiracavalcanti.adv.br';
export const TELEFONE = '(11) 99999-9999';
export const ENDERECO = 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP';

/** Abre o WhatsApp do escritório com a mensagem já escrita. */
export const conversar = (texto = 'Olá! Quero falar com um especialista.') =>
  `https://wa.me/5500000000000?text=${encodeURIComponent(texto)}`;

export interface Area {
  /** Nome da peça 3D e do quadro parado. */
  id: 'trabalho' | 'previdencia' | 'civil' | 'consumidor';
  nome: string;
  peca: string;
  casos: string[];
}

export const AREAS: Area[] = [
  {
    id: 'trabalho',
    nome: 'Direito Trabalhista',
    peca: 'Capacete de obra e carteira de trabalho',
    casos: ['Rescisão de contrato', 'Horas extras', 'Assédio moral/sexual', 'Acidente de trabalho'],
  },
  {
    id: 'previdencia',
    nome: 'Direito Previdenciário',
    peca: 'Ampulheta em madeira e latão',
    casos: ['Aposentadoria', 'Auxílio-doença', 'BPC/LOAS', 'Revisão de benefício'],
  },
  {
    id: 'civil',
    nome: 'Direito Civil',
    peca: 'Contrato com lacre de cera e chave',
    casos: ['Contratos', 'Indenizações', 'Direito de Família', 'Sucessões e Inventário'],
  },
  {
    id: 'consumidor',
    nome: 'Direito do Consumidor',
    peca: 'Sacola de compras e nota fiscal',
    casos: ['Práticas abusivas', 'Danos morais', 'Atraso de voos', 'Negativação indevida'],
  },
];

export const NUMEROS = [
  { valor: '3.000+', nome: 'Processos ganhos' },
  { valor: '10+', nome: 'Anos de atuação' },
  { valor: '98%', nome: 'Aprovação' },
  { valor: '50M+', nome: 'Recuperados para clientes' },
];

export const DIFERENCIAIS = [
  {
    id: 'chave',
    imagem: 'Chave antiga de latão sobre um contrato manuscrito',
    titulo: 'Primeira consulta gratuita',
    texto:
      'Entendemos que seu primeiro contato é fundamental. Oferecemos uma análise inicial detalhada do seu caso sem custos, para que você conheça seus direitos.',
  },
  {
    id: 'assinatura',
    imagem: 'Assinatura em pergaminho ao lado de um lacre de cera',
    titulo: 'Atendimento 100% online',
    texto:
      'Tecnologia a favor da sua comodidade. Realizamos reuniões por vídeo e assinaturas digitais, permitindo que você resolva tudo de onde estiver.',
  },
  {
    id: 'prato',
    imagem: 'Prato de uma balança de bronze suspenso por correntes',
    titulo: 'Você só paga se ganhar',
    texto:
      'Em diversas áreas, trabalhamos com honorários ad exitum. Isso significa que nossa remuneração está atrelada ao sucesso da sua causa.',
  },
  {
    id: 'lacre',
    imagem: 'Lacre de cera vermelha com a balança da justiça',
    titulo: 'Equipe especializada',
    texto:
      'Contamos com advogados focados exclusivamente em suas áreas de atuação, garantindo um conhecimento profundo e atualizado da legislação.',
  },
];

export const PASSOS = [
  {
    titulo: 'Entre em contato',
    texto:
      'Envie uma mensagem pelo WhatsApp ou preencha nosso formulário. Nossa equipe responderá prontamente para agendar sua consulta.',
  },
  {
    titulo: 'Análise do seu caso',
    texto:
      'Em uma reunião (presencial ou online), analisamos detalhadamente sua situação e os documentos necessários para fundamentar o pedido.',
  },
  {
    titulo: 'Estratégia jurídica',
    texto:
      'Desenvolvemos uma estratégia personalizada e técnica, focada em garantir a máxima eficiência e os melhores resultados para você.',
  },
  {
    titulo: 'Resolução',
    texto:
      'Atuamos de forma incisiva até a conclusão do processo, mantendo você informado sobre cada passo e vitória conquistada.',
  },
];

export const DEPOIMENTOS = [
  {
    texto:
      'Excelente atendimento. O escritório Moreira & Cavalcanti resolveu meu problema trabalhista com uma agilidade que eu não esperava. Sempre transparentes e atenciosos.',
    nome: 'Ricardo Oliveira',
    caso: 'Processo Trabalhista',
  },
  {
    texto:
      'Consegui minha aposentadoria graças ao trabalho impecável da equipe. Eles cuidaram de toda a burocracia e me mantiveram informada em cada etapa do processo.',
    nome: 'Maria Santos',
    caso: 'Aposentadoria Especial',
  },
  {
    texto:
      'Profissionais de altíssimo nível. A análise do meu caso foi muito criteriosa e a estratégia adotada foi fundamental para a vitória na justiça. Recomendo fortemente.',
    nome: 'Carlos Eduardo',
    caso: 'Danos Morais',
  },
];

export const DUVIDAS = [
  {
    pergunta: 'Quanto custa a consulta?',
    resposta:
      'Oferecemos uma análise inicial gratuita para casos trabalhistas e previdenciários. Para outros tipos de consultoria, os valores seguem a tabela da OAB e são discutidos de forma transparente antes de qualquer contratação.',
  },
  {
    pergunta: 'Como funciona o atendimento online?',
    resposta:
      'O atendimento é realizado via plataformas de videoconferência (Google Meet, Zoom ou WhatsApp). Toda a documentação pode ser enviada digitalmente e as assinaturas de contratos e procurações são feitas através de certificados digitais seguros.',
  },
  {
    pergunta: 'Quanto tempo demora um processo trabalhista?',
    resposta:
      'O tempo varia conforme a complexidade do caso e a comarca onde tramita. Em média, processos em primeira instância podem levar de 6 meses a 2 anos. Nossa equipe trabalha para agilizar todas as etapas processuais.',
  },
  {
    pergunta: 'Preciso ir presencialmente ao escritório?',
    resposta:
      'Não é obrigatório. Nosso escritório é totalmente digitalizado, permitindo que você resolva tudo do conforto da sua casa. No entanto, se preferir um atendimento presencial, nossa sede em São Paulo está à disposição.',
  },
  {
    pergunta: 'Quais documentos preciso reunir?',
    resposta:
      'Para casos trabalhistas: CTPS, termos de rescisão, holerites e extrato do FGTS. Para previdenciários: RG/CPF, comprovante de residência, CNIS e laudos médicos (se for o caso). Orientamos sobre cada documento na primeira consulta.',
  },
];
