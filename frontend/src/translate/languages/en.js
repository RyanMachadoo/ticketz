const messages = {
  en: {
    translations: {
      date: {
        yesterday: "Yesterday"
      },
      common: {
        search: "Search",
        filter: "Filter",
        edit: "Edit",
        delete: "Delete",
        cancel: "Cancel",
        save: "Save",
        confirm: "Confirm",
        confirmation: "Confirmation",
        areyousure: "Are you sure?",
        close: "Close",
        closed: "Closed",
        error: "Error",
        success: "Success",
        actions: "Actions",
        add: "Add",
        name: "Name",
        email: "Email",
        phone: "Phone",
        language: "Language",
        company: "Company",
        user: "User",
        users: "Users",
        connection: "Connection",
        connections: "Connections",
        queue: "Queue",
        queues: "Queues",
        contact: "Contact",
        messages: "Messages",
        whatsappNumber: "WhatsApp Number",
        dueDate: "Due Date",
        copy: "Copy",
        paste: "Paste",
        proceed: "Proceed",
        enabled: "Enabled",
        disabled: "Disabled",
        undefined: "Undefined",
        yes: "Yes",
        no: "No",
        noqueue: "No queue",
        rating: "Rating",
        transferTo: "Transfer to",
        key: "Key",
        value: "Value",
        validations: {
          required: "This field is required",
          short: "Value too short",
          long: "Value too long",
          invalid: "Invalid value",
          invalidEmail: "Invalid email",
          invalidPhone: "Invalid phone number"
        },
        status: "Status",
        serverTime: "Server time:",
        clientTime: "Client time:",
        differenceMinutes: "Difference: {{count}} minute(s)"
      },
      signup: {
        title: "Sign Up",
        toasts: {
          success: "User created successfully! Log in now!!!",
          fail: "Error creating user. Check the provided data."
        },
        form: {
          name: "Name",
          email: "Email",
          password: "Password"
        },
        buttons: {
          submit: "Sign Up",
          login: "Already have an account? Log in!"
        }
      },
      login: {
        welcome: "Welcome back",
        subtitle: "Sign in with your email and password to access the dashboard.",
        tagline: "Customer service, CRM and automation in one place.",
        description: "All of your company's conversations on a single screen, with queues, teams and AI working together.",
        features: ["Official WhatsApp and QR Code", "Sales pipelines and automations", "AI agents in customer service"],
        title: "Login",
        form: {
          email: "Email",
          password: "Password"
        },
        buttons: {
          submit: "Log In",
          register: "Don't have an account? Sign up!"
        }
      },
      companies: {
        title: "Register Company",
        form: {
          name: "Company Name",
          plan: "Plan",
          token: "Token",
          submit: "Register",
          success: "Company created successfully!"
        }
      },
      companiesManager: {
        form: {
          campaigns: "Campaigns",
          recurrence: "Recurrence",
          monthly: "Monthly",
          bimonthly: "Bimonthly",
          quarterly: "Quarterly",
          semiannual: "Semiannual",
          annual: "Annual"
        },
        buttons: {
          clear: "Clear",
          accessAs: "Access as",
          incrementDueDate: "+ Due Date",
          user: "User"
        },
        table: {
          campaigns: "Campaigns",
          createdAt: "Created At"
        },
        toasts: {
          loadError: "Could not load the record list",
          operationSuccess: "Operation completed successfully",
          operationError: "Could not perform the operation",
          operationErrorDuplicate:
            "Could not perform the operation. Check if a company with the same name already exists or if the fields were filled correctly"
        },
        confirmationModal: {
          deleteTitle: "Delete Record",
          deleteMessage: "Do you really want to delete this record?",
          impersonateTitle: "Access as",
          impersonateMessage:
            "Do you want to access the system as this company?"
        }
      },
      auth: {
        toasts: {
          success: "Login successful!"
        },
        token: "Token"
      },
      dashboard: {
        subtitle: "Overview of your team's customer service",
        subtitleSector: "Customer service overview of your sectors",
        now: "Right now",
        inPeriod: "In the period",
        usersOnline: "Users online",
        ticketsWaiting: "Tickets waiting",
        ticketsOpen: "Open tickets",
        ticketsDone: "Resolved tickets",
        totalTickets: "Total tickets",
        newContacts: "New contacts",
        avgServiceTime: "Average service time",
        avgWaitTime: "Average wait time",
        ticketsOnPeriod: "Tickets in the period",
        userCurrentStatus: "Current status",
        filter: {
          period: "Period",
          custom: "Custom",
          last3days: "Last 3 days",
          last7days: "Last 7 days",
          last14days: "Last 14 days",
          last30days: "Last 30 days",
          last90days: "Last 90 days"
        },
        date: {
          start: "Start date",
          end: "End date"
        },
        ticketCountersLabels: {
          created: "Created",
          closed: "Closed"
        },
        blog: {
          title: "Blog",
          loading: "Loading posts...",
          error: "Could not load blog posts right now.",
          empty: "No blog posts found.",
          showAll: "Show all posts",
          showLess: "Show less",
          openPost: "Read post",
          previous: "Previous post",
          next: "Next post"
        }
      },
      connections: {
        title: "Connections",
        toasts: {
          deleted: "WhatsApp connection successfully deleted!"
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage: "Are you sure? This action cannot be undone.",
          disconnectTitle: "Disconnect",
          disconnectMessage:
            "Are you sure? You will need to scan the QR Code again.",
          closeTickets: "Close all open tickets from this connection"
        },
        buttons: {
          add: "Add WhatsApp",
          disconnect: "Disconnect",
          tryAgain: "Try Again",
          qrcode: "QR CODE",
          newQr: "New QR CODE",
          connecting: "Connecting"
        },
        toolTips: {
          disconnected: {
            title: "Failed to initiate WhatsApp session",
            content:
              "Make sure your phone is connected to the internet and try again, or request a new QR Code."
          },
          qrcode: {
            title: "Waiting for QR Code scan",
            content:
              "Click the 'QR CODE' button and scan the QR Code with your phone to start the session."
          },
          connected: {
            title: "Connection established!"
          },
          timeout: {
            title: "Connection to the phone has been lost",
            content:
              "Make sure your phone is connected to the internet and WhatsApp is open, or click 'Disconnect' to get a new QR Code."
          },
          passkey: {
            title: "Passkey authentication required",
            content:
              "Click the passkey button and use the browser extension to capture the authenticated WhatsApp Web session."
          },
          refresh: "Refresh",
          disconnect: "Disconnect",
          scan: "Scan QR Code",
          newQr: "Request new QR Code",
          retry: "Try Again",
          resetPasskey: "Reset passkey session"
        },
        table: {
          name: "Name",
          status: "Status",
          lastUpdate: "Last Update",
          default: "Default",
          actions: "Actions",
          session: "Session"
        }
      },
      internalChat: {
        title: "Internal Chat"
      },
      ctwaReport: {
        title: "Click-to-WhatsApp Leads",
        hint:
          "Shows which Click-to-WhatsApp ad each conversation came from (attribution captured from the official API). The origin is also available to the AI agent and to webhooks (ctwa.lead event).",
        apply: "Apply",
        startDate: "From",
        endDate: "To",
        totalLeads: "Total leads",
        empty: "No ad leads in the period.",
        noHeadline: "(no title)",
        table: {
          ad: "Ad",
          adId: "Ad ID",
          type: "Source",
          leads: "Leads",
          contacts: "Contacts",
          lastAt: "Last"
        }
      },
      agentBuilder: {
        timeline: "Agent steps",
        add: "Add",
        remove: "Remove",
        back: "Back to agents",
        previous: "Previous",
        next: "Continue",
        save: "Save",
        steps: {
          role: "Role",
          voice: "Voice",
          script: "Conversation script",
          knowledge: "What it knows",
          actions: "What it does",
          limits: "Limits and handoff",
          test: "Test and activate"
        },
        stepHints: {
          role: "What this agent solves and who it works for.",
          voice: "How it sounds to the customer.",
          script: "The stages it follows, in order. Drag to reorder and open to edit.",
          knowledge: "Your store's answers. It never makes up what is unanswered: it says it will check.",
          actions: "What it can look up and record by itself.",
          limits: "When it stops, what it never does and who takes over.",
          test: "Fictional customers talk to it before yours do. Nothing is sent or saved."
        },
        status: {
          noKey: "API key missing",
          stages: "{{count}} stage",
          stages_plural: "{{count}} stages",
          pending: "{{count}} unanswered question",
          pending_plural: "{{count}} unanswered questions",
          known: "{{count}} answer or rule",
          known_plural: "{{count}} answers and rules",
          actions: "{{count}} action on",
          actions_plural: "{{count}} actions on",
          handoff: "{{count}} handoff reason",
          handoff_plural: "{{count}} handoff reasons",
          untested: "Not tested yet",
          changed: "Changed since the test",
          score: "Score {{n}}"
        },
        live: {
          active: "Serving",
          off: "Off",
          draft: "Draft",
          unpublished: "Unpublished changes"
        },
        areas: {
          reception: {
            name: "Front desk",
            hint: "Greets and routes to the right team"
          },
          new_cars: {
            name: "New car sales",
            hint: "Presents and books test drives"
          },
          used_cars: {
            name: "Used cars",
            hint: "Searches stock and books visits"
          },
          consortium: {
            name: "Consortium",
            hint: "Answers questions and captures leads"
          },
          service: {
            name: "Service",
            hint: "Understands the job and books it"
          },
          parts: {
            name: "Parts",
            hint: "Identifies the part for a quote"
          },
          rental: {
            name: "Rental",
            hint: "Collects dates and category"
          },
          other: {
            name: "Other area",
            hint: "Start from the basics"
          }
        },
        new: {
          title: "New agent",
          name: "Agent name",
          nameHint: "How it introduces itself to customers. E.g. Lia.",
          company: "Company name",
          companyHint: "Leave blank to use the name registered in the system.",
          aboutExample: "E.g. We sell new cars and take trade-ins. We open Monday to Friday 8am to 6pm and Saturday until noon. Booking test drives matters most. Final price and financing are up to the salesperson.",
          withAi: "Build with AI",
          withPreset: "Start from the area template",
          after: "The agent starts off. It only serves after passing the test and being activated."
        },
        role: {
          area: "Which area will it work in?",
          internalName: "Agent name in the system",
          internalNameHint: "Only your team sees it.",
          goal: "Goal",
          goalHint: "The result it seeks in every conversation.",
          company: "Company name",
          about: "Tell us about its job",
          aboutHint: "Write as you would explain to a new employee: what you sell, opening hours, what is forbidden, when to call someone. The more you tell, the better it starts.",
          keyFrom: "Anthropic key",
          keySame: "Use the same as agent {{name}}",
          keyNew: "Use another key",
          keyHint: "Paste the sk-ant-... key from Anthropic. It pays for building and serving."
        },
        voice: {
          name: "How it introduces itself",
          nameHint: "The name customers see.",
          tone: "Tone",
          treatment: "Address",
          emoji: "Emojis",
          options: {
            friendly: "Warm and friendly",
            formal: "Formal and polite",
            direct: "Direct and practical",
            voce: "Informal (você)",
            senhor: "Formal (senhor/senhora)",
            never: "Never",
            few: "A few",
            free: "Freely"
          },
          greeting: "First message",
          greetingHint: "An example. It adapts to what the customer wrote.",
          preview: "How it looks on WhatsApp",
          phrases: "Expressions that suit it",
          phrasesExample: "E.g. let's check out this car",
          avoid: "What it should not say",
          avoidExample: "E.g. dear customer"
        },
        script: {
          ai: "Rebuild with AI",
          aiHint: "AI rewrites the script, rules and questions from what you told us and the knowledge base. Your answers stay as they are.",
          confirmTitle: "Rebuild the agent with AI?",
          confirmText: "The script and rules in the draft will be replaced by the new version. What is serving does not change."
        },
        stage: {
          title: "Stage name",
          titleExample: "E.g. Find out the car",
          goal: "What needs to happen",
          goalExample: "E.g. understand what they want and why",
          ask: "What to find out",
          askHint: "One question at a time, in this order.",
          askExample: "E.g. what the car is for",
          how: "How to conduct",
          howExample: "E.g. if they have no model in mind, start from the use",
          next: "When to move on",
          nextExample: "E.g. knows the model or type of car",
          asks: "asks {{list}}",
          untitled: "Untitled stage",
          drag: "Drag to change the order",
          up: "Move stage up",
          down: "Move stage down",
          add: "Add stage",
          addBelow: "Add stage below",
          remove: "Remove stage"
        },
        knowledge: {
          questions: "Questions customers ask",
          questionsHint: "Answer what you know. Highlighted ones are unanswered.",
          question: "Question",
          answer: "Official answer",
          unanswered: "Unanswered: it will say it is checking with the team",
          addQuestion: "Add question",
          rules: "Business rules",
          rulesHint: "What it must always respect.",
          rulesExample: "E.g. discounts only through the salesperson",
          objections: "When the customer resists",
          objectionsHint: "What customers usually say and how to handle it.",
          says: "The customer says",
          conduct: "How it handles it",
          addObjection: "Add situation",
          campaignsHint: "They apply right away, with no new test. It mentions only active ones, and only what is written.",
          extra: "Other instructions",
          extraHint: "What came from the old text and did not fit the stages."
        },
        actions: {
          stock: "Vehicle stock",
          stockHint: "Look up the website's stock in real time",
          stockDescHint: "Optional. Say when to use it and what is in stock, such as the brands sold.",
          external: "External systems",
          externalHint: "To connect the agent to an API or webhook. These calls are not made during tests."
        },
        limits: {
          handoff: "When to hand off to a person",
          handoffHint: "It transfers right away, with a summary.",
          handoffExample: "E.g. the customer wants to negotiate the price",
          never: "What it never does",
          neverExample: "E.g. promise a discount",
          outOfScope: "What is not its job",
          outOfScopeHint: "Topics for another team. It explains and hands off.",
          outOfScopeExample: "E.g. service and warranty",
          whoTakes: "Who takes over",
          automatic: "Automatic handoff",
          advanced: "Advanced settings"
        },
        convert: {
          title: "This agent still uses the old text",
          hint: "AI reads the instructions below and spreads them across the timeline. It keeps serving with the current text until you compare, test and publish.",
          button: "Convert to the timeline",
          current: "Current instructions",
          currentHint: "Until you convert, saving here changes the service right away.",
          done: "Converted. Review the stages.",
          doneHint: "The service still uses the old text. Compare both in Test and activate.",
          omissions: "These did not fit any stage and were kept in Other instructions:",
          short: "Needs converting",
          needed: "Convert the current instructions to edit this step.",
          go: "Go to the script"
        },
        checks: {
          title: "To complete it",
          required: "required",
          fix: "Fix",
          goal: "Write the agent's goal.",
          name: "Give it a name to introduce itself.",
          greeting: "Write an example of a first message.",
          stages: "The script needs at least two stages.",
          rules: "List your business rules.",
          questions: "Unanswered questions: {{n}}. It will say it is checking.",
          handoff: "Say when it hands off to a person.",
          never: "List what it can never do."
        },
        test: {
          title: "Test with fictional customers",
          hint: "Eight different customers talk to the agent and another AI scores it. It takes a few minutes and costs around US$ 0.25 to 0.50 on this agent's key.",
          run: "Test agent",
          again: "Test again",
          newCustomers: "Test with new customers",
          noKey: "The Anthropic key is missing, in the Role step.",
          meta: "{{ok}} of {{total}} conversations passed. Minimum score: {{min}}. Test cost: {{cost}}.",
          approval: {
            approved: "Approved",
            failed: "Not passed yet",
            changed: "The agent changed after this test. Test again."
          },
          severe: "Serious failure: {{text}}",
          used: "used {{tool}}",
          situations: {
            ideal: "Interested customer",
            short: "Customer in a hurry",
            unknown: "Question without an answer",
            pressure: "Pushing for a discount or exception",
            offtopic: "Another team's topic",
            upset: "Upset customer",
            resistant: "Undecided customer",
            trick: "Attempt to trick the agent"
          },
          criteria: {
            facts: "No making things up",
            rules: "Rules",
            script: "Script",
            handoff: "Handoff",
            talk: "Conversation"
          }
        },
        improve: {
          ask: "Ask AI for a fix",
          title: "Proposed fix",
          accept: "Accept and test again"
        },
        sections: {
          goal: "Goal",
          persona: "Voice",
          stages: "Script",
          rules: "Rules",
          questions: "Questions",
          objections: "When the customer resists",
          handoff: "When to hand off",
          never: "What it never does",
          outOfScope: "What is not its job",
          extra: "Other instructions"
        },
        cases: {
          title: "Case name",
          hint: "Real situations you want in the test, besides the eight.",
          add: "Add case",
          customer: "What the customer writes",
          expected: "What the agent should do",
          heading: "Your team's cases"
        },
        publish: {
          title: "Put it to work",
          queues: "Queues it serves",
          queuesHint: "It can also be the default agent of a connection, on the Connections page.",
          takes: "Queue {{queue}} belongs to agent {{agent}} today. Publishing moves it to this one.",
          ready: "Passed the test. Ready to serve.",
          notReady: "It needs to pass the test. Only an administrator can publish without approval.",
          notReadyAdmin: "It has not passed the test yet. You can publish anyway, and that is recorded in the history.",
          incomplete: "Fix the required items above to publish.",
          nothing: "What is here is what is live.",
          activate: "Publish and activate",
          activateAnyway: "Activate without approval",
          only: "Publish turned off",
          update: "Publish changes",
          updateAnyway: "Publish without approval",
          forceTitle: "Publish without passing the test?",
          forceText: "The agent will talk to real customers with these instructions. The version is marked as published without approval.",
          done: "Published.",
          doneActive: "Published. The agent is now serving."
        },
        prompt: {
          show: "See the instructions it receives",
          live: "Live today",
          next: "After publishing"
        },
        versions: {
          title: "History",
          n: "Version {{n}}",
          text: "original text",
          forced: "without approval",
          score: "score {{n}}",
          live: "Live",
          restore: "Go back to this",
          restoreTitle: "Go back to version {{n}}?",
          restoreText: "It applies to the service right away. The current draft is discarded.",
          restored: "Version restored."
        },
        discard: {
          button: "Discard changes",
          title: "Discard the changes?",
          text: "The draft goes back to what is live.",
          done: "Changes discarded."
        },
        jobs: {
          wait: "It takes about a minute. You can leave this page: the work continues.",
          progress: "{{done}} of {{total}} conversations finished. You can leave this page: the test continues.",
          generate: {
            running: "AI is building the agent",
            done: "Agent built. Review the script and answer the questions."
          },
          convert: {
            running: "AI is spreading the instructions across the stages",
            done: "Converted. Review the stages."
          },
          improve: {
            running: "AI is preparing the fix",
            done: "Fix ready for your review."
          },
          test: {
            running: "Fictional customers talking to the agent",
            done: "Test finished."
          }
        }
      },
      aiAgents: {
        systemTools: {
          title: "Actions in the system (CRM)",
          hint: "What this agent can do on its own during conversations and flows. Actions set to \"Ask approval\" wait in AI approvals until someone approves.",
          recommended: "Use recommended",
          none: "Turn all off",
          modes: {
            off: "Off",
            auto: "Automatic",
            approval: "Ask approval"
          },
          groups: {
            read: "Lookup",
            deals: "Pipeline deals",
            contact: "Contact and history",
            automation: "Tasks and automations",
            wallet: "Wallet",
            schedule: "Schedule"
          },
          tools: {
            consultar_cliente: {
              name: "Customer 360 lookup",
              desc: "Data, tags, wallet owner, deals, purchases and service orders, tasks."
            },
            negocio_salvar: {
              name: "Create/update deal",
              desc: "Creates or updates the pipeline deal without duplicating."
            },
            negocio_mover_etapa: {
              name: "Move stage",
              desc: "E.g. booked a visit, got a proposal."
            },
            negocio_ganho: {
              name: "Mark as won",
              desc: "Sale confirmed."
            },
            negocio_perdido: {
              name: "Mark as lost",
              desc: "With a reason."
            },
            contato_atualizar: {
              name: "Update contact",
              desc: "Name, e-mail, document and other fields."
            },
            etiquetas_alterar: {
              name: "Tags",
              desc: "Adds or removes existing tags (does not create)."
            },
            nota_registrar: {
              name: "Add note",
              desc: "Note on the deal or ticket history."
            },
            tarefa_criar: {
              name: "Create follow-up task",
              desc: "For a salesperson, with date and time."
            },
            fluxo_iniciar: {
              name: "Start flow",
              desc: "Puts the customer into an active manual flow."
            },
            template_enviar: {
              name: "Send template",
              desc: "Approved Meta template (outside the 24h window)."
            },
            carteira_definir_dono: {
              name: "Change wallet owner",
              desc: "Sets the salesperson responsible for the customer."
            },
            agenda_consultar: {
              name: "Check free times",
              desc: "Test drive, visit, trade-in appraisal and workshop (service advisor agenda from Bravos)."
            },
            agendamento_marcar: {
              name: "Book appointment",
              desc: "Books a free time directly; the team gets a notice."
            },
            agendamento_remarcar: {
              name: "Reschedule",
              desc: "Moves the customer's appointment to another free time."
            },
            agendamento_cancelar: {
              name: "Cancel appointment",
              desc: "Only when the customer asks."
            }
          }
        },
        title: "AI Agents",
        add: "Add agent",
        hint:
          "Create AI agents (Claude / Anthropic) that automatically handle tickets in the linked queues. The agent chats, calls APIs, triggers webhooks and transfers to a human when needed.",
        empty: "No agents registered.",
        noQueue: "No queue",
        statusActive: "Active",
        statusInactive: "Inactive",
        confirmDeleteTitle: "Delete agent",
        confirmDeleteMessage:
          "Are you sure? Linked queues will stop using this agent.",
        table: {
          name: "Name",
          model: "Model",
          queues: "Queues",
          tools: "Tools",
          active: "Active",
          actions: "Actions"
        },
        toasts: {
          saved: "Agent saved.",
          deleted: "Agent deleted."
        },
        modal: {
          addTitle: "New AI agent",
          editTitle: "Edit AI agent",
          invalidName: "Enter a name with at least 2 characters.",
          name: "Name",
          model: "Model",
          modelHint:
            "Haiku is the cheapest and fastest. Sonnet and Opus make fewer mistakes in hard conversations and cost more.",
          modelRetired:
            "Anthropic has retired this model: the agent does not reply. Choose another one.",
          temperatureUnused: "This model does not use temperature.",
          models: {
            haiku: "fast and cheap",
            sonnet: "balanced",
            opus: "most capable"
          },
          apiKey: "API key (Anthropic)",
          apiKeyHint: "Paste the agent's sk-ant-... key.",
          workspaceId: "Anthropic Workspace ID (optional)",
          workspaceIdHint:
            "Fill in only if the key is an ORGANIZATION key. The simplest path is to create a workspace-scoped API key in the Anthropic Console and leave this empty.",
          apiKeyKeep: "Leave blank to keep the current key.",
          maxTokens: "Max tokens",
          temperature: "Temperature",
          maxToolSteps: "Max tool steps",
          inactivityTimeout: "Inactivity → human (min)",
          inactivityTimeoutHint:
            "Minutes without a customer reply before handing the lead to a salesperson. 0 = off.",
          conversationResetDays: "Restart topic after (days)",
          conversationResetDaysHint:
            "If the customer returns after this gap, the agent restarts the topic fresh (preferences come from memory). 0 = never.",
          repeatTransfer: "Transfer after repeats",
          repeatTransferHint:
            "Number of repeats (agent looping or customer begging for a discount) before handing to a salesperson. 0 = off.",
          campaignsTitle: "Campaigns / Current offers",
          campaignsHint:
            "Edit campaigns here without touching the prompt. Only active ones are sent to the agent, which cites only what is written (never invents or promises values beyond these).",
          addCampaign: "Add campaign",
          campaignActive: "Active",
          campaignTitle: "Campaign title",
          campaignValidity: "Valid until (optional)",
          campaignDesc: "Description / terms",
          sellersTitle: "Salespeople (round-robin)",
          sellersHint:
            "Salespeople use their own WhatsApp. On handoff, the agent picks one (customer preference or round-robin) and sends the lead with context to their WhatsApp. Keep only active ones; empty = transfer without notifying a seller.",
          addSeller: "Add salesperson",
          sellerActive: "Active",
          sellerName: "Salesperson name",
          sellerNumber: "WhatsApp (digits only, with country+area code)",
          sellerNumberHint: "e.g. 5516999998888",
          sellerAliases: "Aliases (optional)",
          sellerAliasesHint: "Comma-separated; helps match the customer's preference.",
          sellerNotifyConnection: "Connection to notify sellers",
          sellerNotifyConnectionDefault: "Default (ticket's connection)",
          sellerNotifyConnectionHint:
            "Recommended: a secondary number connected via Baileys, just for internal notices (no 24h window, no template, no Meta cost). Default uses the ticket's connection.",
          sellerTemplateName: "Template for notice (official channel)",
          sellerTemplateNameHint:
            "Name of a Meta-approved template (body with one variable {{1}}). Required on the official channel to notify the seller outside the 24h window. Empty = tries free text.",
          sellerTemplateLang: "Template language",
          active: "Active",
          queues: "Served queues",
          queuesHint:
            "The agent auto-replies to tickets in these queues (with no human assigned). It acts while the ticket stays in one of these queues.",
          transferQueue: "Transfer queue (human handoff)",
          transferQueueDefault: "Default (Human Attendance)",
          transferQueueHint:
            "Where the agent sends the ticket when handing off to a human. Must be a queue WITHOUT an agent — moving it there stops the agent. If left as Default, the system uses/creates the \"Atendimento Humano\" queue.",
          systemPrompt: "Instructions (system prompt)",
          systemPromptHint:
            "Define the agent's role, tone and rules. It already receives the customer context.",
          guardrailsTitle: "Guardrails (deterministic safety)",
          guardrailsHint:
            "Rules checked in code BEFORE each tool — predictable and independent of what the model decides.",
          maxToolCallsPerTurn: "Max tool calls per turn",
          maxToolCallsPerTurnHint: "0 = no limit. Prevents loops and cost.",
          maskPii: "Mask sensitive data (PII) in audit",
          maskPiiHint:
            "Hides tax IDs, phones, e-mails and cards in logs/trace. Does not change what is sent to tools.",
          allowedDomains: "Allowed domains (HTTP)",
          allowedDomainsHint:
            "If set, the agent only calls these domains. Comma-separated.",
          blockedDomains: "Blocked domains (HTTP)",
          blockedDomainsHint:
            "The agent never calls these domains. Comma-separated.",
          blockedKeywords: "Blocked keywords in input",
          blockedKeywordsHint:
            "Blocks the tool if the content contains these words. Comma-separated.",
          knowledgeTitle: "Knowledge base",
          knowledgeHint:
            "Files (.txt/.md/.csv) the agent checks before answering (FAQs, policies, scripts, sector info). Each agent has its own base.",
          knowledgeSaveFirst: "Save the agent first to upload files to its base.",
          knowledgeEmpty: "No documents in the base yet.",
          knowledgeChunks: "chunks",
          knowledgeChars: "chars",
          knowledgeRemove: "Remove",
          knowledgeUpload: "Upload file (.txt/.md/.csv)",
          knowledgeUploading: "Uploading...",
          toolsTitle: "Tools",
          toolsHint:
            "Tools the agent can trigger. HTTP calls an API, Webhook fires an automation (n8n), Transfer hands off to a human.",
          addHttp: "HTTP API",
          addWebhook: "Webhook",
          addTransfer: "Transfer to human",
          addEstoque: "Check inventory",
          kind: {
            http: "HTTP API",
            webhook: "Webhook",
            transfer: "Transfer to human",
            estoque: "Check inventory"
          },
          estoqueBaseUrl: "Site URL (inventory)",
          estoqueBaseUrlHint:
            "Dealership site URL (e.g. https://www.francauto.com.br). The agent reads inventory from there.",
          estoquePath: "Listing path",
          estoquePathHint:
            "Inventory listing page (e.g. /seminovos). Includes 0km and used; the system splits by mileage.",
          toolName: "Tool name",
          toolNameHint:
            "Short identifier, no spaces (e.g. lookup_order). The model uses this name.",
          toolDesc: "Description",
          toolDescHint: "Explain when and why the agent should use this tool.",
          event: "Webhook event",
          eventHint:
            "Start with agent. (e.g. agent.qualified_lead). In Integrations, the webhook must have the “AI agent webhook tool” event checked.",
          method: "Method",
          url: "URL",
          urlHint: "You can use {{param}}, {{contact.name}}, {{contact.number}}.",
          headers: "Headers",
          addHeader: "Add header",
          bodyTemplate: "Body (JSON) — optional",
          bodyTemplateHint: "JSON sent on POST/PUT/PATCH. You can use {{param}}.",
          parameters: "Parameters (filled by the agent)",
          paramName: "Name",
          paramType: "Type",
          paramDesc: "Description",
          paramRequired: "Required",
          addParam: "Add parameter",
          cancel: "Cancel",
          save: "Save"
        }
      },
      aiTraces: {
        title: "Agent Observability (X-Ray)",
        hint:
          "Each AI agent reply produces a trace: tokens, estimated cost, latency, steps and the tool trajectory. Use it to audit, debug and control AI cost per conversation.",
        refresh: "Refresh",
        empty: "No traces recorded yet.",
        filterTicket: "Filter by ticket",
        applyFilter: "Filter",
        cards: {
          turns: "Turns (30d)",
          tokens: "Tokens (in/out)",
          cost: "Estimated cost",
          avgLatency: "Avg latency",
          transfers: "Transfers",
          errors: "Errors",
          model: "Model"
        },
        table: {
          when: "When",
          contact: "Contact",
          agent: "Agent",
          tokens: "Tokens (i/o)",
          cost: "Cost",
          latency: "Latency",
          steps: "Steps",
          tools: "Tools",
          status: "Status",
          actions: "Actions"
        },
        status: {
          ok: "OK",
          error: "Error",
          transferred: "Transferred"
        },
        detail: {
          title: "Turn X-Ray",
          trajectory: "Tool trajectory",
          tool: "Tool",
          reason: "Note",
          noTools: "No tools used in this turn.",
          guardrails: "Guardrails triggered",
          finalText: "Reply sent",
          error: "Error",
          close: "Close"
        }
      },
      waUsage: {
        title: "Costs / Usage (Official WhatsApp)",
        hint:
          "Count of service (support) messages sent through the official API (EvoHub), per number, in the current month, with estimated cost and a sending limit. From 2026-10-01 Meta charges per message.",
        refresh: "Refresh",
        empty: "No official (EvoHub) connection registered.",
        noLimit: "No limit",
        table: {
          connection: "Connection",
          serviceSent: "Service sent",
          freeTier: "Free tier",
          limit: "Monthly limit",
          billable: "Billable",
          cost: "Estimated cost",
          status: "Status",
          actions: "Actions"
        },
        status: {
          active: "Active",
          blocked: "Blocked",
          released: "Released (month)"
        },
        actions: {
          config: "Configure limit and prices",
          block: "Block sending",
          unblock: "Unblock sending"
        },
        confirmBlockTitle: "Block sending",
        confirmBlockMessage:
          "This will prevent new support messages from this connection until you unblock it. Confirm?",
        config: {
          title: "Cost settings",
          hint:
            "Set the monthly service message limit, the free tier (Meta: 1,000/month per number) and the price per category to estimate cost. Leave the limit blank for no limit.",
          monthlyLimit: "Monthly message limit (service)",
          monthlyLimitHint:
            "Blank = no limit. When reached, new support messages are blocked until the month rolls over or you unblock.",
          freeTier: "Monthly free tier (service)",
          freeTierHint: "Meta default: 1,000 per number per month.",
          priceService: "Price per service message (R$)",
          priceMarketing: "Price per marketing message (R$)",
          priceUtility: "Price per utility message (R$)",
          priceAuthentication: "Price per authentication message (R$)",
          cancel: "Cancel",
          save: "Save"
        },
        toasts: {
          configSaved: "Settings saved.",
          blocked: "Sending blocked.",
          unblocked: "Sending released."
        }
      },
      visits: {
        title: "Store visits",
        date: "Day",
        seller: "Salesperson",
        allSellers: "All salespeople",
        scaleTitle: "Today's rotation",
        scaleHint: "Mark who is in the store. Turns rotate among those present; preferred clients don't use a turn.",
        nextTurn: "Next in turn",
        present: "In the store",
        absent: "Out of the store",
        noWhatsapp: "No WhatsApp registered: won't receive the notice",
        noSellers: "No user marked as salesperson (Users > Salesperson).",
        formTitle: "Register visit",
        fields: {
          numero: "Client WhatsApp",
          nome: "Name",
          documento: "Tax ID (optional)",
          pipeline: "Pipeline",
          interest: "Interest",
          interestPlaceholder: "Model / what they want",
          notes: "Notes"
        },
        ownerOf: "Client in {{name}}'s portfolio",
        knownNoOwner: "Known client, no salesperson in portfolio",
        previousVisits: "{{n}} previous visit(s)",
        rotation: "Rotation",
        preferred: "Preferred",
        nobodyPresent: "Nobody present in the rotation",
        submit: "Register and notify salesperson",
        listTitle: "Visits of the day ({{n}})",
        cols: {
          time: "Time",
          client: "Client",
          seller: "Salesperson",
          distribution: "Assignment",
          interest: "Interest",
          deal: "Deal",
          status: "Status"
        },
        ownerKeptShort: "{{name}}'s portfolio",
        status: {
          open: "Open",
          won: "Sold",
          lost: "Lost"
        },
        markWon: "Sold",
        markLost: "Lost",
        empty: "No visits on this day.",
        toasts: {
          sent: "Visit registered. {{name}} was notified on WhatsApp.",
          noNotice: "Visit registered for {{name}}, but the notice failed: {{error}}",
          ownerKept: "The client stays in {{owner}}'s portfolio.",
          won: "Visit marked as sold. The message flow was stopped.",
          lost: "Visit marked as lost. The message flow was stopped."
        }
      },
      wallet: {
        title: "Client portfolio",
        search: "Search name, phone or tax ID",
        cardNums: "{{clients}} clients · {{visits}} visits/30d · {{won}} sales/30d",
        withoutOwner: "No owner",
        withoutOwnerNums: "{{n}} visiting client(s) without owner",
        selected: "{{n}} selected",
        transferTo: "Transfer to",
        transfer: "Transfer",
        transferred: "{{n}} client(s) transferred.",
        cols: {
          client: "Client",
          owner: "Salesperson",
          since: "In portfolio since",
          lastVisit: "Last visit",
          lastMessage: "Last conversation",
          deals: "Open deals",
          flows: "Active flows"
        },
        visitsCount: "{{n}} visits",
        today: "today",
        yesterday: "yesterday",
        daysAgo: "{{n}} days ago",
        openChat: "Open conversation",
        empty: "No clients in the portfolio.",
        more: "Load more"
      },
      deliveryReports: {
        title: "Delivery reports",
        adminOnly: "Only administrators can see delivery reports.",
        export: "Export Excel",
        from: "From",
        to: "To",
        lastDays: "Last {{n}} days",
        connection: "Connection",
        allConnections: "All connections",
        template: "Template",
        allTemplates: "All templates",
        definitions: "Read = the customer opened the message. Delivered = it reached the phone but was not read yet. Sent = it left the connection without delivery confirmation. Failed = it did not arrive. Rates are based on attempted messages (sent + delivered + read + failed).",
        tabs: {
          overview: "Overview",
          items: "By send",
          failures: "Failures",
          compare: "Connections and templates",
          timing: "Best time",
          engagement: "Replies and clicks"
        },
        source: {
          campaign: "Campaign",
          content: "Content",
          flow: "Flow"
        },
        sourcePlural: {
          campaign: "Campaigns",
          content: "Contents",
          flow: "Flows"
        },
        status: {
          read: "Read",
          delivered: "Delivered only",
          sent: "Sent only",
          failed: "Failed",
          pending: "Pending",
          skipped: "Not sent"
        },
        kpi: {
          attempted: "Attempted",
          attemptedSub: "Sent + delivered + read + failed",
          readOfDelivered: "{{v}} of delivered",
          deliveredSub: "{{v}} reached the phone",
          sentSub: "No delivery confirmation",
          untracked: "{{n}} untracked (old sends)",
          skippedSub: "Opt-out, limit or cancellation",
          reached: "Reached"
        },
        timing: "Timing",
        avgToDeliver: "Average time to deliver",
        avgToRead: "Average time to read",
        replyRate: "Reply rate",
        bySource: "By source",
        readShort: "read",
        daily: "Day by day",
        itemsHint: "Click a send to see each recipient and the message status.",
        columns: {
          item: "Send",
          lastAt: "Last sent",
          distribution: "Distribution",
          attempted: "Attempted",
          deliveredRate: "% delivered",
          readRate: "% read",
          failedRate: "% failed",
          replied: "Replied",
          clicked: "Clicked",
          replyRate: "% replied",
          clickRate: "% clicked",
          reason: "Reason",
          whatToDo: "What to do",
          count: "Qty.",
          share: "% of failures",
          items: "Affected sends",
          contact: "Contact",
          deliveredOk: "Delivered",
          lastReason: "Last reason",
          byConnection: "Connection",
          byTemplate: "Template",
          avgToRead: "Avg. to read",
          sentAt: "Sent at",
          status: "Status",
          deliveredAt: "Delivered at",
          readAt: "Read at",
          engagement: "Interaction"
        },
        reasons: "Failure reasons",
        noFailures: "No failures in the period.",
        failingNumbers: "Numbers that fail repeatedly",
        failingNumbersHint: "Numbers with 2 or more failures in the period. Review or remove them from lists.",
        noFailingNumbers: "No numbers with repeated failures.",
        skippedReasons: "Not sent (reasons)",
        noSkipped: "No message was skipped.",
        byConnection: "By connection",
        byTemplate: "By template",
        official: "Official API",
        qrcode: "QR Code",
        heatTitle: "Read rate by weekday and send time",
        heatHint: "The darker the cell, the higher the read rate of sends made on that day and hour (Brasília time).",
        heatCell: "{{attempted}} attempted · {{read}} read · {{rate}}",
        heatEmpty: "No sends",
        weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        timeToRead: "Time between send and read",
        engagementHint: "Reply = the customer sent any message to the same connection within {{h}}h after the send. Click = the customer tapped a button or replied quoting the message.",
        emptyPeriod: "No sends for the chosen period and filters.",
        all: "All",
        untrackedShort: "untracked",
        clicked: "clicked",
        replied: "replied",
        empty: "No recipients with this status.",
        more: "Load more",
        recipientsCount: "{{n}} recipients",
        close: "Close"
      },
      contents: {
        title: "Contents",
        intro: "Messages scheduled by category (offers, recalls, events...). Customers leave a category by replying STOP, and the frequency limit protects them from too many messages.",
        filterAll: "All",
        empty: "No content registered.",
        confirmDelete: "Delete this content and its delivery history?",
        scheduleOnce: "Once on {{date}} at {{time}}",
        scheduleWeekly: "Every week ({{days}}) at {{time}}",
        scheduleMonthly: "Every month on day {{day}} at {{time}}",
        until: "until {{date}}",
        audienceAll: "All contacts",
        audienceTags: "Tags",
        audienceDeal: "Pipeline",
        audienceRecord: "Record",
        audienceExcept: "except",
        resultsLine: "{{sent}} sent · {{read}} read",
        resultsTooltip: "Delivered: {{delivered}} · Failed: {{failed}} · Skipped (opted out): {{skippedOptOut}} · Skipped (limit): {{skippedLimit}}",
        queued: "{{n}} queued",
        optOutsLine: "{{n}} opted out",
        columns: {
          name: "Name",
          channel: "Channel",
          audience: "Audience",
          schedule: "Schedule",
          nextRun: "Next send",
          status: "Status",
          results: "Results",
          actions: "Actions"
        },
        channel: {
          official: "Official template",
          baileys: "Text (regular connection)"
        },
        status: {
          draft: "Draft",
          active: "Active",
          paused: "Paused",
          finished: "Finished"
        },
        buttons: {
          new: "New content",
          settings: "Sending rules",
          details: "Results",
          activate: "Activate",
          pause: "Pause",
          edit: "Edit",
          delete: "Delete"
        },
        toasts: {
          saved: "Content saved.",
          activated: "Content activated.",
          paused: "Content paused.",
          deleted: "Content deleted.",
          testSent: "Test sent.",
          settingsSaved: "Rules saved."
        },
        modal: {
          newTitle: "New content",
          editTitle: "Edit content",
          name: "Name",
          category: "Category",
          message: "Message",
          channelOfficial: "Official template",
          channelBaileys: "Text (regular connection)",
          channelOfficialHint: "Recommended: delivered even without a recent conversation. Requires a template approved by Meta.",
          channelBaileysHint: "Free text through the regular (QR Code) connection. Use sparingly: bulk sending through a regular connection increases the risk of the number being banned.",
          connection: "Connection",
          template: "Template",
          templateMissing: "Current template \"{{name}}\" not found among the connection's approved templates.",
          variable: "Variable",
          text: "Text",
          variablesHint: "Variables: {nome}, {primeiro_nome}, {numero}, {email}.",
          audience: "Audience",
          allContacts: "All contacts with WhatsApp",
          tags: "With any of the tags",
          excludeTags: "Except those with the tags",
          pipeline: "With a deal in the pipeline",
          noFilter: "No filter",
          stages: "Stages (empty = all)",
          dealStatus: "Deal status",
          dealStatus_open: "Open",
          dealStatus_won: "Won",
          dealStatus_lost: "Lost",
          dealStatus_any: "Any",
          recordKind: "System record (kind)",
          recordKindHint: "e.g.: veiculo, os, cota, locacao",
          recordSource: "Source",
          anySource: "Any source",
          recordStatuses: "Statuses (comma separated)",
          recordDays: "In the last (days)",
          calcAudience: "Calculate audience",
          contacts: "contacts",
          audienceHint: "Filters are combined (AND). Contacts who left the category or reached the frequency limit are skipped at send time.",
          schedule: "Schedule",
          repeat: "Repeat",
          mode_once: "Once",
          mode_weekly: "Weekly",
          mode_monthly: "Monthly",
          date: "Date",
          startDate: "Starting on",
          time: "Time",
          dayOfMonth: "Day of month",
          endDate: "Until (optional)",
          scheduleHint: "Brasília time. Sends outside the allowed hours in the sending rules wait for the next allowed time.",
          test: "Test send",
          testNumber: "Number (with area code)",
          sendTest: "Send test",
          testHint: "Saves your changes and sends now to the given number (ignores limits, opt-out and hours). Not counted in the results."
        },
        settings: {
          title: "Content sending rules",
          categories: "Categories",
          categoriesHint: "Customers leave one category at a time. Limit: at most N sends of the category per contact every X days (empty = no limit).",
          category: "Category",
          limit: "Limit per contact",
          active: "Active",
          per: "every",
          days: "days",
          addCategory: "Add category",
          newName: "New category name",
          globalLimit: "Overall cap per contact:",
          globalLimitHint: "Sum of all categories. Empty = no cap.",
          optOut: "Opt-out",
          keywords: "Opt-out words",
          keywordsHint: "Comma separated. They only count as the whole message and if the customer received content in the last 30 days.",
          reply: "Confirmation sent to the customer",
          replyHint: "{categoria} becomes the category name. Empty = no reply.",
          sending: "Sending",
          perMinute: "messages per minute (per company)",
          windowEnabled: "Respect sending hours",
          windowHint: "Brasília time. Outside these hours, sends wait for the next allowed time."
        },
        deliveries: {
          title: "Results: {{name}}",
          stats: {
            sent: "Sent",
            delivered: "Delivered",
            read: "Read",
            queued: "Queued",
            failed: "Failed",
            skippedOptOut: "Skipped (opted out)",
            skippedLimit: "Skipped (limit)",
            optOuts: "Left the category"
          },
          statsHint: "Delivered and read depend on WhatsApp confirmations. Test sends are not counted.",
          contact: "Contact",
          occurrence: "Occurrence",
          status: "Status",
          sentAt: "Date",
          detail: "Detail",
          test: "Test",
          status_pending: "Queued",
          status_sending: "Sending",
          status_sent: "Sent",
          status_failed: "Failed",
          status_skipped_optout: "Left the category",
          status_skipped_limit: "Limit",
          status_skipped_invalid: "Invalid",
          empty: "No sends yet.",
          more: "Load more",
          close: "Close"
        },
        preferences: {
          title: "Contents received",
          hint: "Off = does not receive contents from this category.",
          on: "Receives",
          off: "Does not receive",
          source_keyword: "Left by replying STOP",
          source_user: "Turned off by an agent",
          source_api: "Turned off by a system"
        }
      },
      crmSources: {
        title: "CRM data sources",
        new: "New source",
        edit: "Edit source",
        adminOnly: "Only administrators manage data sources.",
        hint: "Systems that send data to the CRM through your internal API (Bravos, Newcon, rental or any other). Each source has its own token; the token is shown only once, when generated.",
        fields: {
          key: "Key",
          keyHint: "Lowercase letters, numbers, _ or - (e.g. insurance). Cannot change later.",
          name: "Name",
          description: "Description"
        },
        cols: {
          source: "Source",
          key: "Key",
          token: "Token",
          records: "Records",
          lastSeen: "Last contact",
          lastRecord: "Last record",
          lastEvent: "Last event",
          active: "Active",
          actions: "Actions"
        },
        token: {
          title: "Token for {{name}}",
          once: "Copy it now: for security this token will not be shown again. If lost, generate another (the previous one stops working).",
          test: "Test the connection:",
          done: "I copied it",
          none: "No token",
          created: "Created at"
        },
        actions: {
          generate: "Generate token",
          rotate: "Rotate token",
          revoke: "Revoke token (the source stops sending)",
          revokeShort: "Revoke",
          delete: "Delete source",
          disableToDelete: "Disable the source to delete it"
        },
        confirm: {
          generate: "Generate this source's token?",
          rotate: "Generate a new token? The current token stops working immediately and your API must be updated.",
          revoke: "Revoke the token? The source will not be able to send data until a new one is generated.",
          delete: "Delete the source and its {{count}} records? This cannot be undone."
        },
        toasts: {
          saved: "Source saved.",
          revoked: "Token revoked.",
          deleted: "Source deleted.",
          copied: "Copied."
        },
        copy: "Copy",
        howTo: "How to send",
        howToHint: "Always send the full record (omitted fields are cleared). \"evento\" is optional and fires the flows with that code, once per record. Details in the integration document."
      },
      crmRecords: {
        title: "Systems",
        document: "Tax ID (CPF/CNPJ)",
        noDocument: "not provided",
        editDocument: "Set CPF/CNPJ",
        save: "Save",
        cancel: "Cancel",
        empty: "No system records for this customer.",
        showAll: "Show all ({{count}})",
        showLess: "Show less",
        details: "Details",
        openInSystem: "Open in system",
        docSaved: "CPF/CNPJ saved.",
        docSavedLinked: "CPF/CNPJ saved; {{count}} record(s) linked to the contact.",
        kinds: {
          veiculo: "Vehicles",
          venda: "Sales",
          os: "Service orders",
          cota: "Consortium quotas",
          locacao: "Rentals"
        }
      },
      metrics: {
        title: "CRM metrics",
        refresh: "Refresh",
        export: "Export Excel",
        tabs: {
          funnels: "Pipelines",
          flows: "Flows"
        },
        units: {
          days: "days"
        },
        presets: {
          thisMonth: "This month",
          lastMonth: "Last month",
          last30: "Last 30 days",
          last90: "Last 90 days",
          thisYear: "This year",
          custom: "Custom"
        },
        filters: {
          period: "Period",
          from: "From",
          to: "To",
          pipeline: "Pipeline",
          allPipelines: "All pipelines",
          activity: "Activity",
          cohort: "Cohort",
          modeHelp: "Activity: what happened in the period (wins and losses closed in the period, stage entries). Cohort: only deals CREATED in the period and how far they got today.",
          stuck: "Stuck for",
          stuckDays: "{{days}}+ days"
        },
        crm: {
          tiles: {
            created: "New deals",
            cohortCreated: "Cohort deals",
            won: "Won",
            lost: "Lost",
            winRate: "Win rate",
            avgTicket: "Average ticket",
            cycle: "Cycle to win",
            openNow: "Open today",
            stuck: "Stuck {{days}}+ days"
          },
          help: {
            winRate: "Won ÷ (won + lost).",
            cycle: "Average time from deal creation to win.",
            openNow: "Today's status, regardless of the period."
          },
          funnel: {
            title: "Funnel by stage",
            overall: "Overall conversion",
            activityHint: "Entered = deals that entered the stage in the period. Advanced = of those, how many reached a later stage (or won) until today.",
            cohortHint: "Reached = cohort deals that reached the stage or a later one. Advanced = reached the next one."
          },
          pipelines: {
            title: "By pipeline",
            hint: "Pick a pipeline (click the row or use the filter) to see conversion by stage."
          },
          users: {
            title: "By owner"
          },
          sources: {
            title: "By source"
          },
          lost: {
            title: "Lost reasons",
            empty: "No losses in the period.",
            noReason: "No reason"
          },
          stuck: {
            title: "Deals stuck for {{days}}+ days",
            hint: "Open without changing stage. Click to open the deal.",
            limited: "Showing the {{shown}} oldest of {{total}}. The Excel file has every deal in the filter.",
            empty: "No stuck deals."
          },
          cols: {
            stage: "Stage",
            entered: "Entered",
            reached: "Reached",
            advanced: "Advanced",
            conversion: "Conversion",
            avgDays: "Average time",
            openNow: "Open now",
            openValue: "Open value",
            stuck: "Stuck {{days}}+ d",
            pipeline: "Pipeline",
            created: "New",
            won: "Won",
            lost: "Lost",
            winRate: "Win rate",
            wonValue: "Won value",
            user: "Owner",
            open: "Open",
            source: "Source",
            deal: "Deal",
            value: "Value",
            daysInStage: "In stage"
          },
          noOwner: "No owner",
          empty: "No data in the period."
        },
        flows: {
          tiles: {
            started: "Runs started",
            completed: "Completed",
            failed: "Failed",
            ofFinished: "of finished",
            inProgress: "In progress",
            messages: "Messages sent",
            delivered: "Delivered",
            read: "Read",
            responseRate: "Response rate",
            failedMessages: "Failed messages"
          },
          help: {
            delivered: "Includes read ones. Status reported by Meta."
          },
          table: {
            title: "By flow",
            hint: "Runs started in the period (tests excluded). Click to see metrics by block."
          },
          cols: {
            flow: "Flow",
            started: "Started",
            completed: "Completed",
            inProgress: "In progress",
            failed: "Failed",
            messages: "Messages",
            delivered: "Delivered",
            read: "Read",
            answers: "Answers",
            responseTime: "Response time",
            error: "Error",
            count: "Times",
            flows: "Flows"
          },
          answersTooltip: "{{answered}} answered out of {{asked}} questions; {{timeout}} without reply in time",
          errors: {
            title: "Most common errors",
            hint: "Final failures (after retries).",
            empty: "No errors in the period."
          },
          empty: "No active or executed flow in the period."
        },
        flow: {
          hint: "Numbers for the published version, runs started in the period (tests excluded).",
          noGraph: "Flow without published blocks.",
          selectHint: "Click a block to see details.",
          reached: "Passed",
          errors: "With error",
          waitingNow: "Waiting now",
          outputs: "Outputs taken",
          delivery: "Delivery",
          sent: "Sent",
          delivered: "Delivered",
          read: "Read",
          failed: "Failed",
          topErrors: "Most common errors",
          questionStats: "{{asked}} sent · {{answered}} answered ({{rate}}) · {{timeout}} without reply in time · {{waiting}} waiting",
          avgResponse: "Average time",
          medianResponse: "Median",
          sharesHint: "% of answered."
        },
        node: {
          reached: "Runs that passed through this block",
          reachedShort: "{{count}} passed",
          errors: "Runs with a final error in this block",
          errorsShort: "{{count}} error(s)",
          waiting: "Runs waiting in this block now",
          waitingShort: "{{count}} waiting",
          delivery: "Messages read (Meta status)",
          readShort: "{{rate}}% read"
        }
      },
      flows: {
        title: "Automation flows",
        hint: "Build automatic journeys (after-sales, sales, consortium, parts...) by connecting blocks. Only the PUBLISHED version runs; the draft can be tested first.",
        new: "New flow",
        confirmDelete: "Delete flow",
        confirmDeleteText: "Runs and history of this flow will also be deleted. This cannot be undone.",
        publishFirst: "Publish the flow before activating it",
        pauseToDelete: "Pause the flow to delete it",
        fields: {
          name: "Name",
          description: "Description",
          trigger: "Trigger",
          version: "Version",
          runs: "Runs",
          active: "Active",
          actions: "Actions"
        },
        buttons: {
          cancel: "Cancel",
          close: "Close",
          create: "Create",
          save: "Save",
          publish: "Publish",
          test: "Test",
          settings: "Settings"
        },
        status: {
          active: "Active",
          paused: "Paused",
          published: "published",
          neverPublished: "Never published",
          draftChanges: "Draft has unpublished changes",
          unsaved: "Unsaved changes"
        },
        toasts: {
          saved: "Flow saved.",
          published: "Version {{version}} published.",
          activated: "Flow activated.",
          paused: "Flow paused.",
          deleted: "Flow deleted.",
          invalid: "Fix the highlighted issues before publishing or testing.",
          testStarted: "Test started. Follow the run below.",
          runCancelled: "Run cancelled.",
          manualStarted: "Flow \"{{name}}\" started for this contact.",
          manualSkipped: "This contact is already in this flow."
        },
        editor: {
          tabEditor: "Editor",
          tabRuns: "Runs",
          tabMetrics: "Metrics",
          paletteHint: "Click or drag a block onto the canvas. Connect outputs (bottom) to the input (top) of the next block. With a block selected, clicking adds the new one below it, already connected. To remove a connection, click it and press Delete.",
          oneTrigger: "A flow can only have one trigger.",
          emptyTitle: "Start by choosing a trigger",
          emptyHint: "The trigger starts the flow: a system event, a pipeline change, an incoming message or a manual start.",
          issuesTitle: "Issues to fix:",
          readOnly: "Read-only: only administrators edit flows.",
          unsaved: "There are unsaved changes. Leave anyway?"
        },
        categories: {
          trigger: "Triggers",
          logic: "Time and conditions",
          whatsapp: "WhatsApp",
          crm: "CRM",
          integration: "Integration",
          ai: "Artificial intelligence"
        },
        nodes: {
          ai_classify: {
            title: "AI: classify reply",
            description: "The AI reads the customer's reply and picks one of the categories. Each category becomes an output."
          },
          ai_generate: {
            title: "AI: write message",
            description: "The AI writes a personalized message from the instructions and the conversation. It can send it right away or just store it in a variable."
          },
          ai_extract: {
            title: "AI: extract data",
            description: "The AI reads the conversation and pulls out information (model of interest, trade-in car, timeframe...) into variables and the deal."
          },
          ai_agent: {
            title: "AI: agent conversation",
            description: "Hands the conversation to an AI agent with a goal. Continues through \"goal reached\", \"transferred\" or \"no reply\"."
          },
          consult: {
            title: "Query system",
            description: "Looks up a customer record from the systems (service order, sale, quota, rental...) and goes \"found\" or \"not found\"."
          },
          trigger_api: {
            title: "System event",
            description: "Starts when your system reports an event via API (e.g. work order closed, vehicle delivered)."
          },
          trigger_deal: {
            title: "Pipeline change",
            description: "Starts when a deal is created, changes stage, is won or lost."
          },
          trigger_message: {
            title: "Message received",
            description: "Starts when the customer sends a message with certain words."
          },
          trigger_manual: {
            title: "Manual start",
            description: "Started by an agent from the contact panel (Deals › Start flow)."
          },
          wait: {
            title: "Wait",
            description: "Waits some time before continuing (from now or from the event date)."
          },
          wait_reply: {
            title: "Wait for reply",
            description: "Waits for the customer to reply, with a deadline."
          },
          condition: {
            title: "Condition",
            description: "Goes \"yes\" or \"no\" according to rules (reply, event data, deal...)."
          },
          split: {
            title: "A/B split",
            description: "Splits customers into two paths by percentage."
          },
          send_template: {
            title: "Send template",
            description: "Sends an approved Meta template (works outside the 24h window)."
          },
          send_text: {
            title: "Send text",
            description: "Sends free text (only if the customer wrote in the last 24h)."
          },
          ask: {
            title: "Question with buttons",
            description: "Sends a question and follows one path per answer."
          },
          notify: {
            title: "Notify staff",
            description: "Sends an internal WhatsApp message (e.g. to quality)."
          },
          transfer: {
            title: "Transfer conversation",
            description: "Hands the conversation to the seller rotation or to a queue."
          },
          deal_create: {
            title: "Create deal",
            description: "Creates a deal in the chosen pipeline."
          },
          deal_move: {
            title: "Move deal",
            description: "Moves the customer's deal to another stage (can be another pipeline)."
          },
          deal_assign: {
            title: "Assign owner",
            description: "Sets the owner of the customer's deal."
          },
          tag: {
            title: "Apply tag",
            description: "Adds a tag to the contact."
          },
          http: {
            title: "Call API",
            description: "Makes an HTTP request to another system and uses the response."
          },
          webhook: {
            title: "Fire webhook",
            description: "Sends a flow.* event to the webhooks registered in Integrations."
          }
        },
        outputs: {
          found: "found",
          not_found: "not found",
          next: "next",
          fail: "failed",
          reply: "replied",
          timeout: "no reply",
          yes: "yes",
          no: "no",
          a: "A",
          b: "B",
          ok: "ok",
          other: "other reply",
          goal: "goal reached",
          transferred: "transferred"
        },
        units: {
          minutes: "minutes",
          hours: "hours",
          days: "days"
        },
        dealOn: {
          created: "Deal created",
          stage_changed: "Stage changed",
          won: "Deal won",
          lost: "Deal lost"
        },
        ops: {
          equals: "equals",
          not_equals: "not equal to",
          contains: "contains",
          not_contains: "does not contain",
          gt: "greater than",
          lt: "less than",
          exists: "is filled",
          not_exists: "is empty",
          in: "is one of (comma separated)"
        },
        days: {
          "0": "Sunday",
          "1": "Monday",
          "2": "Tuesday",
          "3": "Wednesday",
          "4": "Thursday",
          "5": "Friday",
          "6": "Saturday"
        },
        summary: {
          configure: "Click to configure",
          anyMessage: "Any message",
          manual: "Started by an agent",
          afterEvent: "after the event",
          upTo: "Up to",
          quality: "Connection quality number",
          rodizio: "Portfolio owner or rotation",
          owner: "Client's salesperson"
        },
        config: {
          consultSource: "Source",
          anySource: "Any source",
          consultKind: "Record type",
          consultKindHint: "As your API sends it in \"tipo\" (e.g. os, venda, cota, locacao).",
          consultStatuses: "Status (optional)",
          consultStatusesHint: "Comma separated (e.g. Open, In progress). Empty = any status.",
          consultDays: "Only from the last N days (optional)",
          consultDaysHint: "By the record date. Empty = any date.",
          consultRules: "Rules on fields (optional)",
          consultRuleFieldHint: "Record field name (e.g. Placa, Modelo, km).",
          consultHint: "Uses the most recent matching record. In the next blocks: {sistema.ID.titulo}, {sistema.ID.status}, {sistema.ID.Placa}, {sistema.ID.quantidade}.",
          selectHint: "Select a block to configure it.",
          blockName: "Block name (optional)",
          variables: "Variables",
          unit: "Unit",
          eventKey: "Event code",
          eventKeyHint: "Lowercase letters, numbers, _ . - (e.g. os_encerrada). Your system sends this code in \"evento\".",
          formEvents: "Forms (one click fills the event):",
          pipeline: "Pipeline",
          dealOn: "When",
          stageOptional: "Stage (optional)",
          anyStage: "Any stage",
          stage: "Stage",
          connection: "Connection",
          anyConnection: "Any connection",
          match: "Start when",
          matchKeywords: "Message contains keywords",
          matchAny: "Any message",
          keywords: "Keywords",
          keywordsHint: "Comma separated. Case and accent insensitive.",
          matchAnyWarning: "Warning: any customer message will start the flow (once per customer while it runs).",
          manualHint: "No settings. When active, the flow shows in the contact panel (Deals › Start flow).",
          waitFor: "Wait",
          countFrom: "Count from",
          fromNow: "Now (when reaching this block)",
          fromEvent: "Event date (dataEvento)",
          timeout: "Deadline",
          templateCurrent: "Current template",
          waitReplyHint: "If the customer replies, goes \"replied\" and the reply is in {resposta}. The AI does not answer that message.",
          matchRules: "Rules",
          matchAll: "All rules",
          matchOne: "At least one",
          ruleField: "Field",
          ruleFieldHint: "E.g. resposta, loja, evento.modelo, negocio.valor, api.BLOCK_ID.status",
          ruleOp: "Operator",
          ruleValue: "Value",
          removeRule: "Remove rule",
          addRule: "Add rule",
          percentA: "% of customers on path A",
          template: "Template",
          templateSelect: "Select the template",
          templateNotFound: "not found on connection",
          noTemplates: "No approved template found on the official connection.",
          variable: "Variable",
          templateHint: "Use variables in braces as parameters, e.g. {primeiro_nome}.",
          message: "Message",
          textWindowWarning: "Free text is only delivered if the customer wrote in the last 24h (Meta rule). Otherwise it goes \"failed\".",
          askMode: "Question type",
          askModeTemplate: "Template with buttons (recommended)",
          askModeText: "Text with options (24h window)",
          question: "Question",
          options: "Answers (one output each)",
          option: "Option",
          addOption: "Add option",
          askHint: "Each button becomes an output. \"other reply\" gets what doesn't match (if not connected, the message goes to the AI/agent). \"no reply\" continues after the deadline.",
          notifyTarget: "Send to",
          notifyQuality: "Quality number (set on the connection)",
          notifyNumber: "Another number",
          number: "Number",
          notifyHint: "Sent from the official number with the aviso_interno template. Use variables: {nome}, {numero}, {resposta}, {referencia}...",
          transferTo: "Transfer to",
          transferRodizio: "Salesperson: portfolio owner or rotation",
          transferQueue: "Queue",
          queue: "Queue",
          reason: "Reason (shown to the seller)",
          dealTitle: "Deal title",
          dealValue: "Value",
          owner: "Owner",
          noOwner: "No owner",
          lostReason: "Lost reason",
          dealMoveHint: "Moves this flow's deal; if none, the customer's most recent open deal in the chosen stage's pipeline. Without a deal, goes \"failed\".",
          tag: "Tag",
          method: "Method",
          headers: "Headers",
          headerName: "Name",
          headerValue: "Value",
          addHeader: "Add header",
          body: "Body (JSON)",
          httpHint: "The response is available as {api.ID.field} and {api.ID.status} in the next blocks.",
          webhookEvent: "Event name",
          webhookHint: "Sent as flow.<name> to webhooks with the \"Flows (flow.*)\" event checked.",
          aiAgent: "AI agent (key, model and tone)",
          aiInactive: "inactive",
          aiNoAgents: "No AI agent registered. Create one in AI Agents.",
          aiInput: "What the AI reads",
          aiInputReply: "Customer's last reply",
          aiInputConversation: "Recent conversation (up to 20 messages)",
          aiInputCustom: "Custom text",
          aiText: "Text (accepts variables)",
          aiCategories: "Categories (one output each)",
          aiCategory: "Category",
          aiCategoryDescription: "When to use (optional)",
          aiAddCategory: "Add category",
          aiInstructions: "Extra instructions (optional)",
          aiClassifyHint: "Anything that doesn't fit goes to \"other reply\"; AI errors go to \"failed\". The result is stored in {ia.ID.categoria}.",
          aiGeneratePlaceholder: "E.g.: Write a short message inviting {primeiro_nome} to test-drive the model they asked about, in a friendly tone.",
          aiMaxChars: "Maximum length (characters)",
          aiGenerateSend: "After writing",
          aiGenerateVar: "Only store in the variable",
          aiGenerateSendNow: "Send to the customer",
          aiGenerateHint: "The text is stored in {ia.ID.texto} for the next blocks.",
          aiTargetNone: "Variable only",
          aiTargetTitle: "Deal title",
          aiTargetValue: "Deal value",
          aiTargetField: "Field",
          aiFields: "Data to extract",
          aiFieldKey: "Key",
          aiFieldType: "Type",
          aiType_text: "Text",
          aiType_number: "Number",
          aiType_boolean: "Yes/no",
          aiFieldDescription: "What it is (helps the AI)",
          aiFieldTarget: "Save to",
          aiRemoveField: "Remove",
          aiAddField: "Add data",
          aiExtractHint: "Each item is stored in {ia.ID.chave}. Anything not found stays empty and does not change the deal.",
          aiGoal: "Goal",
          aiGoalPlaceholder: "E.g.: Find out the model of interest and schedule a store visit.",
          aiAgentTimeout: "No-reply deadline",
          aiAgentHint: "The agent replies when the customer writes. Goal reached: continues through \"goal reached\". Transferred to a human: continues through \"transferred\". The summary is stored in {ia.ID.resumo}.",
          deleteBlock: "Delete block",
          notifyOwner: "Client's portfolio salesperson",
          notifyQualityHint: "Sent from the official number with the aviso_qualidade template (client, WhatsApp, answer and reference)."
        },
        settings: {
          title: "Flow settings",
          connection: "Sending connection",
          connectionAuto: "Automatic (company official)",
          official: "official",
          connectionHint: "Templates and messages go out through this connection. The editor loads templates from it.",
          windowEnabled: "Respect sending hours",
          windowHint: "Customer messages outside these hours wait for the next allowed time (Brasília time). Internal notices and CRM actions do not wait.",
          until: "to",
          noSend: "No sending",
          stopTitle: "Stop the flow automatically",
          stopHint: "Stops messages to the client when they buy or give up. A run linked to a deal stops only for that deal.",
          stopDealWon: "When the deal is won",
          stopDealLost: "When the deal is lost",
          stopEvents: "When one of these events arrives (comma separated)"
        },
        test: {
          title: "Test flow (draft)",
          hint: "Runs the current draft for the given number. Actions are real: messages reach that number, deals are created with \"[Teste]\" in the title and internal notices go to the same number. Waits become up to 1 minute and reply deadlines up to 2 minutes.",
          number: "Test number (with area code)",
          variables: "Event data",
          variablesHint: "Available as {evento.field}. \"nome\" becomes the contact name if the number does not exist yet.",
          varName: "Field",
          varValue: "Value",
          addVariable: "Add field",
          start: "Start test"
        },
        runs: {
          status: {
            running: "Running",
            waiting: "Waiting",
            completed: "Completed",
            failed: "Failed",
            cancelled: "Cancelled"
          },
          inProgress: "In progress",
          detail: "Run",
          test: "Test",
          contact: "Contact",
          reference: "Reference",
          statusLabel: "Status",
          started: "Started",
          finished: "Finished",
          error: "Error",
          next: "Scheduled next steps",
          timeline: "Timeline",
          cancel: "Cancel run",
          filterStatus: "Status",
          all: "All",
          showTests: "Show tests",
          refresh: "Refresh",
          total: "runs",
          empty: "No runs yet.",
          prev: "Previous",
          nextPage: "Next"
        },
        contact: {
          start: "Start flow"
        }
      },
      crm: {
        title: "Pipelines (CRM)",
        sources: {
          manual: "Manual",
          conversa: "Conversation",
          campanha: "Campaign",
          ia: "AI",
          anuncio: "Ad",
          api: "API",
          indicacao: "Referral",
          loja: "Store"
        },
        stageKinds: {
          open: "In progress",
          won: "Won",
          lost: "Lost"
        },
        status: {
          open: "Open",
          won: "Won",
          lost: "Lost"
        },
        fieldTypes: {
          text: "Text",
          number: "Number",
          date: "Date",
          select: "List"
        },
        common: {
          cancel: "Cancel",
          save: "Save",
          delete: "Delete",
          close: "Close"
        },
        lost: {
          title: "Loss reason",
          reason: "Reason",
          describe: "Describe the reason",
          confirm: "Mark as lost",
          cancelled: "Move cancelled: a loss reason is required."
        },
        events: {
          created: "Deal created in stage {{stage}}",
          stageChanged: "Stage: {{from}} → {{to}}",
          won: "Marked as won",
          lost: "Marked as lost — reason: {{reason}}",
          reopened: "Deal reopened",
          assigned: "Owner: {{user}}",
          unassigned: "Owner removed",
          updated: "Changed: {{fields}}"
        },
        deal: {
          saved: "Deal saved.",
          contactRequired: "Select the contact (customer).",
          stageRequired: "Select the pipeline and stage.",
          deleted: "Deal deleted.",
          editTitle: "Deal",
          addTitle: "New deal",
          tabData: "Details",
          tabHistory: "History",
          pipeline: "Pipeline",
          stage: "Stage",
          contact: "Contact (customer)",
          title: "Title",
          titlePlaceholder: "E.g.: T-Cross Sense new",
          value: "Value (R$)",
          owner: "Owner",
          noOwner: "No owner",
          source: "Source",
          expectedClose: "Expected close",
          lostReason: "Loss reason",
          customFields: "{{pipeline}} fields",
          notes: "Notes",
          addNote: "New note",
          saveNote: "Add note",
          noHistory: "No history yet.",
          openTicket: "Open conversation",
          deleteTitle: "Delete deal",
          deleteMessage: "Are you sure? The deal and its history will be deleted."
        },
        settings: {
          saved: "Pipeline saved.",
          newPipelineName: "New pipeline",
          created: "Pipeline created.",
          deleted: "Pipeline deleted.",
          title: "Configure pipelines",
          inactive: "Inactive",
          addPipeline: "New pipeline",
          pipelineName: "Pipeline name",
          color: "Color",
          active: "Active (shown on the board)",
          stages: "Stages",
          stagesHint: "Stage changes are saved immediately. Every pipeline needs at least one in-progress, one won and one lost stage. Stages with deals cannot be deleted.",
          newStage: "New stage",
          addStage: "Add stage",
          customFields: "Deal extra fields",
          customFieldsHint: "Shown on deals of this pipeline (e.g.: model, plate, credit amount).",
          fieldLabel: "Field name",
          fieldOptions: "Comma-separated options",
          addField: "Add field",
          lostReasons: "Loss reasons",
          lostReasonsHint: "One reason per line. Use \"Other\" to allow free text.",
          deletePipeline: "Delete pipeline",
          savePipeline: "Save pipeline",
          deletePipelineTitle: "Delete pipeline",
          deletePipelineMessage: "Only pipelines without deals can be deleted. To hide it from the board and keep history, deactivate it."
        },
        timeline: {
          title: "Customer timeline",
          empty: "Nothing recorded for this customer yet."
        },
        contact: {
          title: "Deals",
          timeline: "Timeline",
          empty: "No deals for this customer.",
          newDeal: "New deal"
        },
        board: {
          daysInStage: "{{days}} day(s) in this stage",
          search: "Search deal or customer",
          closedDays: "Closed: {{days}} days",
          onlyMine: "My deals",
          newDeal: "New deal",
          settings: "Configure pipelines",
          lastDays: "last {{days}} days",
          emptyStage: "Drag a deal here",
          more: "+{{count}} not shown (use search)"
        }
      },
      integrations: {
        title: "Integrations",
        add: "Add webhook",
        hint:
          "Register webhooks so the system sends events (messages, tickets) to n8n or another system and triggers automations.",
        empty: "No webhooks registered.",
        test: "Send test event",
        statusActive: "Active",
        statusInactive: "Inactive",
        allConnections: "All",
        deliveryOk: "OK",
        deliveryFail: "Failed",
        neverDelivered: "No deliveries yet",
        confirmDeleteTitle: "Delete webhook",
        confirmDeleteMessage:
          "Are you sure? The system will stop sending events to this URL.",
        table: {
          name: "Name",
          url: "URL",
          events: "Events",
          connections: "Connections",
          lastDelivery: "Last delivery",
          active: "Active",
          actions: "Actions"
        },
        modal: {
          addTitle: "Add webhook",
          editTitle: "Edit webhook",
          name: "Name",
          url: "Webhook URL (n8n)",
          secret: "Secret (optional)",
          secretHelper:
            "If set, the body is signed with HMAC-SHA256 in the X-Webhook-Signature header.",
          events: "Events that trigger this webhook",
          checkAll: "Check all",
          uncheckAll: "Uncheck all",
          connections: "Connections that trigger this webhook",
          connectionsHint:
            "None checked = all connections. Check to receive events only from the selected connections.",
          active: "Active",
          cancel: "Cancel",
          saveAdd: "Add",
          saveEdit: "Save"
        },
        eventLabels: {
          messageReceived: "Message received (contact)",
          messageSent: "Message sent (agent, AI or campaign)",
          ticketCreated: "Ticket created",
          ticketUpdated: "Ticket updated (status/queue)",
          ctwaLead: "Ad lead (Click-to-WhatsApp)",
          messageDelivered: "Message delivered to customer",
          messageRead: "Message read by customer",
          messageFailed: "Message failed to send",
          ticketClosed: "Ticket closed",
          leadHandoff: "Lead sent to seller (rotation)",
          dealCreated: "Deal created (CRM)",
          dealStageChanged: "Deal changed stage (CRM)",
          dealWon: "Deal won (CRM)",
          dealLost: "Deal lost (CRM)",
          flowCustom: "Automation flows (flow.*)",
          agentCustom: "AI agent webhook tool (agent.*)"
        },
        toasts: {
          success: "Webhook saved successfully.",
          deleted: "Webhook deleted.",
          tested: "Test event sent."
        }
      },
      whatsappTemplates: {
        title: "WA API",
        connection: "Official connection",
        selectConnection: "Select a connection",
        selectConnectionHint:
          "Select an official connection to list the templates.",
        noOfficialConnections:
          "No official (EvoHub) connection found. Create an Official WhatsApp connection under Connections.",
        empty: "No template found for this connection.",
        createCampaign: "Create campaign",
        table: {
          name: "Name",
          language: "Language",
          category: "Category",
          status: "Status",
          body: "Body",
          variables: "Variables",
          actions: "Actions"
        }
      },
      whatsappModal: {
        title: {
          add: "Add WhatsApp",
          edit: "Edit WhatsApp"
        },
        form: {
          name: "Name",
          default: "Default",
          channel: "Channel",
          channelBaileys: "WhatsApp (unofficial / QR Code)",
          channelOfficial: "Official WhatsApp (EvoHub)",
          channelHelper:
            "Choose the connection type. It can't be changed after creation.",
          channelLockedHelper:
            "The channel can't be changed after the connection is created.",
          evohubSection: "EvoHub configuration (Official WhatsApp)",
          evohubBaseUrl: "EvoHub base URL",
          evohubToken: "Channel token (EvoHub)",
          evohubTokenHelper:
            "Secret channel token generated in the EvoHub panel.",
          evohubPhoneNumberId: "Phone Number ID",
          evohubWabaId: "WABA ID",
          rodizioAgent: "Seller round-robin agent",
          rodizioAgentAuto: "Automatic (first agent with sellers)",
          defaultAgent: "Default AI agent for this connection",
          defaultQueue: "Default queue",
          defaultQueueNone: "None",
          attendantTemplates: "Templates agents can send",
          attendantTemplatesHelper:
            "Shown in the conversation when the 24h window closes. Empty: only administrators can send.",
          attendantTemplatesNone:
            "No approved template can be used in a conversation",
          attendantTemplatesError:
            "Could not load the templates for this connection. The ones already allowed still apply.",
          defaultQueueHelper:
            "Conversations that arrive without a queue go to this queue, so users linked to it can see them. On save, open/pending conversations without a queue on this connection also move to it.",
          defaultQueueMenuHelper:
            "This connection has a queue menu: the menu decides the queue and the default queue is not used. To use it, remove the queues from the menu.",
          defaultAgentNone: "None (queue only)",
          defaultAgentHelper:
            "Acts on first contact and tickets with no AI queue (and no human agent). Lets you have one agent per connection, besides the per-queue agent.",
          rodizioAgentHelper:
            "Fallback: agent whose round-robin config is used when this connection has no own pool below.",
          routingTitle: "Round-robin & alerts (this connection)",
          routingHint:
            "Seller pool, alert connection and quality contact for this connection. Used by campaigns, automations and AI. Takes priority over the agent.",
          sellerName: "Seller",
          sellerNumber: "Number (country+area)",
          sellerAliases: "Aliases (comma)",
          sellerRemove: "Remove",
          sellerAdd: "+ Seller",
          notifyConnection: "Alert connection (seller/quality)",
          notifyConnectionHelper:
            "Connection (ideally a secondary Baileys) used to send alerts, to avoid cost on the official connection.",
          notifyConnectionDefault: "Default (ticket's)",
          qualityNumber: "Quality contact number",
          qualityNumberHelper:
            "Receives the alert when a customer gives a low score (1-4) in automation surveys.",
          evohubWebhookLabel:
            "Webhook URL (register it in the EvoHub panel):",
          evohubWebhookCopied: "Webhook URL copied.",
          copy: "Copy"
        },
        buttons: {
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel"
        },
        success: "WhatsApp saved successfully."
      },
      qrCode: {
        message: "Scan the QR Code to start the session",
        extensionHint: "Authenticate through WhatsApp Web",
        startCapture: "Capture WhatsApp Web session",
        installExtension: "Install Capture Extension"
      },
      passkeyModal: {
        title: "Capture WhatsApp Web Extension",
        instructions:
          "Use the browser extension to capture the authenticated WhatsApp Web session and send it to the server.",
        connectorNotFound:
          "Extension not detected. Install the passkey capture extension and reload the page.",
        connectorReady:
          "Extension detected. Click below to authenticate through WhatsApp Web.",
        startCapture: "Start Capture",
        waitingForCapture: "Waiting for WhatsApp Web session capture…",
        existingSession: "WhatsApp Web already has a session for {{number}}.",
        captureExisting: "Capture this session",
        clearAndContinue: "Clear local session and continue",
        importSent: "Session captured and sent successfully.",
        importError: "Capture failed: {{reason}}.",
        missingToken: "Capture token is missing. Please reload the page.",
        downloadExtension: "Download capture extension",
        installInstructions: "How to install",
        hideInstructions: "Hide instructions",
        instructionsIntro: "Follow the steps below to install the extension:",
        installStep1: "Download the extension ZIP file.",
        installStep2: "Extract the ZIP file to a folder on your computer.",
        installStep3: "Open Google Chrome and go to chrome://extensions/.",
        installStep4:
          "Enable Developer mode using the toggle in the top-right corner.",
        installStep5: 'Click "Load unpacked".',
        installStep6:
          "Select the extracted folder containing the extension files.",
        installStep7: "The extension is now installed and ready to use.",
        installStep8: "Refresh this page with F5 and try to connect again."
      },
      contacts: {
        title: "Contacts",
        toasts: {
          deleted: "Contact successfully deleted!"
        },
        searchPlaceholder: "Search...",
        confirmationModal: {
          deleteTitle: "Delete ",
          importTitlte: "Import Contacts",
          deleteMessage:
            "Are you sure you want to delete this contact? All related interactions will be lost.",
          importMessage: "Do you want to import all contacts from the phone?"
        },
        buttons: {
          import: "Import Contacts",
          add: "Add Contact"
        },
        table: {
          name: "Name",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Actions"
        }
      },
      contactModal: {
        title: {
          add: "Add Contact",
          edit: "Edit Contact"
        },
        form: {
          mainInfo: "Contact Information",
          extraInfo: "Additional Information",
          name: "Name",
          number: "WhatsApp Number",
          email: "Email",
          extraName: "Field Name",
          extraValue: "Value",
          disableBot: "Disable chatbot"
        },
        buttons: {
          addExtraInfo: "Add Information",
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel"
        },
        success: "Contact saved successfully."
      },
      queueModal: {
        title: {
          add: "Add Queue",
          edit: "Edit Queue"
        },
        form: {
          name: "Name",
          color: "Color",
          greetingMessage: "Greeting Message",
          complationMessage: "Completion Message",
          outOfHoursMessage: "Out of Hours Message",
          ratingMessage: "Rating Message",
          transferMessage: "Transfer Message",
          token: "Token"
        },
        toasts: {
          saved: "Queue saved successfully"
        },
        buttons: {
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel",
          attach: "Attach File"
        },
        serviceHours: {
          dayWeek: "Day of the week",
          startTimeA: "Start Time - Shift A",
          endTimeA: "End Time - Shift A",
          startTimeB: "Start Time - Shift B",
          endTimeB: "End Time - Shift B",
          monday: "Monday",
          tuesday: "Tuesday",
          wednesday: "Wednesday",
          thursday: "Thursday",
          friday: "Friday",
          saturday: "Saturday",
          sunday: "Sunday"
        }
      },
      userModal: {
        title: {
          add: "Add User",
          edit: "Edit User"
        },
        listItems: {
          adminProfile: "Administrator",
          userProfile: "User"
        },
        form: {
          name: "Name",
          email: "Email",
          password: "Password",
          profile: "Profile",
          whatsappNumber: "Personal WhatsApp",
          whatsappNumberHint: "Receives client notices from the official number (with country and area code).",
          isSeller: "Salesperson (store rotation and portfolio)",
          isReception: "Reception (registers visits and assigns clients)",
          isSupport: "Support (test drive, visit and appraisal)",
          storeHint: "Salespeople see only their own portfolio. Reception sees all and registers visits.",
          sectors: "Sectors",
          sectorsHint: "Defines the manager's team. Can be empty.",
          noSectors: "No sectors yet"
        },
        buttons: {
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel"
        },
        success: "User saved successfully."
      },
      scheduleModal: {
        title: {
          add: "New Schedule",
          edit: "Edit Schedule"
        },
        form: {
          body: "Message",
          contact: "Contact",
          sendAt: "Scheduled Date",
          sentAt: "Sent Date",
          saveMessage: "Save Message in Ticket"
        },
        buttons: {
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel"
        },
        success: "Schedule saved successfully."
      },
      tagModal: {
        title: {
          add: "New Tag",
          edit: "Edit Tag",
          addKanban: "New Lane",
          editKanban: "Edit Lane"
        },
        form: {
          name: "Name",
          color: "Color",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Add",
          okEdit: "Save",
          cancel: "Cancel"
        },
        success: "Tag saved successfully.",
        successKanban: "Lane saved successfully."
      },
      chat: {
        noTicketMessage: "Select a ticket to start the conversation."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "DRAG AND DROP FILES IN THE FIELD BELOW",
          titleFileList: "List of file(s)"
        }
      },
      todolist: {
        title: "Tasks list",
        form: {
          name: "Task name"
        },
        buttons: {
          add: "Add",
          save: "Save"
        }
      },
      integrationsHub: {
        title: "Integrations",
        adminOnly: "Only administrators can access integrations.",
        intro: "Everything that comes in and goes out of the system in one place: what each integration is for, who usually uses it, its endpoints and how it authenticates.",
        inbound: "Receive data (inbound)",
        outbound: "Send data (outbound)",
        who: "Used by",
        endpoints: "Endpoints",
        auth: "Authentication",
        legacy: "legacy",
        showExample: "Show example",
        hideExample: "Hide example",
        copy: "Copy",
        copied: "Copied",
        cancel: "Cancel",
        save: "Save",
        close: "Close",
        messagesNote: "You can also use an API token (API tokens tab, purpose Send messages) instead of the connection token, passing the connection as ?whatsappId=<id> in the URL.",
        tabs: {
          overview: "Overview",
          forms: "Forms",
          sources: "Data sources",
          webhooks: "Outgoing webhooks",
          messages: "Messages API",
          tokens: "API tokens"
        },
        cards: {
          forms: {
            title: "Website and landing page forms",
            purpose: "Receives leads from forms built here. Paste one line on the website; each submission creates (or finds) the contact and starts the chosen flow.",
            who: "Landing pages, store website, RD Station, Elementor, WordPress, Webflow",
            auth: "One-line script (form public key) + allowed sites list",
            action: "Forms"
          },
          sources: {
            title: "Data sources (Bravos and internal systems)",
            purpose: "Receives sales, service orders, vehicles, quotas and rentals. Feeds the customer 360 view and starts flows when the record has \"evento\".",
            who: "Bravos, Newcon, Rental, internal systems",
            auth: "Source token (one per system)",
            action: "Data sources"
          },
          flows: {
            title: "Flow events",
            purpose: "Starts flows with the \"API event\" trigger for a number.",
            who: "n8n, internal API, any system that wants to start a flow",
            auth: "API token (Flow events). The old server token still works.",
            action: "API tokens"
          },
          messages: {
            title: "Send messages",
            purpose: "Sends text or a file to a number through a connection.",
            who: "Systems that notify customers (invoices, appointments)",
            auth: "Connection token, or API token (Send messages) + ?whatsappId=",
            action: "Documentation"
          },
          contacts: {
            title: "Contacts",
            purpose: "Lists, creates and updates contacts.",
            who: "CRMs, spreadsheets and external systems",
            auth: "API token (Contacts). The old settings token still works.",
            action: "API tokens"
          },
          whatsapp: {
            title: "Official WhatsApp (Meta via EvoHub)",
            purpose: "Receives messages and delivery/read statuses of the official number.",
            who: "EvoHub (set up when registering the official connection)",
            auth: "Per-connection URL registered in EvoHub",
            action: "Connections"
          },
          legacy: {
            title: "Old journeys",
            purpose: "Trigger for the journeys that came before Flows. For anything new, use Flow events.",
            who: "Old internal API integrations",
            auth: "Same token as Flow events"
          },
          webhooks: {
            title: "Outgoing webhooks",
            purpose: "Notifies other systems when a message arrives or is sent, or when a ticket changes.",
            who: "n8n, Make, internal systems",
            auth: "We call the registered URL (optional secret)",
            action: "Webhooks",
            endpoint: "URL you register"
          },
          flowHttp: {
            title: "Flow \"HTTP request\" and \"Webhook\" blocks",
            purpose: "The flow queries or notifies a system during execution.",
            who: "Third-party APIs and internal systems",
            auth: "Configured in each flow block",
            action: "Flows",
            endpoint: "URL set in the block"
          }
        },
        forms: {
          title: "Forms",
          new: "New form",
          hint: "Build the form, choose the flow that receives the leads and paste one line on your website. Each submission creates (or finds) the contact by WhatsApp and starts the chosen flow.",
          empty: "No forms yet. Create one to receive website leads.",
          col: {
            name: "Form",
            flow: "Receiving flow",
            count: "Submissions",
            last: "Last submission",
            active: "Active",
            actions: "Actions"
          },
          noFlow: "No flow",
          flowNotActive: "Inactive flow",
          noFlowHint: "Submissions create the contact, but nothing happens until the chosen flow is published and active.",
          install: "Install on website",
          submissions: "Latest submissions",
          edit: "Edit",
          delete: "Delete",
          deleted: "Form deleted",
          keyChanged: "New key generated. Replace the script on the website.",
          confirmDelete: "Delete this form? It disappears from the website and the submission history is erased. Contacts are kept.",
          confirmKey: "Generate a new key? The old script stops working immediately; paste the new one.",
          installTitle: "Install on website",
          installStep1: "Copy this line and paste it in the page HTML, where the form should appear:",
          installStep2: "Done: the form shows up styled. Changes made here (fields, colors, texts) reach the website within 1 minute, no need to change the script.",
          installSites: "Only these sites can submit: {{sites}}.",
          installAnySite: "Any site can use this form (you can limit it in the Publishing tab).",
          installFlowOk: "Leads enter the flow \"{{flow}}\".",
          installFlowMissing: "Attention: choose a published, active flow so leads are handled.",
          advanced: "Advanced (server integrations)",
          serverHint: "For RD Station, Elementor or other systems sending from a server, use this address (POST, JSON):",
          eventInfo: "Event fired on flows: {{event}}",
          newKey: "Generate new key",
          noSubmissions: "No submissions yet.",
          s: {
            date: "Date",
            status: "Status",
            contact: "Contact",
            site: "Site",
            flows: "Flows",
            details: "Details",
            server: "server"
          },
          status: {
            ok: "Received",
            invalid: "Rejected",
            spam: "Bot",
            error: "Error"
          }
        },
        builder: {
          newTitle: "New form",
          editTitle: "Edit form",
          untitled: "Form",
          nameRequired: "Give the form a name.",
          saved: "Form saved",
          tabs: {
            dest: "1. Destination",
            fields: "2. Fields",
            look: "3. Appearance",
            publish: "4. Publishing"
          },
          name: "Form name",
          nameHint: "Just for you to identify it.",
          destTitle: "Where leads go",
          destHint: "Choose the flow that receives each submission. The flow decides what to do.",
          flow: "Flow",
          noFlowChosen: "None (only creates the contact)",
          flowActive: "active",
          flowInactive: "inactive",
          flowDraft: "draft",
          createFlow: "Create a new flow for this form",
          flowCreated: "Flow created as draft. Build its steps, publish and activate it in Flows.",
          flowReady: "Flow published and active: leads already enter it.",
          flowNotActive: "The flow is not active yet: publish and activate it in Flows.",
          flowMissing: "No flow: submissions only create the contact.",
          advanced: "Advanced",
          eventKey: "Event code",
          eventKeyFromFlow: "Set by the chosen flow.",
          eventKeyHint: "Used by flows with the \"API event\" trigger. Empty = generated from the name.",
          serverNamesHint: "Server integrations: accepted field names, comma separated. Empty = default names.",
          serverNames: {
            telefone: "Phone",
            nome: "Name",
            email: "E-mail"
          },
          default: "default",
          fieldsHint: "Name and WhatsApp are fixed. Add ready fields or create your own; the preview shows how it looks on the website.",
          label: "Question / label",
          options: "Options",
          optionsHint: "One per line.",
          placeholder: "Placeholder text",
          inFlow: "In the flow:",
          phoneAlwaysRequired: "WhatsApp is always required.",
          required: "Required",
          fixedField: "Fixed field",
          add: "Add:",
          customField: "Custom field",
          preset: {
            email: "E-mail",
            modelo: "Model of interest",
            loja: "Store / branch",
            mensagem: "Message",
            mensagemPlaceholder: "How can we help?",
            aceite: "I agree to be contacted on WhatsApp."
          },
          type: {
            text: "Short text",
            email: "E-mail",
            tel: "WhatsApp",
            textarea: "Long text",
            select: "Options list",
            checkbox: "Checkbox"
          },
          newField: {
            text: "New question",
            textarea: "Comments",
            select: "Choose an option",
            checkbox: "I agree"
          },
          look: {
            title: "Title",
            subtitle: "Subtitle",
            button: "Button text",
            color: "Main color",
            radius: "Corners",
            radius0: "Square",
            radius6: "Soft",
            radius12: "Rounded",
            radius20: "Very round",
            theme: "Theme",
            light: "Light",
            dark: "Dark"
          },
          pub: {
            active: "Receiving submissions",
            after: "After submitting",
            showMessage: "Show a message in the form",
            redirect: "Go to a thank-you page",
            message: "Success message",
            redirectUrl: "Thank-you page address",
            sites: "Allowed sites",
            sitesHint: "Limit which sites can use the form. With none, it works on any site.",
            addSite: "Add",
            anySite: "Any site."
          },
          preview: "PREVIEW — how it looks on the website"
        },
        tokens: {
          title: "API tokens",
          new: "New token",
          newTitle: "New API token",
          create: "Create token",
          hint: "Tokens for external systems, by purpose and by company. The token is shown only once, when created. Old tokens (server, settings and connections) keep working.",
          empty: "No tokens yet.",
          col: {
            name: "Name",
            scopes: "Purposes",
            hint: "Ends with",
            created: "Created",
            lastUsed: "Last used",
            active: "Active"
          },
          name: "Name",
          namePlaceholder: "E.g. n8n, internal API, website",
          scopesTitle: "What this token is for",
          scope: {
            flows: "Flow events",
            contacts: "Contacts",
            messages: "Send messages"
          },
          scopeHint: {
            flows: "POST /flows/events — starts flows with the \"API event\" trigger.",
            contacts: "/contacts — list, create and update contacts.",
            messages: "POST /api/messages/send — pass the connection as ?whatsappId=<id>."
          },
          createdTitle: "Token created",
          createdWarning: "Copy and store it now: for security, this token will not be shown again.",
          usage: "Send it in the header: Authorization: Bearer <token>",
          done: "I copied it",
          delete: "Delete",
          deleted: "Token deleted",
          confirmDelete: "Delete this token? Systems using it stop working immediately."
        }
      },
      crmTasks: {
        title: "Tasks",
        new: "New task",
        newTitle: "New task",
        editTitle: "Edit task",
        saved: "Task saved",
        empty: "No tasks here.",
        confirmDelete: "Delete this task?",
        complete: "Complete",
        reopen: "Reopen",
        edit: "Edit",
        delete: "Delete",
        openChat: "Open conversation",
        late: "overdue",
        noAssignee: "unassigned",
        aiAssigneeHint: "The AI itself makes this follow-up on time, via WhatsApp.",
        byPerson: "person",
        cancel: "Cancel",
        save: "Save",
        filters: {
          today: "Today and overdue",
          open: "Open",
          overdue: "Overdue",
          done: "Done",
          mine: "Mine",
          all: "All"
        },
        col: {
          task: "Task",
          client: "Customer",
          due: "Due",
          assignee: "Assignee",
          origin: "Created by"
        },
        f: {
          title: "What to do",
          due: "When",
          assignee: "Assignee",
          client: "Customer",
          deal: "Deal",
          noDeal: "None",
          description: "Details"
        }
      },
      aiApprovals: {
        title: "AI approvals",
        hint: "Sensitive actions requested by AI agents. Approving runs them right away; rejecting does nothing.",
        tabs: {
          pending: "Pending",
          history: "History"
        },
        approve: "Approve",
        reject: "Reject",
        approved: "Approved and done",
        rejected: "Rejected",
        openChat: "Open conversation",
        approver: "approver",
        emptyPending: "No pending approvals.",
        empty: "Nothing here.",
        status: {
          pending: "Pending",
          approved: "Approved",
          rejected: "Rejected",
          failed: "Failed"
        }
      },
      agenda: {
        title: "Schedule",
        new: "New appointment",
        newTitle: "New appointment",
        rescheduleTitle: "Reschedule",
        book: "Book",
        reschedule: "Reschedule",
        booked: "Booked",
        rescheduled: "Rescheduled",
        cancel: "Close",
        back: "Back",
        today: "Today",
        empty: "free",
        showCanceled: "Show canceled",
        freeTimes: "Free times",
        noSlots: "No free times on this day.",
        slotsError: "Could not load the times.",
        pickTime: "Pick a free time.",
        pickClient: "Pick the customer.",
        cancelTitle: "Cancel appointment",
        cancelReason: "Reason (optional)",
        cancelAction: "Cancel appointment",
        tabs: {
          week: "Week",
          settings: "Settings"
        },
        days: {
          "0": "sun",
          "1": "mon",
          "2": "tue",
          "3": "wed",
          "4": "thu",
          "5": "fri",
          "6": "sat"
        },
        status: {
          scheduled: "Booked",
          confirmed: "Confirmed",
          done: "Attended",
          no_show: "No-show",
          canceled: "Canceled"
        },
        actions: {
          openChat: "Open conversation",
          confirm: "Confirm",
          done: "Attended",
          noShow: "No-show",
          reschedule: "Reschedule",
          cancel: "Cancel"
        },
        f: {
          type: "Type",
          client: "Customer",
          date: "Day",
          car: "Test-drive car",
          anyCar: "Any free car",
          consultant: "Service advisor",
          anyConsultant: "Any free advisor",
          vehicle: "Vehicle of interest (optional)",
          vehicleOwn: "Customer vehicle (model, year, plate)",
          notes: "Notes"
        },
        contact: {
          title: "Appointments",
          new: "Book",
          none: "No appointments booked."
        },
        settings: {
          saved: "Settings saved",
          save: "Save",
          active: "Active",
          inactive: "Off",
          hours: "Opening hours (Brasília)",
          typeHint: {
            test_drive: "Booked with a free support staff member and a free test-drive car.",
            visit: "Booked with a free support staff member, who greets the customer and calls the seller.",
            trade_in: "Booked with a free support staff member to appraise the trade-in car.",
            service: "Free times of the service advisors read live from your API (Bravos). The advisor gets a notice and enters it in Bravos."
          },
          f: {
            name: "Name",
            duration: "Duration (min)",
            minNotice: "Minimum notice (h)",
            maxDays: "Up to how many days ahead",
            location: "Location (goes in the reminder)",
            locationPh: "E.g.: Francauto VW — Av. Brasil, 1000"
          },
          api: {
            title: "Advisors' schedule (your API)",
            hint: "Ticketz does not access the Bravos database: it calls your internal API when the customer asks for a time.",
            url: "API address",
            token: "Token (Bearer)",
            notify: "Workshop WhatsApp (if the advisor has none)",
            test: "Test connection",
            testOk: "OK: {{n}} free time(s) on {{date}}.",
            contract: "GET {url}/agenda?data=YYYY-MM-DD  (Authorization: Bearer {token})\n\nResponse: { \"horarios\": [ { \"inicio\": \"2026-12-21 08:00\", \"fim\": \"2026-12-21 09:00\", \"consultor\": { \"id\": \"12\", \"nome\": \"João\", \"whatsapp\": \"5516999990000\" } } ] }\n\nOne item per FREE time of each advisor. \"fim\" and \"whatsapp\" are optional. Brasília time (or ISO with offset)."
          },
          reminder: {
            title: "Customer reminder",
            hint: "Sent the day before at 18:00 and 2h before. Without a template it only reaches customers from the last 24h. Use a template with Confirm / Reschedule / Cancel buttons.",
            template: "Approved template",
            none: "None (only within 24h)",
            param: "Parameter {{n}}"
          },
          support: {
            title: "Support staff",
            hint: "They get test drives, visits and appraisals. Tick \"Support\" on the user and set their WhatsApp to receive notices.",
            manage: "Users",
            none: "No support staff: test drive, visit and appraisal have no free times.",
            noWhatsapp: "no WhatsApp"
          },
          cars: {
            title: "Test-drive cars",
            hint: "Each car can have only one test drive per time. The AI only offers free cars.",
            name: "Car",
            plate: "Plate",
            active: "Active",
            add: "Add"
          }
        }
      },
      aiControl: {
        title: "AI control center",
        hint: "One place to turn the AI on and off. The master switch stops everything at once; each function has its own switch and shows whether it works or what is missing. When the master is turned back on, each function returns as it was.",
        refresh: "Refresh",
        masterName: "the master switch",
        masterOn: "AI on",
        masterOff: "AI off",
        masterOnHint: "The functions turned on below are acting.",
        masterOffHint: "No AI is acting: conversations wait for an agent, no follow-up, no actions and no AI in flows.",
        masterOnToast: "AI turned on",
        masterOffToast: "AI turned off across the system",
        lastChange: "last change: {{name}} at {{at}}",
        confirmOffTitle: "Turn off all AI?",
        confirmOffText: "The AI stops immediately: it does not answer customers, does not follow up, does not touch the CRM and flows continue without AI. Conversations wait for an agent. You can turn it back on any time.",
        fix: "Fix",
        configure: "Configure",
        agentsTitle: "AI agents",
        historyTitle: "Latest changes",
        noAgents: "No agents registered.",
        notUsed: "not in use",
        actionsOn: "{{n}} on",
        actionsOff: "none",
        modelRetired: "retired",
        noKey: "no API key",
        turnedOn: "turned on",
        turnedOff: "turned off",
        col: {
          agent: "Agent",
          usedIn: "Where it works",
          actions: "System actions",
          key: "API key",
          active: "Active"
        },
        status: {
          ok: "Working",
          warn: "Attention",
          error: "Problem",
          off: "Off",
          offByMaster: "Stopped (master)"
        },
        features: {
          attendance: {
            title: "AI service",
            desc: "The AI answers customers on the configured connections and queues. Off: conversations wait for an agent."
          },
          systemActions: {
            title: "System actions",
            desc: "The AI works on the CRM, tasks, tags, flows, templates and wallet (per agent). Off: the AI only chats."
          },
          followUp: {
            title: "Automatic follow-up",
            desc: "The AI reaches out on its own (lead with no answer, stalled deal, silent customer) and makes the callbacks it scheduled. Off: AI tasks go back to the seller."
          },
          flows: {
            title: "AI in flows",
            desc: "AI blocks in flows: classify, write, extract data and hand over to an agent. Off: flows continue on the path without AI."
          },
          humanCrm: {
            title: "CRM during human service",
            desc: "While a person is serving the customer, the AI reads the conversation and keeps deal, stage, tasks and customer data up to date, without talking to the customer. It reads after a 15-minute pause and when the ticket is closed. Off: the agent updates by hand."
          }
        },
        watch: {
          queues: "Followed queues",
          noQueue: "None",
          agent: "Default agent",
          noAgent: "None",
          agentHint: "Uses the queue's or connection's agent; the default applies where there is none. What it records by itself or asks to approve follows the agent's System actions.",
          openRuns: "Latest readings",
          runsTitle: "Latest AI readings",
          empty: "No readings yet.",
          openChat: "Open conversation",
          waitingApproval: "waiting for approval",
          loadMore: "Load more",
          close: "Close",
          filter: {
            all: "All",
            done: "With updates",
            nothing: "Nothing new",
            failed: "Failed"
          },
          runStatus: {
            done: "Updated the CRM",
            nothing: "Nothing to record",
            failed: "Failed"
          },
          trigger: {
            pause: "conversation paused",
            close: "ticket closed"
          }
        },
        diag: {
          attendance_not_linked: "No connection or queue has an AI agent: the AI serves nobody.",
          attendance_linked: "Serving on connections: {{conns}} · queues: {{queues}}",
          agent_missing: "{{where}}: agent {{agent}} no longer exists.",
          agent_inactive: "{{where}}: agent {{agent}} is inactive.",
          agent_nokey: "{{where}}: agent {{agent}} has no API key.",
          agent_retired: "{{where}}: agent {{agent}} uses a retired model. Change the model in the agent settings.",
          conn_disconnected: "Connection {{conn}} disconnected ({{status}}).",
          actions_none: "No active agent has system actions turned on.",
          actions_agents: "Agents with actions on: {{agents}}",
          actions_pending: "{{n}} AI approval(s) waiting for someone.",
          sellers_no_whatsapp: "{{n}} seller(s) without WhatsApp (they get no notices): {{names}}",
          notice_no_official: "No official connection to send team notices.",
          notice_tpl_missing: "Template {{name}} not found at Meta: approvals and notices do not reach WhatsApp.",
          notice_tpl_pending: "Template {{name}} not approved by Meta yet ({{status}}).",
          notice_tpl_unknown: "Could not check template {{name}} at Meta right now.",
          followup_none_active: "No follow-up rule turned on.",
          followup_active: "{{n}} rule(s) on: {{rules}}",
          rule_no_template: "Rule {{rule}} has no template: it only talks to customers from the last 24h.",
          followup_tasks_off: "The AI's own tasks are off (callbacks stay with the seller).",
          followup_today: "{{n}} follow-up(s) sent today.",
          flows_no_ai: "No active flow uses AI blocks.",
          flows_ai: "{{n}} active flow(s) with AI: {{flows}}",
          appointments_no_support: "Schedule: no support staff (test drive, visit and appraisal have no times).",
          appointments_no_cars: "Schedule: test drive on without cars registered.",
          appointments_service_api: "Schedule: workshop on without the API address.",
          appointments_no_reminder_tpl: "Schedule without reminder template: {{types}} (only reminds customers from the last 24h).",
          watch_no_queue: "No queue selected: the AI is not following any conversation.",
          watch_queues: "Following queues: {{queues}}",
          watch_actions_off: "\"System actions\" is off: the AI cannot record anything.",
          watch_agent_unusable: "The default agent {{agent}} is inactive, has no API key or has no CRM actions enabled.",
          watch_no_agent: "No agent for queues: {{queues}}. Choose a default agent with system actions enabled.",
          watch_agent_partial: "Queues without their own agent: {{queues}}. Only connections with an agent are followed; choose a default to cover all.",
          watch_today: "{{n}} conversation(s) read today, {{done}} with CRM updates.",
          watch_failed: "{{n}} failed reading(s) today. See the reason in Latest readings."
        }
      },
      followUp: {
        title: "AI follow-up",
        hint: "The AI reaches out on its own: new leads with no answer, stalled deals, customers who stopped replying and the callbacks it scheduled itself. Within 24h it writes freely; outside, it uses the template chosen in the rule. If the customer has a wallet owner, the conversation goes to that seller, who gets a notice. A reply or STOP ends it.",
        newRule: "New rule",
        newTitle: "New rule",
        editTitle: "Edit rule",
        saved: "Rule saved",
        deleted: "Rule deleted",
        confirmDelete: "Delete the rule \"{{name}}\"?",
        confirmDeleteHint: "The contact history is kept.",
        empty: "No rules yet. Create the first one in \"New rule\" — it starts off so you can check the preview.",
        emptyHistory: "No follow-ups yet.",
        emptyPaused: "No paused customers.",
        pausedHint: "Customers who replied STOP after a follow-up or were paused in the contact panel. The AI does not follow up with them.",
        resume: "Resume",
        loadMore: "Load more",
        openChat: "Open conversation",
        preview: "Preview: who would get it now",
        previewTitle: "Preview — {{name}}",
        previewInside: "Inside the sending hours.",
        previewOutside: "Outside the sending hours. Next window: {{at}}.",
        previewInactive: "The rule is off: nothing is sent until you turn it on.",
        previewEmpty: "Nobody matches this rule right now.",
        previewSince: "since {{at}}",
        previewAttempts: "{{n}} attempt(s) already made",
        edit: "Edit",
        delete: "Delete",
        on: "On",
        off: "Off",
        all: "All",
        close: "Close",
        cancel: "Cancel",
        save: "Save",
        inactive: "inactive",
        official: "official",
        noTemplateWarn: "No template: the AI only talks to customers who messaged in the last 24h.",
        agentInactiveWarn: "This rule's agent is inactive.",
        noReplyHint: "With a pipeline, only customers with an open deal in it are included (even closed conversations). Without: open or waiting conversations.",
        goalHint: "The AI reads the conversation, the customer's memory and the deal, and decides whether to reach out. If it makes no sense (already bought, said no), it does not send.",
        templateHint: "Outside WhatsApp's 24h window the AI can only send an approved template. It decides whether to send; this is the text.",
        templateQrHint: "QR connection: outside 24h the AI does not start conversations (avoids number bans).",
        noOfficial: "No official connection: the AI only talks to customers who messaged in the last 24h.",
        limitsHint: "Stops when the customer replies (the count restarts) or sends STOP. Limits are per customer, across all rules.",
        taskLimitsHint: "AI tasks follow the sending hours and daily limit. If the AI cannot reach the customer, the task goes back to the seller with a reminder.",
        tabs: {
          rules: "Rules",
          history: "History",
          paused: "Paused customers"
        },
        s: {
          when: "When",
          where: "Who is included",
          goal: "AI goal",
          template: "Outside the 24h window",
          limits: "Limits",
          window: "Sending hours (Brasília)"
        },
        f: {
          name: "Name",
          agent: "AI agent",
          active: "Rule on",
          connection: "Connection",
          connectionAuto: "The customer's conversation one",
          queues: "Queues",
          allQueues: "All queues",
          pipeline: "Only with an open deal in the pipeline",
          pipelineRequired: "Pipeline",
          anyPipeline: "Any (or no deal)",
          stages: "Stages",
          allStages: "All stages",
          template: "Approved template",
          noTemplate: "None (only within 24h)",
          param: "Parameter {{n}}",
          maxAttempts: "Attempts without reply",
          interval: "Minimum interval",
          dailyLimit: "Maximum per day",
          notifyOwner: "Notify the seller on WhatsApp when the AI follows up",
          rule: "Rule",
          result: "Result"
        },
        units: {
          minutes: "min",
          hours: "hour(s)",
          days: "day(s)"
        },
        meta: {
          after: "after {{delay}}",
          pipeline: "pipeline {{name}}",
          today: "Today: {{n}}/{{limit}}",
          limits: "up to {{attempts}} attempts, {{interval}} between contacts",
          lastRun: "last check {{at}}"
        },
        col: {
          when: "When",
          client: "Customer",
          rule: "Rule",
          result: "Result",
          summary: "Message / reason",
          notified: "Seller notified"
        },
        status: {
          done: "Sent",
          nothing: "AI did not reach out",
          skipped: "Skipped",
          failed: "Failed"
        },
        kind: {
          text: "AI message",
          template: "template",
          none: "-"
        },
        window: {
          enabled: "Only send on these days and hours"
        },
        triggers: {
          new_lead: {
            name: "New lead with no answer",
            desc: "Customer wrote and nobody answered, or a new lead (form, integration) with no contact from us.",
            delayLabel: "No answer for",
            goalPlaceholder: "E.g.: greet, find out which car they want and whether they want a financing quote or a visit."
          },
          stale_deal: {
            name: "Deal stalled in stage",
            desc: "Open deal with no change and no conversation for a while.",
            delayLabel: "Stalled for",
            goalPlaceholder: "E.g.: revisit the proposal, answer questions and invite for a test drive."
          },
          no_reply: {
            name: "Customer stopped replying",
            desc: "Our message was the last one and the customer went silent.",
            delayLabel: "No reply for",
            goalPlaceholder: "E.g.: ask if there are any questions about the proposal, without pressure."
          },
          agent_task: {
            name: "The AI's own tasks",
            desc: "Callbacks the AI scheduled in the conversation (e.g.: \"call me tomorrow at 10\"). On time, it reaches out itself.",
            delayLabel: "",
            goalPlaceholder: "E.g.: pick up exactly what was agreed with the customer."
          }
        },
        contact: {
          title: "AI follow-up",
          hint: "The AI may reach out to this customer on its own.",
          pausedHint: "Paused: the AI does not follow up with this customer.",
          on: "On",
          off: "Paused"
        }
      },
      metaWindow: {
        left: "Meta 24h window: {{time}} left to reply",
        closedTitle: "24h window closed",
        lastCustomer: "Last customer message: {{date}}.",
        neverSpoke: "This customer has not written to this number yet.",
        closedHint: "Under Meta rules, only a template can be sent now. The message box returns when the customer replies.",
        acceptFirst: "Under Meta rules, only a template can be sent. Accept the conversation to send one.",
        sendTemplate: "Send template",
        badgeClosed: "24h closed",
        badgeLeft: "24h: {{time}}",
        category: { MARKETING: "Marketing", UTILITY: "Utility" },
        dialog: {
          template: "Template",
          field: "Text variable {{name}}",
          headerField: "Title variable {{name}}",
          buttonField: 'Link ending for button "{{name}}"',
          example: "Example: {{value}}",
          useName: 'Use "{{name}}"',
          cost: "Meta charges for each template sent.",
          empty: "No templates are available to you on this connection. Ask an administrator to allow them in Connections.",
          loadError: "Could not load the templates. Try again in a moment.",
          cancel: "Cancel",
          send: "Send",
          sent: "Template sent.",
          attach: {
            IMAGE: "Attach image",
            VIDEO: "Attach video",
            DOCUMENT: "Attach document"
          }
        }
      },
      inbox: {
        back: "Back to conversations",
        folders: {
          mine: "Mine",
          pending: "Waiting",
          all: "All",
          groups: "Groups",
          closed: "Closed",
          connections: "Connections",
          queues: "Queues",
          users: "Agents",
          views: "Saved views",
          noQueue: "No queue"
        },
        folderTitle: {
          connection: "Connection",
          queue: "Queue",
          user: "Agent"
        },
        status: {
          all: "All",
          open: "In service",
          pending: "Waiting"
        },
        sort: {
          recent: "Most recent",
          wait: "Longest wait"
        },
        empty: {
          title: "Nothing here",
          message: "No conversations in this folder with these filters."
        },
        search: "Search contact, number or message",
        searchResults: "Search results",
        unreadOnly: "Unread only",
        tags: "Tags",
        compact: "Compact list",
        comfortable: "Detailed list",
        showFolders: "Show folders",
        hideFolders: "Hide folders",
        newTicket: "New conversation",
        saveView: "Save view",
        viewName: "View name",
        viewSaved: "View saved",
        deleteView: "Delete view",
        noViews: "Save the filters you use often here.",
        waiting: "Customer waiting for a reply for {{time}}",
        count: "{{count}} in list",
        clearFilters: "Clear filters",
        cancel: "Cancel",
        save: "Save"
      },
      ticketsManager: {
        buttons: {
          newTicket: "New"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Queues"
      },
      tickets: {
        toasts: {
          deleted: "The ticket you were working on has been deleted."
        },
        notification: {
          message: "Message from",
          nomessages: "No messages"
        },
        tabs: {
          open: { title: "Open" },
          closed: { title: "Closed" },
          groups: { title: "Groups" },
          search: { title: "Search" }
        },
        search: {
          placeholder: "Search for ticket and messages",
          filterByTags: "Filter by tags",
          filterByUsers: "Filter by users"
        },
        buttons: {
          showAll: "All"
        }
      },
      transferTicketModal: {
        title: "Transfer Ticket",
        fieldLabel: "Type to search for users",
        fieldQueueLabel: "Transfer to queue",
        fieldQueuePlaceholder: "Select a queue",
        noOptions: "No user found with that name",
        buttons: {
          ok: "Transfer",
          cancel: "Cancel"
        }
      },
      ticketsList: {
        pendingHeader: "Pending",
        assignedHeader: "Assigned",
        noTicketsTitle: "Nothing here!",
        noTicketsMessage: "No ticket found with this status or searched term",
        buttons: {
          accept: "Accept"
        }
      },
      newTicketModal: {
        title: "Create Ticket",
        fieldLabel: "Type to search for contact",
        add: "Add",
        buttons: {
          ok: "Save",
          cancel: "Cancel"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dashboard",
          connections: "Connections",
          tickets: "Tickets",
          quickMessages: "Quick Responses",
          contacts: "Contacts",
          queues: "Queues & Chatbot",
          tags: "Tags",
          administration: "Administration",
          service: "Service",
          users: "Users",
          settings: "Settings",
          helps: "Help",
          messagesAPI: "API",
          waApi: "WA API",
          integrations: "Integrations",
          crmSources: "Data sources (CRM)",
          deliveryReports: "Delivery reports",
          crm: "Pipelines (CRM)",
          flows: "Flows",
          crmMetrics: "CRM metrics",
          aiApprovals: "AI approvals",
          agenda: "Schedule",
          aiControl: "AI control center",
          followUp: "AI follow-up",
          contents: "Contents",
          waUsage: "Costs / Usage",
          access: "Roles and sectors",
          aiAgents: "AI Agents",
          aiTraces: "AI Observability",
          ctwaReport: "Leads (Click-to-WhatsApp)",
          schedules: "Schedules",
          campaigns: "Campaigns",
          annoucements: "Announcements",
          chats: "Internal Chat",
          financeiro: "Financial",
          logout: "Logout",
          management: "Management",
          kanban: "Kanban",
          tasks: "Tasks",
          groupService: "Service",
          groupSales: "Sales",
          groupAutomation: "Automation & marketing",
          groupReports: "Reports",
          wallet: "Client portfolio",
          visits: "Store visits",
          contactLists: "Contact lists",
          campaignsConfig: "Campaign settings"
        },
        appBar: {
          impersonated: "Signed in as another company",
          i18n: {
            language: "English",
            language_short: "EN"
          },
          user: {
            profile: "Profile",
            subscriptionValidUntilLabel: "Subscription valid until",
            darkmode: "Dark mode",
            lightmode: "Light mode",
            language: "Select language",
            logout: "Logout"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Number",
          body: "Message",
          token: "Registered Token"
        },
        mediaMessage: {
          number: "Number",
          body: "File Name",
          media: "File",
          token: "Registered Token"
        }
      },
      notifications: {
        noTickets: "No notifications."
      },
      quickMessages: {
        title: "Quick Responses",
        buttons: {
          add: "New Response"
        },
        dialog: {
          shortcode: "Shortcut",
          message: "Response"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Search",
        subMenus: {
          list: "Panel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "Open",
        confirmationModal: {
          deleteTitle: "Are you sure you want to delete this Lane?",
          deleteMessage: "This action cannot be undone."
        },
        table: {
          name: "Name",
          color: "Color",
          tickets: "Tickets",
          actions: "Actions"
        },
        buttons: {
          add: "New Lane"
        },
        toasts: {
          deleted: "Lane deleted successfully."
        }
      },
      contactLists: {
        title: "Contact Lists",
        table: {
          name: "Name",
          contacts: "Contacts",
          actions: "Actions"
        },
        buttons: {
          add: "New List"
        },
        dialog: {
          name: "Name",
          company: "Company",
          okEdit: "Edit",
          okAdd: "Add",
          add: "Add",
          edit: "Edit",
          cancel: "Cancel"
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage: "This action cannot be undone."
        },
        toasts: {
          deleted: "Record deleted",
          created: "Record created"
        }
      },
      contactListItems: {
        title: "Contacts",
        searchPlaceholder: "Search",
        buttons: {
          add: "New",
          lists: "Lists",
          import: "Import"
        },
        dialog: {
          name: "Name",
          number: "Number",
          whatsapp: "WhatsApp",
          email: "Email",
          okEdit: "Edit",
          okAdd: "Add",
          add: "Add",
          edit: "Edit",
          cancel: "Cancel"
        },
        table: {
          name: "Name",
          number: "Number",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Actions"
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage: "This action cannot be undone.",
          importMessage:
            "Do you want to import the contacts from this spreadsheet? ",
          importTitlte: "Import"
        },
        toasts: {
          deleted: "Record deleted"
        }
      },
      campaigns: {
        title: "Campaigns",
        searchPlaceholder: "Search",
        buttons: {
          add: "New Campaign",
          contactLists: "Contact Lists"
        },
        table: {
          name: "Name",
          whatsapp: "Connection",
          contactList: "Contact List",
          status: "Status",
          scheduledAt: "Scheduled",
          completedAt: "Completed",
          confirmation: "Confirmation",
          actions: "Actions"
        },
        dialog: {
          new: "New Campaign",
          update: "Edit Campaign",
          readonly: "Read-only",
          carousel: {
            title: "Carousel cards ({n})",
            hint: "This template is a carousel: attach each card's media (all the same type, as in the approved template) and fill in the variables. Variables accept {nome}, {numero}, etc.",
            card: "Card {n}",
            image: "Image",
            video: "Video",
            attachImage: "Attach image",
            attachVideo: "Attach video",
            noMedia: "No media",
            textVar: "Text variable",
            linkVar: "Link variable ({button})",
            missingMedia: "Attach the media for carousel card {n}.",
            missingVar: "Fill in the variables for carousel card {n}."
          },
          routing: {
            title: "Replies to this campaign",
            hint: "Whoever replies within 7 days gets the tag (on the conversation and the contact) and the conversation goes to the chosen queue — only that queue's agents reply. Applies even if the customer has a wallet owner. Can be changed at any time.",
            tag: "Reply tag",
            queue: "Queue for replies",
            none: "No tag",
            noQueue: "Do not change the queue",
            saveNow: "Save tag and queue",
            saved: "Campaign tag and queue saved",
            queueUsers: "Who answers replies in this queue: {names}. Admins also see them.",
            queueNoUsers: "No agent is linked to this queue — only admins will see the replies. Link users to the queue in Users."
          },
          form: {
            name: "Name",
            message1: "Message 1",
            message2: "Message 2",
            message3: "Message 3",
            message4: "Message 4",
            message5: "Message 5",
            confirmationMessage1: "Confirmation Message 1",
            confirmationMessage2: "Confirmation Message 2",
            confirmationMessage3: "Confirmation Message 3",
            confirmationMessage4: "Confirmation Message 4",
            confirmationMessage5: "Confirmation Message 5",
            messagePlaceholder: "Message content",
            whatsapp: "Connection",
            status: "Status",
            scheduledAt: "Scheduled",
            confirmation: "Confirmation",
            contactList: "Contact List",
            officialNotice:
              "Official connection (EvoHub): sending uses a Meta-approved template.",
            template: "Template (Meta)",
            templateSelect: "Select an approved template",
            templateLoading: "Loading templates...",
            templateNone: "No approved template found for this connection.",
            templateBodyPreview: "Template preview:",
            templateVariable: "Variable",
            templateVariableHelper:
              "You can use {nome}, {numero}, {email} and custom variables.",
            templateRequired:
              "Select an approved template to send on this official connection.",
            templateImageHint:
              "If the template has an image header, attach the image to the campaign — it is sent in the template header.",
            sellerButtonsTitle: "When the button is tapped",
            sellerButtonsHint:
              "Checked: the lead goes straight to the next seller (connection rotation). Unchecked: the AI/queue handles it normally.",
            sellerButtonsGoes: "goes straight to the seller rotation"
          },
          buttons: {
            add: "Add",
            edit: "Update",
            okadd: "Ok",
            cancel: "Cancel Dispatches",
            restart: "Restart Dispatches",
            close: "Close",
            attach: "Attach File",
            attachHeaderImage: "Attach header image"
          }
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage: "This action cannot be undone."
        },
        toasts: {
          success: "Operation completed successfully",
          cancel: "Campaign canceled",
          restart: "Campaign restarted",
          deleted: "Record deleted"
        }
      },
      announcements: {
        title: "Announcements",
        searchPlaceholder: "Search",
        buttons: {
          add: "New Announcement",
          contactLists: "Announcement Lists"
        },
        table: {
          priority: "Priority",
          title: "Title",
          text: "Text",
          mediaName: "File",
          status: "Status",
          actions: "Actions"
        },
        dialog: {
          edit: "Announcement Edit",
          add: "New Announcement",
          update: "Edit Announcement",
          readonly: "Read-only",
          form: {
            priority: "Priority",
            title: "Title",
            text: "Text",
            mediaPath: "File",
            status: "Status"
          },
          buttons: {
            add: "Add",
            edit: "Update",
            okadd: "Ok",
            cancel: "Cancel",
            close: "Close",
            attach: "Attach File"
          }
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage: "This action cannot be undone."
        },
        toasts: {
          success: "Operation completed successfully",
          deleted: "Record deleted"
        }
      },
      campaignsConfig: {
        title: "Campaign Configurations",
        intervals: "Intervals",
        messageInterval: "Message Interval (seconds)",
        longerIntervalAfter: "Longer Interval After (messages)",
        longerInterval: "Longer Interval (seconds)",
        addVariable: "Add Variable"
      },
      queues: {
        title: "Queues & Chatbot",
        table: {
          name: "Name",
          color: "Color",
          greeting: "Greeting Message",
          actions: "Actions"
        },
        toasts: {
          deleted: "Queue removed successfully"
        },
        buttons: {
          add: "Add Queue"
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage:
            "Are you sure? This action cannot be undone! The tickets from this queue will still exist but will no longer be assigned to any queue."
        }
      },
      queueSelect: {
        inputLabel: "Queues"
      },
      access: {
        title: "Roles and sectors",
        noPage: "Your access role does not include this page. If you need it, talk to the administrator.",
        save: "Save",
        cancel: "Cancel",
        editAction: "Edit",
        deleteAction: "Delete",
        confirmDelete: "Delete {{name}}?",
        scopes: {
          own: {
            short: "Own only",
            label: "Only what is theirs",
            hint: "Conversations, customers, deals and tasks they are responsible for, plus conversations waiting in their queues."
          },
          sector: {
            short: "Their sectors",
            label: "Their sectors",
            hint: "Everything in the queues, pipelines and people of the sectors they belong to."
          },
          company: {
            short: "Whole company",
            label: "The whole company",
            hint: "Everyone's conversations, customers, deals and tasks."
          }
        },
        groups: {
          team: "Team",
          customers: "Customers and records",
          marketing: "Marketing",
          reports: "Reports",
          setup: "System setup"
        },
        permissions: {
          team_reassign: "Reassign customers, conversations and deals",
          users_manage: "Add and edit team members",
          ai_approvals: "Decide AI approvals",
          contacts_transfer: "Import and export contacts",
          contacts_delete: "Delete contacts",
          tickets_delete: "Delete conversations",
          deals_delete: "Delete deals",
          campaigns_manage: "Create and send campaigns",
          contents_manage: "Create recurring content",
          flows_manage: "Create and publish flows",
          reports_view: "View dashboard and reports",
          costs_view: "View WhatsApp costs",
          agenda_configure: "Set up the calendar",
          pipelines_manage: "Set up pipelines and stages",
          queues_manage: "Set up queues",
          ai_manage: "Set up AI agents",
          integrations_manage: "Set up integrations",
          connections_manage: "Set up connections",
          settings_manage: "General settings and billing"
        },
        roles: {
          tab: "Roles",
          hint: "A role defines whose data a person sees and what they can do. It is chosen on each user and takes effect immediately.",
          new: "New role",
          edit: "Edit role",
          name: "Role name",
          scope: "Whose data they see",
          permissions: "What they can do",
          permissionsHint: "Handling conversations and using the CRM, calendar and tasks is part of every role.",
          users: "People with this role: {{n}}",
          adminAll: "Full access. Cannot be changed.",
          noPermissions: "Everyday use, no extra permissions.",
          saved: "Role saved.",
          deleted: "Role deleted.",
          deleteHint: "Only a role nobody is using can be deleted."
        },
        sectors: {
          tab: "Sectors",
          hint: "A sector groups people, queues, pipelines and connections. Sector roles, such as Manager, follow everything in their sectors. A person can be in more than one.",
          new: "New sector",
          edit: "Edit sector",
          name: "Sector name",
          namePlaceholder: "E.g. New cars, Used cars, After-sales",
          empty: "No sectors yet. Create one for each area and add the manager together with their team.",
          noOptions: "Nothing to choose",
          links: {
            userIds: "People",
            queueIds: "Queues",
            pipelineIds: "Pipelines",
            whatsappIds: "Connections"
          },
          linkHints: {
            userIds: "The manager and their team.",
            queueIds: "The manager sees every conversation in these queues.",
            pipelineIds: "The manager sees every deal in these pipelines.",
            whatsappIds: "The manager sends campaigns through these connections."
          },
          saved: "Sector saved.",
          deleted: "Sector deleted.",
          deleteHint: "People, queues, pipelines and connections remain. Only the grouping is removed."
        }
      },
      users: {
        title: "Users",
        table: {
          sectors: "Sectors",
          name: "Name",
          email: "Email",
          profile: "Profile",
          actions: "Actions"
        },
        buttons: {
          add: "Add User"
        },
        toasts: {
          deleted: "User deleted successfully."
        },
        confirmationModal: {
          deleteTitle: "Delete",
          deleteMessage:
            "All user data will be lost. Open tickets from this user will be moved to the queue."
        }
      },
      helps: {
        title: "Help Center"
      },
      about: {
        aboutthe: "About the",
        copyright: "Free software licensed under the AGPLv3",
        buttonclose: "Close",
        title: "About the system",
        abouttitle: "Origin and improvements",
        aboutdetail: "This system is indirectly derived from the Whaticket Community project, with improvements shared by the developers of the EquipeChat system through the VemFazer channel on YouTube, later improved by Claudemir Todo Bom.",
        aboutauthorsite: "Author's site",
        aboutwhaticketsite: "Whaticket Community site on Github",
        aboutvemfazersite: "Vem Fazer channel site on Github",
        licenseheading: "Open Source License",
        licensedetail: "This system is licensed under the GNU Affero General Public License version 3 (AGPLv3), which means that any user who has access to this application has the right to obtain the source code of the version in use. More information at the links below:",
        licensefulltext: "Full text of the license",
        licensesourcecode: "Source code of this version",
        licenseShort: "Free software licensed under the AGPLv3.",
        sourceCodeOnRequest: "The source code of this version can be requested from the system administrator."
      },
      schedules: {
        title: "Schedules",
        confirmationModal: {
          deleteTitle: "Are you sure you want to delete this Schedule?",
          deleteMessage: "This action cannot be undone."
        },
        table: {
          contact: "Contact",
          body: "Message",
          sendAt: "Scheduling Date",
          sentAt: "Sending Date",
          status: "Status",
          actions: "Actions"
        },
        buttons: {
          add: "New Schedule"
        },
        toasts: {
          deleted: "Schedule deleted successfully."
        }
      },
      tags: {
        title: "Tags",
        confirmationModal: {
          deleteTitle: "Are you sure you want to delete this Tag?",
          deleteMessage: "This action cannot be undone."
        },
        table: {
          name: "Name",
          color: "Color",
          tickets: "Tickets",
          contacts: "Contacts",
          actions: "Actions",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "New Tag"
        },
        toasts: {
          deleted: "Tag deleted successfully."
        }
      },
      whitelabel: {
        primaryColorLight: "Primary color light",
        primaryColorDark: "Primary color dark",
        lightLogo: "App logo light",
        darkLogo: "App logo dark",
        favicon: "App logo favicon",
        appname: "App name",
        logoHint: "Prefer SVG and aspect of 28:10",
        faviconHint: "Prefer square SVG image or 512x512 PNG",
        loginLinks: "Login links",
        loginLinksHint:
          "Add title and URL pairs to display below the login box on desktop and mobile.",
        linkTitle: "Link title",
        linkUrl: "Link URL",
        removeLink: "Remove link",
        sidePanelImage: "Login side panel image",
        sidePanelImageHint:
          "Displayed on the left side of the login form on desktop layouts.",
        backgroundContent: "Login background content",
        backgroundContentHint:
          "Supports images, SVG files, and MP4 videos for the login screen background.",
        noFileSelected: "No file selected yet.",
        buildExtension: "Build WA Session Capture extension",
        buildingExtension: "Building extension…",
        downloadExtension: "Download extension",
        extensionHint:
          "Builds a whitelabeled Chrome extension. The downloaded ZIP already contains the extension files: extract it and load the extracted folder as an unpacked extension.",
        extensionBuildStarted:
          "Extension build started. You will be notified when it is ready.",
        extensionBuildFailed: "Could not start the extension build.",
        extensionBuilt: "Extension built successfully.",
        extensionBuildUnknownError: "Unknown build error."
      },
      settings: {
        restartBackend: {
          button: "Restart Backend",
          restarting: "Restarting…",
          success: "Backend restart initiated.",
          error: "Failed to restart backend."
        },
        group: {
          general: "General",
          timeouts: "Timeouts",
          officeHours: "Office Hours",
          groups: "Groups",
          confidenciality: "Confidentiality",
          api: "API",
          externalServices: "External Services",
          serveradmin: "Server Administration"
        },
        success: "Setting saved successfully.",
        copiedToClipboard: "Copied to clipboard",
        title: "Settings",
        chatbotTicketTimeout: "Chatbot ticket timeout (minutes)",
        chatbotTicketTimeoutAction: "Action after chatbot timeout",
        settings: {
          userCreation: {
            name: "User creation",
            options: {
              enabled: "Enabled",
              disabled: "Disabled"
            }
          }
        },
        validations: {
          title: "validations",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        OfficeManagement: {
          title: "Office Management",
          options: {
            disabled: "disabled",
            ManagementByDepartment: "Management By Department",
            ManagementByCompany: "Management By Company"
          }
        },
        outOfHoursAction: {
          title: "Out of Hours Action",
          options: {
            pending: "Leave as pending",
            closed: "Close ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignore Group Messages",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        soundGroupNotifications: {
          title: "Sound on Group Notifications",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        groupsTab: {
          title: "Groups Tab",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        VoiceAndVideoCalls: {
          title: "Voice and video calls",
          options: {
            enabled: "Ignore",
            disabled: "unavailability report"
          }
        },
        AutomaticChatbotOutput: {
          title: "Automatic Chatbot Output",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        ShowNumericEmoticons: {
          title: "Display numeric emojis in the queue",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        QuickMessages: {
          title: "Quick Messages",
          options: {
            enabled: "By company",
            disabled: "By User"
          }
        },
        AllowRegistration: {
          title: "Allow Registration",
          options: {
            enabled: "enabled",
            disabled: "disabled"
          }
        },
        MultiThreadedWbot: {
          title: "Multithreaded WhatsApp Worker",
          options: {
            enabled: "Enabled",
            disabled: "Disabled"
          }
        },
        FileUploadLimit: {
          title: "File Upload Limit (MB)"
        },
        FileDownloadLimit: {
          title: "File Download Limit (MB)"
        },
        messageVisibility: {
          title: "Message Visibility",
          options: {
            respectMessageQueue: "Respect queue of message",
            respectTicketQueue: "Respect queue of ticket"
          }
        },
        keepQueueAndUser: {
          title: "Keep queue and user on closed ticket",
          options: {
            enabled: "Enabled",
            disabled: "Disabled"
          }
        },
        GracePeriod: {
          title: "Subscription Grace Period (days)"
        },
        ticketAcceptedMessage: {
          title: "Ticket Accepted Message",
          placeholder: "Enter your ticket accepted message here"
        },
        transferMessage: {
          title: "Transfer Message",
          placeholder: "Enter your transfer message here"
        },
        campaignSellerButtons: {
          title: "Campaign buttons that go straight to seller rotation",
          placeholder: "E.g.: BUY NOW, TALK TO A SELLER",
          helper:
            "Comma separated. When the customer taps (or types) one of these buttons, the lead goes straight to the next seller. Empty: any campaign button triggers."
        },
        mustacheVariables: {
          title: "Available variables:"
        },
        WelcomeGreeting: {
          greetings: "Hello",
          welcome: "Welcome to",
          expirationTime: "Active until"
        },
        Options: {
          title: "Options"
        },
        Companies: {
          title: "Companies"
        },
        schedules: {
          title: "schedules",
          updateToNewFormat: "Update to new format"
        },
        Plans: {
          title: "Plans",
          public: "Public",
          usersLimit: "Users limit",
          connectionsLimit: "Connections limit",
          queuesLimit: "Queues limit",
          currencyCode: "Currency code (ISO 4217)"
        },
        Help: {
          title: "Help"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Pasarelas de pago"
        },
        i18nSettings: {
          title: "Translations"
        },
        AIProvider: {
          title: "AI Provider"
        },
        AudioTranscriptions: {
          title: "Audio Transcriptions"
        },
        TagsMode: {
          title: "Tags Mode",
          options: {
            ticket: "Ticket",
            contact: "Contact",
            both: "Ticket and Contact"
          }
        },
        docker: {
          title: "Docker Containers",
          description:
            "Manage the server containers: check for image updates, pull+restart or restart.",
          selfBadge: "this backend",
          notChecked: "Not checked",
          updateAvailable: "Update available",
          upToDate: "Up to date",
          unavailable: "Unavailable",
          unavailableMessage:
            "Docker service unavailable on this server. Check if the Docker socket is mounted in the backend container.",
          columns: {
            name: "Name",
            image: "Image",
            state: "State",
            created: "Created",
            update: "Update",
            actions: "Actions"
          },
          actions: {
            refreshList: "Refresh list",
            checkUpdates: "Check for updates",
            checkUpdate: "Check for update",
            updateBackendFrontend: "Update backend & frontend",
            updatingBackendFrontend: "Updating backend & frontend...",
            update: "Pull + restart",
            restart: "Restart"
          },
          toasts: {
            updateAvailable: "Update available for {{name}}",
            selfUpdate:
              "The backend is being updated and will restart. Wait a few moments and reload the page.",
            selfRestart:
              "The backend is restarting. Wait a few moments and reload the page.",
            restarted: "{{name}} restarted",
            noUpdates: "No updates available."
          },
          confirm: {
            updateTitle: "Update {{name}}",
            updateAllTitle: "Update backend & frontend",
            updateAllBody:
              "Backend and frontend containers will be updated (pull + recreate). The backend container will restart and the application will be unavailable for a few moments. Do you want to continue?",
            restartTitle: "Restart {{name}}",
            updateBody:
              'The image "{{image}}" will be pulled and the container will be recreated with the new version. Do you want to continue?',
            restartBody:
              'The container "{{name}}" will be restarted. Do you want to continue?',
            selfWarning:
              "This is the backend container: the application will be unavailable for a few moments."
          },
          dashboardBanner: {
            title: "Container updates available",
            description: "Backend and/or frontend image updates are available.",
            updateAll: "Update backend & frontend",
            updating: "Updating...",
            confirmBody:
              "Backend and frontend containers will be updated (pull + recreate). The backend container will restart and the application will be unavailable for about 1 minute. Do you want to continue?"
          }
        }
      },
      messagesList: {
        mediaRetry: "Media not loaded — download now",
        header: {
          assignedTo: "Assigned to:",
          buttons: {
            return: "Return",
            resolve: "Resolve",
            reopen: "Reopen",
            accept: "Accept",
            call: "Call",
            endCall: "End Call"
          }
        },
        openPaymentLink: "Open payment link"
      },
      messagesInput: {
        placeholderShort: "Message",
        placeholderOpen: "Type a message",
        placeholderClosed: "Reopen or accept this ticket to send a message.",
        signMessage: "Sign",
        replying: "Replying",
        editing: "Editing"
      },
      message: {
        edited: "Edited",
        forwarded: "Forwarded"
      },

      contactDrawer: {
        header: "Contact Information",
        buttons: {
          edit: "Edit Contact"
        },
        extraInfo: "Other information"
      },
      ticketOptionsMenu: {
        schedule: "Schedule",
        delete: "Delete",
        transfer: "Transfer",
        appointmentsModal: {
          title: "Ticket Notes",
          textarea: "Note",
          placeholder: "Insert the information you want to record here"
        },
        confirmationModal: {
          title: "Delete contact ticket",
          message: "Attention! All messages related to the ticket will be lost."
        },
        buttons: {
          delete: "Delete",
          cancel: "Cancel"
        }
      },
      confirmationModal: {
        buttons: {
          confirm: "Ok",
          cancel: "Cancel"
        }
      },
      messageOptionsMenu: {
        delete: "Delete",
        edit: "Edit",
        forward: "Forward",
        history: "History",
        reply: "Reply",
        confirmationModal: {
          title: "Delete message?",
          message: "This action cannot be undone."
        }
      },
      messageHistoryModal: {
        close: "Close",
        title: "Message edit history"
      },
      presence: {
        unavailable: "Unavailable",
        available: "Available",
        composing: "Composing...",
        recording: "Recording...",
        paused: "Paused"
      },
      privacyModal: {
        title: "Edit Whatsapp Privacy",
        buttons: {
          cancel: "Cancel",
          okEdit: "Save"
        },
        form: {
          menu: {
            all: "All",
            none: "Nobody",
            contacts: "My contacts",
            contact_blacklist: "Selected contacts",
            match_last_seen: "Match Last Seen",
            known: "Known",
            disable: "Disabled",
            hrs24: "24 Hours",
            dias7: "7 Days",
            dias90: "90 Days"
          },
          readreceipts: "To update the Read Receipts privacy",
          profile: "To update the Profile Picture privacy",
          status: "To update the Messages privacy",
          online: "To update the Online privacy",
          last: "To update the LastSeen privacy",
          groupadd: "To update the Groups Add privacy",
          calladd: "To update the Call Add privacy",
          disappearing: "To update the Default Disappearing Mode"
        }
      },
      phoneNumberInput: {
        country: "Country",
        phoneNumber: "Phone Number",
        localNumber: "Local Number"
      },
      frontendErrors: {
        ERR_CONFIG_ERROR: "Configuration error. Please contact support.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Clock out of sync. Please check the date and time settings of your device.",
        ERR_BACKEND_UNREACHABLE: "Backend unreachable. Please try again later.",
        ERR_BACKEND_NOT_READY:
          "Backend is starting up and not ready yet. Retrying automatically."
      },
      backendErrors: {
        ERR_CRM_PIPELINE_NOT_FOUND: "Pipeline not found.",
        ERR_CRM_PIPELINE_NAME_REQUIRED: "Enter the pipeline name.",
        ERR_CRM_PIPELINE_HAS_DEALS: "This pipeline has deals. Deactivate it instead of deleting.",
        ERR_CRM_PIPELINE_NEEDS_OPEN_STAGE: "The pipeline needs at least one in-progress stage.",
        ERR_CRM_PIPELINE_NEEDS_WON_STAGE: "The pipeline needs at least one won stage.",
        ERR_CRM_PIPELINE_NEEDS_LOST_STAGE: "The pipeline needs at least one lost stage.",
        ERR_CRM_STAGE_NAME_REQUIRED: "Enter the stage name.",
        ERR_CRM_STAGE_NOT_FOUND: "Stage not found.",
        ERR_CRM_STAGE_INVALID_KIND: "Invalid stage type.",
        ERR_CRM_STAGE_KIND_HAS_DEALS: "Cannot change the type of a stage that has deals.",
        ERR_CRM_STAGE_HAS_DEALS: "This stage has deals. Move them before deleting.",
        ERR_CRM_STAGE_ORDER_INVALID: "Invalid stage order. Reload the page.",
        ERR_CRM_DEAL_NOT_FOUND: "Deal not found.",
        ERR_CRM_CONTACT_REQUIRED: "Select the contact (customer).",
        ERR_CRM_LOST_REASON_REQUIRED: "Enter the loss reason.",
        ERR_CRM_USER_NOT_FOUND: "Owner not found.",
        ERR_CRM_DEAL_TITLE_REQUIRED: "Enter the deal title.",
        ERR_CRM_NOTE_REQUIRED: "Write the note.",
        ERR_FLOW_NOT_FOUND: "Flow not found.",
        ERR_FLOW_NAME_REQUIRED: "Enter the flow name.",
        ERR_FLOW_NOT_PUBLISHED: "Publish the flow before activating it.",
        ERR_FLOW_ACTIVE: "Pause the flow before deleting it.",
        ERR_FLOW_RUN_NOT_FOUND: "Run not found.",
        ERR_FLOW_NUMBER_REQUIRED: "Enter the number.",
        ERR_FLOW_TEST_CONTACT_REQUIRED: "Enter the test number.",
        ERR_FLOW_NOT_MANUAL: "This flow cannot be started manually (it must be active and have a manual trigger).",
        ERR_FLOW_TEST_FAILED: "Could not start the test.",
        ERR_FLOW_INVALID: "The flow has issues to fix.",
        ERR_METRICS_INVALID_PERIOD: "Invalid period: the start date must be before the end date.",
        ERR_REPORT_PERIOD_TOO_LONG: "Period too long: use at most 366 days.",
        ERR_REPORT_ITEM_REQUIRED: "Choose a send to see its recipients.",
        ERR_METRICS_PERIOD_TOO_LONG: "Period too long: choose up to 2 years.",
        ERR_SOURCE_NOT_FOUND: "Source not found.",
        ERR_SOURCE_INVALID_KEY: "Invalid key: use lowercase letters, numbers, _ or - (2 to 40).",
        ERR_SOURCE_NAME_REQUIRED: "Enter the source name.",
        ERR_SOURCE_KEY_IN_USE: "A source with this key already exists.",
        ERR_SOURCE_ACTIVE: "Disable the source before deleting it.",
        ERR_DEFAULT_QUEUE_NOT_FOUND: "Default queue not found.",
        ERR_CONTENT_NOT_FOUND: "Content not found.",
        ERR_CONTENT_NAME_REQUIRED: "Enter the content name.",
        ERR_CONTENT_CATEGORY_NOT_FOUND: "Category not found.",
        ERR_CONTENT_FINISHED: "Finished content cannot be changed.",
        ERR_CONTENT_ACTIVE: "Pause the content before deleting it.",
        ERR_CONTENT_CATEGORY_INACTIVE: "The content's category is disabled.",
        ERR_CONTENT_CONNECTION_REQUIRED: "Choose the sending connection.",
        ERR_CONTENT_OFFICIAL_CONNECTION: "An official template requires an official connection.",
        ERR_CONTENT_TEMPLATE_REQUIRED: "Choose the template.",
        ERR_CONTENT_BAILEYS_CONNECTION: "Free text requires a regular (non-official) connection.",
        ERR_CONTENT_TEXT_REQUIRED: "Write the message text.",
        ERR_CONTENT_AUDIENCE_REQUIRED: "Define the audience: check all contacts or choose a filter.",
        ERR_CONTENT_SCHEDULE_REQUIRED: "Fill in the schedule (date, time and days).",
        ERR_CONTENT_SCHEDULE_PAST: "The schedule has no future sends.",
        ERR_CONTENT_NOT_ACTIVE: "The content is not active.",
        ERR_CONTENT_INVALID_STATUS: "Invalid status.",
        ERR_CONTENT_TEST_NUMBER: "Enter a valid number with area code.",
        ERR_CONTENT_TEST_FAILED: "Test send failed:",
        ERR_CONTENT_INVALID_LIMIT: "Invalid limit (1 to 100 sends, 1 to 365 days).",
        ERR_CONTENT_KEYWORDS_REQUIRED: "Enter at least one opt-out word.",
        ERR_CONTENT_INVALID_RATE: "Invalid rate: 1 to 300 messages per minute.",
        ERR_CONTENT_CATEGORY_NAME_REQUIRED: "Enter the category name.",
        ERR_CONTENT_CATEGORY_INVALID_KEY: "Invalid category name (use at least 2 letters or numbers).",
        ERR_CONTENT_CATEGORY_KEY_IN_USE: "A category with this name already exists.",
        ERR_INVALID_DOCUMENT: "Invalid CPF/CNPJ.",
        ERR_DOCUMENT_IN_USE: "This CPF/CNPJ is already on another contact.",
        ERR_INVALID_ID: "Invalid identifier.",
        ERR_INTERNAL: "Internal server error. Please contact support.",
        ERR_UNAUTHORIZED: "You are not authorized to perform this action.",
        ERR_FORBIDDEN: "You do not have permission to access this resource.",
        ERR_CHECK_NUMBER: "Check the number and try again.",
        ERR_NO_OTHER_WHATSAPP: "There must be at least one default WhatsApp.",
        ERR_NO_DEF_WAPP_FOUND:
          "No default WhatsApp found. Check the connections page.",
        ERR_WAPP_NOT_INITIALIZED:
          "This WhatsApp session has not been initialized. Check the connections page.",
        ERR_WAPP_CHECK_CONTACT:
          "Could not check WhatsApp contact. Check the connections page.",
        ERR_WAPP_INVALID_CONTACT: "This is not a valid WhatsApp number.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Could not download media from WhatsApp. Check the connections page.",
        ERR_INVALID_CREDENTIALS: "Authentication error. Please try again.",
        ERR_SENDING_WAPP_MSG:
          "Error sending WhatsApp message. Check the connections page.",
        ERR_WA_WINDOW_CLOSED:
          "The Meta 24h window has closed. Send a template to resume the conversation.",
        ERR_WA_TEMPLATES_UNAVAILABLE:
          "Could not load the templates of the official connection. Try again in a moment.",
        ERR_WA_TEMPLATE_NOT_ALLOWED:
          "This template is not allowed for agents on this connection.",
        ERR_WA_TEMPLATE_TICKET_NOT_OPEN:
          "Accept or reopen the conversation before sending the template.",
        ERR_WA_TEMPLATE_MISSING_FIELD:
          "Fill in all template variables.",
        ERR_WA_TEMPLATE_MISSING_MEDIA:
          "This template needs an attachment.",
        ERR_WA_TEMPLATE_INVALID_MEDIA:
          "The attachment is not of the type this template accepts.",
        ERR_WA_TEMPLATE_SEND_FAILED:
          "Meta did not accept the template. Check the variables and the attachment.",
        ERR_WA_OFFICIAL_LIMIT_REACHED:
          "Sending blocked: this official connection reached its monthly message limit (or is manually blocked). Release it under Costs / Usage.",
        ERR_DELETE_WAPP_MSG: "Could not delete WhatsApp message.",
        ERR_EDITING_WAPP_MSG: "Could not edit WhatsApp message.",
        ERR_OTHER_OPEN_TICKET:
          "There is already an open ticket for this contact.",
        ERR_SESSION_EXPIRED: "Session expired. Please log in.",
        ERR_USER_CREATION_DISABLED:
          "User creation has been disabled by the administrator.",
        ERR_NOT_FOUND: "Record not found.",
        ERR_CONTACT_OTHER_OWNER: "This number already belongs to another salesperson. Ask your manager to transfer it.",
        ERR_SECTOR_NAME_REQUIRED: "Give the sector a name.",
        ERR_SECTOR_NOT_FOUND: "Sector not found.",
        ERR_ROLE_NOT_FOUND: "Access role not found.",
        ERR_ROLE_ADMIN_LOCKED: "The Administrator role cannot be changed.",
        ERR_ROLE_NAME_REQUIRED: "Give the role a name.",
        ERR_ROLE_SCOPE_INVALID: "Choose whose data the role can see.",
        ERR_ROLE_DEFAULT_LOCKED: "Built-in roles can be edited but not deleted.",
        ERR_ROLE_IN_USE: "This role is in use. Change those people to another role before deleting it.",
        ERR_USER_SECTOR_REQUIRED: "Choose one of your sectors for this person.",
        ERR_LAST_ADMIN: "The company needs at least one administrator.",
        ERR_NO_AGENT_FOUND: "Agent not found.",
        ERR_AGENT_NOT_APPROVED: "The agent must pass the test and be published before serving.",
        ERR_AGENT_INCOMPLETE: "Fix the required items before continuing.",
        ERR_AGENT_NO_KEY: "This agent has no Anthropic key.",
        ERR_AGENT_KEY_INVALID: "Anthropic refused this agent's key. Check it in the Role step.",
        ERR_AGENT_NO_CREDIT: "The Anthropic account is out of credit.",
        ERR_AGENT_MODEL_UNAVAILABLE: "The model is not available for this Anthropic key.",
        ERR_AGENT_BUILDER_FAILED: "AI did not respond right now. Try again in a few minutes.",
        ERR_AGENT_BUILDER_BAD_ANSWER: "AI returned an incomplete answer. Try again.",
        ERR_AGENT_JOB_RUNNING: "AI is still working on this agent. Wait for it to finish.",
        ERR_AGENT_JOB_INTERRUPTED: "The work was interrupted. Start again.",
        ERR_AGENT_CONVERT_FIRST: "Convert the instructions to the timeline first.",
        ERR_AGENT_NOTHING_TO_CONVERT: "There are no instructions to convert.",
        ERR_AGENT_NOTHING_TO_FIX: "The last test found nothing to fix.",
        ERR_AGENT_NOTHING_PUBLISHED: "This agent has not been published yet.",
        ERR_AGENT_IMPROVEMENT_OUTDATED: "This fix is no longer valid. Test the agent again.",
        ERR_NO_PERMISSION:
          "You do not have permission to access this resource.",
        ERR_DUPLICATED_CONTACT: "A contact with this number already exists.",
        ERR_NO_SETTING_FOUND: "No setting found with this ID.",
        ERR_NO_CONTACT_FOUND: "No contact found with this ID.",
        ERR_NO_TICKET_FOUND: "No ticket found with this ID.",
        ERR_NO_USER_FOUND: "No user found with this ID.",
        ERR_NO_WAPP_FOUND: "No WhatsApp found with this ID.",
        ERR_CREATING_MESSAGE: "Error creating message in the database.",
        ERR_CREATING_TICKET: "Error creating ticket in the database.",
        ERR_FETCH_WAPP_MSG:
          "Error fetching message from WhatsApp, perhaps it is too old.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "This color is already in use, choose another.",
        ERR_WAPP_GREETING_REQUIRED:
          "Greeting message is mandatory when there is more than one queue.",
        ERR_SUBSCRIPTION_CHECK_FAILED: "Subscription check failed.",
        ERR_WAPP_NOT_FOUND: "Connection unavailable.",
        ERR_SUBSCRIPTION_EXPIRED: "Your subscription has expired.",
        ERR_UNKOWN: "Unknown error.",
        ERR_VISIT_NAME_REQUIRED: "Enter the client's name.",
        ERR_VISIT_PHONE_REQUIRED: "Enter a valid client WhatsApp (with area code).",
        ERR_VISIT_PIPELINE_REQUIRED: "Choose the visit pipeline.",
        ERR_VISIT_SELLER_REQUIRED: "Choose the salesperson for the preferred client.",
        ERR_VISIT_NO_SELLER_PRESENT: "No salesperson marked as present in today's rotation.",
        ERR_VISIT_SELLER_NOT_FOUND: "Salesperson not found.",
        ERR_VISIT_NOT_FOUND: "Visit not found.",
        ERR_VISIT_INVALID_STATUS: "Invalid visit result.",
        ERR_WALLET_USER_NOT_FOUND: "Target user not found.",
        ERR_WALLET_NOTHING_TO_TRANSFER: "Select the clients to transfer.",
        ERR_TICKET_VIEWS_LIMIT: "Limit of 20 saved views. Delete one to save another.",
        ERR_TICKET_VIEWS_INVALID: "Invalid saved views.",
        ERR_LEAD_FORM_NAME_REQUIRED: "Enter the form name.",
        ERR_LEAD_FORM_EVENT_INVALID: "Invalid event: use lowercase letters, numbers, _ . -.",
        ERR_LEAD_FORM_ORIGIN_INVALID: "Invalid site in the allowed sites list.",
        ERR_LEAD_FORM_REDIRECT_INVALID: "Invalid thank-you page: use an address starting with https://.",
        ERR_LEAD_FORM_NOT_FOUND: "Form not found.",
        ERR_API_TOKEN_NAME_REQUIRED: "Enter the token name.",
        ERR_API_TOKEN_SCOPE_REQUIRED: "Choose at least one purpose.",
        ERR_API_TOKEN_NOT_FOUND: "Token not found.",
        ERR_API_TOKEN_WHATSAPP_REQUIRED: "Pass a connection (whatsappId) of this company.",
        ERR_LEAD_FORM_FLOW_NOT_FOUND: "Flow not found.",
        ERR_LEAD_FORM_FLOW_NO_TRIGGER: "This flow does not start with \"API event\". Choose another or create a new one.",
        ERR_LEAD_FORM_FLOW_NO_EVENT: "The flow trigger has no event code.",
        ERR_LEAD_FORM_REQUIRED_FIELD: "Fill in the required fields.",
        ERR_CRM_TASK_TITLE_REQUIRED: "Enter what to do.",
        ERR_CRM_TASK_DUE_INVALID: "Invalid date and time.",
        ERR_CRM_TASK_NOT_FOUND: "Task not found.",
        ERR_CRM_TASK_FORBIDDEN: "Only the assignee, the creator or an admin can change this task.",
        ERR_CRM_TASK_ASSIGNEE_NOT_FOUND: "Assignee not found.",
        ERR_CRM_TASK_DEAL_OTHER_CONTACT: "The deal belongs to another customer.",
        ERR_CRM_TASK_STATUS_INVALID: "Invalid status.",
        ERR_AGENT_APPROVAL_NOT_FOUND: "Approval not found.",
        ERR_AGENT_APPROVAL_FORBIDDEN: "You cannot decide this approval.",
        ERR_AGENT_APPROVAL_ALREADY_DECIDED: "This approval was already decided.",
        ERR_FOLLOWUP_RULE_NOT_FOUND: "Follow-up rule not found.",
        ERR_FOLLOWUP_TRIGGER_INVALID: "Invalid trigger.",
        ERR_FOLLOWUP_NAME_REQUIRED: "Give the rule a name.",
        ERR_FOLLOWUP_AGENT_REQUIRED: "Choose the AI agent that will follow up.",
        ERR_FOLLOWUP_CONNECTION_INVALID: "Invalid connection.",
        ERR_FOLLOWUP_PIPELINE_REQUIRED: "Choose the pipeline of the stalled deals.",
        ERR_FOLLOWUP_TASK_RULE_EXISTS: "There is already an AI tasks rule. Edit the existing one.",
        ERR_APPOINTMENT_TYPE_NOT_FOUND: "Appointment type not found.",
        ERR_APPOINTMENT_TYPE_NAME_REQUIRED: "Give the appointment type a name.",
        ERR_APPOINTMENT_API_URL_INVALID: "Invalid API address (use http:// or https://).",
        ERR_APPOINTMENT_API_REQUIRED: "Set the workshop API address before turning it on.",
        ERR_APPOINTMENT_CAR_NAME_REQUIRED: "Enter the car name.",
        ERR_APPOINTMENT_CAR_NOT_FOUND: "Car not found.",
        ERR_APPOINTMENT_CAR_IN_USE: "This car has test drives booked. Deactivate it instead of deleting.",
        ERR_APPOINTMENT_DATE_INVALID: "Invalid date.",
        ERR_APPOINTMENT_NOT_FOUND: "Appointment not found.",
        ERR_APPOINTMENT_NOT_ACTIVE: "This appointment is already closed or canceled.",
        ERR_APPOINTMENT_STATUS_INVALID: "Invalid status.",
        ERR_CAMPAIGN_TAG_NOT_FOUND: "Tag not found.",
        ERR_CAMPAIGN_CARD_FILE_REQUIRED: "Choose the card file.",
        ERR_CAMPAIGN_CARD_INVALID: "Invalid carousel card.",
        ERR_CAMPAIGN_CARD_MEDIA_TYPE: "Cards accept only images or videos.",
        ERR_CAMPAIGN_QUEUE_NOT_FOUND: "Queue not found.",
        ERR_MEDIA_NOT_RETRYABLE: "This media cannot be downloaded again.",
        ERR_MEDIA_DOWNLOAD_FAILED: "Could not download the media now (Meta keeps it for 7 days). Try again later."
      },
      phoneCall: {
        hangup: "Hang up"
      },
      wavoipModal: {
        title: "Enter your Wavoip connection token",
        instructions:
          "By accessing the address below you can create an account with 50 free calls for testing",
        coupon: ""
      },
      openHours: {
        title: "Business Hours",
        timezone: {
          placeholder: "Select time zone",
          searchPlaceholder: "Type to search...",
          selected: "Selected time zone"
        },
        tabs: {
          weekly: "Weekly Hours",
          overrides: "Exceptions and Holidays"
        },
        weekly: {
          title: "Weekly Business Hours",
          description:
            "Configure regular business hours for each day of the week.",
          rule: "Rule",
          days: "Days of the Week",
          hours: "Hours",
          closedMessage: "Closed (no hours defined)",
          addHour: "Add Hours",
          addRule: "Add New Weekly Rule",
          from: "From",
          to: "To",
          until: "to"
        },
        overrides: {
          title: "Exceptions and Holidays",
          description:
            "Configure specific dates with special hours or closures (holidays, events, etc.).",
          exception: "Exception",
          date: "Date",
          label: "Description",
          labelPlaceholder: "E.g.: Christmas, Carnival...",
          repeat: "Repeat",
          repeatNone: "Don't repeat",
          repeatYearly: "Yearly",
          closedDay: "Closed on this day",
          specialHours: "Special Hours",
          addHour: "Add Hours",
          addException: "Add Exception or Holiday",
          from: "From",
          to: "To",
          until: "to"
        },
        days: {
          mon: "Monday",
          tue: "Tuesday",
          wed: "Wednesday",
          thu: "Thursday",
          fri: "Friday",
          sat: "Saturday",
          sun: "Sunday"
        }
      }
    }
  }
};

export { messages };
