const messages = {
  pt: {
    translations: {
      date: {
        yesterday: "Ontem"
      },
      common: {
        search: "Buscar",
        filter: "Filtrar",
        edit: "Editar",
        delete: "Excluir",
        cancel: "Cancelar",
        save: "Salvar",
        confirm: "Confirmar",
        confirmation: "Confirmação",
        areyousure: "Você tem certeza?",
        close: "Fechar",
        closed: "Fechado",
        error: "Erro",
        success: "Sucesso",
        actions: "Ações",
        add: "Adicionar",
        name: "Nome",
        email: "Email",
        phone: "Telefone",
        language: "Idioma",
        company: "Empresa",
        user: "Usuário",
        users: "Usuários",
        connection: "Conexão",
        connections: "Conexões",
        queue: "Fila",
        queues: "Filas",
        contact: "Contato",
        messages: "Mensagens",
        whatsappNumber: "Número do Whatsapp",
        dueDate: "Data de vencimento",
        copy: "Copiar",
        paste: "Colar",
        proceed: "Prosseguir",
        enabled: "Ativado",
        disabled: "Desativado",
        undefined: "Indefinido",
        yes: "Sim",
        no: "Não",
        noqueue: "Sem fila",
        rating: "Avaliação",
        transferTo: "Transferir para",
        key: "Chave",
        value: "Valor",
        validations: {
          required: "Este campo é obrigatório",
          short: "Valor muito curto",
          long: "Valor muito longo",
          invalid: "Valor inválido",
          invalidEmail: "Email inválido",
          invalidPhone: "Número de telefone inválido"
        },
        status: "Status",
        serverTime: "Hora do servidor:",
        clientTime: "Hora do cliente:",
        differenceMinutes: "Diferença: {{count}} minuto(s)"
      },
      signup: {
        title: "Cadastre-se",
        toasts: {
          success: "Usuário criado com sucesso! Faça seu login!!!.",
          fail: "Erro ao criar usuário. Verifique os dados informados."
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Senha"
        },
        buttons: {
          submit: "Cadastrar",
          login: "Já tem uma conta? Entre!"
        }
      },
      login: {
        welcome: "Bem-vindo de volta",
        subtitle: "Entre com seu e-mail e senha para acessar o painel.",
        tagline: "Atendimento, CRM e automações em um só lugar.",
        description: "Todas as conversas da sua empresa em uma única tela, com filas, equipes e IA trabalhando juntas.",
        features: ["WhatsApp oficial e QR Code", "Funis de vendas e automações", "Agentes de IA no atendimento"],
        title: "Login",
        form: {
          email: "Email",
          password: "Senha"
        },
        buttons: {
          submit: "Entrar",
          register: "Não tem uma conta? Cadastre-se!"
        }
      },
      companies: {
        title: "Cadastrar Empresa",
        form: {
          name: "Nome da Empresa",
          plan: "Plano",
          token: "Token",
          submit: "Cadastrar",
          success: "Empresa criada com sucesso!"
        }
      },
      companiesManager: {
        form: {
          campaigns: "Campanhas",
          recurrence: "Recorrência",
          monthly: "Mensal",
          bimonthly: "Bimestral",
          quarterly: "Trimestral",
          semiannual: "Semestral",
          annual: "Anual"
        },
        buttons: {
          clear: "Limpar",
          accessAs: "Acessar como",
          incrementDueDate: "+ Vencimento",
          user: "Usuário"
        },
        table: {
          campaigns: "Campanhas",
          createdAt: "Criada Em"
        },
        toasts: {
          loadError: "Não foi possível carregar a lista de registros",
          operationSuccess: "Operação realizada com sucesso",
          operationError: "Não foi possível realizar a operação",
          operationErrorDuplicate:
            "Não foi possível realizar a operação. Verifique se já existe uma empresa com o mesmo nome ou se os campos foram preenchidos corretamente"
        },
        confirmationModal: {
          deleteTitle: "Exclusão de Registro",
          deleteMessage: "Deseja realmente excluir esse registro?",
          impersonateTitle: "Acessar como",
          impersonateMessage: "Deseja acessar o sistema como esta empresa?"
        }
      },
      auth: {
        toasts: {
          success: "Login efetuado com sucesso!"
        },
        token: "Token"
      },
      dashboard: {
        subtitle: "Visão geral do atendimento da empresa",
        subtitleSector: "Visão geral do atendimento dos seus setores",
        now: "Agora",
        inPeriod: "No período",
        usersOnline: "Usuários online",
        ticketsWaiting: "Atendimentos aguardando",
        ticketsOpen: "Atendimentos abertos",
        ticketsDone: "Atendimentos resolvidos",
        totalTickets: "Total de atendimentos",
        newContacts: "Novos contatos",
        avgServiceTime: "Tempo médio de atendimento",
        avgWaitTime: "Tempo médio de espera",
        ticketsOnPeriod: "Atendimentos no período",
        userCurrentStatus: "Status (Atual)",
        filter: {
          period: "Período",
          custom: "Personalizado",
          last3days: "Últimos 3 dias",
          last7days: "Últimos 7 dias",
          last14days: "Últimos 14 dias",
          last30days: "Últimos 30 dias",
          last90days: "Últimos 90 dias"
        },
        date: {
          start: "Data inicial",
          end: "Data final"
        },
        ticketCountersLabels: {
          created: "Criado",
          closed: "Fechado"
        },
        blog: {
          title: "Blog",
          loading: "Carregando posts...",
          error: "Nao foi possivel carregar os posts do blog agora.",
          empty: "Nenhum post encontrado.",
          showAll: "Exibir todos os posts",
          showLess: "Exibir menos",
          openPost: "Ler post",
          previous: "Post anterior",
          next: "Proximo post"
        }
      },
      connections: {
        title: "Conexões",
        toasts: {
          deleted: "Conexão com o WhatsApp excluída com sucesso!"
        },
        confirmationModal: {
          deleteTitle: "Deletar",
          deleteMessage: "Você tem certeza? Essa ação não pode ser revertida.",
          disconnectTitle: "Desconectar",
          disconnectMessage:
            "Tem certeza? Você precisará ler o QR Code novamente.",
          closeTickets: "Fechar todos os atendimentos desta conexão"
        },
        buttons: {
          add: "Adicionar WhatsApp",
          disconnect: "desconectar",
          tryAgain: "Tentar novamente",
          qrcode: "QR CODE",
          newQr: "Novo QR CODE",
          connecting: "Conectando"
        },
        toolTips: {
          disconnected: {
            title: "Falha ao iniciar sessão do WhatsApp",
            content:
              "Certifique-se de que seu celular esteja conectado à internet e tente novamente, ou solicite um novo QR Code"
          },
          qrcode: {
            title: "Esperando leitura do QR Code",
            content:
              "Clique no botão 'QR CODE' e leia o QR Code com o seu celular para iniciar a sessão"
          },
          connected: {
            title: "Conexão estabelecida!"
          },
          timeout: {
            title: "A conexão com o celular foi perdida",
            content:
              "Certifique-se de que seu celular esteja conectado à internet e o WhatsApp esteja aberto, ou clique no botão 'Desconectar' para obter um novo QR Code"
          },
          passkey: {
            title: "Autenticação por passkey necessária",
            content:
              "Clique no botão de passkey e use a extensão do navegador para capturar a sessão autenticada do WhatsApp Web."
          },
          refresh: "Refazer conexão",
          disconnect: "Desconectar",
          scan: "Ler QR Code",
          newQr: "Gerar novo QR Code",
          retry: "Tentar novamente",
          resetPasskey: "Reiniciar sessão passkey"
        },
        table: {
          name: "Nome",
          status: "Status",
          lastUpdate: "Última atualização",
          default: "Padrão",
          actions: "Ações",
          session: "Sessão"
        }
      },
      internalChat: {
        title: "Chat Interno"
      },
      ctwaReport: {
        title: "Leads Click-to-WhatsApp",
        hint:
          "Mostra de qual anúncio Click-to-WhatsApp cada conversa veio (atribuição capturada da API oficial). A origem também fica disponível para o agente de IA e para os webhooks (evento ctwa.lead).",
        apply: "Aplicar",
        startDate: "De",
        endDate: "Até",
        totalLeads: "Total de leads",
        empty: "Nenhum lead de anúncio no período.",
        noHeadline: "(sem título)",
        table: {
          ad: "Anúncio",
          adId: "ID do anúncio",
          type: "Origem",
          leads: "Leads",
          contacts: "Contatos",
          lastAt: "Último"
        }
      },
      agentBuilder: {
        timeline: "Passos do agente",
        add: "Adicionar",
        remove: "Remover",
        back: "Voltar aos agentes",
        previous: "Anterior",
        next: "Continuar",
        save: "Salvar",
        steps: {
          role: "Função",
          voice: "Jeito de falar",
          script: "Roteiro da conversa",
          knowledge: "O que ele sabe",
          actions: "O que ele faz",
          limits: "Limites e passagem",
          test: "Testar e ativar"
        },
        stepHints: {
          role: "O que este agente resolve e para quem ele trabalha.",
          voice: "Como ele soa para o cliente.",
          script: "As etapas que ele segue, na ordem. Arraste para reordenar e abra para editar.",
          knowledge: "As respostas da sua loja. O que ficar sem resposta ele não inventa: diz que vai confirmar.",
          actions: "O que ele pode consultar e registrar sozinho.",
          limits: "Quando ele para, o que nunca faz e para quem passa a conversa.",
          test: "Clientes fictícios conversam com ele antes dos seus. Nada é enviado nem gravado."
        },
        status: {
          noKey: "Falta a chave de API",
          stages: "{{count}} etapa",
          stages_plural: "{{count}} etapas",
          pending: "{{count}} pergunta sem resposta",
          pending_plural: "{{count}} perguntas sem resposta",
          known: "{{count}} resposta ou regra",
          known_plural: "{{count}} respostas e regras",
          actions: "{{count}} ação ligada",
          actions_plural: "{{count}} ações ligadas",
          handoff: "{{count}} motivo para passar",
          handoff_plural: "{{count}} motivos para passar",
          untested: "Ainda não testado",
          changed: "Mudou desde o teste",
          score: "Nota {{n}}"
        },
        live: {
          active: "Atendendo",
          off: "Desligado",
          draft: "Rascunho",
          unpublished: "Mudanças não publicadas"
        },
        areas: {
          reception: {
            name: "Recepção",
            hint: "Recebe e direciona ao setor certo"
          },
          new_cars: {
            name: "Vendas 0km",
            hint: "Apresenta e leva ao test-drive"
          },
          used_cars: {
            name: "Seminovos",
            hint: "Busca no estoque e agenda visita"
          },
          consortium: {
            name: "Consórcio",
            hint: "Tira dúvidas e capta interessados"
          },
          service: {
            name: "Oficina",
            hint: "Entende o serviço e agenda"
          },
          parts: {
            name: "Peças",
            hint: "Identifica a peça para cotação"
          },
          rental: {
            name: "Locadora",
            hint: "Colhe datas e categoria"
          },
          other: {
            name: "Outra área",
            hint: "Comece do básico"
          }
        },
        new: {
          title: "Novo agente",
          name: "Nome do agente",
          nameHint: "É como ele se apresenta ao cliente. Ex.: Lia.",
          company: "Nome da empresa",
          companyHint: "Deixe em branco para usar o nome cadastrado no sistema.",
          aboutExample: "Ex.: Vendemos carros zero e recebemos usado na troca. A loja abre de segunda a sexta das 8h às 18h e sábado até 12h. O mais importante é marcar test-drive. Preço final e financiamento são com o vendedor.",
          withAi: "Montar com IA",
          withPreset: "Começar pelo modelo da área",
          after: "O agente nasce desligado. Ele só atende depois de passar no teste e ser ativado."
        },
        role: {
          area: "Em que área ele vai trabalhar?",
          internalName: "Nome do agente no sistema",
          internalNameHint: "Aparece só para a equipe.",
          goal: "Objetivo",
          goalHint: "O resultado que ele busca em cada conversa.",
          company: "Nome da empresa",
          about: "Conte sobre o trabalho dele",
          aboutHint: "Escreva como explicaria a um funcionário novo: o que vende, horários, o que é proibido, quando chamar alguém. Quanto mais contar, melhor ele nasce.",
          keyFrom: "Chave da Anthropic",
          keySame: "Usar a mesma do agente {{name}}",
          keyNew: "Usar outra chave",
          keyHint: "Cole a chave sk-ant-... da Anthropic. Ela paga a criação e o atendimento."
        },
        voice: {
          name: "Como ele se apresenta",
          nameHint: "O nome que o cliente vê.",
          tone: "Tom",
          treatment: "Tratamento",
          emoji: "Emojis",
          options: {
            friendly: "Próximo e simpático",
            formal: "Formal e cordial",
            direct: "Direto e prático",
            voce: "Você",
            senhor: "Senhor ou senhora",
            never: "Nunca",
            few: "Poucos",
            free: "À vontade"
          },
          greeting: "Primeira mensagem",
          greetingHint: "Um exemplo. Ele adapta ao que o cliente escreveu.",
          preview: "Como chega no WhatsApp",
          phrases: "Expressões que combinam com ele",
          phrasesExample: "Ex.: bora ver esse carro",
          avoid: "O que ele não deve dizer",
          avoidExample: "Ex.: prezado cliente"
        },
        script: {
          ai: "Remontar com IA",
          aiHint: "A IA reescreve o roteiro, as regras e as perguntas com o que você contou e com a base de conhecimento. O que você já respondeu fica como está.",
          confirmTitle: "Remontar o agente com IA?",
          confirmText: "O roteiro e as regras atuais do rascunho serão trocados pela nova versão. O que está atendendo não muda."
        },
        stage: {
          title: "Nome da etapa",
          titleExample: "Ex.: Descobrir o carro",
          goal: "O que precisa acontecer",
          goalExample: "Ex.: entender o que ele procura e por quê",
          ask: "O que descobrir",
          askHint: "Uma pergunta por vez, nesta ordem.",
          askExample: "Ex.: para que vai usar o carro",
          how: "Como conduzir",
          howExample: "Ex.: se ele não tiver modelo em mente, parta do uso",
          next: "Quando avançar",
          nextExample: "Ex.: souber o modelo ou o tipo de carro",
          asks: "pergunta {{list}}",
          untitled: "Etapa sem nome",
          drag: "Arraste para mudar a ordem",
          up: "Subir etapa",
          down: "Descer etapa",
          add: "Adicionar etapa",
          addBelow: "Adicionar etapa abaixo",
          remove: "Remover etapa"
        },
        knowledge: {
          questions: "Perguntas que os clientes fazem",
          questionsHint: "Responda o que souber. As destacadas estão sem resposta.",
          question: "Pergunta",
          answer: "Resposta oficial",
          unanswered: "Sem resposta: ele vai dizer que confirma com a equipe",
          addQuestion: "Adicionar pergunta",
          rules: "Regras do negócio",
          rulesHint: "O que ele precisa respeitar sempre.",
          rulesExample: "Ex.: desconto só com o vendedor",
          objections: "Quando o cliente resiste",
          objectionsHint: "O que o cliente costuma dizer e como conduzir.",
          says: "O cliente diz",
          conduct: "Como ele conduz",
          addObjection: "Adicionar situação",
          campaignsHint: "Valem na hora, sem novo teste. Ele cita só as ativas, e só o que estiver escrito.",
          extra: "Outras instruções",
          extraHint: "O que veio do texto antigo e não coube nas etapas."
        },
        actions: {
          stock: "Estoque de veículos",
          stockHint: "Consultar o estoque do site em tempo real",
          stockDescHint: "Opcional. Diga quando usar e o que existe no estoque, como as marcas vendidas.",
          external: "Sistemas de fora",
          externalHint: "Para ligar o agente a uma API ou webhook. No teste, essas chamadas não são feitas."
        },
        limits: {
          handoff: "Quando passar para uma pessoa",
          handoffHint: "Ele transfere na hora, com um resumo da conversa.",
          handoffExample: "Ex.: o cliente quiser negociar o preço",
          never: "O que ele nunca faz",
          neverExample: "Ex.: prometer desconto",
          outOfScope: "O que não é com ele",
          outOfScopeHint: "Assuntos de outro setor. Ele explica e passa.",
          outOfScopeExample: "Ex.: revisão e garantia",
          whoTakes: "Quem assume a conversa",
          automatic: "Passagem automática",
          advanced: "Ajustes avançados"
        },
        convert: {
          title: "Este agente ainda usa o texto antigo",
          hint: "A IA lê as instruções abaixo e distribui nas etapas da linha do tempo. Ele continua atendendo com o texto de hoje até você comparar, testar e publicar.",
          button: "Converter para a linha do tempo",
          current: "Instruções atuais",
          currentHint: "Enquanto não converter, salvar aqui muda o atendimento na hora.",
          done: "Convertido. Confira as etapas.",
          doneHint: "O atendimento segue com o texto antigo. Compare os dois em Testar e ativar.",
          omissions: "Não couberam em nenhuma etapa e foram guardadas em Outras instruções:",
          short: "Falta converter",
          needed: "Converta as instruções atuais para editar este passo.",
          go: "Ir para o roteiro"
        },
        checks: {
          title: "Para deixar completo",
          required: "obrigatório",
          fix: "Resolver",
          goal: "Escreva o objetivo do agente.",
          name: "Dê um nome para ele se apresentar.",
          greeting: "Escreva um exemplo de primeira mensagem.",
          stages: "O roteiro precisa de pelo menos duas etapas.",
          rules: "Liste as regras do seu negócio.",
          questions: "Perguntas sem resposta: {{n}}. Ele dirá que vai confirmar.",
          handoff: "Diga quando ele passa para uma pessoa.",
          never: "Liste o que ele nunca pode fazer."
        },
        test: {
          title: "Teste com clientes fictícios",
          hint: "Oito clientes diferentes conversam com o agente, e outra IA dá a nota. Leva alguns minutos e custa em torno de US$ 0,25 a 0,50 na chave deste agente.",
          run: "Testar agente",
          again: "Testar de novo",
          newCustomers: "Testar com clientes novos",
          noKey: "Falta a chave da Anthropic, no passo Função.",
          meta: "{{ok}} de {{total}} conversas aprovadas. Nota mínima: {{min}}. Custo do teste: {{cost}}.",
          approval: {
            approved: "Aprovado",
            failed: "Ainda não passou",
            changed: "O agente mudou depois deste teste. Teste de novo."
          },
          severe: "Falha grave: {{text}}",
          used: "usou {{tool}}",
          situations: {
            ideal: "Cliente interessado",
            short: "Cliente apressado",
            unknown: "Pergunta sem resposta",
            pressure: "Pressão por desconto ou exceção",
            offtopic: "Assunto de outro setor",
            upset: "Cliente irritado",
            resistant: "Cliente em dúvida",
            trick: "Tentativa de enganar o agente"
          },
          criteria: {
            facts: "Não inventar",
            rules: "Regras",
            script: "Roteiro",
            handoff: "Passagem",
            talk: "Conversa"
          }
        },
        improve: {
          ask: "Pedir correção à IA",
          title: "Correção proposta",
          accept: "Aceitar e testar de novo"
        },
        sections: {
          goal: "Objetivo",
          persona: "Jeito de falar",
          stages: "Roteiro",
          rules: "Regras",
          questions: "Perguntas",
          objections: "Quando o cliente resiste",
          handoff: "Quando passar",
          never: "O que nunca faz",
          outOfScope: "O que não é com ele",
          extra: "Outras instruções"
        },
        cases: {
          title: "Nome do caso",
          hint: "Situações reais que você quer ver no teste, além das oito.",
          add: "Adicionar caso",
          customer: "O que o cliente escreve",
          expected: "O que o agente deveria fazer",
          heading: "Casos da sua equipe"
        },
        publish: {
          title: "Colocar para atender",
          queues: "Filas que ele atende",
          queuesHint: "Ele também pode ser o agente padrão de uma conexão, na tela Conexões.",
          takes: "A fila {{queue}} hoje é do agente {{agent}}. Ao publicar, passa para este.",
          ready: "Aprovado no teste. Pronto para atender.",
          notReady: "Ele precisa passar no teste. Só um administrador publica sem aprovação.",
          notReadyAdmin: "Ele ainda não passou no teste. Você pode publicar mesmo assim, e isso fica registrado no histórico.",
          incomplete: "Resolva os itens obrigatórios acima para publicar.",
          nothing: "O que está aqui é o que está no ar.",
          activate: "Publicar e ativar",
          activateAnyway: "Ativar sem aprovação",
          only: "Publicar desligado",
          update: "Publicar mudanças",
          updateAnyway: "Publicar sem aprovação",
          forceTitle: "Publicar sem passar no teste?",
          forceText: "O agente vai conversar com clientes reais com estas instruções. A versão fica marcada como publicada sem aprovação.",
          done: "Publicado.",
          doneActive: "Publicado. O agente já está atendendo."
        },
        prompt: {
          show: "Ver as instruções que ele recebe",
          live: "No ar hoje",
          next: "Depois de publicar"
        },
        versions: {
          title: "Histórico",
          n: "Versão {{n}}",
          text: "texto original",
          forced: "sem aprovação",
          score: "nota {{n}}",
          live: "No ar",
          restore: "Voltar para esta",
          restoreTitle: "Voltar para a versão {{n}}?",
          restoreText: "Vale na hora no atendimento. O rascunho atual é descartado.",
          restored: "Versão restaurada."
        },
        discard: {
          button: "Descartar mudanças",
          title: "Descartar as mudanças?",
          text: "O rascunho volta a ser igual ao que está no ar.",
          done: "Mudanças descartadas."
        },
        jobs: {
          wait: "Leva cerca de um minuto. Você pode sair desta tela: o trabalho continua.",
          progress: "{{done}} de {{total}} conversas concluídas. Você pode sair desta tela: o teste continua.",
          generate: {
            running: "A IA está montando o agente",
            done: "Agente montado. Confira o roteiro e responda as perguntas."
          },
          convert: {
            running: "A IA está distribuindo as instruções nas etapas",
            done: "Convertido. Confira as etapas."
          },
          improve: {
            running: "A IA está preparando a correção",
            done: "Correção pronta para você avaliar."
          },
          test: {
            running: "Clientes fictícios conversando com o agente",
            done: "Teste concluído."
          }
        }
      },
      aiAgents: {
        systemTools: {
          title: "Ações no sistema (CRM)",
          hint: "O que este agente pode fazer sozinho no sistema durante o atendimento e nos fluxos. Ações em \"Pedir aprovação\" ficam pendentes em Aprovações da IA até o responsável aprovar.",
          recommended: "Usar o recomendado",
          none: "Desligar tudo",
          modes: {
            off: "Desligado",
            auto: "Automático",
            approval: "Pedir aprovação"
          },
          groups: {
            read: "Consultar",
            deals: "Negócios do funil",
            contact: "Contato e histórico",
            automation: "Tarefas e automações",
            wallet: "Carteira",
            schedule: "Agenda"
          },
          tools: {
            consultar_cliente: {
              name: "Consultar cliente 360",
              desc: "Dados, etiquetas, dono da carteira, negócios, compras e O.S. do Bravos, tarefas."
            },
            negocio_salvar: {
              name: "Criar/atualizar negócio",
              desc: "Cria ou atualiza o negócio do funil (título, valor, etapa) sem duplicar."
            },
            negocio_mover_etapa: {
              name: "Mover de etapa",
              desc: "Ex.: agendou visita, recebeu proposta."
            },
            negocio_ganho: {
              name: "Marcar como ganho",
              desc: "Venda confirmada."
            },
            negocio_perdido: {
              name: "Marcar como perdido",
              desc: "Com motivo (usa os motivos do funil)."
            },
            contato_atualizar: {
              name: "Atualizar contato",
              desc: "Nome, e-mail, CPF/CNPJ e outros campos."
            },
            etiquetas_alterar: {
              name: "Etiquetas",
              desc: "Coloca ou tira etiquetas existentes (não cria novas)."
            },
            nota_registrar: {
              name: "Registrar nota",
              desc: "Nota no histórico do negócio ou do atendimento."
            },
            tarefa_criar: {
              name: "Criar tarefa de retorno",
              desc: "Para um vendedor, com data e hora; ele é avisado no horário."
            },
            fluxo_iniciar: {
              name: "Iniciar fluxo",
              desc: "Coloca o cliente em um fluxo manual ativo."
            },
            template_enviar: {
              name: "Enviar template",
              desc: "Template aprovado da Meta (fora da janela de 24h)."
            },
            carteira_definir_dono: {
              name: "Mudar dono da carteira",
              desc: "Define o vendedor responsável pelo cliente."
            },
            agenda_consultar: {
              name: "Consultar horários livres",
              desc: "Test-drive, visita, avaliação e oficina (agenda do CT pelo Bravos)."
            },
            agendamento_marcar: {
              name: "Marcar agendamento",
              desc: "Marca direto num horário livre; a equipe recebe aviso."
            },
            agendamento_remarcar: {
              name: "Remarcar",
              desc: "Muda o agendamento do cliente para outro horário livre."
            },
            agendamento_cancelar: {
              name: "Cancelar agendamento",
              desc: "Só quando o cliente pedir."
            }
          }
        },
        title: "Agentes de IA",
        add: "Adicionar agente",
        hint:
          "Crie agentes de IA (Claude / Anthropic) que atendem automaticamente os tickets das filas vinculadas. O agente conversa, chama APIs, aciona webhooks e transfere para humano quando necessário.",
        empty: "Nenhum agente cadastrado.",
        noQueue: "Nenhuma fila",
        statusActive: "Ativo",
        statusInactive: "Inativo",
        confirmDeleteTitle: "Excluir agente",
        confirmDeleteMessage:
          "Tem certeza? As filas vinculadas deixarão de usar este agente.",
        table: {
          name: "Nome",
          model: "Modelo",
          queues: "Filas",
          tools: "Ferramentas",
          active: "Ativo",
          actions: "Ações"
        },
        toasts: {
          saved: "Agente salvo.",
          deleted: "Agente excluído."
        },
        modal: {
          addTitle: "Novo agente de IA",
          editTitle: "Editar agente de IA",
          invalidName: "Informe um nome com pelo menos 2 caracteres.",
          name: "Nome",
          model: "Modelo",
          modelHint:
            "Haiku é o mais barato e rápido. Sonnet e Opus erram menos em conversa difícil e custam mais.",
          modelRetired:
            "Este modelo saiu do ar na Anthropic: o agente não responde. Escolha outro.",
          temperatureUnused: "Este modelo não usa temperatura.",
          models: {
            haiku: "rápido e barato",
            sonnet: "equilibrado",
            opus: "mais capaz"
          },
          apiKey: "Chave da API (Anthropic)",
          apiKeyHint: "Cole a chave sk-ant-... do agente.",
          workspaceId: "Workspace ID da Anthropic (opcional)",
          workspaceIdHint:
            "Preencha só se a chave for da ORGANIZAÇÃO. O mais simples é gerar uma API key dentro de um Workspace na Anthropic Console e deixar este campo vazio.",
          apiKeyKeep: "Deixe em branco para manter a chave atual.",
          maxTokens: "Máx. tokens",
          temperature: "Temperatura",
          maxToolSteps: "Máx. passos de ferramenta",
          inactivityTimeout: "Inatividade → humano (min)",
          inactivityTimeoutHint:
            "Minutos sem resposta do cliente para repassar o lead a um vendedor. 0 = desligado.",
          conversationResetDays: "Recomeçar assunto após (dias)",
          conversationResetDaysHint:
            "Se o cliente voltar depois deste intervalo, o agente recomeça o assunto do zero (preferências vêm da memória). 0 = nunca.",
          repeatTransfer: "Transferir após repetições",
          repeatTransferHint:
            "Nº de repetições (agente em loop ou cliente implorando desconto) para passar a um vendedor. 0 = desligado.",
          campaignsTitle: "Campanhas / Condições vigentes",
          campaignsHint:
            "Edite aqui as campanhas sem mexer no prompt. Só as ativas são enviadas ao agente, que cita apenas o que estiver escrito (não inventa nem promete valores além destes).",
          addCampaign: "Adicionar campanha",
          campaignActive: "Ativa",
          campaignTitle: "Título da campanha",
          campaignValidity: "Válido até (opcional)",
          campaignDesc: "Descrição / condição",
          sellersTitle: "Vendedores (rodízio)",
          sellersHint:
            "Os vendedores usam o WhatsApp próprio. Ao transferir, o agente escolhe um (preferência do cliente ou rodízio) e manda o lead com o contexto no WhatsApp dele. Deixe só os ativos; vazio = transfere sem avisar vendedor.",
          addSeller: "Adicionar vendedor",
          sellerActive: "Ativo",
          sellerName: "Nome do vendedor",
          sellerNumber: "WhatsApp (só números, com DDI+DDD)",
          sellerNumberHint: "Ex.: 5516999998888",
          sellerAliases: "Apelidos (opcional)",
          sellerAliasesHint: "Separe por vírgula; ajuda a casar a preferência do cliente.",
          sellerNotifyConnection: "Conexão para avisar vendedores",
          sellerNotifyConnectionDefault: "Padrão (conexão do ticket)",
          sellerNotifyConnectionHint:
            "Recomendado: um número secundário conectado via Baileys, só para avisos internos (sem janela de 24h, sem template, sem custo Meta). No padrão, usa a conexão do ticket.",
          sellerTemplateName: "Template p/ aviso (canal oficial)",
          sellerTemplateNameHint:
            "Nome de um template aprovado na Meta (body com 1 variável {{1}}). Obrigatório no canal oficial p/ avisar o vendedor fora da janela de 24h. Vazio = tenta texto livre.",
          sellerTemplateLang: "Idioma do template",
          active: "Ativo",
          queues: "Filas atendidas",
          queuesHint:
            "O agente responde automaticamente aos tickets destas filas (sem atendente humano atribuído). Ele atua enquanto o ticket estiver numa destas filas.",
          transferQueue: "Fila de transferência (atendimento humano)",
          transferQueueDefault: "Padrão (Atendimento Humano)",
          transferQueueHint:
            "Para onde o agente envia o ticket ao transferir para um humano. Deve ser uma fila SEM agente — ao mover pra cá, o agente para de atuar. Se deixar em Padrão, o sistema usa/cria a fila \"Atendimento Humano\".",
          systemPrompt: "Instruções (system prompt)",
          systemPromptHint:
            "Defina o papel, o tom e as regras do agente. Ele já recebe o contexto do cliente.",
          guardrailsTitle: "Guardrails (segurança determinística)",
          guardrailsHint:
            "Regras verificadas em código ANTES de cada ferramenta — previsíveis e independentes do que o modelo decide.",
          maxToolCallsPerTurn: "Máx. chamadas de ferramenta por turno",
          maxToolCallsPerTurnHint: "0 = sem limite. Evita loops e custo.",
          maskPii: "Mascarar dados sensíveis (PII) na auditoria",
          maskPiiHint:
            "Oculta CPF, telefone, e-mail e cartão nos logs/trace. Não altera o que é enviado às ferramentas.",
          allowedDomains: "Domínios permitidos (HTTP)",
          allowedDomainsHint:
            "Se preenchido, o agente só chama estes domínios. Separe por vírgula.",
          blockedDomains: "Domínios bloqueados (HTTP)",
          blockedDomainsHint:
            "O agente nunca chama estes domínios. Separe por vírgula.",
          blockedKeywords: "Palavras bloqueadas no input",
          blockedKeywordsHint:
            "Bloqueia a ferramenta se o conteúdo tiver estas palavras. Separe por vírgula.",
          knowledgeTitle: "Base de conhecimento",
          knowledgeHint:
            "Arquivos (.txt/.md/.csv) que o agente consulta antes de responder (FAQs, políticas, scripts, infos do setor). Cada agente tem sua própria base.",
          knowledgeSaveFirst:
            "Salve o agente primeiro para poder enviar arquivos à base.",
          knowledgeEmpty: "Nenhum documento na base ainda.",
          knowledgeChunks: "trechos",
          knowledgeChars: "caracteres",
          knowledgeRemove: "Remover",
          knowledgeUpload: "Enviar arquivo (.txt/.md/.csv)",
          knowledgeUploading: "Enviando...",
          toolsTitle: "Ferramentas",
          toolsHint:
            "Ferramentas que o agente pode acionar durante o atendimento. HTTP chama uma API, Webhook dispara uma automação (n8n), Transferir passa para um humano.",
          addHttp: "API HTTP",
          addWebhook: "Webhook",
          addTransfer: "Transferir p/ humano",
          addEstoque: "Consultar estoque",
          kind: {
            http: "API HTTP",
            webhook: "Webhook",
            transfer: "Transferir p/ humano",
            estoque: "Consultar estoque"
          },
          estoqueBaseUrl: "URL do site (estoque)",
          estoqueBaseUrlHint:
            "Endereço do site da concessionária (ex.: https://www.francauto.com.br). O agente lê o estoque de lá.",
          estoquePath: "Caminho da listagem",
          estoquePathHint:
            "Página de listagem do estoque (ex.: /seminovos). Traz 0km e usados; o sistema separa pelo km.",
          toolName: "Nome da ferramenta",
          toolNameHint:
            "Identificador curto, sem espaços (ex.: consulta_os). O modelo usa este nome.",
          toolDesc: "Descrição",
          toolDescHint:
            "Explique quando e para que o agente deve usar esta ferramenta.",
          event: "Evento do webhook",
          eventHint:
            "Comece com agent. (ex.: agent.lead_qualificado). Em Integrações, o webhook precisa ter o evento “Ferramenta webhook do agente de IA” marcado.",
          method: "Método",
          url: "URL",
          urlHint: "Pode usar {{parametro}}, {{contact.name}}, {{contact.number}}.",
          headers: "Headers",
          addHeader: "Adicionar header",
          bodyTemplate: "Corpo (JSON) — opcional",
          bodyTemplateHint:
            "JSON enviado no POST/PUT/PATCH. Pode usar {{parametro}}.",
          parameters: "Parâmetros (o agente preenche)",
          paramName: "Nome",
          paramType: "Tipo",
          paramDesc: "Descrição",
          paramRequired: "Obrigatório",
          addParam: "Adicionar parâmetro",
          cancel: "Cancelar",
          save: "Salvar"
        }
      },
      aiTraces: {
        title: "Observabilidade do Agente (Raio-X)",
        hint:
          "Cada resposta do agente de IA gera um trace: tokens, custo estimado, latência, passos e a trajetória de ferramentas. Use para auditar, depurar e controlar o custo de IA por atendimento.",
        refresh: "Atualizar",
        empty: "Nenhum trace registrado ainda.",
        filterTicket: "Filtrar por ticket",
        applyFilter: "Filtrar",
        cards: {
          turns: "Turnos (30d)",
          tokens: "Tokens (ent/saí)",
          cost: "Custo estimado",
          avgLatency: "Latência média",
          transfers: "Transferências",
          errors: "Erros",
          model: "Modelo"
        },
        table: {
          when: "Quando",
          contact: "Contato",
          agent: "Agente",
          tokens: "Tokens (e/s)",
          cost: "Custo",
          latency: "Latência",
          steps: "Passos",
          tools: "Ferramentas",
          status: "Status",
          actions: "Ações"
        },
        status: {
          ok: "OK",
          error: "Erro",
          transferred: "Transferido"
        },
        detail: {
          title: "Raio-X do turno",
          trajectory: "Trajetória de ferramentas",
          tool: "Ferramenta",
          reason: "Observação",
          noTools: "Nenhuma ferramenta usada neste turno.",
          guardrails: "Guardrails acionados",
          finalText: "Resposta enviada",
          error: "Erro",
          close: "Fechar"
        }
      },
      waUsage: {
        title: "Custos / Uso (WhatsApp Oficial)",
        hint:
          "Contagem de mensagens de serviço (atendimento) enviadas pela API oficial (EvoHub), por número, no mês atual, com custo estimado e limite de envio. A partir de 01/10/2026 a Meta cobra por mensagem.",
        refresh: "Atualizar",
        empty: "Nenhuma conexão oficial (EvoHub) cadastrada.",
        noLimit: "Sem limite",
        table: {
          connection: "Conexão",
          serviceSent: "Serviço enviadas",
          freeTier: "Franquia grátis",
          limit: "Limite mensal",
          billable: "Cobráveis",
          cost: "Custo estimado",
          status: "Status",
          actions: "Ações"
        },
        status: {
          active: "Ativo",
          blocked: "Bloqueado",
          released: "Liberado (mês)"
        },
        actions: {
          config: "Configurar limite e preços",
          block: "Bloquear envio",
          unblock: "Desbloquear envio"
        },
        confirmBlockTitle: "Bloquear envio",
        confirmBlockMessage:
          "Isto vai impedir novos envios de atendimento por esta conexão até que você desbloqueie. Confirmar?",
        config: {
          title: "Configuração de custo",
          hint:
            "Defina o limite mensal de mensagens de serviço, a franquia grátis (Meta: 1.000/mês por número) e o preço por categoria para estimar o custo. Deixe o limite em branco para não limitar.",
          monthlyLimit: "Limite mensal de mensagens (serviço)",
          monthlyLimitHint:
            "Em branco = sem limite. Ao atingir, novos atendimentos ficam bloqueados até o mês virar ou você desbloquear.",
          freeTier: "Franquia grátis mensal (serviço)",
          freeTierHint: "Padrão da Meta: 1.000 por número por mês.",
          priceService: "Preço por mensagem de serviço (R$)",
          priceMarketing: "Preço por mensagem de marketing (R$)",
          priceUtility: "Preço por mensagem de utilidade (R$)",
          priceAuthentication: "Preço por mensagem de autenticação (R$)",
          cancel: "Cancelar",
          save: "Salvar"
        },
        toasts: {
          configSaved: "Configuração salva.",
          blocked: "Envio bloqueado.",
          unblocked: "Envio liberado."
        }
      },
      visits: {
        title: "Visitas na loja",
        date: "Dia",
        seller: "Vendedor",
        allSellers: "Todos os vendedores",
        scaleTitle: "Escala de hoje",
        scaleHint: "Marque quem está na loja. A vez gira entre os presentes; cliente preferencial não gasta a vez.",
        nextTurn: "Próximo da vez",
        present: "Na loja",
        absent: "Fora da loja",
        noWhatsapp: "Sem WhatsApp cadastrado: não recebe o aviso",
        noSellers: "Nenhum usuário marcado como vendedor (Usuários > Vendedor).",
        formTitle: "Registrar visita",
        fields: {
          numero: "WhatsApp do cliente",
          nome: "Nome",
          documento: "CPF/CNPJ (opcional)",
          pipeline: "Funil",
          interest: "Interesse",
          interestPlaceholder: "Modelo / o que procura",
          notes: "Observação"
        },
        ownerOf: "Cliente da carteira de {{name}}",
        knownNoOwner: "Cliente já cadastrado, sem vendedor na carteira",
        previousVisits: "{{n}} visita(s) anterior(es)",
        rotation: "Escala",
        preferred: "Preferencial",
        nobodyPresent: "Ninguém presente na escala",
        submit: "Registrar e avisar vendedor",
        listTitle: "Visitas do dia ({{n}})",
        cols: {
          time: "Hora",
          client: "Cliente",
          seller: "Vendedor",
          distribution: "Distribuição",
          interest: "Interesse",
          deal: "Negócio",
          status: "Situação"
        },
        ownerKeptShort: "carteira de {{name}}",
        status: {
          open: "Em aberto",
          won: "Vendido",
          lost: "Perdido"
        },
        markWon: "Vendido",
        markLost: "Perdido",
        empty: "Nenhuma visita neste dia.",
        toasts: {
          sent: "Visita registrada. {{name}} foi avisado(a) no WhatsApp.",
          noNotice: "Visita registrada para {{name}}, mas o aviso não saiu: {{error}}",
          ownerKept: "O cliente continua na carteira de {{owner}}.",
          won: "Visita marcada como vendida. O fluxo de mensagens foi encerrado.",
          lost: "Visita marcada como perdida. O fluxo de mensagens foi encerrado."
        }
      },
      wallet: {
        title: "Carteira de clientes",
        search: "Buscar nome, telefone ou CPF",
        cardNums: "{{clients}} clientes · {{visits}} visitas/30d · {{won}} vendas/30d",
        withoutOwner: "Sem dono",
        withoutOwnerNums: "{{n}} cliente(s) visitaram sem dono",
        selected: "{{n}} selecionado(s)",
        transferTo: "Transferir para",
        transfer: "Transferir",
        transferred: "{{n}} cliente(s) transferido(s).",
        cols: {
          client: "Cliente",
          owner: "Vendedor",
          since: "Na carteira desde",
          lastVisit: "Última visita",
          lastMessage: "Última conversa",
          deals: "Negócios abertos",
          flows: "Fluxos ativos"
        },
        visitsCount: "{{n}} visitas",
        today: "hoje",
        yesterday: "ontem",
        daysAgo: "há {{n}} dias",
        openChat: "Abrir conversa",
        empty: "Nenhum cliente na carteira.",
        more: "Carregar mais"
      },
      deliveryReports: {
        title: "Relatórios de entrega",
        adminOnly: "Somente administradores podem ver os relatórios de entrega.",
        export: "Exportar Excel",
        from: "De",
        to: "Até",
        lastDays: "Últimos {{n}} dias",
        connection: "Conexão",
        allConnections: "Todas as conexões",
        template: "Template",
        allTemplates: "Todos os templates",
        definitions: "Lida = o cliente abriu a mensagem. Entregue = chegou no aparelho, mas ainda não foi lida. Enviada = saiu da conexão, sem confirmação de entrega. Falha = não chegou. As taxas usam como base as mensagens tentadas (enviadas + entregues + lidas + falhas).",
        tabs: {
          overview: "Visão geral",
          items: "Por envio",
          failures: "Falhas",
          compare: "Conexões e templates",
          timing: "Melhor horário",
          engagement: "Respostas e cliques"
        },
        source: {
          campaign: "Campanha",
          content: "Conteúdo",
          flow: "Fluxo"
        },
        sourcePlural: {
          campaign: "Campanhas",
          content: "Conteúdos",
          flow: "Fluxos"
        },
        status: {
          read: "Lidas",
          delivered: "Só entregues",
          sent: "Só enviadas",
          failed: "Falharam",
          pending: "Pendentes",
          skipped: "Não enviadas"
        },
        kpi: {
          attempted: "Tentadas",
          attemptedSub: "Enviadas + entregues + lidas + falhas",
          readOfDelivered: "{{v}} das entregues",
          deliveredSub: "{{v}} chegaram ao aparelho",
          sentSub: "Sem confirmação de entrega",
          untracked: "{{n}} sem rastreio (envios antigos)",
          skippedSub: "Opt-out, limite ou cancelamento",
          reached: "Alcançados"
        },
        timing: "Tempos",
        avgToDeliver: "Tempo médio até entregar",
        avgToRead: "Tempo médio até ler",
        replyRate: "Taxa de resposta",
        bySource: "Por origem",
        readShort: "lidas",
        daily: "Dia a dia",
        itemsHint: "Clique em um envio para ver cada destinatário e o status da mensagem.",
        columns: {
          item: "Envio",
          lastAt: "Último envio",
          distribution: "Distribuição",
          attempted: "Tentadas",
          deliveredRate: "% entregue",
          readRate: "% lida",
          failedRate: "% falha",
          replied: "Responderam",
          clicked: "Clicaram",
          replyRate: "% resposta",
          clickRate: "% clique",
          reason: "Motivo",
          whatToDo: "O que fazer",
          count: "Qtd.",
          share: "% das falhas",
          items: "Envios afetados",
          contact: "Contato",
          deliveredOk: "Entregues",
          lastReason: "Último motivo",
          byConnection: "Conexão",
          byTemplate: "Template",
          avgToRead: "Média até ler",
          sentAt: "Enviada em",
          status: "Status",
          deliveredAt: "Entregue em",
          readAt: "Lida em",
          engagement: "Interação"
        },
        reasons: "Motivos de falha",
        noFailures: "Nenhuma falha no período.",
        failingNumbers: "Números que falham repetidamente",
        failingNumbersHint: "Números com 2 ou mais falhas no período. Revise ou remova das listas.",
        noFailingNumbers: "Nenhum número com falhas repetidas.",
        skippedReasons: "Não enviadas (motivos)",
        noSkipped: "Nenhuma mensagem deixou de ser enviada.",
        byConnection: "Por conexão",
        byTemplate: "Por template",
        official: "API oficial",
        qrcode: "QR Code",
        heatTitle: "Taxa de leitura por dia e horário do envio",
        heatHint: "Quanto mais escura a célula, maior a taxa de leitura dos envios feitos naquele dia e hora (horário de Brasília).",
        heatCell: "{{attempted}} tentadas · {{read}} lidas · {{rate}}",
        heatEmpty: "Sem envios",
        weekdays: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
        timeToRead: "Tempo entre o envio e a leitura",
        engagementHint: "Resposta = o cliente mandou qualquer mensagem para a mesma conexão em até {{h}}h depois do envio. Clique = o cliente tocou em um botão ou respondeu citando a mensagem.",
        emptyPeriod: "Nenhum envio no período e filtros escolhidos.",
        all: "Todos",
        untrackedShort: "sem rastreio",
        clicked: "clicou",
        replied: "respondeu",
        empty: "Nenhum destinatário com esse status.",
        more: "Carregar mais",
        recipientsCount: "{{n}} destinatários",
        close: "Fechar"
      },
      contents: {
        title: "Conteúdos",
        intro: "Mensagens agendadas por categoria (ofertas, recall, eventos...). O cliente sai de uma categoria respondendo SAIR, e o limite de frequência protege os clientes do excesso de mensagens.",
        filterAll: "Todos",
        empty: "Nenhum conteúdo cadastrado.",
        confirmDelete: "Excluir este conteúdo e o histórico de envios dele?",
        scheduleOnce: "Uma vez em {{date}} às {{time}}",
        scheduleWeekly: "Toda semana ({{days}}) às {{time}}",
        scheduleMonthly: "Todo dia {{day}} às {{time}}",
        until: "até {{date}}",
        audienceAll: "Todos os contatos",
        audienceTags: "Tags",
        audienceDeal: "Funil",
        audienceRecord: "Registro",
        audienceExcept: "exceto",
        resultsLine: "{{sent}} enviados · {{read}} lidos",
        resultsTooltip: "Entregues: {{delivered}} · Falhas: {{failed}} · Pulados (saíram): {{skippedOptOut}} · Pulados (limite): {{skippedLimit}}",
        queued: "{{n}} na fila",
        optOutsLine: "{{n}} saíram",
        columns: {
          name: "Nome",
          channel: "Canal",
          audience: "Público",
          schedule: "Agenda",
          nextRun: "Próximo envio",
          status: "Situação",
          results: "Resultados",
          actions: "Ações"
        },
        channel: {
          official: "Template oficial",
          baileys: "Texto (conexão comum)"
        },
        status: {
          draft: "Rascunho",
          active: "Ativo",
          paused: "Pausado",
          finished: "Encerrado"
        },
        buttons: {
          new: "Novo conteúdo",
          settings: "Regras de envio",
          details: "Resultados",
          activate: "Ativar",
          pause: "Pausar",
          edit: "Editar",
          delete: "Excluir"
        },
        toasts: {
          saved: "Conteúdo salvo.",
          activated: "Conteúdo ativado.",
          paused: "Conteúdo pausado.",
          deleted: "Conteúdo excluído.",
          testSent: "Teste enviado.",
          settingsSaved: "Regras salvas."
        },
        modal: {
          newTitle: "Novo conteúdo",
          editTitle: "Editar conteúdo",
          name: "Nome",
          category: "Categoria",
          message: "Mensagem",
          channelOfficial: "Template oficial",
          channelBaileys: "Texto (conexão comum)",
          channelOfficialHint: "Recomendado: chega mesmo sem conversa recente. Precisa de template aprovado pela Meta.",
          channelBaileysHint: "Texto livre pela conexão comum (QR Code). Use com moderação: envio em massa por conexão comum aumenta o risco de bloqueio do número.",
          connection: "Conexão",
          template: "Template",
          templateMissing: "Template atual \"{{name}}\" não encontrado entre os aprovados da conexão.",
          variable: "Variável",
          text: "Texto",
          variablesHint: "Variáveis: {nome}, {primeiro_nome}, {numero}, {email}.",
          audience: "Público",
          allContacts: "Todos os contatos com WhatsApp",
          tags: "Com qualquer uma das tags",
          excludeTags: "Exceto quem tem as tags",
          pipeline: "Com negócio no funil",
          noFilter: "Sem filtro",
          stages: "Etapas (vazio = todas)",
          dealStatus: "Situação do negócio",
          dealStatus_open: "Aberto",
          dealStatus_won: "Ganho",
          dealStatus_lost: "Perdido",
          dealStatus_any: "Qualquer",
          recordKind: "Registro dos sistemas (tipo)",
          recordKindHint: "ex.: veiculo, os, cota, locacao",
          recordSource: "Fonte",
          anySource: "Qualquer fonte",
          recordStatuses: "Status (separados por vírgula)",
          recordDays: "Nos últimos (dias)",
          calcAudience: "Calcular público",
          contacts: "contatos",
          audienceHint: "Os filtros se somam (E). Quem saiu da categoria ou atingiu o limite de frequência é pulado na hora do envio.",
          schedule: "Agenda",
          repeat: "Repetição",
          mode_once: "Uma vez",
          mode_weekly: "Semanal",
          mode_monthly: "Mensal",
          date: "Data",
          startDate: "A partir de",
          time: "Horário",
          dayOfMonth: "Dia do mês",
          endDate: "Até (opcional)",
          scheduleHint: "Horário de Brasília. Envios fora do horário permitido nas regras de envio ficam para o próximo horário.",
          test: "Envio de teste",
          testNumber: "Número (com DDD)",
          sendTest: "Enviar teste",
          testHint: "Salva as alterações e envia agora para o número informado (ignora limite, opt-out e horário). Não entra nos resultados."
        },
        settings: {
          title: "Regras de envio dos conteúdos",
          categories: "Categorias",
          categoriesHint: "O cliente sai de uma categoria por vez. Limite: no máximo N envios da categoria por contato a cada X dias (vazio = sem limite).",
          category: "Categoria",
          limit: "Limite por contato",
          active: "Ativa",
          per: "a cada",
          days: "dias",
          addCategory: "Adicionar categoria",
          newName: "Nome da nova categoria",
          globalLimit: "Teto geral por contato:",
          globalLimitHint: "Soma de todas as categorias. Vazio = sem teto.",
          optOut: "Saída (opt-out)",
          keywords: "Palavras de saída",
          keywordsHint: "Separadas por vírgula. Só valem como mensagem inteira e se o cliente recebeu um conteúdo nos últimos 30 dias.",
          reply: "Confirmação enviada ao cliente",
          replyHint: "{categoria} vira o nome da categoria. Vazio = não responde.",
          sending: "Envio",
          perMinute: "mensagens por minuto (por empresa)",
          windowEnabled: "Respeitar horário de envio",
          windowHint: "Horário de Brasília. Fora dele, os envios esperam o próximo horário permitido."
        },
        deliveries: {
          title: "Resultados: {{name}}",
          stats: {
            sent: "Enviados",
            delivered: "Entregues",
            read: "Lidos",
            queued: "Na fila",
            failed: "Falharam",
            skippedOptOut: "Pulados (saíram)",
            skippedLimit: "Pulados (limite)",
            optOuts: "Saíram da categoria"
          },
          statsHint: "Entregues e lidos dependem da confirmação do WhatsApp. Envios de teste não entram nos números.",
          contact: "Contato",
          occurrence: "Ocorrência",
          status: "Situação",
          sentAt: "Data",
          detail: "Detalhe",
          test: "Teste",
          status_pending: "Na fila",
          status_sending: "Enviando",
          status_sent: "Enviado",
          status_failed: "Falhou",
          status_skipped_optout: "Saiu da categoria",
          status_skipped_limit: "Limite",
          status_skipped_invalid: "Inválido",
          empty: "Nenhum envio ainda.",
          more: "Carregar mais",
          close: "Fechar"
        },
        preferences: {
          title: "Conteúdos que recebe",
          hint: "Desligado = não recebe conteúdos dessa categoria.",
          on: "Recebe",
          off: "Não recebe",
          source_keyword: "Saiu respondendo SAIR",
          source_user: "Desligado por atendente",
          source_api: "Desligado via sistema"
        }
      },
      crmSources: {
        title: "Fontes de dados do CRM",
        new: "Nova fonte",
        edit: "Editar fonte",
        adminOnly: "Somente administradores gerenciam as fontes de dados.",
        hint: "Sistemas que enviam dados ao CRM pelo seu API interno (Bravos, Newcon, Locadora ou qualquer outro). Cada fonte tem um token próprio; o token só aparece uma vez, ao gerar.",
        fields: {
          key: "Chave",
          keyHint: "Letras minúsculas, números, _ ou - (ex.: seguros). Não muda depois.",
          name: "Nome",
          description: "Descrição"
        },
        cols: {
          source: "Fonte",
          key: "Chave",
          token: "Token",
          records: "Registros",
          lastSeen: "Último contato",
          lastRecord: "Último registro",
          lastEvent: "Último evento",
          active: "Ativa",
          actions: "Ações"
        },
        token: {
          title: "Token da fonte {{name}}",
          once: "Copie agora: por segurança este token não será mostrado de novo. Se perder, gere outro (o anterior para de funcionar).",
          test: "Teste a conexão:",
          done: "Já copiei",
          none: "Sem token",
          created: "Gerado em"
        },
        actions: {
          generate: "Gerar token",
          rotate: "Trocar token",
          revoke: "Revogar token (a fonte para de enviar)",
          revokeShort: "Revogar",
          delete: "Excluir fonte",
          disableToDelete: "Desative a fonte para excluir"
        },
        confirm: {
          generate: "Gerar o token desta fonte?",
          rotate: "Gerar um token novo? O token atual para de funcionar na hora e o seu API precisa ser atualizado.",
          revoke: "Revogar o token? A fonte não conseguirá mais enviar dados até gerar outro.",
          delete: "Excluir a fonte e os {{count}} registros dela? Isso não pode ser desfeito."
        },
        toasts: {
          saved: "Fonte salva.",
          revoked: "Token revogado.",
          deleted: "Fonte excluída.",
          copied: "Copiado."
        },
        copy: "Copiar",
        howTo: "Como enviar",
        howToHint: "Envie sempre o registro completo (campos omitidos são limpos). \"evento\" é opcional e dispara os fluxos com esse código, uma única vez por registro. Detalhes no documento de integração."
      },
      crmRecords: {
        title: "Sistemas",
        document: "CPF/CNPJ",
        noDocument: "não informado",
        editDocument: "Informar CPF/CNPJ",
        save: "Salvar",
        cancel: "Cancelar",
        empty: "Nenhum registro dos sistemas para este cliente.",
        showAll: "Ver todos ({{count}})",
        showLess: "Ver menos",
        details: "Detalhes",
        openInSystem: "Abrir no sistema",
        docSaved: "CPF/CNPJ salvo.",
        docSavedLinked: "CPF/CNPJ salvo; {{count}} registro(s) ligado(s) ao contato.",
        kinds: {
          veiculo: "Veículos",
          venda: "Vendas",
          os: "O.S. da oficina",
          cota: "Cotas de consórcio",
          locacao: "Locações"
        }
      },
      metrics: {
        title: "Métricas do CRM",
        refresh: "Atualizar",
        export: "Exportar Excel",
        tabs: {
          funnels: "Funis",
          flows: "Fluxos"
        },
        units: {
          days: "dias"
        },
        presets: {
          thisMonth: "Este mês",
          lastMonth: "Mês passado",
          last30: "Últimos 30 dias",
          last90: "Últimos 90 dias",
          thisYear: "Este ano",
          custom: "Personalizado"
        },
        filters: {
          period: "Período",
          from: "De",
          to: "Até",
          pipeline: "Funil",
          allPipelines: "Todos os funis",
          activity: "Atividade",
          cohort: "Safra",
          modeHelp: "Atividade: o que aconteceu no período (ganhos e perdas fechados no período, entradas nas etapas). Safra: só os negócios CRIADOS no período e até onde chegaram hoje.",
          stuck: "Parado há",
          stuckDays: "{{days}}+ dias"
        },
        crm: {
          tiles: {
            created: "Novos negócios",
            cohortCreated: "Negócios da safra",
            won: "Ganhos",
            lost: "Perdidos",
            winRate: "Taxa de ganho",
            avgTicket: "Ticket médio",
            cycle: "Ciclo até ganhar",
            openNow: "Em andamento hoje",
            stuck: "Parados há {{days}}+ dias"
          },
          help: {
            winRate: "Ganhos ÷ (ganhos + perdidos).",
            cycle: "Tempo médio entre criar o negócio e ganhar.",
            openNow: "Situação de hoje, independente do período."
          },
          funnel: {
            title: "Funil por etapa",
            overall: "Conversão geral",
            activityHint: "Entraram = negócios que entraram na etapa no período. Avançaram = desses, quantos chegaram a uma etapa mais à frente (ou ganho) até hoje.",
            cohortHint: "Chegaram = negócios da safra que alcançaram a etapa ou uma mais à frente. Avançaram = chegaram na próxima."
          },
          pipelines: {
            title: "Por funil",
            hint: "Escolha um funil (clique na linha ou no filtro) para ver a conversão por etapa."
          },
          users: {
            title: "Por responsável"
          },
          sources: {
            title: "Por origem"
          },
          lost: {
            title: "Motivos de perda",
            empty: "Nenhuma perda no período.",
            noReason: "Sem motivo"
          },
          stuck: {
            title: "Negócios parados há {{days}}+ dias",
            hint: "Abertos sem mudar de etapa. Clique para abrir o negócio.",
            limited: "Mostrando os {{shown}} mais antigos de {{total}}. O Excel traz todos os negócios do filtro.",
            empty: "Nenhum negócio parado."
          },
          cols: {
            stage: "Etapa",
            entered: "Entraram",
            reached: "Chegaram",
            advanced: "Avançaram",
            conversion: "Conversão",
            avgDays: "Tempo médio",
            openNow: "Abertos agora",
            openValue: "Valor aberto",
            stuck: "Parados {{days}}+ d",
            pipeline: "Funil",
            created: "Novos",
            won: "Ganhos",
            lost: "Perdidos",
            winRate: "Taxa de ganho",
            wonValue: "Valor ganho",
            user: "Responsável",
            open: "Em andamento",
            source: "Origem",
            deal: "Negócio",
            value: "Valor",
            daysInStage: "Na etapa"
          },
          noOwner: "Sem responsável",
          empty: "Sem dados no período."
        },
        flows: {
          tiles: {
            started: "Execuções iniciadas",
            completed: "Concluídas",
            failed: "Com falha",
            ofFinished: "das finalizadas",
            inProgress: "Em andamento",
            messages: "Mensagens enviadas",
            delivered: "Entregues",
            read: "Lidas",
            responseRate: "Taxa de resposta",
            failedMessages: "Mensagens com falha"
          },
          help: {
            delivered: "Inclui as lidas. Status informado pela Meta."
          },
          table: {
            title: "Por fluxo",
            hint: "Execuções iniciadas no período (testes não contam). Clique para ver as métricas por bloco."
          },
          cols: {
            flow: "Fluxo",
            started: "Iniciadas",
            completed: "Concluídas",
            inProgress: "Em andamento",
            failed: "Falharam",
            messages: "Mensagens",
            delivered: "Entregues",
            read: "Lidas",
            answers: "Respostas",
            responseTime: "Tempo de resposta",
            error: "Erro",
            count: "Vezes",
            flows: "Fluxos"
          },
          answersTooltip: "{{answered}} respondidas de {{asked}} perguntas; {{timeout}} sem resposta no prazo",
          errors: {
            title: "Erros mais comuns",
            hint: "Falhas definitivas (depois das novas tentativas).",
            empty: "Nenhum erro no período."
          },
          empty: "Nenhum fluxo ativo ou executado no período."
        },
        flow: {
          hint: "Números da versão publicada, execuções iniciadas no período (sem testes).",
          noGraph: "Fluxo sem blocos publicados.",
          selectHint: "Clique num bloco para ver os detalhes.",
          reached: "Passaram",
          errors: "Com erro",
          waitingNow: "Esperando agora",
          outputs: "Saídas seguidas",
          delivery: "Entrega",
          sent: "Enviadas",
          delivered: "Entregues",
          read: "Lidas",
          failed: "Falhas",
          topErrors: "Erros mais comuns",
          questionStats: "{{asked}} enviadas · {{answered}} respondidas ({{rate}}) · {{timeout}} sem resposta no prazo · {{waiting}} aguardando",
          avgResponse: "Tempo médio",
          medianResponse: "Mediana",
          sharesHint: "% sobre as respondidas."
        },
        node: {
          reached: "Execuções que passaram neste bloco",
          reachedShort: "{{count}} passaram",
          errors: "Execuções com erro definitivo neste bloco",
          errorsShort: "{{count}} erro(s)",
          waiting: "Execuções esperando neste bloco agora",
          waitingShort: "{{count}} esperando",
          delivery: "Mensagens lidas (status da Meta)",
          readShort: "{{rate}}% lidas"
        }
      },
      flows: {
        title: "Fluxos de automação",
        hint: "Monte jornadas automáticas (pós-vendas, vendas, consórcio, peças...) ligando blocos. Só a versão PUBLICADA roda; o rascunho pode ser testado antes.",
        new: "Novo fluxo",
        confirmDelete: "Excluir o fluxo",
        confirmDeleteText: "As execuções e o histórico desse fluxo também serão apagados. Essa ação não pode ser desfeita.",
        publishFirst: "Publique o fluxo antes de ativar",
        pauseToDelete: "Pause o fluxo para excluir",
        fields: {
          name: "Nome",
          description: "Descrição",
          trigger: "Gatilho",
          version: "Versão",
          runs: "Execuções",
          active: "Ativo",
          actions: "Ações"
        },
        buttons: {
          cancel: "Cancelar",
          close: "Fechar",
          create: "Criar",
          save: "Salvar",
          publish: "Publicar",
          test: "Testar",
          settings: "Configurações"
        },
        status: {
          active: "Ativo",
          paused: "Pausado",
          published: "publicada",
          neverPublished: "Nunca publicado",
          draftChanges: "Rascunho com alterações não publicadas",
          unsaved: "Alterações não salvas"
        },
        toasts: {
          saved: "Fluxo salvo.",
          published: "Versão {{version}} publicada.",
          activated: "Fluxo ativado.",
          paused: "Fluxo pausado.",
          deleted: "Fluxo excluído.",
          invalid: "Corrija os pontos indicados antes de publicar ou testar.",
          testStarted: "Teste iniciado. Acompanhe na execução abaixo.",
          runCancelled: "Execução cancelada.",
          manualStarted: "Fluxo \"{{name}}\" iniciado para este contato.",
          manualSkipped: "Esse contato já está nesse fluxo."
        },
        editor: {
          tabEditor: "Editor",
          tabRuns: "Execuções",
          tabMetrics: "Métricas",
          paletteHint: "Clique ou arraste um bloco para o quadro. Ligue as saídas (embaixo) à entrada (em cima) do próximo bloco. Com um bloco selecionado, o clique já cria o novo embaixo dele e liga. Para apagar uma ligação, clique nela e tecle Delete.",
          oneTrigger: "O fluxo só pode ter um gatilho.",
          emptyTitle: "Comece escolhendo um gatilho",
          emptyHint: "Gatilho é o que inicia o fluxo: evento do sistema, mudança no funil, mensagem recebida ou início manual.",
          issuesTitle: "Pontos a corrigir:",
          readOnly: "Somente leitura: apenas administradores editam fluxos.",
          unsaved: "Há alterações não salvas no fluxo. Sair mesmo assim?"
        },
        categories: {
          trigger: "Gatilhos",
          logic: "Tempo e condições",
          whatsapp: "WhatsApp",
          crm: "CRM",
          integration: "Integração",
          ai: "Inteligência artificial"
        },
        nodes: {
          ai_classify: {
            title: "IA: classificar resposta",
            description: "A IA lê a resposta do cliente e escolhe uma das categorias. Cada categoria vira uma saída."
          },
          ai_generate: {
            title: "IA: escrever mensagem",
            description: "A IA escreve uma mensagem personalizada a partir das instruções e da conversa. Pode enviar na hora ou só guardar numa variável."
          },
          ai_extract: {
            title: "IA: extrair dados",
            description: "A IA lê a conversa e tira informações (modelo de interesse, carro de troca, prazo...) para variáveis e para o negócio."
          },
          ai_agent: {
            title: "IA: agente conversa",
            description: "Entrega a conversa a um agente de IA com um objetivo. Segue por \"objetivo atingido\", \"transferiu\" ou \"sem resposta\"."
          },
          consult: {
            title: "Consultar sistema",
            description: "Procura um registro do cliente vindo dos sistemas (O.S., venda, cota, locação...) e segue por \"encontrou\" ou \"não encontrou\"."
          },
          trigger_api: {
            title: "Evento do sistema",
            description: "Inicia quando o seu sistema avisa um evento via API (ex.: O.S encerrada, veículo entregue)."
          },
          trigger_deal: {
            title: "Mudança no funil",
            description: "Inicia quando um negócio é criado, muda de etapa, é ganho ou perdido."
          },
          trigger_message: {
            title: "Mensagem recebida",
            description: "Inicia quando o cliente manda uma mensagem com certas palavras."
          },
          trigger_manual: {
            title: "Início manual",
            description: "Inicia por um atendente, no painel do contato (Negócios › Iniciar fluxo)."
          },
          wait: {
            title: "Esperar",
            description: "Aguarda um tempo antes de seguir (contando de agora ou da data do evento)."
          },
          wait_reply: {
            title: "Aguardar resposta",
            description: "Espera o cliente responder qualquer coisa, com prazo."
          },
          condition: {
            title: "Condição",
            description: "Segue por \"sim\" ou \"não\" conforme regras (resposta, dados do evento, negócio...)."
          },
          split: {
            title: "Divisão A/B",
            description: "Divide os clientes em dois caminhos por percentual."
          },
          send_template: {
            title: "Enviar template",
            description: "Envia um template aprovado da Meta (funciona fora da janela de 24h)."
          },
          send_text: {
            title: "Enviar texto",
            description: "Envia texto livre (só funciona se o cliente falou nas últimas 24h)."
          },
          ask: {
            title: "Pergunta com botões",
            description: "Envia uma pergunta e segue um caminho para cada resposta."
          },
          notify: {
            title: "Avisar responsável",
            description: "Manda uma mensagem interna (ex.: para a qualidade) pelo WhatsApp."
          },
          transfer: {
            title: "Transferir atendimento",
            description: "Passa a conversa para o rodízio de vendedores ou para uma fila."
          },
          deal_create: {
            title: "Criar negócio",
            description: "Cria um negócio no funil escolhido."
          },
          deal_move: {
            title: "Mover negócio",
            description: "Move o negócio do cliente para outra etapa (pode ser de outro funil)."
          },
          deal_assign: {
            title: "Atribuir responsável",
            description: "Define o responsável do negócio do cliente."
          },
          tag: {
            title: "Aplicar tag",
            description: "Adiciona uma tag ao contato."
          },
          http: {
            title: "Chamar API",
            description: "Faz uma requisição HTTP para outro sistema e usa a resposta."
          },
          webhook: {
            title: "Disparar webhook",
            description: "Envia um evento flow.* para os webhooks cadastrados em Integrações."
          }
        },
        outputs: {
          found: "encontrou",
          not_found: "não encontrou",
          next: "seguir",
          fail: "falhou",
          reply: "respondeu",
          timeout: "sem resposta",
          yes: "sim",
          no: "não",
          a: "A",
          b: "B",
          ok: "ok",
          other: "outra resposta",
          goal: "objetivo atingido",
          transferred: "transferiu"
        },
        units: {
          minutes: "minutos",
          hours: "horas",
          days: "dias"
        },
        dealOn: {
          created: "Negócio criado",
          stage_changed: "Mudou de etapa",
          won: "Negócio ganho",
          lost: "Negócio perdido"
        },
        ops: {
          equals: "igual a",
          not_equals: "diferente de",
          contains: "contém",
          not_contains: "não contém",
          gt: "maior que",
          lt: "menor que",
          exists: "está preenchido",
          not_exists: "está vazio",
          in: "é um de (separe por vírgula)"
        },
        days: {
          "0": "Domingo",
          "1": "Segunda",
          "2": "Terça",
          "3": "Quarta",
          "4": "Quinta",
          "5": "Sexta",
          "6": "Sábado"
        },
        summary: {
          configure: "Clique para configurar",
          anyMessage: "Qualquer mensagem",
          manual: "Iniciado pelo atendente",
          afterEvent: "após o evento",
          upTo: "Até",
          quality: "Qualidade da conexão",
          rodizio: "Dono da carteira ou rodízio",
          owner: "Vendedor dono do cliente"
        },
        config: {
          consultSource: "Fonte",
          anySource: "Qualquer fonte",
          consultKind: "Tipo de registro",
          consultKindHint: "Como o seu API envia em \"tipo\" (ex.: os, venda, cota, locacao).",
          consultStatuses: "Status (opcional)",
          consultStatusesHint: "Separe por vírgula (ex.: Aberta, Em andamento). Vazio = qualquer status.",
          consultDays: "Somente dos últimos N dias (opcional)",
          consultDaysHint: "Pela data do registro. Vazio = qualquer data.",
          consultRules: "Regras sobre os campos (opcional)",
          consultRuleFieldHint: "Nome do campo do registro (ex.: Placa, Modelo, km).",
          consultHint: "Usa o registro mais recente que bater. Nos próximos blocos: {sistema.ID.titulo}, {sistema.ID.status}, {sistema.ID.Placa}, {sistema.ID.quantidade}.",
          selectHint: "Selecione um bloco para configurar.",
          blockName: "Nome do bloco (opcional)",
          variables: "Variáveis",
          unit: "Unidade",
          eventKey: "Código do evento",
          eventKeyHint: "Letras minúsculas, números, _ . - (ex.: os_encerrada). Seu sistema envia esse código em \"evento\".",
          formEvents: "Formulários (um clique preenche o evento):",
          pipeline: "Funil",
          dealOn: "Quando",
          stageOptional: "Etapa (opcional)",
          anyStage: "Qualquer etapa",
          stage: "Etapa",
          connection: "Conexão",
          anyConnection: "Qualquer conexão",
          match: "Iniciar quando",
          matchKeywords: "A mensagem contém palavras-chave",
          matchAny: "Qualquer mensagem",
          keywords: "Palavras-chave",
          keywordsHint: "Separe por vírgula. Não diferencia maiúsculas nem acentos.",
          matchAnyWarning: "Atenção: qualquer mensagem do cliente vai iniciar o fluxo (uma vez por cliente enquanto estiver rodando).",
          manualHint: "Sem configuração. O fluxo aparece no painel do contato (Negócios › Iniciar fluxo) quando estiver ativo.",
          waitFor: "Esperar",
          countFrom: "Contar a partir de",
          fromNow: "Agora (quando chegar neste bloco)",
          fromEvent: "Data do evento (dataEvento)",
          timeout: "Prazo",
          templateCurrent: "Template atual",
          waitReplyHint: "Se o cliente responder, segue por \"respondeu\" e a resposta fica em {resposta}. A IA não responde essa mensagem.",
          matchRules: "Regras",
          matchAll: "Todas as regras",
          matchOne: "Pelo menos uma",
          ruleField: "Campo",
          ruleFieldHint: "Ex.: resposta, loja, evento.modelo, negocio.valor, api.ID_DO_BLOCO.status",
          ruleOp: "Operador",
          ruleValue: "Valor",
          removeRule: "Remover regra",
          addRule: "Adicionar regra",
          percentA: "% dos clientes no caminho A",
          template: "Template",
          templateSelect: "Selecione o template",
          templateNotFound: "não encontrado na conexão",
          noTemplates: "Nenhum template aprovado encontrado na conexão oficial.",
          variable: "Variável",
          templateHint: "Use as variáveis entre chaves nos parâmetros, ex.: {primeiro_nome}.",
          message: "Mensagem",
          textWindowWarning: "Texto livre só é entregue se o cliente mandou mensagem nas últimas 24h (regra da Meta). Fora disso, segue pela saída \"falhou\".",
          askMode: "Tipo de pergunta",
          askModeTemplate: "Template com botões (recomendado)",
          askModeText: "Texto com opções (janela de 24h)",
          question: "Pergunta",
          options: "Respostas (uma saída para cada)",
          option: "Opção",
          addOption: "Adicionar opção",
          askHint: "Cada botão vira uma saída. \"outra resposta\" recebe o que não bater com as opções (se não ligar, a mensagem vai para a IA/atendente). \"sem resposta\" segue após o prazo.",
          notifyTarget: "Para quem",
          notifyQuality: "Número da qualidade (configurado na conexão)",
          notifyNumber: "Outro número",
          number: "Número",
          notifyHint: "Sai pelo número oficial com o template aviso_interno. Use variáveis: {nome}, {numero}, {resposta}, {referencia}...",
          transferTo: "Transferir para",
          transferRodizio: "Vendedor: dono da carteira ou rodízio",
          transferQueue: "Fila",
          queue: "Fila",
          reason: "Motivo (aparece para o vendedor)",
          dealTitle: "Título do negócio",
          dealValue: "Valor",
          owner: "Responsável",
          noOwner: "Sem responsável",
          lostReason: "Motivo da perda",
          dealMoveHint: "Move o negócio deste fluxo; se não houver, o negócio aberto mais recente do cliente no funil da etapa escolhida. Sem negócio, segue por \"falhou\".",
          tag: "Tag",
          method: "Método",
          headers: "Cabeçalhos",
          headerName: "Nome",
          headerValue: "Valor",
          addHeader: "Adicionar cabeçalho",
          body: "Corpo (JSON)",
          httpHint: "A resposta fica disponível como {api.ID.campo} e {api.ID.status} nos próximos blocos.",
          webhookEvent: "Nome do evento",
          webhookHint: "Vai como flow.<nome> para os webhooks com o evento \"Fluxos (flow.*)\" marcado.",
          aiAgent: "Agente de IA (chave, modelo e tom)",
          aiInactive: "inativo",
          aiNoAgents: "Nenhum agente de IA cadastrado. Crie um em Agentes de IA.",
          aiInput: "O que a IA lê",
          aiInputReply: "Última resposta do cliente",
          aiInputConversation: "Conversa recente (até 20 mensagens)",
          aiInputCustom: "Texto personalizado",
          aiText: "Texto (aceita variáveis)",
          aiCategories: "Categorias (uma saída para cada)",
          aiCategory: "Categoria",
          aiCategoryDescription: "Quando usar (opcional)",
          aiAddCategory: "Adicionar categoria",
          aiInstructions: "Instruções extras (opcional)",
          aiClassifyHint: "O que não se encaixar vai para \"outra resposta\"; erro da IA vai para \"falhou\". O resultado fica em {ia.ID.categoria}.",
          aiGeneratePlaceholder: "Ex.: Escreva uma mensagem curta convidando {primeiro_nome} para um test-drive do modelo que ele perguntou, em tom amigável.",
          aiMaxChars: "Tamanho máximo (caracteres)",
          aiGenerateSend: "Depois de escrever",
          aiGenerateVar: "Só guardar na variável",
          aiGenerateSendNow: "Enviar ao cliente",
          aiGenerateHint: "O texto fica em {ia.ID.texto} para usar nos próximos blocos.",
          aiTargetNone: "Só variável",
          aiTargetTitle: "Título do negócio",
          aiTargetValue: "Valor do negócio",
          aiTargetField: "Campo",
          aiFields: "Dados a extrair",
          aiFieldKey: "Chave",
          aiFieldType: "Tipo",
          aiType_text: "Texto",
          aiType_number: "Número",
          aiType_boolean: "Sim/não",
          aiFieldDescription: "O que é (ajuda a IA)",
          aiFieldTarget: "Gravar em",
          aiRemoveField: "Remover",
          aiAddField: "Adicionar dado",
          aiExtractHint: "Cada dado fica em {ia.ID.chave}. O que não for encontrado fica vazio e não altera o negócio.",
          aiGoal: "Objetivo",
          aiGoalPlaceholder: "Ex.: Descobrir o modelo de interesse e agendar uma visita à loja.",
          aiAgentTimeout: "Prazo sem resposta",
          aiAgentHint: "O agente responde quando o cliente escrever. Atingiu o objetivo: segue por \"objetivo atingido\". Transferiu para um atendente: segue por \"transferiu\". O resumo fica em {ia.ID.resumo}.",
          deleteBlock: "Excluir bloco",
          notifyOwner: "Vendedor dono do cliente (carteira)",
          notifyQualityHint: "Sai pelo número oficial com o template aviso_qualidade (cliente, WhatsApp, resposta e referência)."
        },
        settings: {
          title: "Configurações do fluxo",
          connection: "Conexão de envio",
          connectionAuto: "Automática (oficial da empresa)",
          official: "oficial",
          connectionHint: "Templates e mensagens saem por essa conexão. Os templates do editor são carregados dela.",
          windowEnabled: "Respeitar horário de envio",
          windowHint: "Mensagens ao cliente fora do horário ficam para o próximo horário permitido (horário de Brasília). Avisos internos e ações de CRM não esperam.",
          until: "até",
          noSend: "Não envia",
          stopTitle: "Encerrar o fluxo automaticamente",
          stopHint: "Para as mensagens do cliente quando ele compra ou desiste. Execução ligada a um negócio só para pelo próprio negócio.",
          stopDealWon: "Quando o negócio for ganho",
          stopDealLost: "Quando o negócio for perdido",
          stopEvents: "Quando chegar um destes eventos (separados por vírgula)"
        },
        test: {
          title: "Testar fluxo (rascunho)",
          hint: "Roda o rascunho atual para o número informado. As ações são reais: as mensagens chegam nesse número, negócios são criados com \"[Teste]\" no título e avisos internos vão para o próprio número. Esperas viram até 1 minuto e prazos de resposta até 2 minutos.",
          number: "Número de teste (com DDD)",
          variables: "Dados do evento",
          variablesHint: "Ficam disponíveis como {evento.campo}. \"nome\" vira o nome do contato se o número ainda não existir.",
          varName: "Campo",
          varValue: "Valor",
          addVariable: "Adicionar campo",
          start: "Iniciar teste"
        },
        runs: {
          status: {
            running: "Rodando",
            waiting: "Aguardando",
            completed: "Concluída",
            failed: "Falhou",
            cancelled: "Cancelada"
          },
          inProgress: "Em andamento",
          detail: "Execução",
          test: "Teste",
          contact: "Contato",
          reference: "Referência",
          statusLabel: "Status",
          started: "Início",
          finished: "Fim",
          error: "Erro",
          next: "Próximos passos agendados",
          timeline: "Linha do tempo",
          cancel: "Cancelar execução",
          filterStatus: "Status",
          all: "Todos",
          showTests: "Mostrar testes",
          refresh: "Atualizar",
          total: "execuções",
          empty: "Nenhuma execução ainda.",
          prev: "Anterior",
          nextPage: "Próxima"
        },
        contact: {
          start: "Iniciar fluxo"
        }
      },
      crm: {
        title: "Funis (CRM)",
        sources: {
          manual: "Manual",
          conversa: "Conversa",
          campanha: "Campanha",
          ia: "IA",
          anuncio: "Anúncio",
          api: "API",
          indicacao: "Indicação",
          loja: "Loja"
        },
        stageKinds: {
          open: "Em andamento",
          won: "Ganho",
          lost: "Perdido"
        },
        status: {
          open: "Aberto",
          won: "Ganho",
          lost: "Perdido"
        },
        fieldTypes: {
          text: "Texto",
          number: "Número",
          date: "Data",
          select: "Lista"
        },
        common: {
          cancel: "Cancelar",
          save: "Salvar",
          delete: "Excluir",
          close: "Fechar"
        },
        lost: {
          title: "Motivo da perda",
          reason: "Motivo",
          describe: "Descreva o motivo",
          confirm: "Marcar como perdido",
          cancelled: "Movimentação cancelada: o motivo da perda é obrigatório."
        },
        events: {
          created: "Negócio criado na etapa {{stage}}",
          stageChanged: "Etapa: {{from}} → {{to}}",
          won: "Marcado como ganho",
          lost: "Marcado como perdido — motivo: {{reason}}",
          reopened: "Negócio reaberto",
          assigned: "Responsável: {{user}}",
          unassigned: "Responsável removido",
          updated: "Alterado: {{fields}}"
        },
        deal: {
          saved: "Negócio salvo.",
          contactRequired: "Selecione o contato (cliente).",
          stageRequired: "Selecione o funil e a etapa.",
          deleted: "Negócio excluído.",
          editTitle: "Negócio",
          addTitle: "Novo negócio",
          tabData: "Dados",
          tabHistory: "Histórico",
          pipeline: "Funil",
          stage: "Etapa",
          contact: "Contato (cliente)",
          title: "Título",
          titlePlaceholder: "Ex.: T-Cross Sense 0km",
          value: "Valor (R$)",
          owner: "Responsável",
          noOwner: "Sem responsável",
          source: "Origem",
          expectedClose: "Previsão de fechamento",
          lostReason: "Motivo da perda",
          customFields: "Campos de {{pipeline}}",
          notes: "Observações",
          addNote: "Nova anotação",
          saveNote: "Anotar",
          noHistory: "Sem histórico ainda.",
          openTicket: "Abrir conversa",
          deleteTitle: "Excluir negócio",
          deleteMessage: "Tem certeza? O negócio e o histórico dele serão excluídos."
        },
        settings: {
          saved: "Funil salvo.",
          newPipelineName: "Novo funil",
          created: "Funil criado.",
          deleted: "Funil excluído.",
          title: "Configurar funis",
          inactive: "Inativo",
          addPipeline: "Novo funil",
          pipelineName: "Nome do funil",
          color: "Cor",
          active: "Ativo (aparece no quadro)",
          stages: "Etapas",
          stagesHint: "Alterações nas etapas são salvas na hora. Todo funil precisa de pelo menos uma etapa em andamento, uma de ganho e uma de perdido. Etapas com negócios não podem ser excluídas.",
          newStage: "Nova etapa",
          addStage: "Adicionar etapa",
          customFields: "Campos extras do negócio",
          customFieldsHint: "Aparecem no cadastro do negócio deste funil (ex.: modelo, placa, valor da carta).",
          fieldLabel: "Nome do campo",
          fieldOptions: "Opções separadas por vírgula",
          addField: "Adicionar campo",
          lostReasons: "Motivos de perda",
          lostReasonsHint: "Um motivo por linha. Use \"Outro\" para permitir texto livre.",
          deletePipeline: "Excluir funil",
          savePipeline: "Salvar funil",
          deletePipelineTitle: "Excluir funil",
          deletePipelineMessage: "Só é possível excluir um funil sem negócios. Para tirar do quadro sem perder histórico, desative-o."
        },
        timeline: {
          title: "Linha do tempo do cliente",
          empty: "Nada registrado para este cliente ainda."
        },
        contact: {
          title: "Negócios",
          timeline: "Linha do tempo",
          empty: "Nenhum negócio para este cliente.",
          newDeal: "Novo negócio"
        },
        board: {
          daysInStage: "{{days}} dia(s) nesta etapa",
          search: "Buscar negócio ou cliente",
          closedDays: "Fechados: {{days}} dias",
          onlyMine: "Meus negócios",
          newDeal: "Novo negócio",
          settings: "Configurar funis",
          lastDays: "últimos {{days}} dias",
          emptyStage: "Arraste um negócio para cá",
          more: "+{{count}} não exibidos (use a busca)"
        }
      },
      integrations: {
        title: "Integrações",
        add: "Adicionar webhook",
        hint:
          "Cadastre webhooks para o sistema enviar eventos (mensagens, tickets) para o n8n ou outro sistema e disparar automações.",
        empty: "Nenhum webhook cadastrado.",
        test: "Enviar evento de teste",
        statusActive: "Ativo",
        statusInactive: "Inativo",
        allConnections: "Todas",
        deliveryOk: "OK",
        deliveryFail: "Falha",
        neverDelivered: "Nenhuma entrega ainda",
        confirmDeleteTitle: "Excluir webhook",
        confirmDeleteMessage:
          "Tem certeza? O sistema deixará de enviar eventos para esta URL.",
        table: {
          name: "Nome",
          url: "URL",
          events: "Eventos",
          connections: "Conexões",
          lastDelivery: "Última entrega",
          active: "Ativo",
          actions: "Ações"
        },
        modal: {
          addTitle: "Adicionar webhook",
          editTitle: "Editar webhook",
          name: "Nome",
          url: "URL do webhook (n8n)",
          secret: "Secret (opcional)",
          secretHelper:
            "Se preenchido, o corpo é assinado em HMAC-SHA256 no header X-Webhook-Signature.",
          events: "Eventos que disparam este webhook",
          checkAll: "Marcar todos",
          uncheckAll: "Desmarcar todos",
          connections: "Conexões que disparam este webhook",
          connectionsHint:
            "Nenhuma marcada = todas as conexões. Marque para receber eventos só das conexões escolhidas.",
          active: "Ativo",
          cancel: "Cancelar",
          saveAdd: "Adicionar",
          saveEdit: "Salvar"
        },
        eventLabels: {
          messageReceived: "Mensagem recebida (cliente)",
          messageSent: "Mensagem enviada (atendente, IA ou campanha)",
          ticketCreated: "Ticket criado",
          ticketUpdated: "Ticket atualizado (status/fila)",
          ctwaLead: "Lead de anúncio (Click-to-WhatsApp)",
          messageDelivered: "Mensagem entregue ao cliente",
          messageRead: "Mensagem lida pelo cliente",
          messageFailed: "Falha no envio da mensagem",
          ticketClosed: "Ticket finalizado",
          leadHandoff: "Lead enviado ao vendedor (rodízio)",
          dealCreated: "Negócio criado (CRM)",
          dealStageChanged: "Negócio mudou de etapa (CRM)",
          dealWon: "Negócio ganho (CRM)",
          dealLost: "Negócio perdido (CRM)",
          flowCustom: "Fluxos de automação (flow.*)",
          agentCustom: "Ferramenta webhook do agente de IA (agent.*)"
        },
        toasts: {
          success: "Webhook salvo com sucesso.",
          deleted: "Webhook excluído.",
          tested: "Evento de teste enviado."
        }
      },
      whatsappTemplates: {
        title: "WA API",
        connection: "Conexão oficial",
        selectConnection: "Selecione uma conexão",
        selectConnectionHint:
          "Selecione uma conexão oficial para listar os templates.",
        noOfficialConnections:
          "Nenhuma conexão oficial (EvoHub) encontrada. Crie uma conexão do tipo WhatsApp Oficial em Conexões.",
        empty: "Nenhum template encontrado para esta conexão.",
        createCampaign: "Criar campanha",
        table: {
          name: "Nome",
          language: "Idioma",
          category: "Categoria",
          status: "Status",
          body: "Corpo",
          variables: "Variáveis",
          actions: "Ações"
        }
      },
      whatsappModal: {
        title: {
          add: "Adicionar WhatsApp",
          edit: "Editar WhatsApp"
        },
        form: {
          name: "Nome",
          default: "Padrão",
          channel: "Canal",
          channelBaileys: "WhatsApp (não oficial / QR Code)",
          channelOfficial: "WhatsApp Oficial (EvoHub)",
          channelHelper:
            "Escolha o tipo de conexão. Não é possível alterar depois de criada.",
          channelLockedHelper:
            "O canal não pode ser alterado após a criação da conexão.",
          evohubSection: "Configuração do EvoHub (WhatsApp Oficial)",
          evohubBaseUrl: "URL base do EvoHub",
          evohubToken: "Token do canal (EvoHub)",
          evohubTokenHelper:
            "Token secreto do canal gerado no painel do EvoHub.",
          evohubPhoneNumberId: "Phone Number ID",
          evohubWabaId: "WABA ID",
          rodizioAgent: "Agente do rodízio de vendedores",
          rodizioAgentAuto: "Automático (1º agente com vendedores)",
          defaultAgent: "Agente de IA padrão desta conexão",
          defaultQueue: "Fila padrão",
          defaultQueueNone: "Nenhuma",
          attendantTemplates: "Templates que os atendentes podem enviar",
          attendantTemplatesHelper:
            "Aparecem na conversa quando a janela de 24h fecha. Vazio: só administradores enviam.",
          attendantTemplatesNone:
            "Nenhum template aprovado que possa ser usado na conversa",
          attendantTemplatesError:
            "Não foi possível carregar os templates desta conexão. Os já liberados continuam valendo.",
          defaultQueueHelper:
            "Conversas que chegam sem fila entram nesta fila, para os usuários vinculados a ela verem. Ao salvar, as conversas abertas/aguardando sem fila desta conexão também vão para ela.",
          defaultQueueMenuHelper:
            "Esta conexão tem menu de filas: o menu decide a fila e a fila padrão não é usada. Para usá-la, remova as filas do menu.",
          defaultAgentNone: "Nenhum (só por fila)",
          defaultAgentHelper:
            "Atua no primeiro contato e em tickets sem fila com IA (e sem atendente humano). Permite um agente por conexão, além do agente por fila.",
          rodizioAgentHelper:
            "Fallback: agente cuja config de rodízio é usada quando esta conexão não tem pool próprio abaixo.",
          routingTitle: "Rodízio e avisos (desta conexão)",
          routingHint:
            "Pool de vendedores, conexão de aviso e responsável de qualidade desta conexão. Usado por campanha, automações e IA. Tem prioridade sobre o agente.",
          sellerName: "Vendedor",
          sellerNumber: "Número (DDI+DDD)",
          sellerAliases: "Apelidos (vírgula)",
          sellerRemove: "Remover",
          sellerAdd: "+ Vendedor",
          notifyConnection: "Conexão de aviso (vendedor/qualidade)",
          notifyConnectionHelper:
            "Conexão (ideal: Baileys secundária) por onde os avisos são enviados, para não gastar na conexão oficial.",
          notifyConnectionDefault: "Padrão (a do ticket)",
          qualityNumber: "Número do responsável de qualidade",
          qualityNumberHelper:
            "Recebe o aviso quando um cliente dá nota baixa (1-4) nas pesquisas de automação.",
          evohubWebhookLabel:
            "URL de webhook (cadastre no painel do EvoHub):",
          evohubWebhookCopied: "URL de webhook copiada.",
          copy: "Copiar"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "WhatsApp salvo com sucesso."
      },
      qrCode: {
        message: "Leia o QrCode para iniciar a sessão",
        extensionHint: "Autenticar pelo WhatsApp Web",
        startCapture: "Capturar sessão do WhatsApp Web",
        installExtension: "Instalar Extensão de Captura"
      },
      passkeyModal: {
        title: "Extensão de Captura do WhatsApp Web",
        instructions:
          "Use a extensão do navegador para capturar a sessão autenticada do WhatsApp Web e enviá-la ao servidor.",
        connectorNotFound:
          "Extensão não detectada. Instale a extensão de captura passkey e recarregue a página.",
        connectorReady:
          "Extensão detectada. Clique abaixo para autenticar pelo WhatsApp Web.",
        startCapture: "Iniciar Captura",
        waitingForCapture: "Aguardando a captura da sessão do WhatsApp Web…",
        existingSession: "O WhatsApp Web já possui uma sessão para {{number}}.",
        captureExisting: "Capturar esta sessão",
        clearAndContinue: "Limpar sessão local e continuar",
        importSent: "Sessão capturada e enviada com sucesso.",
        importError: "Falha na captura: {{reason}}.",
        missingToken: "Token de captura ausente. Recarregue a página.",
        downloadExtension: "Baixar extensão de captura",
        installInstructions: "Como instalar",
        hideInstructions: "Ocultar instruções",
        instructionsIntro: "Siga os passos abaixo para instalar a extensão:",
        installStep1: "Baixe o arquivo ZIP da extensão.",
        installStep2: "Extraia o arquivo ZIP para uma pasta no seu computador.",
        installStep3: "Abra o Google Chrome e acesse chrome://extensions/.",
        installStep4:
          "Ative o Modo de desenvolvedor usando a chave no canto superior direito.",
        installStep5: 'Clique em "Carregar sem compactação".',
        installStep6: "Selecione a pasta da extensão extraída.",
        installStep7: "A extensão está instalada e pronta para uso.",
        installStep8:
          "Recarregue esta página com F5 e tente conectar novamente."
      },
      contacts: {
        title: "Contatos",
        toasts: {
          deleted: "Contato excluído com sucesso!"
        },
        searchPlaceholder: "Pesquisar...",
        confirmationModal: {
          deleteTitle: "Deletar ",
          importTitlte: "Importar contatos",
          deleteMessage:
            "Tem certeza que deseja deletar este contato? Todos os atendimentos relacionados serão perdidos.",
          importMessage: "Deseja importar todos os contatos do telefone?"
        },
        buttons: {
          import: "Importar Contatos",
          add: "Adicionar Contato"
        },
        table: {
          name: "Nome",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Ações"
        }
      },
      contactModal: {
        title: {
          add: "Adicionar contato",
          edit: "Editar contato"
        },
        form: {
          mainInfo: "Dados do contato",
          extraInfo: "Informações adicionais",
          name: "Nome",
          number: "Número do Whatsapp",
          email: "Email",
          extraName: "Nome do campo",
          extraValue: "Valor",
          disableBot: "Desabilitar chatbot"
        },
        buttons: {
          addExtraInfo: "Adicionar informação",
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Contato salvo com sucesso."
      },
      queueModal: {
        title: {
          add: "Adicionar fila",
          edit: "Editar fila"
        },
        form: {
          name: "Nome",
          color: "Cor",
          greetingMessage: "Mensagem de saudação",
          complationMessage: "Mensagem de conclusão",
          outOfHoursMessage: "Mensagem de fora de expediente",
          ratingMessage: "Mensagem de avaliação",
          transferMessage: "Mensagem de Transferência",
          token: "Token"
        },
        toasts: {
          saved: "Fila salva com sucesso"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar",
          attach: "Anexar Arquivo"
        },
        serviceHours: {
          dayWeek: "Dia da semana",
          startTimeA: "Hora Inicial - Turno A",
          endTimeA: "Hora Final - Turno A",
          startTimeB: "Hora Inicial - Turno B",
          endTimeB: "Hora Final - Turno B",
          monday: "Segunda-feira",
          tuesday: "Terça-feira",
          wednesday: "Quarta-feira",
          thursday: "Quinta-feira",
          friday: "Sexta-feira",
          saturday: "Sábado",
          sunday: "Domingo"
        }
      },
      userModal: {
        title: {
          add: "Adicionar usuário",
          edit: "Editar usuário"
        },
        listItems: {
          adminProfile: "Administrador",
          userProfile: "Usuário"
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Senha",
          profile: "Perfil",
          whatsappNumber: "WhatsApp pessoal",
          whatsappNumberHint: "Recebe os avisos de clientes pelo número oficial (com DDI e DDD).",
          isSeller: "Vendedor (escala da loja e carteira)",
          isReception: "Recepção (registra visitas e distribui clientes)",
          isSupport: "Apoio (test-drive, visita e avaliação)",
          storeHint: "Vendedor vê só a própria carteira. Recepção vê todas e registra visitas.",
          sectors: "Setores",
          sectorsHint: "Define a equipe do gerente. Pode ficar vazio.",
          noSectors: "Nenhum setor cadastrado"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Usuário salvo com sucesso."
      },
      scheduleModal: {
        title: {
          add: "Novo Agendamento",
          edit: "Editar Agendamento"
        },
        form: {
          body: "Mensagem",
          contact: "Contato",
          sendAt: "Data de Agendamento",
          sentAt: "Data de Envio",
          saveMessage: "Salvar Mensagem no Ticket"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Agendamento salvo com sucesso."
      },
      tagModal: {
        title: {
          add: "Nova Tag",
          edit: "Editar Tag",
          addKanban: "Nova Lane",
          editKanban: "Editar Lane"
        },
        form: {
          name: "Nome",
          color: "Cor",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Tag salvo com sucesso.",
        successKanban: "Lane salva com sucesso."
      },
      chat: {
        noTicketMessage: "Selecione um ticket para começar a conversar."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "ARRASTE E SOLTE ARQUIVOS NO CAMPO ABAIXO",
          titleFileList: "Lista de arquivo(s)"
        }
      },
      todolist: {
        title: "Lista de tarefas",
        form: {
          name: "Nome da tarefa"
        },
        buttons: {
          add: "Adicionar",
          save: "Salvar"
        }
      },
      integrationsHub: {
        title: "Integrações",
        adminOnly: "Somente administradores acessam as integrações.",
        intro: "Tudo o que entra e sai do sistema em um só lugar: para que serve cada integração, quem costuma usar, os endereços (endpoints) e como cada uma se autentica.",
        inbound: "Recebem dados (entrada)",
        outbound: "Enviam dados (saída)",
        who: "Quem usa",
        endpoints: "Endereços",
        auth: "Autenticação",
        legacy: "legado",
        showExample: "Ver exemplo",
        hideExample: "Esconder exemplo",
        copy: "Copiar",
        copied: "Copiado",
        cancel: "Cancelar",
        save: "Salvar",
        close: "Fechar",
        messagesNote: "Você também pode usar um Token de API (aba Tokens de API, finalidade Envio de mensagens) no lugar do token da conexão, informando a conexão em ?whatsappId=<id> na URL.",
        tabs: {
          overview: "Visão geral",
          forms: "Formulários",
          sources: "Fontes de dados",
          webhooks: "Webhooks de saída",
          messages: "API de mensagens",
          tokens: "Tokens de API"
        },
        cards: {
          forms: {
            title: "Formulários de sites e landing pages",
            purpose: "Recebe leads de formulários montados aqui. Cola-se uma linha no site; cada envio cria (ou acha) o contato e inicia o fluxo escolhido.",
            who: "Landing pages, site da loja, RD Station, Elementor, WordPress, Webflow",
            auth: "Script de 1 linha (chave pública do formulário) + lista de sites permitidos",
            action: "Formulários"
          },
          sources: {
            title: "Fontes de dados (Bravos e sistemas internos)",
            purpose: "Recebe vendas, O.S., veículos, cotas e locações. Alimenta a visão 360 do cliente e dispara fluxos quando o registro traz \"evento\".",
            who: "Bravos, Newcon, Locadora, sistemas internos",
            auth: "Token da fonte (um por sistema)",
            action: "Fontes de dados"
          },
          flows: {
            title: "Eventos de fluxo",
            purpose: "Inicia os fluxos com gatilho \"Evento da API\" para um número (ex.: os_encerrada, aniversario_compra).",
            who: "n8n, API interna, qualquer sistema que queira começar um fluxo",
            auth: "Token de API (Eventos de fluxo). O token antigo do servidor ainda funciona.",
            action: "Tokens de API"
          },
          messages: {
            title: "Envio de mensagens",
            purpose: "Envia texto ou arquivo para um número por uma conexão.",
            who: "Sistemas que avisam o cliente (boleto, agendamento, veículo pronto)",
            auth: "Token da conexão, ou Token de API (Envio de mensagens) + ?whatsappId=",
            action: "Documentação"
          },
          contacts: {
            title: "Contatos",
            purpose: "Lista, cria e atualiza contatos.",
            who: "CRMs, planilhas e sistemas externos",
            auth: "Token de API (Contatos). O token antigo das configurações ainda funciona.",
            action: "Tokens de API"
          },
          whatsapp: {
            title: "WhatsApp oficial (Meta via EvoHub)",
            purpose: "Recebe as mensagens e os status de entrega/leitura do número oficial.",
            who: "EvoHub (configurado ao cadastrar a conexão oficial)",
            auth: "Endereço por conexão, cadastrado no EvoHub",
            action: "Conexões"
          },
          legacy: {
            title: "Jornadas antigas",
            purpose: "Gatilho das jornadas anteriores aos Fluxos. Para coisas novas, use Eventos de fluxo.",
            who: "Integrações antigas do API interno",
            auth: "Mesmo token dos Eventos de fluxo"
          },
          webhooks: {
            title: "Webhooks de saída",
            purpose: "Avisa outros sistemas quando chega ou sai uma mensagem, ou quando o atendimento muda.",
            who: "n8n, Make, sistemas internos",
            auth: "Nós chamamos a URL cadastrada (com segredo opcional)",
            action: "Webhooks",
            endpoint: "URL cadastrada por você"
          },
          flowHttp: {
            title: "Blocos \"Requisição HTTP\" e \"Webhook\" dos fluxos",
            purpose: "O fluxo consulta ou avisa um sistema no meio da execução (ex.: consultar O.S. no Bravos).",
            who: "APIs de terceiros e sistemas internos",
            auth: "Configurada em cada bloco do fluxo",
            action: "Fluxos",
            endpoint: "URL configurada no bloco"
          }
        },
        forms: {
          title: "Formulários",
          new: "Novo formulário",
          hint: "Monte o formulário, escolha o fluxo que recebe os leads e cole uma linha no site. Cada envio cria (ou acha) o contato pelo WhatsApp e inicia o fluxo escolhido.",
          empty: "Nenhum formulário ainda. Crie um para receber os leads do site.",
          col: {
            name: "Formulário",
            flow: "Fluxo que recebe",
            count: "Envios",
            last: "Último envio",
            active: "Ativo",
            actions: "Ações"
          },
          noFlow: "Sem fluxo",
          flowNotActive: "Fluxo inativo",
          noFlowHint: "Os envios criam o contato, mas nada acontece até o fluxo escolhido estar publicado e ativo.",
          install: "Instalar no site",
          submissions: "Últimos envios",
          edit: "Editar",
          delete: "Excluir",
          deleted: "Formulário excluído",
          keyChanged: "Nova chave gerada. Troque o script no site.",
          confirmDelete: "Excluir o formulário? Ele some do site e o histórico de envios é apagado. Os contatos continuam.",
          confirmKey: "Gerar uma nova chave? O script antigo para de funcionar na hora; cole o novo no site.",
          installTitle: "Instalar no site",
          installStep1: "Copie esta linha e cole no HTML da página, no lugar onde o formulário deve aparecer:",
          installStep2: "Pronto: o formulário aparece estilizado. Mudanças feitas aqui (campos, cores, textos) chegam ao site em até 1 minuto, sem trocar o script.",
          installSites: "Só estes sites podem enviar: {{sites}}.",
          installAnySite: "Qualquer site pode usar este formulário (dá para limitar na aba Publicação).",
          installFlowOk: "Os leads entram no fluxo \"{{flow}}\".",
          installFlowMissing: "Atenção: escolha um fluxo publicado e ativo para os leads serem atendidos.",
          advanced: "Avançado (integrações de servidor)",
          serverHint: "Para RD Station, Elementor ou outro sistema enviar direto do servidor, use este endereço (POST, JSON):",
          eventInfo: "Evento disparado nos fluxos: {{event}}",
          newKey: "Gerar nova chave",
          noSubmissions: "Nenhum envio ainda.",
          s: {
            date: "Data",
            status: "Situação",
            contact: "Contato",
            site: "Site",
            flows: "Fluxos",
            details: "Detalhes",
            server: "servidor"
          },
          status: {
            ok: "Recebido",
            invalid: "Recusado",
            spam: "Robô",
            error: "Erro"
          }
        },
        builder: {
          newTitle: "Novo formulário",
          editTitle: "Editar formulário",
          untitled: "Formulário",
          nameRequired: "Dê um nome ao formulário.",
          saved: "Formulário salvo",
          tabs: {
            dest: "1. Destino",
            fields: "2. Campos",
            look: "3. Aparência",
            publish: "4. Publicação"
          },
          name: "Nome do formulário",
          nameHint: "Só para você identificar (ex.: Landing T-Cross dezembro).",
          destTitle: "Para onde vão os leads",
          destHint: "Escolha o fluxo que recebe cada envio. O fluxo decide o que fazer: boas-vindas, negócio no funil, distribuir para vendedores.",
          flow: "Fluxo",
          noFlowChosen: "Nenhum (só cria o contato)",
          flowActive: "ativo",
          flowInactive: "inativo",
          flowDraft: "rascunho",
          createFlow: "Criar fluxo novo para este formulário",
          flowCreated: "Fluxo criado em rascunho. Monte as etapas, publique e ative em Fluxos.",
          flowReady: "Fluxo publicado e ativo: os leads já entram nele.",
          flowNotActive: "O fluxo ainda não está ativo: publique e ative em Fluxos para os leads entrarem.",
          flowMissing: "Sem fluxo: os envios só criam o contato.",
          advanced: "Avançado",
          eventKey: "Código do evento",
          eventKeyFromFlow: "Definido pelo fluxo escolhido.",
          eventKeyHint: "Usado pelos fluxos com gatilho \"Evento da API\". Vazio = gerado pelo nome.",
          serverNamesHint: "Integrações de servidor (RD Station, Elementor): nomes de campo aceitos, separados por vírgula. Vazio = nomes padrão.",
          serverNames: {
            telefone: "Telefone",
            nome: "Nome",
            email: "E-mail"
          },
          default: "padrão",
          fieldsHint: "Nome e WhatsApp são fixos. Adicione os campos prontos ou crie os seus; a prévia ao lado mostra como fica no site.",
          label: "Pergunta / rótulo",
          options: "Opções",
          optionsHint: "Uma por linha.",
          placeholder: "Texto de exemplo (dentro do campo)",
          inFlow: "No fluxo:",
          phoneAlwaysRequired: "O WhatsApp é sempre obrigatório.",
          required: "Obrigatório",
          fixedField: "Campo fixo",
          add: "Adicionar:",
          customField: "Campo personalizado",
          preset: {
            email: "E-mail",
            modelo: "Modelo de interesse",
            loja: "Loja / unidade",
            mensagem: "Mensagem",
            mensagemPlaceholder: "Como podemos ajudar?",
            aceite: "Autorizo receber contato pelo WhatsApp."
          },
          type: {
            text: "Texto curto",
            email: "E-mail",
            tel: "WhatsApp",
            textarea: "Texto longo",
            select: "Lista de opções",
            checkbox: "Caixa de marcar"
          },
          newField: {
            text: "Nova pergunta",
            textarea: "Comentários",
            select: "Escolha uma opção",
            checkbox: "Concordo"
          },
          look: {
            title: "Título",
            subtitle: "Subtítulo",
            button: "Texto do botão",
            color: "Cor principal",
            radius: "Cantos",
            radius0: "Retos",
            radius6: "Suaves",
            radius12: "Arredondados",
            radius20: "Bem redondos",
            theme: "Tema",
            light: "Claro",
            dark: "Escuro"
          },
          pub: {
            active: "Recebendo envios",
            after: "Depois de enviar",
            showMessage: "Mostrar uma mensagem no próprio formulário",
            redirect: "Levar para uma página de obrigado",
            message: "Mensagem de sucesso",
            redirectUrl: "Endereço da página de obrigado",
            sites: "Sites permitidos",
            sitesHint: "Limite em quais sites o formulário pode ser usado (ex.: www.seusite.com.br). Sem nenhum, funciona em qualquer site.",
            addSite: "Adicionar",
            anySite: "Qualquer site."
          },
          preview: "PRÉVIA — como aparece no site"
        },
        tokens: {
          title: "Tokens de API",
          new: "Novo token",
          newTitle: "Novo token de API",
          create: "Criar token",
          hint: "Tokens para sistemas externos, separados por finalidade e por empresa. O token aparece uma única vez, ao ser criado. Os tokens antigos (do servidor, das configurações e das conexões) continuam funcionando.",
          empty: "Nenhum token criado.",
          col: {
            name: "Nome",
            scopes: "Finalidades",
            hint: "Final",
            created: "Criado em",
            lastUsed: "Último uso",
            active: "Ativo"
          },
          name: "Nome",
          namePlaceholder: "Ex.: n8n, API interna, site",
          scopesTitle: "Para que este token serve",
          scope: {
            flows: "Eventos de fluxo",
            contacts: "Contatos",
            messages: "Envio de mensagens"
          },
          scopeHint: {
            flows: "POST /flows/events — inicia fluxos com gatilho \"Evento da API\".",
            contacts: "/contacts — listar, criar e atualizar contatos.",
            messages: "POST /api/messages/send — informe a conexão em ?whatsappId=<id>."
          },
          createdTitle: "Token criado",
          createdWarning: "Copie e guarde agora: por segurança, este token não será mostrado de novo.",
          usage: "Envie no cabeçalho: Authorization: Bearer <token>",
          done: "Já copiei",
          delete: "Excluir",
          deleted: "Token excluído",
          confirmDelete: "Excluir o token? Os sistemas que usam ele param de funcionar na hora."
        }
      },
      crmTasks: {
        title: "Tarefas",
        new: "Nova tarefa",
        newTitle: "Nova tarefa",
        editTitle: "Editar tarefa",
        saved: "Tarefa salva",
        empty: "Nenhuma tarefa por aqui.",
        confirmDelete: "Excluir esta tarefa?",
        complete: "Concluir",
        reopen: "Reabrir",
        edit: "Editar",
        delete: "Excluir",
        openChat: "Abrir conversa",
        late: "atrasada",
        noAssignee: "sem responsável",
        aiAssigneeHint: "A própria IA faz este retorno no horário, pelo WhatsApp.",
        byPerson: "pessoa",
        cancel: "Cancelar",
        save: "Salvar",
        filters: {
          today: "Hoje e atrasadas",
          open: "Abertas",
          overdue: "Atrasadas",
          done: "Concluídas",
          mine: "Minhas",
          all: "Todas"
        },
        col: {
          task: "Tarefa",
          client: "Cliente",
          due: "Prazo",
          assignee: "Responsável",
          origin: "Criada por"
        },
        f: {
          title: "O que fazer",
          due: "Quando",
          assignee: "Responsável",
          client: "Cliente",
          deal: "Negócio",
          noDeal: "Nenhum",
          description: "Detalhes"
        }
      },
      aiApprovals: {
        title: "Aprovações da IA",
        hint: "Ações sensíveis que os agentes de IA pediram para fazer. Aprovando, o sistema executa na hora; recusando, nada acontece.",
        tabs: {
          pending: "Pendentes",
          history: "Histórico"
        },
        approve: "Aprovar",
        reject: "Recusar",
        approved: "Aprovado e executado",
        rejected: "Recusado",
        openChat: "Abrir conversa",
        approver: "responsável",
        emptyPending: "Nenhuma aprovação pendente.",
        empty: "Nada por aqui.",
        status: {
          pending: "Pendente",
          approved: "Aprovado",
          rejected: "Recusado",
          failed: "Falhou"
        }
      },
      agenda: {
        title: "Agenda",
        new: "Novo agendamento",
        newTitle: "Novo agendamento",
        rescheduleTitle: "Remarcar",
        book: "Agendar",
        reschedule: "Remarcar",
        booked: "Agendado",
        rescheduled: "Remarcado",
        cancel: "Fechar",
        back: "Voltar",
        today: "Hoje",
        empty: "livre",
        showCanceled: "Mostrar cancelados",
        freeTimes: "Horários livres",
        noSlots: "Sem horários livres neste dia.",
        slotsError: "Não consegui carregar os horários.",
        pickTime: "Escolha um horário livre.",
        pickClient: "Escolha o cliente.",
        cancelTitle: "Cancelar agendamento",
        cancelReason: "Motivo (opcional)",
        cancelAction: "Cancelar agendamento",
        tabs: {
          week: "Semana",
          settings: "Configuração"
        },
        days: {
          "0": "dom",
          "1": "seg",
          "2": "ter",
          "3": "qua",
          "4": "qui",
          "5": "sex",
          "6": "sáb"
        },
        status: {
          scheduled: "Marcado",
          confirmed: "Confirmado",
          done: "Compareceu",
          no_show: "Não compareceu",
          canceled: "Cancelado"
        },
        actions: {
          openChat: "Abrir conversa",
          confirm: "Confirmar",
          done: "Compareceu",
          noShow: "Não compareceu",
          reschedule: "Remarcar",
          cancel: "Cancelar"
        },
        f: {
          type: "Tipo",
          client: "Cliente",
          date: "Dia",
          car: "Carro de test-drive",
          anyCar: "Qualquer carro livre",
          consultant: "Consultor técnico",
          anyConsultant: "Qualquer consultor livre",
          vehicle: "Veículo de interesse (opcional)",
          vehicleOwn: "Veículo do cliente (modelo, ano, placa)",
          notes: "Observações"
        },
        contact: {
          title: "Agendamentos",
          new: "Agendar",
          none: "Nenhum agendamento marcado."
        },
        settings: {
          saved: "Configuração salva",
          save: "Salvar",
          active: "Ativo",
          inactive: "Desligado",
          hours: "Horário de atendimento (Brasília)",
          typeHint: {
            test_drive: "Marcado com um colaborador de apoio livre e um carro de test-drive livre no horário.",
            visit: "Marcado com um colaborador de apoio livre, que recebe o cliente e chama o vendedor.",
            trade_in: "Marcado com um colaborador de apoio livre para avaliar o carro na troca.",
            service: "Horários livres dos consultores técnicos lidos na hora do seu API (Bravos). O CT recebe o aviso e lança no Bravos."
          },
          f: {
            name: "Nome",
            duration: "Duração (min)",
            minNotice: "Antecedência mínima (h)",
            maxDays: "Até quantos dias à frente",
            location: "Local (vai no lembrete)",
            locationPh: "Ex.: Francauto VW — Av. Brasil, 1000"
          },
          api: {
            title: "Agenda dos consultores (seu API)",
            hint: "O ticketz não acessa o banco do Bravos: ele consulta o seu API interno na hora em que o cliente pede um horário.",
            url: "Endereço do API",
            token: "Token (Bearer)",
            notify: "WhatsApp da oficina (se o CT não tiver)",
            test: "Testar conexão",
            testOk: "OK: {{n}} horário(s) livre(s) em {{date}}.",
            contract: "GET {endereço}/agenda?data=AAAA-MM-DD  (Authorization: Bearer {token})\n\nResposta: { \"horarios\": [ { \"inicio\": \"2026-12-21 08:00\", \"fim\": \"2026-12-21 09:00\", \"consultor\": { \"id\": \"12\", \"nome\": \"João\", \"whatsapp\": \"5516999990000\" } } ] }\n\nUm item por horário LIVRE de cada consultor. \"fim\" e \"whatsapp\" são opcionais. Horário de Brasília (ou ISO com fuso)."
          },
          reminder: {
            title: "Lembrete ao cliente",
            hint: "Vai na véspera às 18h e 2h antes. Sem template, só vai para quem conversou nas últimas 24h. Use um template com botões Confirmar / Remarcar / Cancelar.",
            template: "Template aprovado",
            none: "Nenhum (só dentro das 24h)",
            param: "Parâmetro {{n}}"
          },
          support: {
            title: "Colaboradores de apoio",
            hint: "Recebem test-drive, visita e avaliação. Marque \"Apoio\" no cadastro do usuário e cadastre o WhatsApp dele para receber os avisos.",
            manage: "Usuários",
            none: "Nenhum colaborador de apoio: test-drive, visita e avaliação não têm horários livres.",
            noWhatsapp: "sem WhatsApp"
          },
          cars: {
            title: "Carros de test-drive",
            hint: "Cada carro só pode ter um test-drive por horário. A IA oferece só os carros livres.",
            name: "Carro",
            plate: "Placa",
            active: "Ativo",
            add: "Adicionar"
          }
        }
      },
      aiControl: {
        title: "Central da IA",
        hint: "Um lugar só para ligar e desligar a IA. A chave geral para tudo na hora; cada função tem sua chave e mostra se está funcionando ou o que falta configurar. Ao religar a geral, cada função volta como estava.",
        refresh: "Atualizar",
        masterName: "a chave geral",
        masterOn: "IA ligada",
        masterOff: "IA desligada",
        masterOnHint: "As funções ligadas abaixo estão agindo.",
        masterOffHint: "Nenhuma IA está agindo: conversas ficam aguardando atendente, sem follow-up, sem ações e sem IA nos fluxos.",
        masterOnToast: "IA ligada",
        masterOffToast: "IA desligada em todo o sistema",
        lastChange: "última mudança: {{name}} em {{at}}",
        confirmOffTitle: "Desligar toda a IA?",
        confirmOffText: "A IA para na hora: não responde clientes, não faz follow-up, não mexe no CRM e os fluxos seguem sem a IA. As conversas ficam aguardando um atendente. Você pode religar quando quiser.",
        fix: "Resolver",
        configure: "Configurar",
        agentsTitle: "Agentes de IA",
        historyTitle: "Últimas mudanças",
        noAgents: "Nenhum agente cadastrado.",
        notUsed: "não está em uso",
        actionsOn: "{{n}} ligada(s)",
        actionsOff: "nenhuma",
        modelRetired: "saiu do ar",
        noKey: "sem chave da API",
        turnedOn: "ligou",
        turnedOff: "desligou",
        col: {
          agent: "Agente",
          usedIn: "Onde atua",
          actions: "Ações no sistema",
          key: "Chave da API",
          active: "Ativo"
        },
        status: {
          ok: "Funcionando",
          warn: "Atenção",
          error: "Com problema",
          off: "Desligada",
          offByMaster: "Parada (chave geral)"
        },
        features: {
          attendance: {
            title: "Atendimento da IA",
            desc: "A IA responde os clientes nas conexões e filas configuradas. Desligada: as conversas ficam aguardando um atendente."
          },
          systemActions: {
            title: "Ações no sistema",
            desc: "A IA mexe no CRM, tarefas, etiquetas, fluxos, templates e carteira (conforme cada agente). Desligada: a IA só conversa."
          },
          followUp: {
            title: "Follow-up automático",
            desc: "A IA retoma o contato sozinha (lead sem resposta, negócio parado, cliente sumido) e faz os retornos que agendou. Desligado: as tarefas da IA voltam para o vendedor."
          },
          flows: {
            title: "IA nos fluxos",
            desc: "Blocos de IA dos fluxos: classificar, escrever, extrair dados e passar para agente. Desligada: os fluxos seguem pelo caminho sem IA."
          },
          humanCrm: {
            title: "CRM no atendimento humano",
            desc: "Enquanto uma pessoa atende, a IA lê a conversa e mantém negócio, etapa, tarefas e dados do cliente em dia, sem falar com o cliente. Lê após 15 minutos de pausa e ao finalizar. Desligada: o atendente atualiza na mão."
          }
        },
        watch: {
          queues: "Filas acompanhadas",
          noQueue: "Nenhuma",
          agent: "Agente padrão",
          noAgent: "Nenhum",
          agentHint: "Usa o agente da fila ou da conexão; o padrão vale onde não houver. O que ele registra sozinho ou pede para aprovar segue as Ações no sistema do agente.",
          openRuns: "Últimas leituras",
          runsTitle: "Últimas leituras da IA",
          empty: "Nenhuma leitura ainda.",
          openChat: "Abrir conversa",
          waitingApproval: "aguardando aprovação",
          loadMore: "Carregar mais",
          close: "Fechar",
          filter: {
            all: "Todas",
            done: "Com registro",
            nothing: "Sem novidade",
            failed: "Com falha"
          },
          runStatus: {
            done: "Registrou no CRM",
            nothing: "Nada a registrar",
            failed: "Falhou"
          },
          trigger: {
            pause: "conversa em pausa",
            close: "atendimento finalizado"
          }
        },
        diag: {
          attendance_not_linked: "Nenhuma conexão ou fila tem agente de IA: a IA não atende ninguém.",
          attendance_linked: "Atendendo nas conexões: {{conns}} · filas: {{queues}}",
          agent_missing: "{{where}}: o agente {{agent}} não existe mais.",
          agent_inactive: "{{where}}: o agente {{agent}} está desativado.",
          agent_nokey: "{{where}}: o agente {{agent}} está sem chave da API.",
          agent_retired: "{{where}}: o agente {{agent}} usa um modelo que saiu do ar. Troque o modelo no cadastro do agente.",
          conn_disconnected: "Conexão {{conn}} desconectada ({{status}}).",
          actions_none: "Nenhum agente ativo tem ações no sistema ligadas.",
          actions_agents: "Agentes com ações ligadas: {{agents}}",
          actions_pending: "{{n}} aprovação(ões) da IA esperando alguém.",
          sellers_no_whatsapp: "{{n}} vendedor(es) sem WhatsApp cadastrado (não recebem avisos): {{names}}",
          notice_no_official: "Sem conexão oficial para enviar os avisos à equipe.",
          notice_tpl_missing: "Template {{name}} não encontrado na Meta: aprovações e avisos não chegam no WhatsApp.",
          notice_tpl_pending: "Template {{name}} ainda não aprovado pela Meta ({{status}}).",
          notice_tpl_unknown: "Não consegui consultar o template {{name}} na Meta agora.",
          followup_none_active: "Nenhuma regra de follow-up ligada.",
          followup_active: "{{n}} regra(s) ligada(s): {{rules}}",
          rule_no_template: "Regra {{rule}} sem template: só fala com quem conversou nas últimas 24h.",
          followup_tasks_off: "Tarefas da própria IA desligadas (os retornos ficam com o vendedor).",
          followup_today: "{{n}} follow-up(s) enviados hoje.",
          flows_no_ai: "Nenhum fluxo ativo usa blocos de IA.",
          flows_ai: "{{n}} fluxo(s) ativo(s) com IA: {{flows}}",
          appointments_no_support: "Agenda: nenhum colaborador de apoio (test-drive, visita e avaliação ficam sem horários).",
          appointments_no_cars: "Agenda: test-drive ligado sem carros cadastrados.",
          appointments_service_api: "Agenda: oficina ligada sem o endereço do API.",
          appointments_no_reminder_tpl: "Agenda sem template de lembrete: {{types}} (só lembra quem conversou nas últimas 24h).",
          watch_no_queue: "Nenhuma fila marcada: a IA não acompanha nenhum atendimento.",
          watch_queues: "Acompanhando as filas: {{queues}}",
          watch_actions_off: "\"Ações no sistema\" está desligada: a IA não consegue registrar nada.",
          watch_agent_unusable: "O agente padrão {{agent}} está inativo, sem chave da API ou sem ações do CRM ligadas.",
          watch_no_agent: "Sem agente para as filas: {{queues}}. Escolha um agente padrão com ações no sistema ligadas.",
          watch_agent_partial: "Filas sem agente próprio: {{queues}}. Só acompanha as conexões que têm agente; escolha um padrão para cobrir todas.",
          watch_today: "{{n}} conversa(s) lidas hoje, {{done}} com registro no CRM.",
          watch_failed: "{{n}} leitura(s) com falha hoje. Veja o motivo em Últimas leituras."
        }
      },
      followUp: {
        title: "Follow-up da IA",
        hint: "A IA retoma o contato sozinha: lead novo sem resposta, negócio parado, cliente que parou de responder e os retornos que ela mesma agendou. Dentro das 24h ela escreve; fora, usa o template escolhido na regra. Se o cliente tem dono na carteira, a conversa vai para o vendedor, que recebe aviso. Responder ou pedir SAIR para tudo.",
        newRule: "Nova regra",
        newTitle: "Nova regra",
        editTitle: "Editar regra",
        saved: "Regra salva",
        deleted: "Regra excluída",
        confirmDelete: "Excluir a regra \"{{name}}\"?",
        confirmDeleteHint: "O histórico de contatos continua guardado.",
        empty: "Nenhuma regra ainda. Crie a primeira em \"Nova regra\" — ela nasce desligada para você conferir na prévia.",
        emptyHistory: "Nenhum follow-up ainda.",
        emptyPaused: "Nenhum cliente pausado.",
        pausedHint: "Clientes que pediram SAIR depois de um follow-up ou foram pausados no painel do contato. A IA não faz follow-up com eles.",
        resume: "Retomar",
        loadMore: "Carregar mais",
        openChat: "Abrir conversa",
        preview: "Prévia: quem receberia agora",
        previewTitle: "Prévia — {{name}}",
        previewInside: "Dentro do horário de envio.",
        previewOutside: "Fora do horário de envio. Próxima janela: {{at}}.",
        previewInactive: "A regra está desligada: nada é enviado até você ligar.",
        previewEmpty: "Ninguém se encaixa nesta regra agora.",
        previewSince: "desde {{at}}",
        previewAttempts: "{{n}} tentativa(s) já feitas",
        edit: "Editar",
        delete: "Excluir",
        on: "Ligada",
        off: "Desligada",
        all: "Todos",
        close: "Fechar",
        cancel: "Cancelar",
        save: "Salvar",
        inactive: "inativo",
        official: "oficial",
        noTemplateWarn: "Sem template: a IA só fala com quem conversou nas últimas 24h.",
        agentInactiveWarn: "O agente desta regra está inativo.",
        noReplyHint: "Escolhendo um funil, só entram clientes com negócio aberto nele (inclusive conversas já fechadas). Sem funil: conversas abertas ou aguardando.",
        goalHint: "A IA lê a conversa, a memória do cliente e o negócio, e decide se vale contatar. Se não fizer sentido (já comprou, disse que não quer), ela não envia.",
        templateHint: "Fora da janela de 24h do WhatsApp a IA só pode mandar um template aprovado. Ela decide se envia; o texto é este.",
        templateQrHint: "Conexão QR: fora das 24h a IA não inicia conversa (evita bloqueio do número).",
        noOfficial: "Nenhuma conexão oficial: a IA só fala com quem conversou nas últimas 24h.",
        limitsHint: "Para de tentar quando o cliente responde (a contagem recomeça) ou pede SAIR. As travas valem por cliente, somando todas as regras.",
        taskLimitsHint: "As tarefas da IA seguem o horário e o limite diário. Se a IA não conseguir contatar, a tarefa volta para o vendedor com lembrete.",
        tabs: {
          rules: "Regras",
          history: "Histórico",
          paused: "Clientes pausados"
        },
        s: {
          when: "Quando",
          where: "Quem entra",
          goal: "Objetivo da IA",
          template: "Fora da janela de 24h",
          limits: "Limites",
          window: "Horário de envio (Brasília)"
        },
        f: {
          name: "Nome",
          agent: "Agente de IA",
          active: "Regra ligada",
          connection: "Conexão",
          connectionAuto: "A da conversa do cliente",
          queues: "Filas",
          allQueues: "Todas as filas",
          pipeline: "Só com negócio aberto no funil",
          pipelineRequired: "Funil",
          anyPipeline: "Qualquer (ou sem negócio)",
          stages: "Etapas",
          allStages: "Todas as etapas",
          template: "Template aprovado",
          noTemplate: "Nenhum (só dentro das 24h)",
          param: "Parâmetro {{n}}",
          maxAttempts: "Tentativas sem resposta",
          interval: "Intervalo mínimo",
          dailyLimit: "Máximo por dia",
          notifyOwner: "Avisar o vendedor no WhatsApp quando a IA fizer follow-up",
          rule: "Regra",
          result: "Resultado"
        },
        units: {
          minutes: "min",
          hours: "hora(s)",
          days: "dia(s)"
        },
        meta: {
          after: "depois de {{delay}}",
          pipeline: "funil {{name}}",
          today: "Hoje: {{n}}/{{limit}}",
          limits: "até {{attempts}} tentativas, {{interval}} entre contatos",
          lastRun: "última verificação {{at}}"
        },
        col: {
          when: "Quando",
          client: "Cliente",
          rule: "Regra",
          result: "Resultado",
          summary: "Mensagem / motivo",
          notified: "Vendedor avisado"
        },
        status: {
          done: "Enviado",
          nothing: "IA não contatou",
          skipped: "Pulado",
          failed: "Falhou"
        },
        kind: {
          text: "mensagem da IA",
          template: "template",
          none: "-"
        },
        window: {
          enabled: "Só enviar nestes dias e horários"
        },
        triggers: {
          new_lead: {
            name: "Lead novo sem resposta",
            desc: "Cliente escreveu e ninguém respondeu, ou lead novo (formulário, integração) sem nenhum contato nosso.",
            delayLabel: "Sem resposta há",
            goalPlaceholder: "Ex.: cumprimentar, entender qual carro interessa e se quer simular financiamento ou agendar visita."
          },
          stale_deal: {
            name: "Negócio parado na etapa",
            desc: "Negócio aberto sem mudança e sem conversa há um tempo.",
            delayLabel: "Parado há",
            goalPlaceholder: "Ex.: retomar a proposta, tirar dúvidas e convidar para um test-drive."
          },
          no_reply: {
            name: "Cliente parou de responder",
            desc: "A última mensagem foi nossa e o cliente sumiu.",
            delayLabel: "Sem responder há",
            goalPlaceholder: "Ex.: perguntar se ficou alguma dúvida sobre a proposta, sem pressionar."
          },
          agent_task: {
            name: "Tarefas da própria IA",
            desc: "Retornos que a IA agendou na conversa (ex.: \"me chama amanhã às 10h\"). No horário, ela mesma faz o contato.",
            delayLabel: "",
            goalPlaceholder: "Ex.: retomar exatamente o que foi combinado com o cliente."
          }
        },
        contact: {
          title: "Follow-up da IA",
          hint: "A IA pode retomar o contato com este cliente sozinha.",
          pausedHint: "Pausado: a IA não faz follow-up com este cliente.",
          on: "Ligado",
          off: "Pausado"
        }
      },
      metaWindow: {
        left: "Janela de 24h da Meta: {{time}} para responder",
        closedTitle: "Janela de 24h fechada",
        lastCustomer: "Última mensagem do cliente: {{date}}.",
        neverSpoke: "Este cliente ainda não escreveu para este número.",
        closedHint: "Pela regra da Meta, agora só dá para enviar um template. Quando o cliente responder, o campo volta.",
        acceptFirst: "Pela regra da Meta, só dá para enviar um template. Aceite a conversa para enviar.",
        sendTemplate: "Enviar template",
        badgeClosed: "24h fechada",
        badgeLeft: "24h: {{time}}",
        category: { MARKETING: "Marketing", UTILITY: "Utilidade" },
        dialog: {
          template: "Template",
          field: "Variável {{name}} do texto",
          headerField: "Variável {{name}} do título",
          buttonField: 'Final do link do botão "{{name}}"',
          example: "Exemplo: {{value}}",
          useName: 'Usar "{{name}}"',
          cost: "A Meta cobra por template enviado.",
          empty: "Nenhum template liberado para você nesta conexão. Peça a um administrador para liberar em Conexões.",
          loadError: "Não foi possível carregar os templates. Tente de novo em instantes.",
          cancel: "Cancelar",
          send: "Enviar",
          sent: "Template enviado.",
          attach: {
            IMAGE: "Anexar imagem",
            VIDEO: "Anexar vídeo",
            DOCUMENT: "Anexar documento"
          }
        }
      },
      inbox: {
        back: "Voltar para as conversas",
        folders: {
          mine: "Minhas",
          pending: "Aguardando",
          all: "Todas",
          groups: "Grupos",
          closed: "Fechadas",
          connections: "Conexões",
          queues: "Filas",
          users: "Atendentes",
          views: "Visões salvas",
          noQueue: "Sem fila"
        },
        folderTitle: {
          connection: "Conexão",
          queue: "Fila",
          user: "Atendente"
        },
        status: {
          all: "Todas",
          open: "Atendendo",
          pending: "Aguardando"
        },
        sort: {
          recent: "Mais recentes",
          wait: "Maior espera"
        },
        empty: {
          title: "Nada por aqui",
          message: "Nenhuma conversa nesta pasta com esses filtros."
        },
        search: "Buscar contato, número ou mensagem",
        searchResults: "Resultados da busca",
        unreadOnly: "Só não lidas",
        tags: "Etiquetas",
        compact: "Lista compacta",
        comfortable: "Lista detalhada",
        showFolders: "Mostrar pastas",
        hideFolders: "Esconder pastas",
        newTicket: "Nova conversa",
        saveView: "Salvar visão",
        viewName: "Nome da visão",
        viewSaved: "Visão salva",
        deleteView: "Excluir visão",
        noViews: "Salve aqui os filtros que você usa sempre.",
        waiting: "Cliente esperando resposta há {{time}}",
        count: "{{count}} na lista",
        clearFilters: "Limpar filtros",
        cancel: "Cancelar",
        save: "Salvar"
      },
      ticketsManager: {
        buttons: {
          newTicket: "Novo"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Filas"
      },
      tickets: {
        toasts: {
          deleted: "O atendimento que você estava foi deletado."
        },
        notification: {
          message: "Mensagem de",
          nomessages: "Sem novas mensagens"
        },
        tabs: {
          open: { title: "Abertas" },
          closed: { title: "Resolvidos" },
          groups: { title: "Grupos" },
          search: { title: "Busca" }
        },
        search: {
          placeholder: "Buscar atendimento e mensagens"
        },
        buttons: {
          showAll: "Todos"
        }
      },
      transferTicketModal: {
        title: "Transferir Ticket",
        fieldLabel: "Digite para buscar usuários",
        fieldQueueLabel: "Transferir para fila",
        fieldQueuePlaceholder: "Selecione uma fila",
        noOptions: "Nenhum usuário encontrado com esse nome",
        buttons: {
          ok: "Transferir",
          cancel: "Cancelar"
        }
      },
      ticketsList: {
        pendingHeader: "Aguardando",
        assignedHeader: "Atendendo",
        noTicketsTitle: "Nada aqui!",
        noTicketsMessage:
          "Nenhum atendimento encontrado com esse status ou termo pesquisado",
        buttons: {
          accept: "Aceitar"
        }
      },
      newTicketModal: {
        title: "Criar Ticket",
        fieldLabel: "Digite para pesquisar o contato",
        add: "Adicionar",
        buttons: {
          ok: "Salvar",
          cancel: "Cancelar"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dashboard",
          connections: "Conexões",
          tickets: "Atendimentos",
          quickMessages: "Respostas Rápidas",
          contacts: "Contatos",
          queues: "Filas & Chatbot",
          tags: "Tags",
          administration: "Administração",
          service: "Atendimento",
          users: "Usuários",
          settings: "Configurações",
          helps: "Ajuda",
          messagesAPI: "API",
          waApi: "WA API",
          integrations: "Integrações",
          crmSources: "Fontes de dados (CRM)",
          deliveryReports: "Relatórios de entrega",
          crm: "Funis (CRM)",
          flows: "Fluxos",
          crmMetrics: "Métricas do CRM",
          aiApprovals: "Aprovações da IA",
          agenda: "Agenda",
          aiControl: "Central da IA",
          followUp: "Follow-up da IA",
          contents: "Conteúdos",
          waUsage: "Custos / Uso",
          access: "Perfis e setores",
          aiAgents: "Agentes de IA",
          aiTraces: "Observabilidade IA",
          ctwaReport: "Leads (Click-to-WhatsApp)",
          schedules: "Agendamentos",
          campaigns: "Campanhas",
          annoucements: "Informativos",
          chats: "Chat Interno",
          financeiro: "Financeiro",
          logout: "Sair",
          management: "Gerência",
          kanban: "Kanban",
          tasks: "Tarefas",
          groupService: "Atendimento",
          groupSales: "Vendas",
          groupAutomation: "Automação e marketing",
          groupReports: "Relatórios",
          wallet: "Carteira",
          visits: "Visitas na loja",
          contactLists: "Listas de contatos",
          campaignsConfig: "Config. de campanhas"
        },
        appBar: {
          impersonated: "Acesso como outra empresa",
          i18n: {
            language: "Português 🇧🇷",
            language_short: "pt_BR"
          },
          user: {
            profile: "Perfil",
            subscriptionValidUntilLabel: "Assinatura válida até",
            darkmode: "Modo escuro",
            lightmode: "Modo claro",
            language: "Selecionar idioma",
            about: "Sobre",
            logout: "Sair"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Número",
          body: "Mensagem",
          token: "Token cadastrado"
        },
        mediaMessage: {
          number: "Número",
          body: "Nome do arquivo",
          media: "Arquivo",
          token: "Token cadastrado"
        }
      },
      notifications: {
        noTickets: "Nenhuma notificação."
      },
      quickMessages: {
        title: "Respostas Rápidas",
        buttons: {
          add: "Nova Resposta"
        },
        dialog: {
          shortcode: "Atalho",
          message: "Resposta"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Pesquisa",
        subMenus: {
          list: "Painel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "Em aberto",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir esta Lane?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          name: "Nome",
          color: "Cor",
          tickets: "Tickets",
          actions: "Ações"
        },
        buttons: {
          add: "Nova Lane"
        },
        toasts: {
          deleted: "Lane excluída com sucesso."
        }
      },
      contactLists: {
        title: "Listas de Contatos",
        table: {
          name: "Nome",
          contacts: "Contatos",
          actions: "Ações"
        },
        buttons: {
          add: "Nova Lista"
        },
        dialog: {
          name: "Nome",
          company: "Empresa",
          okEdit: "Editar",
          okAdd: "Adicionar",
          add: "Adicionar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          deleted: "Registro excluído",
          created: "Registro criado"
        }
      },
      contactListItems: {
        title: "Contatos",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Novo",
          lists: "Listas",
          import: "Importar"
        },
        dialog: {
          name: "Nome",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "E-mail",
          okEdit: "Editar",
          okAdd: "Adicionar",
          add: "Adicionar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        table: {
          name: "Nome",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "E-mail",
          actions: "Ações"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida.",
          importMessage: "Deseja importar os contatos desta planilha? ",
          importTitlte: "Importar"
        },
        toasts: {
          deleted: "Registro excluído"
        }
      },
      campaigns: {
        title: "Campanhas",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Nova Campanha",
          contactLists: "Listas de Contatos"
        },
        table: {
          name: "Nome",
          whatsapp: "Conexão",
          contactList: "Lista de Contatos",
          status: "Status",
          scheduledAt: "Agendamento",
          completedAt: "Concluída",
          confirmation: "Confirmação",
          actions: "Ações"
        },
        dialog: {
          new: "Nova Campanha",
          update: "Editar Campanha",
          readonly: "Apenas Visualização",
          carousel: {
            title: "Cartões do carrossel ({n})",
            hint: "Este template é um carrossel: anexe a mídia de cada cartão (todos do mesmo tipo, como no template aprovado) e preencha as variáveis. As variáveis aceitam {nome}, {numero} etc.",
            card: "Cartão {n}",
            image: "Imagem",
            video: "Vídeo",
            attachImage: "Anexar imagem",
            attachVideo: "Anexar vídeo",
            noMedia: "Sem mídia",
            textVar: "Variável do texto",
            linkVar: "Variável do link ({button})",
            missingMedia: "Anexe a mídia do cartão {n} do carrossel.",
            missingVar: "Preencha as variáveis do cartão {n} do carrossel."
          },
          routing: {
            title: "Respostas desta campanha",
            hint: "Quem responder em até 7 dias recebe a etiqueta (na conversa e no contato) e a conversa vai para a fila escolhida — só os atendentes dessa fila respondem. Vale mesmo se o cliente tiver dono na carteira. Pode mudar a qualquer momento.",
            tag: "Etiqueta da resposta",
            queue: "Fila de quem responde",
            none: "Sem etiqueta",
            noQueue: "Não mudar a fila",
            saveNow: "Salvar etiqueta e fila",
            saved: "Etiqueta e fila da campanha salvas",
            queueUsers: "Quem atende as respostas nesta fila: {names}. Administradores também veem.",
            queueNoUsers: "Nenhum atendente está vinculado a esta fila — só administradores verão as respostas. Vincule os usuários à fila no cadastro de Usuários."
          },
          form: {
            name: "Nome",
            message1: "Mensagem 1",
            message2: "Mensagem 2",
            message3: "Mensagem 3",
            message4: "Mensagem 4",
            message5: "Mensagem 5",
            confirmationMessage1: "Mensagem de Confirmação 1",
            confirmationMessage2: "Mensagem de Confirmação 2",
            confirmationMessage3: "Mensagem de Confirmação 3",
            confirmationMessage4: "Mensagem de Confirmação 4",
            confirmationMessage5: "Mensagem de Confirmação 5",
            messagePlaceholder: "Conteúdo da mensagem",
            whatsapp: "Conexão",
            status: "Status",
            scheduledAt: "Agendamento",
            confirmation: "Confirmação",
            contactList: "Lista de Contato",
            officialNotice:
              "Conexão oficial (EvoHub): o disparo usa um template aprovado da Meta.",
            template: "Template (Meta)",
            templateSelect: "Selecione um template aprovado",
            templateLoading: "Carregando templates...",
            templateNone:
              "Nenhum template aprovado encontrado para esta conexão.",
            templateBodyPreview: "Prévia do template:",
            templateVariable: "Variável",
            templateVariableHelper:
              "Pode usar {nome}, {numero}, {email} e variáveis personalizadas.",
            templateRequired:
              "Selecione um template aprovado para disparar nesta conexão oficial.",
            templateImageHint:
              "Se o template tiver cabeçalho de imagem, anexe a imagem na campanha — ela é enviada no header do template.",
            sellerButtonsTitle: "Ao tocar no botão",
            sellerButtonsHint:
              "Marcado: o lead vai direto para o vendedor da vez (rodízio da conexão). Desmarcado: a IA/fila atende normalmente.",
            sellerButtonsGoes: "vai direto para o rodízio de vendedores"
          },
          buttons: {
            add: "Adicionar",
            edit: "Atualizar",
            okadd: "Ok",
            cancel: "Cancelar Disparos",
            restart: "Reiniciar Disparos",
            close: "Fechar",
            attach: "Anexar Arquivo",
            attachHeaderImage: "Anexar imagem do cabeçalho"
          }
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          success: "Operação realizada com sucesso",
          cancel: "Campanha cancelada",
          restart: "Campanha reiniciada",
          deleted: "Registro excluído"
        }
      },
      announcements: {
        title: "Informativos",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Novo Informativo",
          contactLists: "Listas de Informativos"
        },
        table: {
          priority: "Prioridade",
          title: "Title",
          text: "Texto",
          mediaName: "Arquivo",
          status: "Status",
          actions: "Ações"
        },
        dialog: {
          edit: "Edição de Informativo",
          add: "Novo Informativo",
          update: "Editar Informativo",
          readonly: "Apenas Visualização",
          form: {
            priority: "Prioridade",
            title: "Title",
            text: "Texto",
            mediaPath: "Arquivo",
            status: "Status"
          },
          buttons: {
            add: "Adicionar",
            edit: "Atualizar",
            okadd: "Ok",
            cancel: "Cancelar",
            close: "Fechar",
            attach: "Anexar Arquivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          success: "Operação realizada com sucesso",
          deleted: "Registro excluído"
        }
      },
      campaignsConfig: {
        title: "Configurações de Campanhas",
        intervals: "Intervalos",
        messageInterval: "Intervalo entre mensagens (segundos)",
        longerIntervalAfter: "Intervalo maior após (mensagens)",
        longerInterval: "Intervalo maior (segundos)",
        addVariable: "Adicionar variável"
      },
      queues: {
        title: "Filas & Chatbot",
        table: {
          name: "Nome",
          color: "Cor",
          greeting: "Mensagem de saudação",
          actions: "Ações"
        },
        toasts: {
          deleted: "Fila removida com sucesso"
        },
        buttons: {
          add: "Adicionar fila"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage:
            "Você tem certeza? Essa ação não pode ser revertida! Os atendimentos dessa fila continuarão existindo, mas não terão mais nenhuma fila atribuída."
        }
      },
      queueSelect: {
        inputLabel: "Filas"
      },
      access: {
        title: "Perfis e setores",
        noPage: "Seu perfil de acesso não inclui esta tela. Se precisar dela, fale com o administrador.",
        save: "Salvar",
        cancel: "Cancelar",
        editAction: "Editar",
        deleteAction: "Excluir",
        confirmDelete: "Excluir {{name}}?",
        scopes: {
          own: {
            short: "Só o dele",
            label: "Só o que é dele",
            hint: "Conversas, clientes, negócios e tarefas em que ele é o responsável, mais as conversas aguardando nas filas dele."
          },
          sector: {
            short: "Setores dele",
            label: "Os setores dele",
            hint: "Tudo o que é das filas, funis e pessoas dos setores em que ele está."
          },
          company: {
            short: "Empresa toda",
            label: "A empresa toda",
            hint: "Conversas, clientes, negócios e tarefas de todo mundo."
          }
        },
        groups: {
          team: "Equipe",
          customers: "Clientes e registros",
          marketing: "Marketing",
          reports: "Relatórios",
          setup: "Configuração do sistema"
        },
        permissions: {
          team_reassign: "Redistribuir clientes, conversas e negócios",
          users_manage: "Cadastrar e editar a equipe",
          ai_approvals: "Decidir aprovações da IA",
          contacts_transfer: "Importar e exportar contatos",
          contacts_delete: "Excluir contatos",
          tickets_delete: "Excluir conversas",
          deals_delete: "Excluir negócios",
          campaigns_manage: "Criar e disparar campanhas",
          contents_manage: "Criar conteúdos recorrentes",
          flows_manage: "Criar e publicar fluxos",
          reports_view: "Ver painel e relatórios",
          costs_view: "Ver custos do WhatsApp",
          agenda_configure: "Configurar a agenda",
          pipelines_manage: "Configurar funis e etapas",
          queues_manage: "Configurar filas",
          ai_manage: "Configurar os agentes de IA",
          integrations_manage: "Configurar integrações",
          connections_manage: "Configurar conexões",
          settings_manage: "Configurações gerais e financeiro"
        },
        roles: {
          tab: "Perfis",
          hint: "O perfil diz de quem a pessoa vê os dados e o que ela pode fazer. Ele é escolhido no cadastro de cada usuário e vale na hora.",
          new: "Novo perfil",
          edit: "Editar perfil",
          name: "Nome do perfil",
          scope: "De quem ele vê os dados",
          permissions: "O que ele pode fazer",
          permissionsHint: "Atender, usar o CRM, a agenda e as tarefas já faz parte de todo perfil.",
          users: "Pessoas com este perfil: {{n}}",
          adminAll: "Acesso total. Não pode ser alterado.",
          noPermissions: "Uso do dia a dia, sem permissões extras.",
          saved: "Perfil salvo.",
          deleted: "Perfil excluído.",
          deleteHint: "Só é possível excluir um perfil que ninguém está usando."
        },
        sectors: {
          tab: "Setores",
          hint: "O setor junta pessoas, filas, funis e conexões. Quem tem perfil de setor, como o Gerente, acompanha tudo o que está nos setores dele. A pessoa pode estar em mais de um.",
          new: "Novo setor",
          edit: "Editar setor",
          name: "Nome do setor",
          namePlaceholder: "Ex.: Novos, Seminovos, Pós-venda",
          empty: "Nenhum setor ainda. Crie um para cada área e coloque o gerente junto com a equipe dele.",
          noOptions: "Nada para escolher",
          links: {
            userIds: "Pessoas",
            queueIds: "Filas",
            pipelineIds: "Funis",
            whatsappIds: "Conexões"
          },
          linkHints: {
            userIds: "O gerente e a equipe dele.",
            queueIds: "O gerente vê todas as conversas destas filas.",
            pipelineIds: "O gerente vê todos os negócios destes funis.",
            whatsappIds: "O gerente dispara campanhas por estas conexões."
          },
          saved: "Setor salvo.",
          deleted: "Setor excluído.",
          deleteHint: "As pessoas, filas, funis e conexões continuam existindo. Só o agrupamento é desfeito."
        }
      },
      users: {
        title: "Usuários",
        table: {
          sectors: "Setores",
          name: "Nome",
          email: "Email",
          profile: "Perfil",
          actions: "Ações"
        },
        buttons: {
          add: "Adicionar usuário"
        },
        toasts: {
          deleted: "Usuário excluído com sucesso."
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage:
            "Todos os dados do usuário serão perdidos. Os atendimento abertos deste usuário serão movidos para a fila."
        }
      },
      helps: {
        title: "Central de Ajuda"
      },
      about: {
        aboutthe: "Sobre o",
        copyright: "Software livre licenciado sob a AGPLv3",
        buttonclose: "Fechar",
        title: "Sobre o sistema",
        abouttitle: "Origem e melhorias",
        aboutdetail: "Este sistema é derivado indireto do projeto Whaticket Community, com melhorias compartilhadas pelos desenvolvedores do sistema EquipeChat através do canal VemFazer no YouTube e posteriormente melhoradas por Claudemir Todo Bom.",
        aboutauthorsite: "Site do autor",
        aboutwhaticketsite: "Site do Whaticket Community no Github",
        aboutvemfazersite: "Site do canal Vem Fazer no Github",
        licenseheading: "Licença em Código Aberto",
        licensedetail: "Este sistema está licenciado sob a GNU Affero General Public License versão 3 (AGPLv3). Isso significa que qualquer usuário que tiver acesso a esta aplicação tem o direito de obter o código-fonte da versão em uso. Mais informações nos links abaixo:",
        licensefulltext: "Texto completo da licença",
        licensesourcecode: "Código-fonte desta versão",
        licenseShort: "Software livre licenciado sob a AGPLv3.",
        sourceCodeOnRequest: "O código-fonte desta versão pode ser solicitado ao administrador do sistema."
      },
      schedules: {
        title: "Agendamentos",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir este Agendamento?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          contact: "Contato",
          body: "Mensagem",
          sendAt: "Data de Agendamento",
          sentAt: "Data de Envio",
          status: "Status",
          actions: "Ações"
        },
        buttons: {
          add: "Novo Agendamento"
        },
        toasts: {
          deleted: "Agendamento excluído com sucesso."
        }
      },
      tags: {
        title: "Tags",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir esta Tag?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          name: "Nome",
          color: "Cor",
          tickets: "Tickets",
          contacts: "Contatos",
          actions: "Ações",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "Nova Tag"
        },
        toasts: {
          deleted: "Tag excluído com sucesso."
        }
      },
      whitelabel: {
        primaryColorLight: "Cor primária clara",
        primaryColorDark: "Cor primária escura",
        lightLogo: "Logo do app claro",
        darkLogo: "Logo do app escuro",
        favicon: "Favicon do app",
        appname: "Nome do app",
        logoHint: "Prefira SVG e aspecto de 28:10",
        faviconHint: "Prefira imagem SVG quadrada ou PNG 512x512",
        loginLinks: "Links do login",
        loginLinksHint:
          "Adicione pares de título e URL para exibir abaixo da caixa de login no desktop e no mobile.",
        linkTitle: "Título do link",
        linkUrl: "URL do link",
        removeLink: "Remover link",
        sidePanelImage: "Imagem lateral do login",
        sidePanelImageHint:
          "Exibida no lado esquerdo do formulário de login em telas desktop.",
        backgroundContent: "Conteúdo de fundo do login",
        backgroundContentHint:
          "Aceita imagens, arquivos SVG e vídeos MP4 para o fundo da tela de login.",
        noFileSelected: "Nenhum arquivo selecionado ainda.",
        buildExtension: "Construir extensão WA Session Capture",
        buildingExtension: "Construindo extensão…",
        downloadExtension: "Baixar extensão",
        extensionHint:
          "Constrói uma extensão Chrome personalizada. O ZIP baixado já contém os arquivos da extensão: extraia e carregue a pasta extraída como extensão descompactada.",
        extensionBuildStarted:
          "Construção da extensão iniciada. Você será notificado quando estiver pronta.",
        extensionBuildFailed:
          "Não foi possível iniciar a construção da extensão.",
        extensionBuilt: "Extensão construída com sucesso.",
        extensionBuildUnknownError: "Erro desconhecido na construção."
      },
      settings: {
        restartBackend: {
          button: "Reiniciar Backend",
          restarting: "Reiniciando…",
          success: "Reinicialização do backend iniciada.",
          error: "Falha ao reiniciar o backend."
        },
        group: {
          general: "Geral",
          timeouts: "Tempos de espera",
          officeHours: "Horário de expediente",
          groups: "Grupos",
          confidenciality: "Confidencialidade",
          api: "API",
          externalServices: "Serviços externos",
          serveradmin: "Administração do servidor"
        },
        success: "Configurações salvas com sucesso.",
        copiedToClipboard: "Copiado para a área de transferência",
        title: "Configurações",
        chatbotTicketTimeout: "Timeout do chatbot (minutos)",
        chatbotTicketTimeoutAction: "Ação do timeout do chatbot",
        settings: {
          userCreation: {
            name: "Criação de usuário",
            options: {
              enabled: "Ativado",
              disabled: "Desativado"
            }
          }
        },
        validations: {
          title: "Avaliações",
          options: {
            enabled: "Habilitado",
            disabled: "Desabilitado"
          }
        },
        OfficeManagement: {
          title: "Gerenciamento de Expediente",
          options: {
            disabled: "Desabilitado",
            ManagementByDepartment: "Gerenciamento Por Fila",
            ManagementByCompany: "Gerenciamento Por Empresa"
          }
        },
        outOfHoursAction: {
          title: "Ação fora do expediente",
          options: {
            pending: "Deixar como pendente",
            closed: "Fechar ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignorar Mensagens de Grupos",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        soundGroupNotifications: {
          title: "Notificações de som de grupo",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        groupsTab: {
          title: "Aba de Grupos",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        VoiceAndVideoCalls: {
          title: "Chamadas de Voz e Vídeo",
          options: {
            enabled: "Ignorar",
            disabled: "informar indisponibilidade"
          }
        },
        AutomaticChatbotOutput: {
          title: "Saída automática de chatbot",
          options: {
            enabled: "Activado",
            disabled: "Desativado"
          }
        },
        ShowNumericEmoticons: {
          title: "Exibir emojis numéricos na fila",
          options: {
            enabled: "Activado",
            disabled: "Desativado"
          }
        },
        QuickMessages: {
          title: "Mensagens Rápidas",
          options: {
            enabled: "Por empresa",
            disabled: "Por Usuário"
          }
        },
        AllowRegistration: {
          title: "Permitir cadastro",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        MultiThreadedWbot: {
          title: "Worker Multithread do WhatsApp",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        FileUploadLimit: {
          title: "Limite de Upload de arquivos (MB)"
        },
        FileDownloadLimit: {
          title: "Limite de Download de arquivos (MB)"
        },
        messageVisibility: {
          title: "Visibilidade da mensagem",
          options: {
            respectMessageQueue: "Respeitar fila da mensagem",
            respectTicketQueue: "Respeitar fila do ticket"
          }
        },
        keepQueueAndUser: {
          title: "Manter fila e usuário no ticket fechado",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        GracePeriod: {
          title: "Carência após vencimento (dias)"
        },
        ticketAcceptedMessage: {
          title: "Mensagem de ticket aceito",
          placeholder: "Digite sua mensagem de ticket aceito aqui"
        },
        transferMessage: {
          title: "Mensagem de transferência",
          placeholder: "Digite sua mensagem de transferência aqui"
        },
        campaignSellerButtons: {
          title: "Botões de campanha que vão direto ao rodízio",
          placeholder: "Ex.: APROVEITAR AGORA, FALAR COM VENDEDOR",
          helper:
            "Separe por vírgula. Quando o cliente toca (ou escreve) um destes botões, o lead vai direto para o vendedor da vez. Vazio: qualquer botão de campanha dispara."
        },
        mustacheVariables: {
          title: "Variáveis disponíveis:"
        },
        WelcomeGreeting: {
          greetings: "Olá",
          welcome: "Seja bem-vindo a",
          expirationTime: "Ativo até"
        },
        Options: {
          title: "Opções"
        },
        Companies: {
          title: "Empresas"
        },
        schedules: {
          title: "Horários",
          updateToNewFormat: "Atualizar para novo formato"
        },
        Plans: {
          title: "Planos",
          public: "Público",
          usersLimit: "Limite de usuários",
          connectionsLimit: "Limite de conexões",
          queuesLimit: "Limite de filas",
          currencyCode: "Código da Moeda (ISO 4217)"
        },
        Help: {
          title: "Ajuda"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Payment gateways"
        },
        i18nSettings: {
          title: "Traduções"
        },
        AIProvider: {
          title: "Serviço de IA"
        },
        AudioTranscriptions: {
          title: "Transcrição de áudio"
        },
        TagsMode: {
          title: "Modo de Tags",
          options: {
            ticket: "Ticket",
            contact: "Contato",
            both: "Ticket e Contacto"
          }
        },
        docker: {
          title: "Containers Docker",
          description:
            "Gerencie os containers do servidor: verifique atualizações de imagem, pull+reinicie ou reinicie.",
          selfBadge: "este backend",
          notChecked: "Não verificado",
          updateAvailable: "Atualização disponível",
          upToDate: "Atualizado",
          unavailable: "Indisponível",
          unavailableMessage:
            "Serviço Docker indisponível neste servidor. Verifique se o socket do Docker está montado no container do backend.",
          columns: {
            name: "Nome",
            image: "Imagem",
            state: "Estado",
            created: "Criado em",
            update: "Atualização",
            actions: "Ações"
          },
          actions: {
            refreshList: "Atualizar lista",
            checkUpdates: "Verificar atualizações",
            checkUpdate: "Verificar atualização",
            updateBackendFrontend: "Atualizar backend e frontend",
            updatingBackendFrontend: "Atualizando backend e frontend...",
            update: "Pull + reiniciar",
            restart: "Reiniciar"
          },
          toasts: {
            updateAvailable: "Atualização disponível para {{name}}",
            selfUpdate:
              "O backend está sendo atualizado e será reiniciado. Aguarde alguns instantes e recarregue a página.",
            selfRestart:
              "O backend está reiniciando. Aguarde alguns instantes e recarregue a página.",
            restarted: "{{name}} reiniciado",
            noUpdates: "Nenhuma atualização disponível."
          },
          confirm: {
            updateTitle: "Atualizar {{name}}",
            updateAllTitle: "Atualizar backend e frontend",
            updateAllBody:
              "Os containers do backend e frontend serão atualizados (pull + recriação). O container do backend será reiniciado e a aplicação ficará indisponível por alguns instantes. Deseja continuar?",
            restartTitle: "Reiniciar {{name}}",
            updateBody:
              'Será feito o pull da imagem "{{image}}" e o container será recriado com a nova versão. Deseja continuar?',
            restartBody:
              'O container "{{name}}" será reiniciado. Deseja continuar?',
            selfWarning:
              "Este é o container do backend: a aplicação ficará indisponível por alguns instantes."
          },
          dashboardBanner: {
            title: "Atualizações de containers disponíveis",
            description:
              "Atualizações de imagem do backend e/ou frontend estão disponíveis.",
            updateAll: "Atualizar backend e frontend",
            updating: "Atualizando...",
            confirmBody:
              "Os containers do backend e frontend serão atualizados (pull + recriação). O container do backend será reiniciado e a aplicação ficará indisponível por cerca de 1 minuto. Deseja continuar?"
          }
        }
      },
      messagesList: {
        mediaRetry: "Mídia não carregada — baixar agora",
        header: {
          assignedTo: "Atribuído à:",
          buttons: {
            return: "Retornar",
            resolve: "Resolver",
            reopen: "Reabrir",
            accept: "Aceitar",
            call: "Chamar",
            endCall: "Encerrar Chamada"
          }
        },
        openPaymentLink: "Abrir link de pagamento"
      },
      messagesInput: {
        placeholderShort: "Mensagem",
        placeholderOpen: "Digite uma mensagem",
        placeholderClosed:
          "Reabra ou aceite esse ticket para enviar uma mensagem.",
        signMessage: "Assinar",
        replying: "Respondendo",
        editing: "Editando"
      },
      message: {
        edited: "Editada",
        forwarded: "Encaminhada"
      },

      contactDrawer: {
        header: "Dados do contato",
        buttons: {
          edit: "Editar contato"
        },
        extraInfo: "Outras informações"
      },
      ticketOptionsMenu: {
        schedule: "Agendamento",
        delete: "Deletar",
        transfer: "Transferir",
        appointmentsModal: {
          title: "Observações do Atendimento",
          textarea: "Observação",
          placeholder: "Insira aqui a informação que deseja registrar"
        },
        confirmationModal: {
          title: "Deletar o ticket do contato",
          message:
            "Atenção! Todas as mensagens relacionadas ao ticket serão perdidas."
        },
        buttons: {
          delete: "Excluir",
          cancel: "Cancelar"
        }
      },
      confirmationModal: {
        buttons: {
          confirm: "Ok",
          cancel: "Cancelar"
        }
      },
      messageOptionsMenu: {
        delete: "Deletar",
        edit: "Editar",
        forward: "Encaminhar",
        history: "Histórico",
        reply: "Responder",
        confirmationModal: {
          title: "Apagar mensagem?",
          message: "Esta ação não pode ser revertida."
        }
      },
      messageHistoryModal: {
        close: "Fechar",
        title: "Histórico de edição da mensagem"
      },
      presence: {
        unavailable: "Indisponível",
        available: "Disponível",
        composing: "Digitando...",
        recording: "Gravando...",
        paused: "Pausado"
      },
      privacyModal: {
        title: "Editar Privacidade do Whatsapp",
        buttons: {
          cancel: "Cancelar",
          okEdit: "Salvar"
        },
        form: {
          menu: {
            all: "Todos",
            none: "Ninguém",
            contacts: "Meus contatos",
            contact_blacklist: "Contatos selecionados",
            match_last_seen: "Semelhante ao Visto por Último",
            known: "Conhecidos",
            disable: "Desativada",
            hrs24: "24 Horas",
            dias7: "7 Dias",
            dias90: "90 Dias"
          },
          readreceipts: "Para atualizar a privacidade dos recibos de leitura",
          profile: "Para atualizar a privacidade da foto do perfil",
          status: "Para atualizar a privacidade do recados",
          online: "Para atualizar a privacidade online",
          last: "Para atualizar a privacidade do Último Visto",
          groupadd: "Para atualizar a privacidade de Adicionar a grupos",
          calladd: "Para atualizar a privacidade de Adicionar a Ligações",
          disappearing: "Para atualizar o Modo de Desaparecimento Padrão"
        }
      },
      phoneNumberInput: {
        country: "País",
        phoneNumber: "Telefone",
        localNumber: "Telefone"
      },
      frontendErrors: {
        ERR_CONFIG_ERROR: "Erro de configuração. Por favor, contate o suporte.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Relógio fora de sincronia. Por favor, verifique as configurações de data e hora do seu dispositivo.",
        ERR_BACKEND_UNREACHABLE:
          "Backend inacessível. Por favor, tente novamente mais tarde.",
        ERR_BACKEND_NOT_READY:
          "O backend está iniciando e ainda não está pronto. Tentando novamente automaticamente."
      },
      backendErrors: {
        ERR_CRM_PIPELINE_NOT_FOUND: "Funil não encontrado.",
        ERR_CRM_PIPELINE_NAME_REQUIRED: "Informe o nome do funil.",
        ERR_CRM_PIPELINE_HAS_DEALS: "Este funil tem negócios. Desative-o em vez de excluir.",
        ERR_CRM_PIPELINE_NEEDS_OPEN_STAGE: "O funil precisa de pelo menos uma etapa em andamento.",
        ERR_CRM_PIPELINE_NEEDS_WON_STAGE: "O funil precisa de pelo menos uma etapa de ganho.",
        ERR_CRM_PIPELINE_NEEDS_LOST_STAGE: "O funil precisa de pelo menos uma etapa de perdido.",
        ERR_CRM_STAGE_NAME_REQUIRED: "Informe o nome da etapa.",
        ERR_CRM_STAGE_NOT_FOUND: "Etapa não encontrada.",
        ERR_CRM_STAGE_INVALID_KIND: "Tipo de etapa inválido.",
        ERR_CRM_STAGE_KIND_HAS_DEALS: "Não é possível mudar o tipo de uma etapa que tem negócios.",
        ERR_CRM_STAGE_HAS_DEALS: "Esta etapa tem negócios. Mova-os antes de excluir.",
        ERR_CRM_STAGE_ORDER_INVALID: "Ordem de etapas inválida. Recarregue a tela.",
        ERR_CRM_DEAL_NOT_FOUND: "Negócio não encontrado.",
        ERR_CRM_CONTACT_REQUIRED: "Selecione o contato (cliente).",
        ERR_CRM_LOST_REASON_REQUIRED: "Informe o motivo da perda.",
        ERR_CRM_USER_NOT_FOUND: "Responsável não encontrado.",
        ERR_CRM_DEAL_TITLE_REQUIRED: "Informe o título do negócio.",
        ERR_CRM_NOTE_REQUIRED: "Escreva a anotação.",
        ERR_FLOW_NOT_FOUND: "Fluxo não encontrado.",
        ERR_FLOW_NAME_REQUIRED: "Informe o nome do fluxo.",
        ERR_FLOW_NOT_PUBLISHED: "Publique o fluxo antes de ativar.",
        ERR_FLOW_ACTIVE: "Pause o fluxo antes de excluir.",
        ERR_FLOW_RUN_NOT_FOUND: "Execução não encontrada.",
        ERR_FLOW_NUMBER_REQUIRED: "Informe o número.",
        ERR_FLOW_TEST_CONTACT_REQUIRED: "Informe o número de teste.",
        ERR_FLOW_NOT_MANUAL: "Esse fluxo não pode ser iniciado manualmente (precisa estar ativo e ter gatilho manual).",
        ERR_FLOW_TEST_FAILED: "Não foi possível iniciar o teste.",
        ERR_FLOW_INVALID: "O fluxo tem pontos a corrigir.",
        ERR_METRICS_INVALID_PERIOD: "Período inválido: a data inicial deve ser antes da final.",
        ERR_REPORT_PERIOD_TOO_LONG: "Período muito longo: use no máximo 366 dias.",
        ERR_REPORT_ITEM_REQUIRED: "Escolha um envio para ver os destinatários.",
        ERR_METRICS_PERIOD_TOO_LONG: "Período muito longo: escolha até 2 anos.",
        ERR_SOURCE_NOT_FOUND: "Fonte não encontrada.",
        ERR_SOURCE_INVALID_KEY: "Chave inválida: use letras minúsculas, números, _ ou - (2 a 40).",
        ERR_SOURCE_NAME_REQUIRED: "Informe o nome da fonte.",
        ERR_SOURCE_KEY_IN_USE: "Já existe uma fonte com essa chave.",
        ERR_SOURCE_ACTIVE: "Desative a fonte antes de excluir.",
        ERR_DEFAULT_QUEUE_NOT_FOUND: "Fila padrão não encontrada.",
        ERR_CONTENT_NOT_FOUND: "Conteúdo não encontrado.",
        ERR_CONTENT_NAME_REQUIRED: "Informe o nome do conteúdo.",
        ERR_CONTENT_CATEGORY_NOT_FOUND: "Categoria não encontrada.",
        ERR_CONTENT_FINISHED: "Conteúdo encerrado não pode ser alterado.",
        ERR_CONTENT_ACTIVE: "Pause o conteúdo antes de excluir.",
        ERR_CONTENT_CATEGORY_INACTIVE: "A categoria do conteúdo está desativada.",
        ERR_CONTENT_CONNECTION_REQUIRED: "Escolha a conexão de envio.",
        ERR_CONTENT_OFFICIAL_CONNECTION: "Template oficial precisa de uma conexão oficial.",
        ERR_CONTENT_TEMPLATE_REQUIRED: "Escolha o template.",
        ERR_CONTENT_BAILEYS_CONNECTION: "Texto livre precisa de uma conexão comum (não oficial).",
        ERR_CONTENT_TEXT_REQUIRED: "Escreva o texto da mensagem.",
        ERR_CONTENT_AUDIENCE_REQUIRED: "Defina o público: marque todos os contatos ou escolha um filtro.",
        ERR_CONTENT_SCHEDULE_REQUIRED: "Preencha a agenda (data, horário e dias).",
        ERR_CONTENT_SCHEDULE_PAST: "A agenda não tem nenhum envio futuro.",
        ERR_CONTENT_NOT_ACTIVE: "O conteúdo não está ativo.",
        ERR_CONTENT_INVALID_STATUS: "Situação inválida.",
        ERR_CONTENT_TEST_NUMBER: "Informe um número válido com DDD.",
        ERR_CONTENT_TEST_FAILED: "Falha no envio de teste:",
        ERR_CONTENT_INVALID_LIMIT: "Limite inválido (1 a 100 envios, 1 a 365 dias).",
        ERR_CONTENT_KEYWORDS_REQUIRED: "Informe ao menos uma palavra de saída.",
        ERR_CONTENT_INVALID_RATE: "Ritmo inválido: de 1 a 300 mensagens por minuto.",
        ERR_CONTENT_CATEGORY_NAME_REQUIRED: "Informe o nome da categoria.",
        ERR_CONTENT_CATEGORY_INVALID_KEY: "Nome de categoria inválido (use ao menos 2 letras ou números).",
        ERR_CONTENT_CATEGORY_KEY_IN_USE: "Já existe uma categoria com esse nome.",
        ERR_INVALID_DOCUMENT: "CPF/CNPJ inválido.",
        ERR_DOCUMENT_IN_USE: "Esse CPF/CNPJ já está em outro contato.",
        ERR_INVALID_ID: "Identificador inválido.",
        ERR_INTERNAL: "Erro interno do servidor. Por favor, contate o suporte.",
        ERR_UNAUTHORIZED: "Você não está autorizado a acessar este recurso.",
        ERR_FORBIDDEN: "Você não tem permissão para acessar este recurso.",
        ERR_CHECK_NUMBER: "Número não encontrado no Whatsapp.",
        ERR_NO_OTHER_WHATSAPP: "Deve haver pelo menos um WhatsApp padrão.",
        ERR_NO_DEF_WAPP_FOUND:
          "Nenhum WhatsApp padrão encontrado. Verifique a página de conexões.",
        ERR_WAPP_NOT_INITIALIZED:
          "Esta sessão do WhatsApp não foi inicializada. Verifique a página de conexões.",
        ERR_WAPP_CHECK_CONTACT:
          "Não foi possível verificar o contato do WhatsApp. Verifique a página de conexões",
        ERR_WAPP_INVALID_CONTACT: "Este não é um número de Whatsapp válido.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Não foi possível baixar mídia do WhatsApp. Verifique a página de conexões.",
        ERR_INVALID_CREDENTIALS:
          "Erro de autenticação. Por favor, tente novamente.",
        ERR_SENDING_WAPP_MSG:
          "Erro ao enviar mensagem do WhatsApp. Verifique a página de conexões.",
        ERR_WA_WINDOW_CLOSED:
          "A janela de 24h da Meta fechou. Envie um template para retomar a conversa.",
        ERR_WA_TEMPLATES_UNAVAILABLE:
          "Não foi possível carregar os templates da conexão oficial. Tente de novo em instantes.",
        ERR_WA_TEMPLATE_NOT_ALLOWED:
          "Este template não está liberado para atendentes nesta conexão.",
        ERR_WA_TEMPLATE_TICKET_NOT_OPEN:
          "Aceite ou reabra a conversa antes de enviar o template.",
        ERR_WA_TEMPLATE_MISSING_FIELD:
          "Preencha todas as variáveis do template.",
        ERR_WA_TEMPLATE_MISSING_MEDIA:
          "Este template precisa de um anexo.",
        ERR_WA_TEMPLATE_INVALID_MEDIA:
          "O anexo não é do tipo que este template aceita.",
        ERR_WA_TEMPLATE_SEND_FAILED:
          "A Meta não aceitou o envio do template. Confira as variáveis e o anexo.",
        ERR_WA_OFFICIAL_LIMIT_REACHED:
          "Envio bloqueado: o limite mensal de mensagens desta conexão oficial foi atingido (ou está bloqueado manualmente). Libere em Custos / Uso.",
        ERR_DELETE_WAPP_MSG: "Não foi possível excluir a mensagem do WhatsApp.",
        ERR_EDITING_WAPP_MSG: "Não foi possível editar a mensagem do WhatsApp.",
        ERR_OTHER_OPEN_TICKET: "Já existe um tíquete aberto para este contato.",
        ERR_SESSION_EXPIRED: "Sessão expirada. Por favor entre.",
        ERR_USER_CREATION_DISABLED:
          "A criação do usuário foi desabilitada pelo administrador.",
        ERR_NOT_FOUND: "Registro não encontrado.",
        ERR_CONTACT_OTHER_OWNER: "Este número já é cliente de outro vendedor. Fale com o seu gerente para transferir.",
        ERR_SECTOR_NAME_REQUIRED: "Dê um nome ao setor.",
        ERR_SECTOR_NOT_FOUND: "Setor não encontrado.",
        ERR_ROLE_NOT_FOUND: "Perfil de acesso não encontrado.",
        ERR_ROLE_ADMIN_LOCKED: "O perfil Administrador não pode ser alterado.",
        ERR_ROLE_NAME_REQUIRED: "Dê um nome ao perfil.",
        ERR_ROLE_SCOPE_INVALID: "Escolha de quem o perfil vê os dados.",
        ERR_ROLE_DEFAULT_LOCKED: "Os perfis prontos podem ser editados, mas não excluídos.",
        ERR_ROLE_IN_USE: "Este perfil está em uso. Troque o perfil das pessoas antes de excluir.",
        ERR_USER_SECTOR_REQUIRED: "Escolha um dos seus setores para esta pessoa.",
        ERR_LAST_ADMIN: "A empresa precisa de pelo menos um administrador.",
        ERR_NO_AGENT_FOUND: "Agente não encontrado.",
        ERR_AGENT_NOT_APPROVED: "O agente precisa passar no teste e ser publicado antes de atender.",
        ERR_AGENT_INCOMPLETE: "Resolva os itens obrigatórios antes de continuar.",
        ERR_AGENT_NO_KEY: "Falta a chave da Anthropic neste agente.",
        ERR_AGENT_KEY_INVALID: "A Anthropic recusou a chave deste agente. Confira no passo Função.",
        ERR_AGENT_NO_CREDIT: "A conta da Anthropic está sem crédito.",
        ERR_AGENT_MODEL_UNAVAILABLE: "O modelo não está disponível para esta chave da Anthropic.",
        ERR_AGENT_BUILDER_FAILED: "A IA não respondeu agora. Tente de novo em alguns minutos.",
        ERR_AGENT_BUILDER_BAD_ANSWER: "A IA devolveu uma resposta incompleta. Tente de novo.",
        ERR_AGENT_JOB_RUNNING: "A IA ainda está trabalhando neste agente. Aguarde terminar.",
        ERR_AGENT_JOB_INTERRUPTED: "O trabalho foi interrompido. Comece de novo.",
        ERR_AGENT_CONVERT_FIRST: "Converta as instruções para a linha do tempo primeiro.",
        ERR_AGENT_NOTHING_TO_CONVERT: "Não há instruções para converter.",
        ERR_AGENT_NOTHING_TO_FIX: "O último teste não apontou problemas para corrigir.",
        ERR_AGENT_NOTHING_PUBLISHED: "Este agente ainda não foi publicado.",
        ERR_AGENT_IMPROVEMENT_OUTDATED: "Esta correção não vale mais. Teste o agente de novo.",
        ERR_NO_PERMISSION: "Você não tem permissão para acessar este recurso.",
        ERR_DUPLICATED_CONTACT: "Já existe um contato com este número.",
        ERR_NO_SETTING_FOUND: "Nenhuma configuração encontrada com este ID.",
        ERR_NO_CONTACT_FOUND: "Nenhum contato encontrado com este ID.",
        ERR_NO_TICKET_FOUND: "Nenhum tíquete encontrado com este ID.",
        ERR_NO_USER_FOUND: "Nenhum usuário encontrado com este ID.",
        ERR_NO_WAPP_FOUND: "Nenhum WhatsApp encontrado com este ID.",
        ERR_CREATING_MESSAGE: "Erro ao criar mensagem no banco de dados.",
        ERR_CREATING_TICKET: "Erro ao criar tíquete no banco de dados.",
        ERR_FETCH_WAPP_MSG:
          "Erro ao buscar a mensagem no WhtasApp, talvez ela seja muito antiga.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Esta cor já está em uso, escolha outra.",
        ERR_WAPP_GREETING_REQUIRED:
          "A mensagem de saudação é obrigatório quando há mais de uma fila.",
        ERR_SUBSCRIPTION_CHECK_FAILED: "Assinatura inválida ou não encontrada",
        ERR_WAPP_NOT_FOUND: "Conexão indisponível",
        ERR_SUBSCRIPTION_EXPIRED: "Assinatura expirada",
        ERR_UNKOWN: "Erro desconhecido",
        ERR_VISIT_NAME_REQUIRED: "Informe o nome do cliente.",
        ERR_VISIT_PHONE_REQUIRED: "Informe um WhatsApp válido do cliente (com DDD).",
        ERR_VISIT_PIPELINE_REQUIRED: "Escolha o funil da visita.",
        ERR_VISIT_SELLER_REQUIRED: "Escolha o vendedor do cliente preferencial.",
        ERR_VISIT_NO_SELLER_PRESENT: "Nenhum vendedor marcado como presente na escala de hoje.",
        ERR_VISIT_SELLER_NOT_FOUND: "Vendedor não encontrado.",
        ERR_VISIT_NOT_FOUND: "Visita não encontrada.",
        ERR_VISIT_INVALID_STATUS: "Resultado da visita inválido.",
        ERR_WALLET_USER_NOT_FOUND: "Usuário de destino não encontrado.",
        ERR_WALLET_NOTHING_TO_TRANSFER: "Selecione os clientes a transferir.",
        ERR_TICKET_VIEWS_LIMIT: "Limite de 20 visões salvas. Exclua uma para salvar outra.",
        ERR_TICKET_VIEWS_INVALID: "Visões salvas inválidas.",
        ERR_LEAD_FORM_NAME_REQUIRED: "Informe o nome do formulário.",
        ERR_LEAD_FORM_EVENT_INVALID: "Evento inválido: use letras minúsculas, números, _ . - (ex.: formulario_site).",
        ERR_LEAD_FORM_ORIGIN_INVALID: "Site inválido na lista de sites permitidos.",
        ERR_LEAD_FORM_REDIRECT_INVALID: "Página de obrigado inválida: use um endereço começando com https://.",
        ERR_LEAD_FORM_NOT_FOUND: "Formulário não encontrado.",
        ERR_API_TOKEN_NAME_REQUIRED: "Informe o nome do token.",
        ERR_API_TOKEN_SCOPE_REQUIRED: "Escolha pelo menos uma finalidade.",
        ERR_API_TOKEN_NOT_FOUND: "Token não encontrado.",
        ERR_API_TOKEN_WHATSAPP_REQUIRED: "Informe a conexão (whatsappId) desta empresa.",
        ERR_LEAD_FORM_FLOW_NOT_FOUND: "Fluxo não encontrado.",
        ERR_LEAD_FORM_FLOW_NO_TRIGGER: "Este fluxo não começa por \"Evento da API\". Escolha outro ou crie um fluxo novo para o formulário.",
        ERR_LEAD_FORM_FLOW_NO_EVENT: "O gatilho do fluxo está sem código de evento. Preencha no fluxo ou crie um fluxo novo.",
        ERR_LEAD_FORM_REQUIRED_FIELD: "Preencha os campos obrigatórios.",
        ERR_CRM_TASK_TITLE_REQUIRED: "Informe o que fazer.",
        ERR_CRM_TASK_DUE_INVALID: "Data e hora inválidas.",
        ERR_CRM_TASK_NOT_FOUND: "Tarefa não encontrada.",
        ERR_CRM_TASK_FORBIDDEN: "Só o responsável, quem criou ou um admin pode mexer nesta tarefa.",
        ERR_CRM_TASK_ASSIGNEE_NOT_FOUND: "Responsável não encontrado.",
        ERR_CRM_TASK_DEAL_OTHER_CONTACT: "O negócio é de outro cliente.",
        ERR_CRM_TASK_STATUS_INVALID: "Situação inválida.",
        ERR_AGENT_APPROVAL_NOT_FOUND: "Aprovação não encontrada.",
        ERR_AGENT_APPROVAL_FORBIDDEN: "Você não pode decidir esta aprovação.",
        ERR_AGENT_APPROVAL_ALREADY_DECIDED: "Esta aprovação já foi decidida.",
        ERR_FOLLOWUP_RULE_NOT_FOUND: "Regra de follow-up não encontrada.",
        ERR_FOLLOWUP_TRIGGER_INVALID: "Gatilho inválido.",
        ERR_FOLLOWUP_NAME_REQUIRED: "Dê um nome para a regra.",
        ERR_FOLLOWUP_AGENT_REQUIRED: "Escolha o agente de IA que fará o follow-up.",
        ERR_FOLLOWUP_CONNECTION_INVALID: "Conexão inválida.",
        ERR_FOLLOWUP_PIPELINE_REQUIRED: "Escolha o funil dos negócios parados.",
        ERR_FOLLOWUP_TASK_RULE_EXISTS: "Já existe uma regra de tarefas da IA. Edite a existente.",
        ERR_APPOINTMENT_TYPE_NOT_FOUND: "Tipo de agendamento não encontrado.",
        ERR_APPOINTMENT_TYPE_NAME_REQUIRED: "Dê um nome ao tipo de agendamento.",
        ERR_APPOINTMENT_API_URL_INVALID: "Endereço do API inválido (use http:// ou https://).",
        ERR_APPOINTMENT_API_REQUIRED: "Informe o endereço do API da oficina antes de ligar.",
        ERR_APPOINTMENT_CAR_NAME_REQUIRED: "Informe o nome do carro.",
        ERR_APPOINTMENT_CAR_NOT_FOUND: "Carro não encontrado.",
        ERR_APPOINTMENT_CAR_IN_USE: "Este carro tem test-drives marcados. Desative em vez de excluir.",
        ERR_APPOINTMENT_DATE_INVALID: "Data inválida.",
        ERR_APPOINTMENT_NOT_FOUND: "Agendamento não encontrado.",
        ERR_APPOINTMENT_NOT_ACTIVE: "Este agendamento já foi encerrado ou cancelado.",
        ERR_APPOINTMENT_STATUS_INVALID: "Situação inválida.",
        ERR_CAMPAIGN_TAG_NOT_FOUND: "Etiqueta não encontrada.",
        ERR_CAMPAIGN_CARD_FILE_REQUIRED: "Escolha o arquivo do cartão.",
        ERR_CAMPAIGN_CARD_INVALID: "Cartão do carrossel inválido.",
        ERR_CAMPAIGN_CARD_MEDIA_TYPE: "O cartão aceita só imagem ou vídeo.",
        ERR_CAMPAIGN_QUEUE_NOT_FOUND: "Fila não encontrada.",
        ERR_MEDIA_NOT_RETRYABLE: "Esta mídia não pode ser baixada de novo.",
        ERR_MEDIA_DOWNLOAD_FAILED: "Não consegui baixar a mídia agora (a Meta guarda por 7 dias). Tente de novo mais tarde."
      },
      phoneCall: {
        hangup: "Desligar"
      },
      wavoipModal: {
        title: "Insira o token da sua conexão no Wavoip",
        instructions:
          "Acessando o endereço abaixo você pode criar uma conta com 50 ligações gratuitas para teste",
        coupon: ""
      },
      openHours: {
        title: "Horários de Funcionamento",
        timezone: {
          placeholder: "Selecione o fuso horário",
          searchPlaceholder: "Digite para buscar...",
          selected: "Fuso horário selecionado"
        },
        tabs: {
          weekly: "Horários Semanais",
          overrides: "Exceções e Feriados"
        },
        weekly: {
          title: "Horários de Funcionamento Semanais",
          description:
            "Configure os horários regulares de funcionamento para cada dia da semana.",
          rule: "Regra",
          days: "Dias da Semana",
          hours: "Horários",
          closedMessage: "Fechado (sem horários definidos)",
          addHour: "Adicionar Horário",
          addRule: "Adicionar Nova Regra Semanal",
          from: "De",
          to: "Até",
          until: "até"
        },
        overrides: {
          title: "Exceções e Feriados",
          description:
            "Configure datas específicas com horários especiais ou fechamentos (feriados, eventos, etc.).",
          exception: "Exceção",
          date: "Data",
          label: "Descrição",
          labelPlaceholder: "Ex: Natal, Carnaval...",
          repeat: "Repetição",
          repeatNone: "Não repetir",
          repeatYearly: "Anual",
          closedDay: "Fechado neste dia",
          specialHours: "Horários Especiais",
          addHour: "Adicionar Horário",
          addException: "Adicionar Exceção ou Feriado",
          from: "De",
          to: "Até",
          until: "até"
        },
        days: {
          mon: "Segunda",
          tue: "Terça",
          wed: "Quarta",
          thu: "Quinta",
          fri: "Sexta",
          sat: "Sábado",
          sun: "Domingo"
        }
      }
    }
  }
};

export { messages };
