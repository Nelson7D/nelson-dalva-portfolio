// Todo o texto do site, em português (pt) e inglês (en).
// Para editar o CV basta mexer aqui; os componentes só lêem estes campos.

export const CONTACT = {
  email: 'nelsondalva13@gmail.com',
  phone: '+244 937 964 902',
  phoneHref: 'tel:+244937964902',
  whatsapp: 'https://wa.me/244937964902',
  linkedin: 'https://www.linkedin.com/in/nelsondalva',
  github: 'https://github.com/Nelson7D',
}

export const CONTENT = {
  pt: {
    meta: { title: 'Nelson Dalva | Dados, IA e automação', lang: 'pt-AO' },
    nav: { about: 'Sobre', work: 'O que faço', experience: 'Experiência', projects: 'Projectos', contact: 'Contacto', skip: 'Saltar para o conteúdo' },
    hero: {
      line: 'Trabalho com dados e inteligência artificial para que os processos de uma equipa gastem menos tempo e errem menos.',
      role: 'Data Analyst no BAI',
      place: 'Luanda, Angola',
      study: 'Engenharia Informática, UCAN',
      ctaProjects: 'Ver projectos',
      ctaEmail: 'Enviar email',
    },
    about: {
      heading: 'Sobre mim',
      text: 'Comecei pelos dados de um banco: auditar registos, cruzar fontes e perceber porque é que dois relatórios não batem certo. Hoje junto isso a machine learning e automação. Interessa-me o momento em que um processo manual passa a correr sozinho e as pessoas deixam de perder horas com ele.',
      facts: [
        ['Agora', 'Data Analyst e apoio à gestão de projecto do CRM no Banco Angolano de Investimentos'],
        ['A aprender', 'Machine learning no ML Zoomcamp e agentes de IA ligados a sistemas reais'],
        ['Termino', 'Licenciatura em Engenharia Informática em 2027'],
      ],
    },
    tools: { heading: 'Ferramentas com que trabalho', pause: 'Pausar animação', play: 'Retomar animação' },
    work: {
      heading: 'Do dado à decisão automática',
      intro: 'É o caminho que sigo na maioria dos problemas. Cada etapa só avança quando a anterior está sólida.',
      steps: [
        {
          title: 'Dados',
          lead: 'Junto, limpo e cruzo dados de várias fontes até a equipa confiar no número que vê.',
          points: [
            'Dashboards em Power BI com acesso por perfil (gestor, gerente, director)',
            'Auditoria e reconciliação de dados de CRM',
            'Análise de segmentos de clientes para campanhas',
          ],
          tools: ['postgresql', 'python', 'powerbi', 'd365'],
        },
        {
          title: 'Inteligência',
          lead: 'Uso modelos quando trazem ganho claro: prever um valor, classificar um caso, responder a uma pergunta.',
          points: [
            'Regressão e classificação com scikit-learn no ML Zoomcamp',
            'Modelos de linguagem (Claude) dentro de um assistente de WhatsApp',
            'Preparação e exploração de dados em pandas e notebooks',
          ],
          tools: ['python', 'pandas', 'sklearn', 'claude'],
        },
        {
          title: 'Automação',
          lead: 'Ligo as peças em fluxos e aplicações que trabalham sem ninguém a empurrar.',
          points: [
            'Fluxos em n8n com escalonamento para uma pessoa quando é preciso',
            'Aplicações web full-stack com Next.js e Supabase',
            'Serviços em Docker num servidor próprio, ligados 24 horas',
          ],
          tools: ['n8n', 'nextjs', 'supabase', 'docker'],
        },
      ],
      how: {
        heading: 'Como trabalho',
        text: 'Muito do meu dia é coordenação: manter o backlog em ordem, combinar prazos com as equipas técnicas, testar cada funcionalidade e voltar a testar depois da correcção. Trabalho em Agile e documento o que entrego, para que outra pessoa o consiga manter.',
      },
    },
    learning: ['Machine learning', 'Agentes de IA', 'Engenharia de dados', 'Automação de processos', 'Visualização de dados', 'Python'],
    learningLabel: 'Em que estou a investir agora',
    experience: {
      heading: 'Experiência',
      now: 'Actual',
      jobs: [
        {
          role: 'Data Analyst e apoio à gestão de projecto (CRM)',
          org: 'NBasit',
          client: 'prestação de serviços ao Banco Angolano de Investimentos, Direcção de Marketing',
          period: ['', 'now'],
          points: [
            'Apoio o gestor da implementação do CRM Dynamics 365: acompanho o backlog, combino prazos com as equipas técnicas e fecho actividades pendentes.',
            'Testo e valido funcionalidades do CRM, reporto falhas, acompanho a correcção e volto a validar.',
            'Implementei segurança por perfil (RLS) nos dashboards de Power BI e investigo discrepâncias entre relatórios.',
            'Audito dados dos postos de atendimento e mantenho o catálogo de produtos igual na intranet e no CRM.',
            'Preparo segmentações de clientes (cartões a expirar, crédito em atraso, aniversários) para campanhas.',
          ],
        },
        {
          role: 'Full-stack developer e gestor de projecto',
          org: 'APTL',
          client: 'freelance, Associação Provincial de Ténis de Luanda',
          period: ['2026', ''],
          points: [
            'Com um parceiro, levei a plataforma de torneios e atletas da proposta comercial até à entrega ao cliente.',
            'Base de dados em Supabase com políticas de segurança por linha e ranking calculado automaticamente.',
            'Escrevi um guia de testes com mais de 90 verificações e o manual de manutenção entregue ao cliente.',
          ],
        },
        {
          role: 'Automação e chatbot de WhatsApp',
          org: 'Clínicas',
          client: 'subcontratado por outro desenvolvedor',
          period: ['2026', 'now'],
          points: [
            'Construo em n8n o assistente de WhatsApp de um sistema para clínicas, ligado a um modelo de linguagem.',
          ],
        },
      ],
    },
    projects: {
      heading: 'Projectos',
      prev: 'Projecto anterior',
      next: 'Projecto seguinte',
      items: [
        {
          id: 'aptl',
          name: 'APTL',
          status: 'Pronto para entrega',
          kind: 'Plataforma web para uma associação desportiva',
          text: 'Gere torneios, atletas e o ranking provincial de ténis. O ranking actualiza-se sozinho depois de cada torneio, as notícias passam por rascunho e publicação agendada, e a equipa exporta listas em PDF e Excel.',
          tools: ['nextjs', 'typescript', 'supabase', 'tailwind'],
        },
        {
          id: 'clinic',
          name: 'Assistente para clínicas',
          status: 'Em desenvolvimento',
          kind: 'Chatbot de WhatsApp com IA',
          text: 'Lê a agenda da clínica, lembra o paciente quando chega a hora de marcar e passa a conversa a uma pessoa da equipa quando o pedido sai do que sabe responder.',
          tools: ['n8n', 'whatsapp', 'claude', 'docker'],
        },
        {
          id: 'agro',
          name: 'Rotas para o escoamento agrícola',
          status: 'Trabalho de fim de curso, em curso',
          kind: 'Sistema de integração de rotas e cargas',
          text: 'Liga produtores, transportadores e compradores. Agrupa cargas compatíveis no mesmo camião e planeia as partidas, para que os produtos cheguem ao comprador com menos viagens vazias e menos perdas pelo caminho.',
          tools: ['python', 'postgresql'],
        },
      ],
    },
    education: {
      heading: 'Formação',
      items: [
        { title: 'Licenciatura em Engenharia Informática', org: 'Universidade Católica de Angola, regime pós-laboral', period: '2020 a 2027' },
        { title: 'ML Zoomcamp', org: 'DataTalksClub, curso prático de machine learning', period: '2026, em curso' },
      ],
      langHeading: 'Línguas',
      langs: [['Português', 'nativo'], ['Inglês', 'intermédio']],
    },
    contact: {
      heading: 'Vamos falar',
      text: 'Procuro equipas onde dados e IA mudem a forma como o trabalho é feito. Respondo por email ou WhatsApp.',
      copy: 'Copiar email',
      copied: 'Email copiado',
      phone: 'Telefone',
      footer: 'Feito em Luanda por Nelson Dalva',
    },
    scene: 'Avatar 3D do Nelson, de óculos escuros, rodeado por um fluxo de dados',
  },

  en: {
    meta: { title: 'Nelson Dalva | Data, AI and automation', lang: 'en' },
    nav: { about: 'About', work: 'What I do', experience: 'Experience', projects: 'Projects', contact: 'Contact', skip: 'Skip to content' },
    hero: {
      line: 'I work with data and artificial intelligence so a team\'s processes take less time and go wrong less often.',
      role: 'Data Analyst at BAI',
      place: 'Luanda, Angola',
      study: 'Computer Engineering, UCAN',
      ctaProjects: 'See projects',
      ctaEmail: 'Send an email',
    },
    about: {
      heading: 'About me',
      text: 'I started with a bank\'s data: auditing records, joining sources and working out why two reports disagree. Now I combine that with machine learning and automation. What I care about is the moment a manual process starts running on its own and people stop losing hours to it.',
      facts: [
        ['Now', 'Data Analyst and CRM project support at Banco Angolano de Investimentos'],
        ['Learning', 'Machine learning at ML Zoomcamp, and AI agents connected to real systems'],
        ['Graduating', 'BSc in Computer Engineering in 2027'],
      ],
    },
    tools: { heading: 'Tools I work with', pause: 'Pause animation', play: 'Resume animation' },
    work: {
      heading: 'From data to automated decisions',
      intro: 'This is the path I follow on most problems. Each stage moves on only when the one before it is solid.',
      steps: [
        {
          title: 'Data',
          lead: 'I gather, clean and join data from different sources until the team trusts the number it sees.',
          points: [
            'Power BI dashboards with role-based access (account manager, branch manager, director)',
            'Auditing and reconciling CRM data',
            'Customer segment analysis for campaigns',
          ],
          tools: ['postgresql', 'python', 'powerbi', 'd365'],
        },
        {
          title: 'Intelligence',
          lead: 'I use models where they bring a clear gain: predicting a value, classifying a case, answering a question.',
          points: [
            'Regression and classification with scikit-learn at ML Zoomcamp',
            'Language models (Claude) inside a WhatsApp assistant',
            'Data preparation and exploration in pandas and notebooks',
          ],
          tools: ['python', 'pandas', 'sklearn', 'claude'],
        },
        {
          title: 'Automation',
          lead: 'I connect the pieces into workflows and apps that run without anyone pushing them.',
          points: [
            'n8n workflows that hand over to a person when needed',
            'Full-stack web apps with Next.js and Supabase',
            'Docker services on a self-hosted server, running around the clock',
          ],
          tools: ['n8n', 'nextjs', 'supabase', 'docker'],
        },
      ],
      how: {
        heading: 'How I work',
        text: 'A lot of my day is coordination: keeping the backlog in order, agreeing deadlines with technical teams, testing each feature and testing again after the fix. I work in Agile and document what I deliver so someone else can maintain it.',
      },
    },
    learning: ['Machine learning', 'AI agents', 'Data engineering', 'Process automation', 'Data visualisation', 'Python'],
    learningLabel: 'What I am investing in now',
    experience: {
      heading: 'Experience',
      now: 'Present',
      jobs: [
        {
          role: 'Data Analyst and project management support (CRM)',
          org: 'NBasit',
          client: 'contracted to Banco Angolano de Investimentos, Marketing Department',
          period: ['', 'now'],
          points: [
            'I support the manager of the Dynamics 365 CRM rollout: I track the backlog, agree deadlines with technical teams and close open items.',
            'I test and validate CRM features, report defects, follow the fix and validate again.',
            'I implemented role-based security (RLS) on the Power BI dashboards and investigate discrepancies between reports.',
            'I audit branch data and keep the product catalogue identical across the intranet and the CRM.',
            'I prepare customer segments (expiring cards, overdue credit, birthdays) for campaigns.',
          ],
        },
        {
          role: 'Full-stack developer and project manager',
          org: 'APTL',
          client: 'freelance, Luanda Provincial Tennis Association',
          period: ['2026', ''],
          points: [
            'With a partner, I took the tournament and athlete platform from commercial proposal to client handover.',
            'Supabase database with row-level security policies and automatically computed rankings.',
            'I wrote a test guide with more than 90 checks and the maintenance manual handed to the client.',
          ],
        },
        {
          role: 'Automation and WhatsApp chatbot',
          org: 'Clinics',
          client: 'subcontracted by another developer',
          period: ['2026', 'now'],
          points: [
            'I am building in n8n the WhatsApp assistant of a system for clinics, connected to a language model.',
          ],
        },
      ],
    },
    projects: {
      heading: 'Projects',
      prev: 'Previous project',
      next: 'Next project',
      items: [
        {
          id: 'aptl',
          name: 'APTL',
          status: 'Ready for handover',
          kind: 'Web platform for a sports association',
          text: 'Manages tournaments, athletes and the provincial tennis ranking. The ranking updates itself after each tournament, news goes through drafts and scheduled publishing, and staff export lists to PDF and Excel.',
          tools: ['nextjs', 'typescript', 'supabase', 'tailwind'],
        },
        {
          id: 'clinic',
          name: 'Clinic assistant',
          status: 'In development',
          kind: 'AI WhatsApp chatbot',
          text: 'Reads the clinic\'s schedule, reminds patients when it is time to book, and hands the conversation to a staff member when a request goes beyond what it can answer.',
          tools: ['n8n', 'whatsapp', 'claude', 'docker'],
        },
        {
          id: 'agro',
          name: 'Routes for farm produce',
          status: 'Capstone project, in progress',
          kind: 'Route and load integration system',
          text: 'Connects producers, hauliers and buyers. It groups compatible loads on the same truck and plans departures, so produce reaches buyers with fewer empty trips and less spoilage on the way.',
          tools: ['python', 'postgresql'],
        },
      ],
    },
    education: {
      heading: 'Education',
      items: [
        { title: 'BSc in Computer Engineering', org: 'Catholic University of Angola, evening programme', period: '2020 to 2027' },
        { title: 'ML Zoomcamp', org: 'DataTalksClub, hands-on machine learning course', period: '2026, in progress' },
      ],
      langHeading: 'Languages',
      langs: [['Portuguese', 'native'], ['English', 'intermediate']],
    },
    contact: {
      heading: 'Let\'s talk',
      text: 'I am looking for teams where data and AI change how the work gets done. I reply by email or WhatsApp.',
      copy: 'Copy email',
      copied: 'Email copied',
      phone: 'Phone',
      footer: 'Made in Luanda by Nelson Dalva',
    },
    scene: '3D avatar of Nelson wearing dark glasses, surrounded by a stream of data',
  },
}
