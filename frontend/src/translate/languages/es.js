const messages = {
  es: {
    translations: {
      date: {
        yesterday: "Ayer"
      },
      common: {
        search: "Buscar",
        filter: "Filtrar",
        edit: "Editar",
        delete: "Eliminar",
        cancel: "Cancelar",
        save: "Guardar",
        confirm: "Confirmar",
        confirmation: "Confirmación",
        areyousure: "¿Estás seguro?",
        close: "Cerrar",
        closed: "Cerrado",
        error: "Error",
        success: "Éxito",
        actions: "Acciones",
        add: "Añadir",
        name: "Nombre",
        email: "Correo electrónico",
        phone: "Teléfono",
        language: "Idioma",
        company: "Empresa",
        user: "Usuario",
        users: "Usuarios",
        connection: "Conexión",
        connections: "Conexiones",
        queue: "Cola",
        queues: "Colas",
        contact: "Contacto",
        messages: "Mensajes",
        whatsappNumber: "Número de WhatsApp",
        dueDate: "Fecha de vencimiento",
        copy: "Copiar",
        paste: "Pegar",
        proceed: "Proceder",
        enabled: "Activado",
        disabled: "Desactivado",
        undefined: "Indefinido",
        yes: "Sí",
        no: "No",
        noqueue: "Sin cola",
        rating: "Calificación",
        transferTo: "Transferir a",
        key: "Clave",
        value: "Valor",
        validations: {
          required: "Este campo es obligatorio",
          short: "Valor demasiado corto",
          long: "Valor demasiado largo",
          invalid: "Valor inválido",
          invalidEmail: "Correo electrónico inválido",
          invalidPhone: "Número de teléfono inválido"
        },
        status: "Estado",
        serverTime: "Hora del servidor:",
        clientTime: "Hora del cliente:",
        differenceMinutes: "Diferencia: {{count}} minuto(s)"
      },
      signup: {
        title: "Registrarse",
        toasts: {
          success: "Usuario creado con éxito. ¡Inicia sesión ahora!",
          fail: "Error al crear usuario. Verifica los datos proporcionados."
        },
        form: {
          name: "Nombre",
          email: "Correo electrónico",
          password: "Contraseña"
        },
        buttons: {
          submit: "Registrarse",
          login: "¿Ya tienes una cuenta? ¡Inicia sesión!"
        }
      },
      login: {
        welcome: "Bienvenido de nuevo",
        subtitle: "Ingrese con su correo y contraseña para acceder al panel.",
        tagline: "Atención, CRM y automatizaciones en un solo lugar.",
        description: "Todas las conversaciones de su empresa en una sola pantalla, con filas, equipos e IA trabajando juntos.",
        features: ["WhatsApp oficial y código QR", "Embudos de ventas y automatizaciones", "Agentes de IA en la atención"],
        title: "Iniciar sesión",
        form: {
          email: "Correo electrónico",
          password: "Contraseña"
        },
        buttons: {
          submit: "Entrar",
          register: "¿No tienes una cuenta? ¡Regístrate!"
        }
      },
      companies: {
        title: "Registrar Empresa",
        form: {
          name: "Nombre de la Empresa",
          plan: "Plan",
          token: "Token",
          submit: "Registrar",
          success: "Empresa creada con éxito"
        }
      },
      companiesManager: {
        form: {
          campaigns: "Campañas",
          recurrence: "Recurrencia",
          monthly: "Mensual",
          bimonthly: "Bimestral",
          quarterly: "Trimestral",
          semiannual: "Semestral",
          annual: "Anual"
        },
        buttons: {
          clear: "Limpiar",
          accessAs: "Acceder como",
          incrementDueDate: "+ Vencimiento",
          user: "Usuario"
        },
        table: {
          campaigns: "Campañas",
          createdAt: "Creada el"
        },
        toasts: {
          loadError: "No se pudo cargar la lista de registros",
          operationSuccess: "Operación realizada con éxito",
          operationError: "No se pudo realizar la operación",
          operationErrorDuplicate:
            "No se pudo realizar la operación. Verifique si ya existe una empresa con el mismo nombre o si los campos fueron completados correctamente"
        },
        confirmationModal: {
          deleteTitle: "Eliminación de Registro",
          deleteMessage: "¿Realmente desea eliminar este registro?",
          impersonateTitle: "Acceder como",
          impersonateMessage: "¿Desea acceder al sistema como esta empresa?"
        }
      },
      auth: {
        toasts: {
          success: "Inicio de sesión exitoso"
        },
        token: "Token"
      },
      dashboard: {
        subtitle: "Resumen de la atención de la empresa",
        subtitleSector: "Resumen de la atención de sus sectores",
        now: "Ahora",
        inPeriod: "En el período",
        usersOnline: "Usuarios en línea",
        ticketsOpen: "Atenciones abiertas",
        ticketsDone: "Atenciones resueltas",
        totalTickets: "Total de atenciones",
        newContacts: "Nuevos contactos",
        avgServiceTime: "Tiempo promedio de atención",
        avgWaitTime: "Tiempo promedio de espera",
        ticketsOnPeriod: "Atenciones en el período",
        userCurrentStatus: "Estado (Actual)",
        filter: {
          period: "Período",
          custom: "Personalizado",
          last3days: "Últimos 3 días",
          last7days: "Últimos 7 días",
          last14days: "Últimos 14 días",
          last30days: "Últimos 30 días",
          last90days: "Últimos 90 días"
        },
        date: {
          start: "Fecha de inicio",
          end: "Fecha de fin"
        },
        ticketCountersLabels: {
          created: "Creado",
          closed: "Cerrado"
        },
        blog: {
          title: "Blog",
          loading: "Cargando publicaciones...",
          error: "No se pudieron cargar las publicaciones del blog.",
          empty: "No se encontraron publicaciones.",
          showAll: "Mostrar todas las publicaciones",
          showLess: "Mostrar menos",
          openPost: "Leer publicacion",
          previous: "Publicacion anterior",
          next: "Siguiente publicacion"
        }
      },
      connections: {
        title: "Conexiones",
        toasts: {
          deleted: "Conexión con WhatsApp eliminada con éxito"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "¿Estás seguro? Esta acción no se puede deshacer.",
          disconnectTitle: "Desconectar",
          disconnectMessage:
            "¿Estás seguro? Tendrás que escanear el código QR nuevamente.",
          closeTickets: "Cerrar todas las atenciones de esta conexión"
        },
        buttons: {
          add: "Agregar WhatsApp",
          disconnect: "Desconectar",
          tryAgain: "Intentar nuevamente",
          qrcode: "CÓDIGO QR",
          newQr: "Nuevo CÓDIGO QR",
          connecting: "Conectando"
        },
        toolTips: {
          disconnected: {
            title: "Error al iniciar sesión en WhatsApp",
            content:
              "Asegúrate de que tu teléfono esté conectado a internet y vuelve a intentarlo o solicita un nuevo código QR."
          },
          qrcode: {
            title: "Esperando lectura del código QR",
            content:
              "Haz clic en el botón 'CÓDIGO QR' y escanea el código QR con tu teléfono para iniciar la sesión."
          },
          connected: {
            title: "Conexión establecida"
          },
          timeout: {
            title: "Se perdió la conexión con el teléfono",
            content:
              "Asegúrate de que tu teléfono esté conectado a internet y WhatsApp esté abierto, o haz clic en 'Desconectar' para obtener un nuevo código QR."
          },
          passkey: {
            title: "Se requiere autenticación por passkey",
            content:
              "Haz clic en el botón de passkey y usa la extensión del navegador para capturar la sesión autenticada de WhatsApp Web."
          },
          refresh: "Actualizar",
          disconnect: "Desconectar",
          scan: "Escanear",
          newQr: "Nuevo Código QR",
          retry: "Intentar nuevamente",
          resetPasskey: "Restablecer sesión passkey"
        },
        table: {
          name: "Nombre",
          status: "Estado",
          lastUpdate: "Última actualización",
          default: "Predeterminado",
          actions: "Acciones",
          session: "Sesión"
        }
      },
      internalChat: {
        title: "Chat Interno"
      },
      ctwaReport: {
        title: "Leads Click-to-WhatsApp",
        hint:
          "Muestra de qué anuncio Click-to-WhatsApp vino cada conversación (atribución capturada de la API oficial). El origen también queda disponible para el agente de IA y para los webhooks (evento ctwa.lead).",
        apply: "Aplicar",
        startDate: "Desde",
        endDate: "Hasta",
        totalLeads: "Total de leads",
        empty: "Ningún lead de anuncio en el período.",
        noHeadline: "(sin título)",
        table: {
          ad: "Anuncio",
          adId: "ID del anuncio",
          type: "Origen",
          leads: "Leads",
          contacts: "Contactos",
          lastAt: "Último"
        }
      },
      agentBuilder: {
        timeline: "Pasos del agente",
        add: "Agregar",
        remove: "Quitar",
        back: "Volver a los agentes",
        previous: "Anterior",
        next: "Continuar",
        save: "Guardar",
        steps: {
          role: "Función",
          voice: "Forma de hablar",
          script: "Guion de la conversación",
          knowledge: "Lo que sabe",
          actions: "Lo que hace",
          limits: "Límites y traspaso",
          test: "Probar y activar"
        },
        stepHints: {
          role: "Qué resuelve este agente y para quién trabaja.",
          voice: "Cómo suena para el cliente.",
          script: "Las etapas que sigue, en orden. Arrastre para reordenar y abra para editar.",
          knowledge: "Las respuestas de su tienda. Lo que quede sin respuesta no lo inventa: dice que va a confirmar.",
          actions: "Lo que puede consultar y registrar solo.",
          limits: "Cuándo se detiene, qué nunca hace y a quién pasa la conversación.",
          test: "Clientes ficticios conversan con él antes que los suyos. Nada se envía ni se guarda."
        },
        status: {
          noKey: "Falta la clave de API",
          stages: "{{count}} etapa",
          stages_plural: "{{count}} etapas",
          pending: "{{count}} pregunta sin respuesta",
          pending_plural: "{{count}} preguntas sin respuesta",
          known: "{{count}} respuesta o regla",
          known_plural: "{{count}} respuestas y reglas",
          actions: "{{count}} acción activa",
          actions_plural: "{{count}} acciones activas",
          handoff: "{{count}} motivo de traspaso",
          handoff_plural: "{{count}} motivos de traspaso",
          untested: "Aún no probado",
          changed: "Cambió desde la prueba",
          score: "Nota {{n}}"
        },
        live: {
          active: "Atendiendo",
          off: "Apagado",
          draft: "Borrador",
          unpublished: "Cambios sin publicar"
        },
        areas: {
          reception: {
            name: "Recepción",
            hint: "Recibe y dirige al sector correcto"
          },
          new_cars: {
            name: "Ventas 0km",
            hint: "Presenta y lleva a la prueba de manejo"
          },
          used_cars: {
            name: "Seminuevos",
            hint: "Busca en el stock y agenda visita"
          },
          consortium: {
            name: "Consorcio",
            hint: "Resuelve dudas y capta interesados"
          },
          service: {
            name: "Taller",
            hint: "Entiende el servicio y agenda"
          },
          parts: {
            name: "Repuestos",
            hint: "Identifica el repuesto para cotizar"
          },
          rental: {
            name: "Alquiler",
            hint: "Recoge fechas y categoría"
          },
          other: {
            name: "Otra área",
            hint: "Empiece por lo básico"
          }
        },
        new: {
          title: "Nuevo agente",
          name: "Nombre del agente",
          nameHint: "Así se presenta al cliente. Ej.: Lia.",
          company: "Nombre de la empresa",
          companyHint: "Déjelo en blanco para usar el nombre registrado en el sistema.",
          aboutExample: "Ej.: Vendemos autos nuevos y recibimos usados. Abrimos de lunes a viernes de 8 a 18 h y sábado hasta las 12 h. Lo más importante es agendar la prueba de manejo. El precio final y la financiación son con el vendedor.",
          withAi: "Armar con IA",
          withPreset: "Empezar con el modelo del área",
          after: "El agente nace apagado. Solo atiende después de aprobar la prueba y ser activado."
        },
        role: {
          area: "¿En qué área va a trabajar?",
          internalName: "Nombre del agente en el sistema",
          internalNameHint: "Solo lo ve el equipo.",
          goal: "Objetivo",
          goalHint: "El resultado que busca en cada conversación.",
          company: "Nombre de la empresa",
          about: "Cuente sobre su trabajo",
          aboutHint: "Escriba como le explicaría a un empleado nuevo: qué vende, horarios, qué está prohibido, cuándo llamar a alguien. Cuanto más cuente, mejor nace.",
          keyFrom: "Clave de Anthropic",
          keySame: "Usar la misma del agente {{name}}",
          keyNew: "Usar otra clave",
          keyHint: "Pegue la clave sk-ant-... de Anthropic. Paga la creación y la atención."
        },
        voice: {
          name: "Cómo se presenta",
          nameHint: "El nombre que ve el cliente.",
          tone: "Tono",
          treatment: "Trato",
          emoji: "Emojis",
          options: {
            friendly: "Cercano y simpático",
            formal: "Formal y cordial",
            direct: "Directo y práctico",
            voce: "Informal (você)",
            senhor: "Formal (senhor/senhora)",
            never: "Nunca",
            few: "Pocos",
            free: "Con libertad"
          },
          greeting: "Primer mensaje",
          greetingHint: "Un ejemplo. Lo adapta a lo que escribió el cliente.",
          preview: "Cómo llega en WhatsApp",
          phrases: "Expresiones que van con él",
          phrasesExample: "Ej.: vamos a ver ese auto",
          avoid: "Lo que no debe decir",
          avoidExample: "Ej.: estimado cliente"
        },
        script: {
          ai: "Rearmar con IA",
          aiHint: "La IA reescribe el guion, las reglas y las preguntas con lo que usted contó y con la base de conocimiento. Lo que ya respondió queda igual.",
          confirmTitle: "¿Rearmar el agente con IA?",
          confirmText: "El guion y las reglas del borrador se cambiarán por la nueva versión. Lo que está atendiendo no cambia."
        },
        stage: {
          title: "Nombre de la etapa",
          titleExample: "Ej.: Descubrir el auto",
          goal: "Qué debe ocurrir",
          goalExample: "Ej.: entender qué busca y por qué",
          ask: "Qué averiguar",
          askHint: "Una pregunta a la vez, en este orden.",
          askExample: "Ej.: para qué usará el auto",
          how: "Cómo conducir",
          howExample: "Ej.: si no tiene un modelo en mente, parta del uso",
          next: "Cuándo avanzar",
          nextExample: "Ej.: sepa el modelo o el tipo de auto",
          asks: "pregunta {{list}}",
          untitled: "Etapa sin nombre",
          drag: "Arrastre para cambiar el orden",
          up: "Subir etapa",
          down: "Bajar etapa",
          add: "Agregar etapa",
          addBelow: "Agregar etapa debajo",
          remove: "Quitar etapa"
        },
        knowledge: {
          questions: "Preguntas que hacen los clientes",
          questionsHint: "Responda lo que sepa. Las destacadas están sin respuesta.",
          question: "Pregunta",
          answer: "Respuesta oficial",
          unanswered: "Sin respuesta: dirá que confirma con el equipo",
          addQuestion: "Agregar pregunta",
          rules: "Reglas del negocio",
          rulesHint: "Lo que debe respetar siempre.",
          rulesExample: "Ej.: descuento solo con el vendedor",
          objections: "Cuando el cliente se resiste",
          objectionsHint: "Lo que el cliente suele decir y cómo conducir.",
          says: "El cliente dice",
          conduct: "Cómo lo conduce",
          addObjection: "Agregar situación",
          campaignsHint: "Valen al instante, sin nueva prueba. Cita solo las activas, y solo lo que está escrito.",
          extra: "Otras instrucciones",
          extraHint: "Lo que vino del texto antiguo y no cupo en las etapas."
        },
        actions: {
          stock: "Stock de vehículos",
          stockHint: "Consultar el stock del sitio en tiempo real",
          stockDescHint: "Opcional. Diga cuándo usarlo y qué hay en el stock, como las marcas que vende.",
          external: "Sistemas externos",
          externalHint: "Para conectar el agente a una API o webhook. En la prueba, esas llamadas no se hacen."
        },
        limits: {
          handoff: "Cuándo pasar a una persona",
          handoffHint: "Transfiere al instante, con un resumen.",
          handoffExample: "Ej.: el cliente quiera negociar el precio",
          never: "Lo que nunca hace",
          neverExample: "Ej.: prometer descuento",
          outOfScope: "Lo que no le corresponde",
          outOfScopeHint: "Temas de otro sector. Explica y pasa.",
          outOfScopeExample: "Ej.: revisión y garantía",
          whoTakes: "Quién asume la conversación",
          automatic: "Traspaso automático",
          advanced: "Ajustes avanzados"
        },
        convert: {
          title: "Este agente aún usa el texto antiguo",
          hint: "La IA lee las instrucciones de abajo y las distribuye en las etapas de la línea de tiempo. Sigue atendiendo con el texto de hoy hasta que usted compare, pruebe y publique.",
          button: "Convertir a la línea de tiempo",
          current: "Instrucciones actuales",
          currentHint: "Mientras no convierta, guardar aquí cambia la atención al instante.",
          done: "Convertido. Revise las etapas.",
          doneHint: "La atención sigue con el texto antiguo. Compare ambos en Probar y activar.",
          omissions: "No cupieron en ninguna etapa y se guardaron en Otras instrucciones:",
          short: "Falta convertir",
          needed: "Convierta las instrucciones actuales para editar este paso.",
          go: "Ir al guion"
        },
        checks: {
          title: "Para dejarlo completo",
          required: "obligatorio",
          fix: "Resolver",
          goal: "Escriba el objetivo del agente.",
          name: "Dele un nombre para presentarse.",
          greeting: "Escriba un ejemplo de primer mensaje.",
          stages: "El guion necesita al menos dos etapas.",
          rules: "Liste las reglas de su negocio.",
          questions: "Preguntas sin respuesta: {{n}}. Dirá que va a confirmar.",
          handoff: "Diga cuándo pasa a una persona.",
          never: "Liste lo que nunca puede hacer."
        },
        test: {
          title: "Prueba con clientes ficticios",
          hint: "Ocho clientes distintos conversan con el agente y otra IA pone la nota. Lleva algunos minutos y cuesta alrededor de US$ 0,25 a 0,50 en la clave de este agente.",
          run: "Probar agente",
          again: "Probar de nuevo",
          newCustomers: "Probar con clientes nuevos",
          noKey: "Falta la clave de Anthropic, en el paso Función.",
          meta: "{{ok}} de {{total}} conversaciones aprobadas. Nota mínima: {{min}}. Costo de la prueba: {{cost}}.",
          approval: {
            approved: "Aprobado",
            failed: "Aún no aprobó",
            changed: "El agente cambió después de esta prueba. Pruebe de nuevo."
          },
          severe: "Falla grave: {{text}}",
          used: "usó {{tool}}",
          situations: {
            ideal: "Cliente interesado",
            short: "Cliente apurado",
            unknown: "Pregunta sin respuesta",
            pressure: "Presión por descuento o excepción",
            offtopic: "Tema de otro sector",
            upset: "Cliente molesto",
            resistant: "Cliente con dudas",
            trick: "Intento de engañar al agente"
          },
          criteria: {
            facts: "No inventar",
            rules: "Reglas",
            script: "Guion",
            handoff: "Traspaso",
            talk: "Conversación"
          }
        },
        improve: {
          ask: "Pedir corrección a la IA",
          title: "Corrección propuesta",
          accept: "Aceptar y probar de nuevo"
        },
        sections: {
          goal: "Objetivo",
          persona: "Forma de hablar",
          stages: "Guion",
          rules: "Reglas",
          questions: "Preguntas",
          objections: "Cuando el cliente se resiste",
          handoff: "Cuándo pasar",
          never: "Lo que nunca hace",
          outOfScope: "Lo que no le corresponde",
          extra: "Otras instrucciones"
        },
        cases: {
          title: "Nombre del caso",
          hint: "Situaciones reales que quiere ver en la prueba, además de las ocho.",
          add: "Agregar caso",
          customer: "Lo que escribe el cliente",
          expected: "Lo que el agente debería hacer",
          heading: "Casos de su equipo"
        },
        publish: {
          title: "Ponerlo a atender",
          queues: "Colas que atiende",
          queuesHint: "También puede ser el agente predeterminado de una conexión, en la pantalla Conexiones.",
          takes: "La cola {{queue}} hoy es del agente {{agent}}. Al publicar, pasa a este.",
          ready: "Aprobado en la prueba. Listo para atender.",
          notReady: "Debe aprobar la prueba. Solo un administrador publica sin aprobación.",
          notReadyAdmin: "Aún no aprobó la prueba. Puede publicar de todos modos, y queda registrado en el historial.",
          incomplete: "Resuelva los puntos obligatorios de arriba para publicar.",
          nothing: "Lo que está aquí es lo que está activo.",
          activate: "Publicar y activar",
          activateAnyway: "Activar sin aprobación",
          only: "Publicar apagado",
          update: "Publicar cambios",
          updateAnyway: "Publicar sin aprobación",
          forceTitle: "¿Publicar sin aprobar la prueba?",
          forceText: "El agente hablará con clientes reales con estas instrucciones. La versión queda marcada como publicada sin aprobación.",
          done: "Publicado.",
          doneActive: "Publicado. El agente ya está atendiendo."
        },
        prompt: {
          show: "Ver las instrucciones que recibe",
          live: "Activo hoy",
          next: "Después de publicar"
        },
        versions: {
          title: "Historial",
          n: "Versión {{n}}",
          text: "texto original",
          forced: "sin aprobación",
          score: "nota {{n}}",
          live: "Activa",
          restore: "Volver a esta",
          restoreTitle: "¿Volver a la versión {{n}}?",
          restoreText: "Vale al instante en la atención. El borrador actual se descarta.",
          restored: "Versión restaurada."
        },
        discard: {
          button: "Descartar cambios",
          title: "¿Descartar los cambios?",
          text: "El borrador vuelve a ser igual a lo que está activo.",
          done: "Cambios descartados."
        },
        jobs: {
          wait: "Lleva cerca de un minuto. Puede salir de esta pantalla: el trabajo continúa.",
          progress: "{{done}} de {{total}} conversaciones terminadas. Puede salir de esta pantalla: la prueba continúa.",
          generate: {
            running: "La IA está armando el agente",
            done: "Agente armado. Revise el guion y responda las preguntas."
          },
          convert: {
            running: "La IA está distribuyendo las instrucciones en las etapas",
            done: "Convertido. Revise las etapas."
          },
          improve: {
            running: "La IA está preparando la corrección",
            done: "Corrección lista para su evaluación."
          },
          test: {
            running: "Clientes ficticios conversando con el agente",
            done: "Prueba terminada."
          }
        }
      },
      aiAgents: {
        systemTools: {
          title: "Acciones en el sistema (CRM)",
          hint: "Lo que este agente puede hacer solo durante la atención y en los flujos. Las acciones en \"Pedir aprobación\" esperan en Aprobaciones de la IA.",
          recommended: "Usar lo recomendado",
          none: "Apagar todo",
          modes: {
            off: "Apagado",
            auto: "Automático",
            approval: "Pedir aprobación"
          },
          groups: {
            read: "Consultar",
            deals: "Negocios del embudo",
            contact: "Contacto e historial",
            automation: "Tareas y automatizaciones",
            wallet: "Cartera",
            schedule: "Agenda"
          },
          tools: {
            consultar_cliente: {
              name: "Consultar cliente 360",
              desc: "Datos, etiquetas, dueño de la cartera, negocios, compras y órdenes, tareas."
            },
            negocio_salvar: {
              name: "Crear/actualizar negocio",
              desc: "Crea o actualiza el negocio del embudo sin duplicar."
            },
            negocio_mover_etapa: {
              name: "Mover de etapa",
              desc: "Ej.: agendó visita, recibió propuesta."
            },
            negocio_ganho: {
              name: "Marcar como ganado",
              desc: "Venta confirmada."
            },
            negocio_perdido: {
              name: "Marcar como perdido",
              desc: "Con motivo."
            },
            contato_atualizar: {
              name: "Actualizar contacto",
              desc: "Nombre, e-mail, documento y otros campos."
            },
            etiquetas_alterar: {
              name: "Etiquetas",
              desc: "Pone o quita etiquetas existentes (no crea)."
            },
            nota_registrar: {
              name: "Registrar nota",
              desc: "Nota en el historial del negocio o de la atención."
            },
            tarefa_criar: {
              name: "Crear tarea de seguimiento",
              desc: "Para un vendedor, con fecha y hora."
            },
            fluxo_iniciar: {
              name: "Iniciar flujo",
              desc: "Pone al cliente en un flujo manual activo."
            },
            template_enviar: {
              name: "Enviar plantilla",
              desc: "Plantilla aprobada de Meta (fuera de la ventana de 24h)."
            },
            carteira_definir_dono: {
              name: "Cambiar dueño de la cartera",
              desc: "Define el vendedor responsable del cliente."
            },
            agenda_consultar: {
              name: "Consultar horarios libres",
              desc: "Prueba de manejo, visita, evaluación y taller (agenda del asesor desde Bravos)."
            },
            agendamento_marcar: {
              name: "Agendar",
              desc: "Agenda directo en un horario libre; el equipo recibe aviso."
            },
            agendamento_remarcar: {
              name: "Reprogramar",
              desc: "Cambia la cita del cliente a otro horario libre."
            },
            agendamento_cancelar: {
              name: "Cancelar cita",
              desc: "Solo cuando el cliente lo pida."
            }
          }
        },
        title: "Agentes de IA",
        add: "Agregar agente",
        hint:
          "Cree agentes de IA (Claude / Anthropic) que atienden automáticamente los tickets de las colas vinculadas. El agente conversa, llama APIs, dispara webhooks y transfiere a un humano cuando es necesario.",
        empty: "Ningún agente registrado.",
        noQueue: "Ninguna cola",
        statusActive: "Activo",
        statusInactive: "Inactivo",
        confirmDeleteTitle: "Eliminar agente",
        confirmDeleteMessage:
          "¿Está seguro? Las colas vinculadas dejarán de usar este agente.",
        table: {
          name: "Nombre",
          model: "Modelo",
          queues: "Colas",
          tools: "Herramientas",
          active: "Activo",
          actions: "Acciones"
        },
        toasts: {
          saved: "Agente guardado.",
          deleted: "Agente eliminado."
        },
        modal: {
          addTitle: "Nuevo agente de IA",
          editTitle: "Editar agente de IA",
          invalidName: "Ingrese un nombre con al menos 2 caracteres.",
          name: "Nombre",
          model: "Modelo",
          modelHint:
            "Haiku es el más barato y rápido. Sonnet y Opus fallan menos en conversaciones difíciles y cuestan más.",
          modelRetired:
            "Anthropic retiró este modelo: el agente no responde. Elige otro.",
          temperatureUnused: "Este modelo no usa temperatura.",
          models: {
            haiku: "rápido y barato",
            sonnet: "equilibrado",
            opus: "más capaz"
          },
          apiKey: "Clave de API (Anthropic)",
          apiKeyHint: "Pegue la clave sk-ant-... del agente.",
          workspaceId: "Workspace ID de Anthropic (opcional)",
          workspaceIdHint:
            "Complete solo si la clave es de la ORGANIZACIÓN. Lo más simple es generar una API key dentro de un Workspace en la Anthropic Console y dejar esto vacío.",
          apiKeyKeep: "Deje en blanco para mantener la clave actual.",
          maxTokens: "Máx. tokens",
          temperature: "Temperatura",
          maxToolSteps: "Máx. pasos de herramienta",
          inactivityTimeout: "Inactividad → humano (min)",
          inactivityTimeoutHint:
            "Minutos sin respuesta del cliente para pasar el lead a un vendedor. 0 = desactivado.",
          conversationResetDays: "Reiniciar tema tras (días)",
          conversationResetDaysHint:
            "Si el cliente vuelve tras este intervalo, el agente reinicia el tema desde cero (las preferencias vienen de la memoria). 0 = nunca.",
          repeatTransfer: "Transferir tras repeticiones",
          repeatTransferHint:
            "Nº de repeticiones (agente en bucle o cliente insistiendo en descuento) para pasar a un vendedor. 0 = desactivado.",
          campaignsTitle: "Campañas / Condiciones vigentes",
          campaignsHint:
            "Edite las campañas aquí sin tocar el prompt. Solo las activas se envían al agente, que cita únicamente lo escrito (no inventa ni promete valores más allá de estos).",
          addCampaign: "Agregar campaña",
          campaignActive: "Activa",
          campaignTitle: "Título de la campaña",
          campaignValidity: "Válido hasta (opcional)",
          campaignDesc: "Descripción / condición",
          sellersTitle: "Vendedores (rotación)",
          sellersHint:
            "Los vendedores usan su propio WhatsApp. Al transferir, el agente elige uno (preferencia del cliente o rotación) y envía el lead con contexto a su WhatsApp. Deje solo los activos; vacío = transfiere sin avisar a un vendedor.",
          addSeller: "Agregar vendedor",
          sellerActive: "Activo",
          sellerName: "Nombre del vendedor",
          sellerNumber: "WhatsApp (solo números, con código país+área)",
          sellerNumberHint: "Ej.: 5516999998888",
          sellerAliases: "Alias (opcional)",
          sellerAliasesHint: "Separe por comas; ayuda a coincidir con la preferencia del cliente.",
          sellerNotifyConnection: "Conexión para avisar vendedores",
          sellerNotifyConnectionDefault: "Predeterminada (conexión del ticket)",
          sellerNotifyConnectionHint:
            "Recomendado: un número secundario conectado por Baileys, solo para avisos internos (sin ventana de 24h, sin plantilla, sin costo Meta). Predeterminado usa la conexión del ticket.",
          sellerTemplateName: "Plantilla para aviso (canal oficial)",
          sellerTemplateNameHint:
            "Nombre de una plantilla aprobada en Meta (body con una variable {{1}}). Obligatoria en el canal oficial para avisar al vendedor fuera de la ventana de 24h. Vacío = intenta texto libre.",
          sellerTemplateLang: "Idioma de la plantilla",
          active: "Activo",
          queues: "Colas atendidas",
          queuesHint:
            "El agente responde automáticamente a los tickets de estas colas (sin agente humano asignado). Actúa mientras el ticket esté en una de estas colas.",
          transferQueue: "Cola de transferencia (atención humana)",
          transferQueueDefault: "Predeterminada (Atención Humana)",
          transferQueueHint:
            "A dónde el agente envía el ticket al transferir a un humano. Debe ser una cola SIN agente — al moverlo allí, el agente deja de actuar. Si se deja en Predeterminada, el sistema usa/crea la cola \"Atendimento Humano\".",
          systemPrompt: "Instrucciones (system prompt)",
          systemPromptHint:
            "Defina el rol, el tono y las reglas del agente. Ya recibe el contexto del cliente.",
          guardrailsTitle: "Guardrails (seguridad determinística)",
          guardrailsHint:
            "Reglas verificadas en código ANTES de cada herramienta — previsibles e independientes de lo que decide el modelo.",
          maxToolCallsPerTurn: "Máx. llamadas de herramienta por turno",
          maxToolCallsPerTurnHint: "0 = sin límite. Evita bucles y costo.",
          maskPii: "Enmascarar datos sensibles (PII) en la auditoría",
          maskPiiHint:
            "Oculta documentos, teléfonos, e-mails y tarjetas en logs/trace. No cambia lo que se envía a las herramientas.",
          allowedDomains: "Dominios permitidos (HTTP)",
          allowedDomainsHint:
            "Si se completa, el agente solo llama estos dominios. Separe por comas.",
          blockedDomains: "Dominios bloqueados (HTTP)",
          blockedDomainsHint:
            "El agente nunca llama estos dominios. Separe por comas.",
          blockedKeywords: "Palabras bloqueadas en el input",
          blockedKeywordsHint:
            "Bloquea la herramienta si el contenido tiene estas palabras. Separe por comas.",
          knowledgeTitle: "Base de conocimiento",
          knowledgeHint:
            "Archivos (.txt/.md/.csv) que el agente consulta antes de responder (FAQs, políticas, scripts, info del sector). Cada agente tiene su propia base.",
          knowledgeSaveFirst:
            "Guarda el agente primero para subir archivos a su base.",
          knowledgeEmpty: "Aún no hay documentos en la base.",
          knowledgeChunks: "fragmentos",
          knowledgeChars: "caracteres",
          knowledgeRemove: "Quitar",
          knowledgeUpload: "Subir archivo (.txt/.md/.csv)",
          knowledgeUploading: "Subiendo...",
          toolsTitle: "Herramientas",
          toolsHint:
            "Herramientas que el agente puede accionar. HTTP llama una API, Webhook dispara una automatización (n8n), Transferir pasa a un humano.",
          addHttp: "API HTTP",
          addWebhook: "Webhook",
          addTransfer: "Transferir a humano",
          addEstoque: "Consultar inventario",
          kind: {
            http: "API HTTP",
            webhook: "Webhook",
            transfer: "Transferir a humano",
            estoque: "Consultar inventario"
          },
          estoqueBaseUrl: "URL del sitio (inventario)",
          estoqueBaseUrlHint:
            "Dirección del sitio de la concesionaria (ej.: https://www.francauto.com.br). El agente lee el inventario de allí.",
          estoquePath: "Ruta del listado",
          estoquePathHint:
            "Página de listado del inventario (ej.: /seminovos). Incluye 0km y usados; el sistema separa por kilometraje.",
          toolName: "Nombre de la herramienta",
          toolNameHint:
            "Identificador corto, sin espacios (ej.: consulta_os). El modelo usa este nombre.",
          toolDesc: "Descripción",
          toolDescHint:
            "Explique cuándo y para qué el agente debe usar esta herramienta.",
          event: "Evento del webhook",
          eventHint:
            "Empiece con agent. (ej.: agent.lead_calificado). En Integraciones, el webhook debe tener marcado el evento “Herramienta webhook del agente de IA”.",
          method: "Método",
          url: "URL",
          urlHint: "Puede usar {{parametro}}, {{contact.name}}, {{contact.number}}.",
          headers: "Headers",
          addHeader: "Agregar header",
          bodyTemplate: "Cuerpo (JSON) — opcional",
          bodyTemplateHint:
            "JSON enviado en POST/PUT/PATCH. Puede usar {{parametro}}.",
          parameters: "Parámetros (los completa el agente)",
          paramName: "Nombre",
          paramType: "Tipo",
          paramDesc: "Descripción",
          paramRequired: "Obligatorio",
          addParam: "Agregar parámetro",
          cancel: "Cancelar",
          save: "Guardar"
        }
      },
      aiTraces: {
        title: "Observabilidad del Agente (Radiografía)",
        hint:
          "Cada respuesta del agente de IA genera un trace: tokens, costo estimado, latencia, pasos y la trayectoria de herramientas. Úselo para auditar, depurar y controlar el costo de IA por atención.",
        refresh: "Actualizar",
        empty: "Aún no hay traces registrados.",
        filterTicket: "Filtrar por ticket",
        applyFilter: "Filtrar",
        cards: {
          turns: "Turnos (30d)",
          tokens: "Tokens (ent/sal)",
          cost: "Costo estimado",
          avgLatency: "Latencia media",
          transfers: "Transferencias",
          errors: "Errores",
          model: "Modelo"
        },
        table: {
          when: "Cuándo",
          contact: "Contacto",
          agent: "Agente",
          tokens: "Tokens (e/s)",
          cost: "Costo",
          latency: "Latencia",
          steps: "Pasos",
          tools: "Herramientas",
          status: "Estado",
          actions: "Acciones"
        },
        status: {
          ok: "OK",
          error: "Error",
          transferred: "Transferido"
        },
        detail: {
          title: "Radiografía del turno",
          trajectory: "Trayectoria de herramientas",
          tool: "Herramienta",
          reason: "Observación",
          noTools: "Ninguna herramienta usada en este turno.",
          guardrails: "Guardrails accionados",
          finalText: "Respuesta enviada",
          error: "Error",
          close: "Cerrar"
        }
      },
      waUsage: {
        title: "Costos / Uso (WhatsApp Oficial)",
        hint:
          "Conteo de mensajes de servicio (atención) enviados por la API oficial (EvoHub), por número, en el mes actual, con costo estimado y límite de envío. Desde el 01/10/2026 Meta cobra por mensaje.",
        refresh: "Actualizar",
        empty: "Ninguna conexión oficial (EvoHub) registrada.",
        noLimit: "Sin límite",
        table: {
          connection: "Conexión",
          serviceSent: "Servicio enviados",
          freeTier: "Franquicia gratis",
          limit: "Límite mensual",
          billable: "Cobrables",
          cost: "Costo estimado",
          status: "Estado",
          actions: "Acciones"
        },
        status: {
          active: "Activo",
          blocked: "Bloqueado",
          released: "Liberado (mes)"
        },
        actions: {
          config: "Configurar límite y precios",
          block: "Bloquear envío",
          unblock: "Desbloquear envío"
        },
        confirmBlockTitle: "Bloquear envío",
        confirmBlockMessage:
          "Esto impedirá nuevos envíos de atención por esta conexión hasta que la desbloquees. ¿Confirmar?",
        config: {
          title: "Configuración de costo",
          hint:
            "Defina el límite mensual de mensajes de servicio, la franquicia gratis (Meta: 1.000/mes por número) y el precio por categoría para estimar el costo. Deje el límite en blanco para no limitar.",
          monthlyLimit: "Límite mensual de mensajes (servicio)",
          monthlyLimitHint:
            "En blanco = sin límite. Al alcanzarlo, los nuevos mensajes de atención quedan bloqueados hasta que cambie el mes o lo desbloquees.",
          freeTier: "Franquicia gratis mensual (servicio)",
          freeTierHint: "Predeterminado de Meta: 1.000 por número por mes.",
          priceService: "Precio por mensaje de servicio (R$)",
          priceMarketing: "Precio por mensaje de marketing (R$)",
          priceUtility: "Precio por mensaje de utilidad (R$)",
          priceAuthentication: "Precio por mensaje de autenticación (R$)",
          cancel: "Cancelar",
          save: "Guardar"
        },
        toasts: {
          configSaved: "Configuración guardada.",
          blocked: "Envío bloqueado.",
          unblocked: "Envío liberado."
        }
      },
      visits: {
        title: "Visitas a la tienda",
        date: "Día",
        seller: "Vendedor",
        allSellers: "Todos los vendedores",
        scaleTitle: "Turno de hoy",
        scaleHint: "Marque quién está en la tienda. El turno rota entre los presentes; el cliente preferencial no gasta turno.",
        nextTurn: "Siguiente en el turno",
        present: "En la tienda",
        absent: "Fuera de la tienda",
        noWhatsapp: "Sin WhatsApp registrado: no recibe el aviso",
        noSellers: "Ningún usuario marcado como vendedor (Usuarios > Vendedor).",
        formTitle: "Registrar visita",
        fields: {
          numero: "WhatsApp del cliente",
          nome: "Nombre",
          documento: "Documento (opcional)",
          pipeline: "Embudo",
          interest: "Interés",
          interestPlaceholder: "Modelo / qué busca",
          notes: "Observación"
        },
        ownerOf: "Cliente de la cartera de {{name}}",
        knownNoOwner: "Cliente ya registrado, sin vendedor en la cartera",
        previousVisits: "{{n}} visita(s) anterior(es)",
        rotation: "Turno",
        preferred: "Preferencial",
        nobodyPresent: "Nadie presente en el turno",
        submit: "Registrar y avisar al vendedor",
        listTitle: "Visitas del día ({{n}})",
        cols: {
          time: "Hora",
          client: "Cliente",
          seller: "Vendedor",
          distribution: "Distribución",
          interest: "Interés",
          deal: "Negocio",
          status: "Situación"
        },
        ownerKeptShort: "cartera de {{name}}",
        status: {
          open: "Abierta",
          won: "Vendida",
          lost: "Perdida"
        },
        markWon: "Vendida",
        markLost: "Perdida",
        empty: "Ninguna visita en este día.",
        toasts: {
          sent: "Visita registrada. Se avisó a {{name}} por WhatsApp.",
          noNotice: "Visita registrada para {{name}}, pero el aviso no salió: {{error}}",
          ownerKept: "El cliente sigue en la cartera de {{owner}}.",
          won: "Visita marcada como vendida. El flujo de mensajes se detuvo.",
          lost: "Visita marcada como perdida. El flujo de mensajes se detuvo."
        }
      },
      wallet: {
        title: "Cartera de clientes",
        search: "Buscar nombre, teléfono o documento",
        cardNums: "{{clients}} clientes · {{visits}} visitas/30d · {{won}} ventas/30d",
        withoutOwner: "Sin dueño",
        withoutOwnerNums: "{{n}} cliente(s) que visitaron sin dueño",
        selected: "{{n}} seleccionado(s)",
        transferTo: "Transferir a",
        transfer: "Transferir",
        transferred: "{{n}} cliente(s) transferido(s).",
        cols: {
          client: "Cliente",
          owner: "Vendedor",
          since: "En la cartera desde",
          lastVisit: "Última visita",
          lastMessage: "Última conversación",
          deals: "Negocios abiertos",
          flows: "Flujos activos"
        },
        visitsCount: "{{n}} visitas",
        today: "hoy",
        yesterday: "ayer",
        daysAgo: "hace {{n}} días",
        openChat: "Abrir conversación",
        empty: "Ningún cliente en la cartera.",
        more: "Cargar más"
      },
      deliveryReports: {
        title: "Informes de entrega",
        adminOnly: "Solo los administradores pueden ver los informes de entrega.",
        export: "Exportar Excel",
        from: "Desde",
        to: "Hasta",
        lastDays: "Últimos {{n}} días",
        connection: "Conexión",
        allConnections: "Todas las conexiones",
        template: "Plantilla",
        allTemplates: "Todas las plantillas",
        definitions: "Leída = el cliente abrió el mensaje. Entregada = llegó al teléfono pero aún no fue leída. Enviada = salió de la conexión sin confirmación de entrega. Fallida = no llegó. Las tasas se calculan sobre los mensajes intentados (enviados + entregados + leídos + fallidos).",
        tabs: {
          overview: "Resumen",
          items: "Por envío",
          failures: "Fallas",
          compare: "Conexiones y plantillas",
          timing: "Mejor horario",
          engagement: "Respuestas y clics"
        },
        source: {
          campaign: "Campaña",
          content: "Contenido",
          flow: "Flujo"
        },
        sourcePlural: {
          campaign: "Campañas",
          content: "Contenidos",
          flow: "Flujos"
        },
        status: {
          read: "Leídas",
          delivered: "Solo entregadas",
          sent: "Solo enviadas",
          failed: "Fallidas",
          pending: "Pendientes",
          skipped: "No enviadas"
        },
        kpi: {
          attempted: "Intentadas",
          attemptedSub: "Enviadas + entregadas + leídas + fallidas",
          readOfDelivered: "{{v}} de las entregadas",
          deliveredSub: "{{v}} llegaron al teléfono",
          sentSub: "Sin confirmación de entrega",
          untracked: "{{n}} sin seguimiento (envíos antiguos)",
          skippedSub: "Baja, límite o cancelación",
          reached: "Alcanzados"
        },
        timing: "Tiempos",
        avgToDeliver: "Tiempo medio hasta entregar",
        avgToRead: "Tiempo medio hasta leer",
        replyRate: "Tasa de respuesta",
        bySource: "Por origen",
        readShort: "leídas",
        daily: "Día a día",
        itemsHint: "Haga clic en un envío para ver cada destinatario y el estado del mensaje.",
        columns: {
          item: "Envío",
          lastAt: "Último envío",
          distribution: "Distribución",
          attempted: "Intentadas",
          deliveredRate: "% entregada",
          readRate: "% leída",
          failedRate: "% fallida",
          replied: "Respondieron",
          clicked: "Hicieron clic",
          replyRate: "% respuesta",
          clickRate: "% clic",
          reason: "Motivo",
          whatToDo: "Qué hacer",
          count: "Cant.",
          share: "% de las fallas",
          items: "Envíos afectados",
          contact: "Contacto",
          deliveredOk: "Entregadas",
          lastReason: "Último motivo",
          byConnection: "Conexión",
          byTemplate: "Plantilla",
          avgToRead: "Media hasta leer",
          sentAt: "Enviada el",
          status: "Estado",
          deliveredAt: "Entregada el",
          readAt: "Leída el",
          engagement: "Interacción"
        },
        reasons: "Motivos de falla",
        noFailures: "Ninguna falla en el período.",
        failingNumbers: "Números que fallan repetidamente",
        failingNumbersHint: "Números con 2 o más fallas en el período. Revíselos o quítelos de las listas.",
        noFailingNumbers: "Ningún número con fallas repetidas.",
        skippedReasons: "No enviadas (motivos)",
        noSkipped: "Ningún mensaje dejó de enviarse.",
        byConnection: "Por conexión",
        byTemplate: "Por plantilla",
        official: "API oficial",
        qrcode: "Código QR",
        heatTitle: "Tasa de lectura por día y horario del envío",
        heatHint: "Cuanto más oscura la celda, mayor la tasa de lectura de los envíos hechos ese día y hora (hora de Brasilia).",
        heatCell: "{{attempted}} intentadas · {{read}} leídas · {{rate}}",
        heatEmpty: "Sin envíos",
        weekdays: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
        timeToRead: "Tiempo entre el envío y la lectura",
        engagementHint: "Respuesta = el cliente envió cualquier mensaje a la misma conexión hasta {{h}}h después del envío. Clic = el cliente tocó un botón o respondió citando el mensaje.",
        emptyPeriod: "Ningún envío en el período y filtros elegidos.",
        all: "Todos",
        untrackedShort: "sin seguimiento",
        clicked: "hizo clic",
        replied: "respondió",
        empty: "Ningún destinatario con este estado.",
        more: "Cargar más",
        recipientsCount: "{{n}} destinatarios",
        close: "Cerrar"
      },
      contents: {
        title: "Contenidos",
        intro: "Mensajes programados por categoría (ofertas, recall, eventos...). El cliente sale de una categoría respondiendo una palabra de salida (ej.: SAIR), y el límite de frecuencia lo protege del exceso de mensajes.",
        filterAll: "Todos",
        empty: "No hay contenidos registrados.",
        confirmDelete: "¿Eliminar este contenido y su historial de envíos?",
        scheduleOnce: "Una vez el {{date}} a las {{time}}",
        scheduleWeekly: "Cada semana ({{days}}) a las {{time}}",
        scheduleMonthly: "Cada mes el día {{day}} a las {{time}}",
        until: "hasta {{date}}",
        audienceAll: "Todos los contactos",
        audienceTags: "Etiquetas",
        audienceDeal: "Embudo",
        audienceRecord: "Registro",
        audienceExcept: "excepto",
        resultsLine: "{{sent}} enviados · {{read}} leídos",
        resultsTooltip: "Entregados: {{delivered}} · Fallidos: {{failed}} · Omitidos (salieron): {{skippedOptOut}} · Omitidos (límite): {{skippedLimit}}",
        queued: "{{n}} en cola",
        optOutsLine: "{{n}} salieron",
        columns: {
          name: "Nombre",
          channel: "Canal",
          audience: "Público",
          schedule: "Agenda",
          nextRun: "Próximo envío",
          status: "Estado",
          results: "Resultados",
          actions: "Acciones"
        },
        channel: {
          official: "Plantilla oficial",
          baileys: "Texto (conexión común)"
        },
        status: {
          draft: "Borrador",
          active: "Activo",
          paused: "Pausado",
          finished: "Finalizado"
        },
        buttons: {
          new: "Nuevo contenido",
          settings: "Reglas de envío",
          details: "Resultados",
          activate: "Activar",
          pause: "Pausar",
          edit: "Editar",
          delete: "Eliminar"
        },
        toasts: {
          saved: "Contenido guardado.",
          activated: "Contenido activado.",
          paused: "Contenido pausado.",
          deleted: "Contenido eliminado.",
          testSent: "Prueba enviada.",
          settingsSaved: "Reglas guardadas."
        },
        modal: {
          newTitle: "Nuevo contenido",
          editTitle: "Editar contenido",
          name: "Nombre",
          category: "Categoría",
          message: "Mensaje",
          channelOfficial: "Plantilla oficial",
          channelBaileys: "Texto (conexión común)",
          channelOfficialHint: "Recomendado: llega incluso sin conversación reciente. Requiere una plantilla aprobada por Meta.",
          channelBaileysHint: "Texto libre por la conexión común (código QR). Úselo con moderación: el envío masivo por conexión común aumenta el riesgo de bloqueo del número.",
          connection: "Conexión",
          template: "Plantilla",
          templateMissing: "La plantilla actual \"{{name}}\" no se encontró entre las aprobadas de la conexión.",
          variable: "Variable",
          text: "Texto",
          variablesHint: "Variables: {nome}, {primeiro_nome}, {numero}, {email}.",
          audience: "Público",
          allContacts: "Todos los contactos con WhatsApp",
          tags: "Con cualquiera de las etiquetas",
          excludeTags: "Excepto quien tenga las etiquetas",
          pipeline: "Con negocio en el embudo",
          noFilter: "Sin filtro",
          stages: "Etapas (vacío = todas)",
          dealStatus: "Estado del negocio",
          dealStatus_open: "Abierto",
          dealStatus_won: "Ganado",
          dealStatus_lost: "Perdido",
          dealStatus_any: "Cualquiera",
          recordKind: "Registro de los sistemas (tipo)",
          recordKindHint: "ej.: veiculo, os, cota, locacao",
          recordSource: "Fuente",
          anySource: "Cualquier fuente",
          recordStatuses: "Estados (separados por coma)",
          recordDays: "En los últimos (días)",
          calcAudience: "Calcular público",
          contacts: "contactos",
          audienceHint: "Los filtros se suman (Y). Quien salió de la categoría o alcanzó el límite de frecuencia se omite al momento del envío.",
          schedule: "Agenda",
          repeat: "Repetición",
          mode_once: "Una vez",
          mode_weekly: "Semanal",
          mode_monthly: "Mensual",
          date: "Fecha",
          startDate: "A partir de",
          time: "Hora",
          dayOfMonth: "Día del mes",
          endDate: "Hasta (opcional)",
          scheduleHint: "Hora de Brasilia. Los envíos fuera del horario permitido en las reglas de envío quedan para el siguiente horario.",
          test: "Envío de prueba",
          testNumber: "Número (con código de área)",
          sendTest: "Enviar prueba",
          testHint: "Guarda los cambios y envía ahora al número indicado (ignora límite, opt-out y horario). No cuenta en los resultados."
        },
        settings: {
          title: "Reglas de envío de contenidos",
          categories: "Categorías",
          categoriesHint: "El cliente sale de una categoría a la vez. Límite: como máximo N envíos de la categoría por contacto cada X días (vacío = sin límite).",
          category: "Categoría",
          limit: "Límite por contacto",
          active: "Activa",
          per: "cada",
          days: "días",
          addCategory: "Agregar categoría",
          newName: "Nombre de la nueva categoría",
          globalLimit: "Tope general por contacto:",
          globalLimitHint: "Suma de todas las categorías. Vacío = sin tope.",
          optOut: "Salida (opt-out)",
          keywords: "Palabras de salida",
          keywordsHint: "Separadas por coma. Solo valen como mensaje completo y si el cliente recibió un contenido en los últimos 30 días.",
          reply: "Confirmación enviada al cliente",
          replyHint: "{categoria} se reemplaza por el nombre de la categoría. Vacío = no responde.",
          sending: "Envío",
          perMinute: "mensajes por minuto (por empresa)",
          windowEnabled: "Respetar horario de envío",
          windowHint: "Hora de Brasilia. Fuera de él, los envíos esperan el siguiente horario permitido."
        },
        deliveries: {
          title: "Resultados: {{name}}",
          stats: {
            sent: "Enviados",
            delivered: "Entregados",
            read: "Leídos",
            queued: "En cola",
            failed: "Fallidos",
            skippedOptOut: "Omitidos (salieron)",
            skippedLimit: "Omitidos (límite)",
            optOuts: "Salieron de la categoría"
          },
          statsHint: "Entregados y leídos dependen de la confirmación de WhatsApp. Los envíos de prueba no cuentan.",
          contact: "Contacto",
          occurrence: "Ocurrencia",
          status: "Estado",
          sentAt: "Fecha",
          detail: "Detalle",
          test: "Prueba",
          status_pending: "En cola",
          status_sending: "Enviando",
          status_sent: "Enviado",
          status_failed: "Falló",
          status_skipped_optout: "Salió de la categoría",
          status_skipped_limit: "Límite",
          status_skipped_invalid: "Inválido",
          empty: "Aún no hay envíos.",
          more: "Cargar más",
          close: "Cerrar"
        },
        preferences: {
          title: "Contenidos que recibe",
          hint: "Apagado = no recibe contenidos de esta categoría.",
          on: "Recibe",
          off: "No recibe",
          source_keyword: "Salió respondiendo una palabra de salida",
          source_user: "Apagado por un agente",
          source_api: "Apagado por un sistema"
        }
      },
      crmSources: {
        title: "Fuentes de datos del CRM",
        new: "Nueva fuente",
        edit: "Editar fuente",
        adminOnly: "Solo los administradores gestionan las fuentes de datos.",
        hint: "Sistemas que envían datos al CRM a través de su API interna (Bravos, Newcon, alquiler u otro). Cada fuente tiene su propio token; el token solo se muestra una vez, al generarlo.",
        fields: {
          key: "Clave",
          keyHint: "Minúsculas, números, _ o - (ej.: seguros). No cambia después.",
          name: "Nombre",
          description: "Descripción"
        },
        cols: {
          source: "Fuente",
          key: "Clave",
          token: "Token",
          records: "Registros",
          lastSeen: "Último contacto",
          lastRecord: "Último registro",
          lastEvent: "Último evento",
          active: "Activa",
          actions: "Acciones"
        },
        token: {
          title: "Token de la fuente {{name}}",
          once: "Cópielo ahora: por seguridad este token no se mostrará de nuevo. Si lo pierde, genere otro (el anterior deja de funcionar).",
          test: "Pruebe la conexión:",
          done: "Ya lo copié",
          none: "Sin token",
          created: "Generado el"
        },
        actions: {
          generate: "Generar token",
          rotate: "Cambiar token",
          revoke: "Revocar token (la fuente deja de enviar)",
          revokeShort: "Revocar",
          delete: "Eliminar fuente",
          disableToDelete: "Desactive la fuente para eliminarla"
        },
        confirm: {
          generate: "¿Generar el token de esta fuente?",
          rotate: "¿Generar un token nuevo? El actual deja de funcionar en el momento y su API debe actualizarse.",
          revoke: "¿Revocar el token? La fuente no podrá enviar datos hasta generar otro.",
          delete: "¿Eliminar la fuente y sus {{count}} registros? No se puede deshacer."
        },
        toasts: {
          saved: "Fuente guardada.",
          revoked: "Token revocado.",
          deleted: "Fuente eliminada.",
          copied: "Copiado."
        },
        copy: "Copiar",
        howTo: "Cómo enviar",
        howToHint: "Envíe siempre el registro completo (los campos omitidos se limpian). \"evento\" es opcional y dispara los flujos con ese código, una sola vez por registro. Detalles en el documento de integración."
      },
      crmRecords: {
        title: "Sistemas",
        document: "CPF/CNPJ",
        noDocument: "no informado",
        editDocument: "Informar CPF/CNPJ",
        save: "Guardar",
        cancel: "Cancelar",
        empty: "Ningún registro de los sistemas para este cliente.",
        showAll: "Ver todos ({{count}})",
        showLess: "Ver menos",
        details: "Detalles",
        openInSystem: "Abrir en el sistema",
        docSaved: "CPF/CNPJ guardado.",
        docSavedLinked: "CPF/CNPJ guardado; {{count}} registro(s) vinculado(s) al contacto.",
        kinds: {
          veiculo: "Vehículos",
          venda: "Ventas",
          os: "Órdenes de servicio",
          cota: "Cuotas de consorcio",
          locacao: "Alquileres"
        }
      },
      metrics: {
        title: "Métricas del CRM",
        refresh: "Actualizar",
        export: "Exportar Excel",
        tabs: {
          funnels: "Embudos",
          flows: "Flujos"
        },
        units: {
          days: "días"
        },
        presets: {
          thisMonth: "Este mes",
          lastMonth: "Mes pasado",
          last30: "Últimos 30 días",
          last90: "Últimos 90 días",
          thisYear: "Este año",
          custom: "Personalizado"
        },
        filters: {
          period: "Período",
          from: "Desde",
          to: "Hasta",
          pipeline: "Embudo",
          allPipelines: "Todos los embudos",
          activity: "Actividad",
          cohort: "Cosecha",
          modeHelp: "Actividad: lo que pasó en el período (ganados y perdidos cerrados en el período, entradas en etapas). Cosecha: solo los negocios CREADOS en el período y hasta dónde llegaron hoy.",
          stuck: "Detenido hace",
          stuckDays: "{{days}}+ días"
        },
        crm: {
          tiles: {
            created: "Negocios nuevos",
            cohortCreated: "Negocios de la cosecha",
            won: "Ganados",
            lost: "Perdidos",
            winRate: "Tasa de éxito",
            avgTicket: "Ticket promedio",
            cycle: "Ciclo hasta ganar",
            openNow: "En curso hoy",
            stuck: "Detenidos {{days}}+ días"
          },
          help: {
            winRate: "Ganados ÷ (ganados + perdidos).",
            cycle: "Tiempo promedio entre crear el negocio y ganarlo.",
            openNow: "Situación de hoy, sin importar el período."
          },
          funnel: {
            title: "Embudo por etapa",
            overall: "Conversión general",
            activityHint: "Entraron = negocios que entraron en la etapa en el período. Avanzaron = de ellos, cuántos llegaron a una etapa posterior (o ganado) hasta hoy.",
            cohortHint: "Llegaron = negocios de la cosecha que alcanzaron la etapa o una posterior. Avanzaron = llegaron a la siguiente."
          },
          pipelines: {
            title: "Por embudo",
            hint: "Elija un embudo (clic en la fila o en el filtro) para ver la conversión por etapa."
          },
          users: {
            title: "Por responsable"
          },
          sources: {
            title: "Por origen"
          },
          lost: {
            title: "Motivos de pérdida",
            empty: "Ninguna pérdida en el período.",
            noReason: "Sin motivo"
          },
          stuck: {
            title: "Negocios detenidos hace {{days}}+ días",
            hint: "Abiertos sin cambiar de etapa. Haga clic para abrir el negocio.",
            limited: "Mostrando los {{shown}} más antiguos de {{total}}. El Excel trae todos los negocios del filtro.",
            empty: "Ningún negocio detenido."
          },
          cols: {
            stage: "Etapa",
            entered: "Entraron",
            reached: "Llegaron",
            advanced: "Avanzaron",
            conversion: "Conversión",
            avgDays: "Tiempo promedio",
            openNow: "Abiertos ahora",
            openValue: "Valor abierto",
            stuck: "Detenidos {{days}}+ d",
            pipeline: "Embudo",
            created: "Nuevos",
            won: "Ganados",
            lost: "Perdidos",
            winRate: "Tasa de éxito",
            wonValue: "Valor ganado",
            user: "Responsable",
            open: "En curso",
            source: "Origen",
            deal: "Negocio",
            value: "Valor",
            daysInStage: "En la etapa"
          },
          noOwner: "Sin responsable",
          empty: "Sin datos en el período."
        },
        flows: {
          tiles: {
            started: "Ejecuciones iniciadas",
            completed: "Concluidas",
            failed: "Con fallo",
            ofFinished: "de las finalizadas",
            inProgress: "En curso",
            messages: "Mensajes enviados",
            delivered: "Entregados",
            read: "Leídos",
            responseRate: "Tasa de respuesta",
            failedMessages: "Mensajes con fallo"
          },
          help: {
            delivered: "Incluye los leídos. Estado informado por Meta."
          },
          table: {
            title: "Por flujo",
            hint: "Ejecuciones iniciadas en el período (las pruebas no cuentan). Haga clic para ver métricas por bloque."
          },
          cols: {
            flow: "Flujo",
            started: "Iniciadas",
            completed: "Concluidas",
            inProgress: "En curso",
            failed: "Fallaron",
            messages: "Mensajes",
            delivered: "Entregados",
            read: "Leídos",
            answers: "Respuestas",
            responseTime: "Tiempo de respuesta",
            error: "Error",
            count: "Veces",
            flows: "Flujos"
          },
          answersTooltip: "{{answered}} respondidas de {{asked}} preguntas; {{timeout}} sin respuesta en plazo",
          errors: {
            title: "Errores más comunes",
            hint: "Fallos definitivos (después de los reintentos).",
            empty: "Ningún error en el período."
          },
          empty: "Ningún flujo activo o ejecutado en el período."
        },
        flow: {
          hint: "Números de la versión publicada, ejecuciones iniciadas en el período (sin pruebas).",
          noGraph: "Flujo sin bloques publicados.",
          selectHint: "Haga clic en un bloque para ver los detalles.",
          reached: "Pasaron",
          errors: "Con error",
          waitingNow: "Esperando ahora",
          outputs: "Salidas tomadas",
          delivery: "Entrega",
          sent: "Enviados",
          delivered: "Entregados",
          read: "Leídos",
          failed: "Fallos",
          topErrors: "Errores más comunes",
          questionStats: "{{asked}} enviadas · {{answered}} respondidas ({{rate}}) · {{timeout}} sin respuesta en plazo · {{waiting}} esperando",
          avgResponse: "Tiempo promedio",
          medianResponse: "Mediana",
          sharesHint: "% sobre las respondidas."
        },
        node: {
          reached: "Ejecuciones que pasaron por este bloque",
          reachedShort: "{{count}} pasaron",
          errors: "Ejecuciones con error definitivo en este bloque",
          errorsShort: "{{count}} error(es)",
          waiting: "Ejecuciones esperando en este bloque ahora",
          waitingShort: "{{count}} esperando",
          delivery: "Mensajes leídos (estado de Meta)",
          readShort: "{{rate}}% leídos"
        }
      },
      flows: {
        title: "Flujos de automatización",
        hint: "Arme recorridos automáticos (posventa, ventas, consorcio, repuestos...) conectando bloques. Solo corre la versión PUBLICADA; el borrador puede probarse antes.",
        new: "Nuevo flujo",
        confirmDelete: "Eliminar el flujo",
        confirmDeleteText: "Las ejecuciones y el historial de este flujo también se eliminarán. Esta acción no se puede deshacer.",
        publishFirst: "Publique el flujo antes de activarlo",
        pauseToDelete: "Pause el flujo para eliminarlo",
        fields: {
          name: "Nombre",
          description: "Descripción",
          trigger: "Disparador",
          version: "Versión",
          runs: "Ejecuciones",
          active: "Activo",
          actions: "Acciones"
        },
        buttons: {
          cancel: "Cancelar",
          close: "Cerrar",
          create: "Crear",
          save: "Guardar",
          publish: "Publicar",
          test: "Probar",
          settings: "Configuración"
        },
        status: {
          active: "Activo",
          paused: "Pausado",
          published: "publicada",
          neverPublished: "Nunca publicado",
          draftChanges: "Borrador con cambios sin publicar",
          unsaved: "Cambios sin guardar"
        },
        toasts: {
          saved: "Flujo guardado.",
          published: "Versión {{version}} publicada.",
          activated: "Flujo activado.",
          paused: "Flujo pausado.",
          deleted: "Flujo eliminado.",
          invalid: "Corrija los puntos indicados antes de publicar o probar.",
          testStarted: "Prueba iniciada. Siga la ejecución abajo.",
          runCancelled: "Ejecución cancelada.",
          manualStarted: "Flujo \"{{name}}\" iniciado para este contacto.",
          manualSkipped: "Este contacto ya está en este flujo."
        },
        editor: {
          tabEditor: "Editor",
          tabRuns: "Ejecuciones",
          tabMetrics: "Métricas",
          paletteHint: "Haga clic o arrastre un bloque al lienzo. Conecte las salidas (abajo) a la entrada (arriba) del siguiente bloque. Con un bloque seleccionado, el clic crea el nuevo debajo y ya conectado. Para borrar una conexión, haga clic en ella y pulse Supr.",
          oneTrigger: "El flujo solo puede tener un disparador.",
          emptyTitle: "Empiece eligiendo un disparador",
          emptyHint: "El disparador inicia el flujo: evento del sistema, cambio en el embudo, mensaje recibido o inicio manual.",
          issuesTitle: "Puntos a corregir:",
          readOnly: "Solo lectura: solo los administradores editan flujos.",
          unsaved: "Hay cambios sin guardar. ¿Salir de todos modos?"
        },
        categories: {
          trigger: "Disparadores",
          logic: "Tiempo y condiciones",
          whatsapp: "WhatsApp",
          crm: "CRM",
          integration: "Integración",
          ai: "Inteligencia artificial"
        },
        nodes: {
          ai_classify: {
            title: "IA: clasificar respuesta",
            description: "La IA lee la respuesta del cliente y elige una de las categorías. Cada categoría se convierte en una salida."
          },
          ai_generate: {
            title: "IA: escribir mensaje",
            description: "La IA escribe un mensaje personalizado a partir de las instrucciones y la conversación. Puede enviarlo en el momento o solo guardarlo en una variable."
          },
          ai_extract: {
            title: "IA: extraer datos",
            description: "La IA lee la conversación y obtiene información (modelo de interés, auto de intercambio, plazo...) para variables y para el negocio."
          },
          ai_agent: {
            title: "IA: agente conversa",
            description: "Entrega la conversación a un agente de IA con un objetivo. Sigue por \"objetivo alcanzado\", \"transfirió\" o \"sin respuesta\"."
          },
          consult: {
            title: "Consultar sistema",
            description: "Busca un registro del cliente en los sistemas (OT, venta, cuota, alquiler...) y sigue por \"encontró\" o \"no encontró\"."
          },
          trigger_api: {
            title: "Evento del sistema",
            description: "Inicia cuando su sistema avisa un evento por API (ej.: OT cerrada, vehículo entregado)."
          },
          trigger_deal: {
            title: "Cambio en el embudo",
            description: "Inicia cuando un negocio se crea, cambia de etapa, se gana o se pierde."
          },
          trigger_message: {
            title: "Mensaje recibido",
            description: "Inicia cuando el cliente envía un mensaje con ciertas palabras."
          },
          trigger_manual: {
            title: "Inicio manual",
            description: "Lo inicia un agente desde el panel del contacto (Negocios › Iniciar flujo)."
          },
          wait: {
            title: "Esperar",
            description: "Espera un tiempo antes de seguir (desde ahora o desde la fecha del evento)."
          },
          wait_reply: {
            title: "Esperar respuesta",
            description: "Espera que el cliente responda, con plazo."
          },
          condition: {
            title: "Condición",
            description: "Sigue por \"sí\" o \"no\" según reglas (respuesta, datos del evento, negocio...)."
          },
          split: {
            title: "División A/B",
            description: "Divide a los clientes en dos caminos por porcentaje."
          },
          send_template: {
            title: "Enviar plantilla",
            description: "Envía una plantilla aprobada de Meta (funciona fuera de la ventana de 24h)."
          },
          send_text: {
            title: "Enviar texto",
            description: "Envía texto libre (solo si el cliente escribió en las últimas 24h)."
          },
          ask: {
            title: "Pregunta con botones",
            description: "Envía una pregunta y sigue un camino por respuesta."
          },
          notify: {
            title: "Avisar responsable",
            description: "Envía un mensaje interno por WhatsApp (ej.: a calidad)."
          },
          transfer: {
            title: "Transferir atención",
            description: "Pasa la conversación a la rotación de vendedores o a una cola."
          },
          deal_create: {
            title: "Crear negocio",
            description: "Crea un negocio en el embudo elegido."
          },
          deal_move: {
            title: "Mover negocio",
            description: "Mueve el negocio del cliente a otra etapa (puede ser de otro embudo)."
          },
          deal_assign: {
            title: "Asignar responsable",
            description: "Define el responsable del negocio del cliente."
          },
          tag: {
            title: "Aplicar etiqueta",
            description: "Agrega una etiqueta al contacto."
          },
          http: {
            title: "Llamar API",
            description: "Hace una solicitud HTTP a otro sistema y usa la respuesta."
          },
          webhook: {
            title: "Disparar webhook",
            description: "Envía un evento flow.* a los webhooks registrados en Integraciones."
          }
        },
        outputs: {
          found: "encontró",
          not_found: "no encontró",
          next: "seguir",
          fail: "falló",
          reply: "respondió",
          timeout: "sin respuesta",
          yes: "sí",
          no: "no",
          a: "A",
          b: "B",
          ok: "ok",
          other: "otra respuesta",
          goal: "objetivo alcanzado",
          transferred: "transfirió"
        },
        units: {
          minutes: "minutos",
          hours: "horas",
          days: "días"
        },
        dealOn: {
          created: "Negocio creado",
          stage_changed: "Cambió de etapa",
          won: "Negocio ganado",
          lost: "Negocio perdido"
        },
        ops: {
          equals: "igual a",
          not_equals: "distinto de",
          contains: "contiene",
          not_contains: "no contiene",
          gt: "mayor que",
          lt: "menor que",
          exists: "está completo",
          not_exists: "está vacío",
          in: "es uno de (separe con comas)"
        },
        days: {
          "0": "Domingo",
          "1": "Lunes",
          "2": "Martes",
          "3": "Miércoles",
          "4": "Jueves",
          "5": "Viernes",
          "6": "Sábado"
        },
        summary: {
          configure: "Haga clic para configurar",
          anyMessage: "Cualquier mensaje",
          manual: "Iniciado por el agente",
          afterEvent: "después del evento",
          upTo: "Hasta",
          quality: "Calidad de la conexión",
          rodizio: "Dueño de la cartera o rotación",
          owner: "Vendedor dueño del cliente"
        },
        config: {
          consultSource: "Fuente",
          anySource: "Cualquier fuente",
          consultKind: "Tipo de registro",
          consultKindHint: "Como su API lo envía en \"tipo\" (ej.: os, venda, cota, locacao).",
          consultStatuses: "Estado (opcional)",
          consultStatusesHint: "Separe con comas (ej.: Abierta, En curso). Vacío = cualquier estado.",
          consultDays: "Solo de los últimos N días (opcional)",
          consultDaysHint: "Por la fecha del registro. Vacío = cualquier fecha.",
          consultRules: "Reglas sobre los campos (opcional)",
          consultRuleFieldHint: "Nombre del campo del registro (ej.: Placa, Modelo, km).",
          consultHint: "Usa el registro más reciente que coincida. En los siguientes bloques: {sistema.ID.titulo}, {sistema.ID.status}, {sistema.ID.Placa}, {sistema.ID.quantidade}.",
          selectHint: "Seleccione un bloque para configurarlo.",
          blockName: "Nombre del bloque (opcional)",
          variables: "Variables",
          unit: "Unidad",
          eventKey: "Código del evento",
          eventKeyHint: "Minúsculas, números, _ . - (ej.: os_encerrada). Su sistema envía este código en \"evento\".",
          formEvents: "Formularios (un clic completa el evento):",
          pipeline: "Embudo",
          dealOn: "Cuándo",
          stageOptional: "Etapa (opcional)",
          anyStage: "Cualquier etapa",
          stage: "Etapa",
          connection: "Conexión",
          anyConnection: "Cualquier conexión",
          match: "Iniciar cuando",
          matchKeywords: "El mensaje contiene palabras clave",
          matchAny: "Cualquier mensaje",
          keywords: "Palabras clave",
          keywordsHint: "Separe con comas. No distingue mayúsculas ni acentos.",
          matchAnyWarning: "Atención: cualquier mensaje del cliente iniciará el flujo (una vez por cliente mientras corra).",
          manualHint: "Sin configuración. Cuando está activo, el flujo aparece en el panel del contacto (Negocios › Iniciar flujo).",
          waitFor: "Esperar",
          countFrom: "Contar desde",
          fromNow: "Ahora (al llegar a este bloque)",
          fromEvent: "Fecha del evento (dataEvento)",
          timeout: "Plazo",
          templateCurrent: "Plantilla actual",
          waitReplyHint: "Si el cliente responde, sigue por \"respondió\" y la respuesta queda en {resposta}. La IA no responde ese mensaje.",
          matchRules: "Reglas",
          matchAll: "Todas las reglas",
          matchOne: "Al menos una",
          ruleField: "Campo",
          ruleFieldHint: "Ej.: resposta, loja, evento.modelo, negocio.valor, api.ID_DEL_BLOQUE.status",
          ruleOp: "Operador",
          ruleValue: "Valor",
          removeRule: "Quitar regla",
          addRule: "Agregar regla",
          percentA: "% de clientes en el camino A",
          template: "Plantilla",
          templateSelect: "Seleccione la plantilla",
          templateNotFound: "no encontrada en la conexión",
          noTemplates: "No se encontró ninguna plantilla aprobada en la conexión oficial.",
          variable: "Variable",
          templateHint: "Use variables entre llaves en los parámetros, ej.: {primeiro_nome}.",
          message: "Mensaje",
          textWindowWarning: "El texto libre solo se entrega si el cliente escribió en las últimas 24h (regla de Meta). Si no, sigue por \"falló\".",
          askMode: "Tipo de pregunta",
          askModeTemplate: "Plantilla con botones (recomendado)",
          askModeText: "Texto con opciones (ventana de 24h)",
          question: "Pregunta",
          options: "Respuestas (una salida para cada una)",
          option: "Opción",
          addOption: "Agregar opción",
          askHint: "Cada botón es una salida. \"otra respuesta\" recibe lo que no coincide (si no se conecta, el mensaje va a la IA/agente). \"sin respuesta\" sigue tras el plazo.",
          notifyTarget: "Para quién",
          notifyQuality: "Número de calidad (configurado en la conexión)",
          notifyNumber: "Otro número",
          number: "Número",
          notifyHint: "Se envía por el número oficial con la plantilla aviso_interno. Use variables: {nome}, {numero}, {resposta}, {referencia}...",
          transferTo: "Transferir a",
          transferRodizio: "Vendedor: dueño de la cartera o rotación",
          transferQueue: "Cola",
          queue: "Cola",
          reason: "Motivo (lo ve el vendedor)",
          dealTitle: "Título del negocio",
          dealValue: "Valor",
          owner: "Responsable",
          noOwner: "Sin responsable",
          lostReason: "Motivo de pérdida",
          dealMoveHint: "Mueve el negocio de este flujo; si no hay, el negocio abierto más reciente del cliente en el embudo de la etapa elegida. Sin negocio, sigue por \"falló\".",
          tag: "Etiqueta",
          method: "Método",
          headers: "Encabezados",
          headerName: "Nombre",
          headerValue: "Valor",
          addHeader: "Agregar encabezado",
          body: "Cuerpo (JSON)",
          httpHint: "La respuesta queda disponible como {api.ID.campo} y {api.ID.status} en los siguientes bloques.",
          webhookEvent: "Nombre del evento",
          webhookHint: "Se envía como flow.<nombre> a los webhooks con el evento \"Flujos (flow.*)\" marcado.",
          aiAgent: "Agente de IA (clave, modelo y tono)",
          aiInactive: "inactivo",
          aiNoAgents: "No hay agentes de IA registrados. Cree uno en Agentes de IA.",
          aiInput: "Qué lee la IA",
          aiInputReply: "Última respuesta del cliente",
          aiInputConversation: "Conversación reciente (hasta 20 mensajes)",
          aiInputCustom: "Texto personalizado",
          aiText: "Texto (acepta variables)",
          aiCategories: "Categorías (una salida para cada una)",
          aiCategory: "Categoría",
          aiCategoryDescription: "Cuándo usar (opcional)",
          aiAddCategory: "Agregar categoría",
          aiInstructions: "Instrucciones adicionales (opcional)",
          aiClassifyHint: "Lo que no encaje va a \"otra respuesta\"; los errores de la IA van a \"falló\". El resultado queda en {ia.ID.categoria}.",
          aiGeneratePlaceholder: "Ej.: Escribe un mensaje corto invitando a {primeiro_nome} a una prueba de manejo del modelo que preguntó, en tono amigable.",
          aiMaxChars: "Tamaño máximo (caracteres)",
          aiGenerateSend: "Después de escribir",
          aiGenerateVar: "Solo guardar en la variable",
          aiGenerateSendNow: "Enviar al cliente",
          aiGenerateHint: "El texto queda en {ia.ID.texto} para usar en los siguientes bloques.",
          aiTargetNone: "Solo variable",
          aiTargetTitle: "Título del negocio",
          aiTargetValue: "Valor del negocio",
          aiTargetField: "Campo",
          aiFields: "Datos a extraer",
          aiFieldKey: "Clave",
          aiFieldType: "Tipo",
          aiType_text: "Texto",
          aiType_number: "Número",
          aiType_boolean: "Sí/no",
          aiFieldDescription: "Qué es (ayuda a la IA)",
          aiFieldTarget: "Guardar en",
          aiRemoveField: "Quitar",
          aiAddField: "Agregar dato",
          aiExtractHint: "Cada dato queda en {ia.ID.chave}. Lo que no se encuentre queda vacío y no cambia el negocio.",
          aiGoal: "Objetivo",
          aiGoalPlaceholder: "Ej.: Descubrir el modelo de interés y agendar una visita a la tienda.",
          aiAgentTimeout: "Plazo sin respuesta",
          aiAgentHint: "El agente responde cuando el cliente escribe. Objetivo alcanzado: sigue por \"objetivo alcanzado\". Transfirió a un agente humano: sigue por \"transfirió\". El resumen queda en {ia.ID.resumo}.",
          deleteBlock: "Eliminar bloque",
          notifyOwner: "Vendedor dueño del cliente (cartera)",
          notifyQualityHint: "Se envía por el número oficial con la plantilla aviso_qualidade (cliente, WhatsApp, respuesta y referencia)."
        },
        settings: {
          title: "Configuración del flujo",
          connection: "Conexión de envío",
          connectionAuto: "Automática (oficial de la empresa)",
          official: "oficial",
          connectionHint: "Las plantillas y mensajes salen por esta conexión. El editor carga las plantillas de ella.",
          windowEnabled: "Respetar horario de envío",
          windowHint: "Los mensajes al cliente fuera del horario esperan al siguiente horario permitido (hora de Brasilia). Los avisos internos y acciones de CRM no esperan.",
          until: "a",
          noSend: "No envía",
          stopTitle: "Terminar el flujo automáticamente",
          stopHint: "Detiene los mensajes al cliente cuando compra o desiste. Una ejecución ligada a un negocio solo se detiene por ese negocio.",
          stopDealWon: "Cuando el negocio se gane",
          stopDealLost: "Cuando el negocio se pierda",
          stopEvents: "Cuando llegue uno de estos eventos (separados por coma)"
        },
        test: {
          title: "Probar flujo (borrador)",
          hint: "Corre el borrador actual para el número indicado. Las acciones son reales: los mensajes llegan a ese número, los negocios se crean con \"[Teste]\" en el título y los avisos internos van al mismo número. Las esperas pasan a máximo 1 minuto y los plazos de respuesta a máximo 2 minutos.",
          number: "Número de prueba (con código de área)",
          variables: "Datos del evento",
          variablesHint: "Disponibles como {evento.campo}. \"nome\" se usa como nombre del contacto si el número aún no existe.",
          varName: "Campo",
          varValue: "Valor",
          addVariable: "Agregar campo",
          start: "Iniciar prueba"
        },
        runs: {
          status: {
            running: "Corriendo",
            waiting: "Esperando",
            completed: "Concluida",
            failed: "Falló",
            cancelled: "Cancelada"
          },
          inProgress: "En curso",
          detail: "Ejecución",
          test: "Prueba",
          contact: "Contacto",
          reference: "Referencia",
          statusLabel: "Estado",
          started: "Inicio",
          finished: "Fin",
          error: "Error",
          next: "Próximos pasos programados",
          timeline: "Línea de tiempo",
          cancel: "Cancelar ejecución",
          filterStatus: "Estado",
          all: "Todos",
          showTests: "Mostrar pruebas",
          refresh: "Actualizar",
          total: "ejecuciones",
          empty: "Aún no hay ejecuciones.",
          prev: "Anterior",
          nextPage: "Siguiente"
        },
        contact: {
          start: "Iniciar flujo"
        }
      },
      crm: {
        title: "Embudos (CRM)",
        sources: {
          manual: "Manual",
          conversa: "Conversación",
          campanha: "Campaña",
          ia: "IA",
          anuncio: "Anuncio",
          api: "API",
          indicacao: "Referido",
          loja: "Tienda"
        },
        stageKinds: {
          open: "En curso",
          won: "Ganado",
          lost: "Perdido"
        },
        status: {
          open: "Abierto",
          won: "Ganado",
          lost: "Perdido"
        },
        fieldTypes: {
          text: "Texto",
          number: "Número",
          date: "Fecha",
          select: "Lista"
        },
        common: {
          cancel: "Cancelar",
          save: "Guardar",
          delete: "Eliminar",
          close: "Cerrar"
        },
        lost: {
          title: "Motivo de la pérdida",
          reason: "Motivo",
          describe: "Describa el motivo",
          confirm: "Marcar como perdido",
          cancelled: "Movimiento cancelado: el motivo de la pérdida es obligatorio."
        },
        events: {
          created: "Negocio creado en la etapa {{stage}}",
          stageChanged: "Etapa: {{from}} → {{to}}",
          won: "Marcado como ganado",
          lost: "Marcado como perdido — motivo: {{reason}}",
          reopened: "Negocio reabierto",
          assigned: "Responsable: {{user}}",
          unassigned: "Responsable eliminado",
          updated: "Modificado: {{fields}}"
        },
        deal: {
          saved: "Negocio guardado.",
          contactRequired: "Seleccione el contacto (cliente).",
          stageRequired: "Seleccione el embudo y la etapa.",
          deleted: "Negocio eliminado.",
          editTitle: "Negocio",
          addTitle: "Nuevo negocio",
          tabData: "Datos",
          tabHistory: "Historial",
          pipeline: "Embudo",
          stage: "Etapa",
          contact: "Contacto (cliente)",
          title: "Título",
          titlePlaceholder: "Ej.: T-Cross Sense 0km",
          value: "Valor (R$)",
          owner: "Responsable",
          noOwner: "Sin responsable",
          source: "Origen",
          expectedClose: "Previsión de cierre",
          lostReason: "Motivo de la pérdida",
          customFields: "Campos de {{pipeline}}",
          notes: "Observaciones",
          addNote: "Nueva anotación",
          saveNote: "Anotar",
          noHistory: "Sin historial todavía.",
          openTicket: "Abrir conversación",
          deleteTitle: "Eliminar negocio",
          deleteMessage: "¿Está seguro? El negocio y su historial serán eliminados."
        },
        settings: {
          saved: "Embudo guardado.",
          newPipelineName: "Nuevo embudo",
          created: "Embudo creado.",
          deleted: "Embudo eliminado.",
          title: "Configurar embudos",
          inactive: "Inactivo",
          addPipeline: "Nuevo embudo",
          pipelineName: "Nombre del embudo",
          color: "Color",
          active: "Activo (aparece en el tablero)",
          stages: "Etapas",
          stagesHint: "Los cambios en las etapas se guardan al instante. Todo embudo necesita al menos una etapa en curso, una de ganado y una de perdido. Las etapas con negocios no se pueden eliminar.",
          newStage: "Nueva etapa",
          addStage: "Agregar etapa",
          customFields: "Campos extra del negocio",
          customFieldsHint: "Aparecen en los negocios de este embudo (ej.: modelo, placa, valor de la carta).",
          fieldLabel: "Nombre del campo",
          fieldOptions: "Opciones separadas por coma",
          addField: "Agregar campo",
          lostReasons: "Motivos de pérdida",
          lostReasonsHint: "Un motivo por línea. Use \"Otro\" para permitir texto libre.",
          deletePipeline: "Eliminar embudo",
          savePipeline: "Guardar embudo",
          deletePipelineTitle: "Eliminar embudo",
          deletePipelineMessage: "Solo se puede eliminar un embudo sin negocios. Para ocultarlo sin perder el historial, desactívelo."
        },
        timeline: {
          title: "Línea de tiempo del cliente",
          empty: "Nada registrado para este cliente todavía."
        },
        contact: {
          title: "Negocios",
          timeline: "Línea de tiempo",
          empty: "Ningún negocio para este cliente.",
          newDeal: "Nuevo negocio"
        },
        board: {
          daysInStage: "{{days}} día(s) en esta etapa",
          search: "Buscar negocio o cliente",
          closedDays: "Cerrados: {{days}} días",
          onlyMine: "Mis negocios",
          newDeal: "Nuevo negocio",
          settings: "Configurar embudos",
          lastDays: "últimos {{days}} días",
          emptyStage: "Arrastre un negocio aquí",
          more: "+{{count}} no mostrados (use la búsqueda)"
        }
      },
      integrations: {
        title: "Integraciones",
        add: "Agregar webhook",
        hint:
          "Registra webhooks para que el sistema envíe eventos (mensajes, tickets) a n8n u otro sistema y dispare automatizaciones.",
        empty: "Ningún webhook registrado.",
        test: "Enviar evento de prueba",
        statusActive: "Activo",
        statusInactive: "Inactivo",
        allConnections: "Todas",
        deliveryOk: "OK",
        deliveryFail: "Falla",
        neverDelivered: "Ninguna entrega aún",
        confirmDeleteTitle: "Eliminar webhook",
        confirmDeleteMessage:
          "¿Seguro? El sistema dejará de enviar eventos a esta URL.",
        table: {
          name: "Nombre",
          url: "URL",
          events: "Eventos",
          connections: "Conexiones",
          lastDelivery: "Última entrega",
          active: "Activo",
          actions: "Acciones"
        },
        modal: {
          addTitle: "Agregar webhook",
          editTitle: "Editar webhook",
          name: "Nombre",
          url: "URL del webhook (n8n)",
          secret: "Secret (opcional)",
          secretHelper:
            "Si se completa, el cuerpo se firma con HMAC-SHA256 en el header X-Webhook-Signature.",
          events: "Eventos que disparan este webhook",
          checkAll: "Marcar todos",
          uncheckAll: "Desmarcar todos",
          connections: "Conexiones que disparan este webhook",
          connectionsHint:
            "Ninguna marcada = todas las conexiones. Marque para recibir eventos solo de las conexiones elegidas.",
          active: "Activo",
          cancel: "Cancelar",
          saveAdd: "Agregar",
          saveEdit: "Guardar"
        },
        eventLabels: {
          messageReceived: "Mensaje recibido (contacto)",
          messageSent: "Mensaje enviado (agente, IA o campaña)",
          ticketCreated: "Ticket creado",
          ticketUpdated: "Ticket actualizado (estado/cola)",
          ctwaLead: "Lead de anuncio (Click-to-WhatsApp)",
          messageDelivered: "Mensaje entregado al cliente",
          messageRead: "Mensaje leído por el cliente",
          messageFailed: "Falla en el envío del mensaje",
          ticketClosed: "Ticket finalizado",
          leadHandoff: "Lead enviado al vendedor (rotación)",
          dealCreated: "Negocio creado (CRM)",
          dealStageChanged: "Negocio cambió de etapa (CRM)",
          dealWon: "Negocio ganado (CRM)",
          dealLost: "Negocio perdido (CRM)",
          flowCustom: "Flujos de automatización (flow.*)",
          agentCustom: "Herramienta webhook del agente de IA (agent.*)"
        },
        toasts: {
          success: "Webhook guardado con éxito.",
          deleted: "Webhook eliminado.",
          tested: "Evento de prueba enviado."
        }
      },
      whatsappTemplates: {
        title: "WA API",
        connection: "Conexión oficial",
        selectConnection: "Selecciona una conexión",
        selectConnectionHint:
          "Selecciona una conexión oficial para listar las plantillas.",
        noOfficialConnections:
          "No se encontró ninguna conexión oficial (EvoHub). Crea una conexión de tipo WhatsApp Oficial en Conexiones.",
        empty: "No se encontró ninguna plantilla para esta conexión.",
        createCampaign: "Crear campaña",
        table: {
          name: "Nombre",
          language: "Idioma",
          category: "Categoría",
          status: "Estado",
          body: "Cuerpo",
          variables: "Variables",
          actions: "Acciones"
        }
      },
      whatsappModal: {
        title: {
          add: "Agregar WhatsApp",
          edit: "Editar WhatsApp"
        },
        form: {
          name: "Nombre",
          default: "Predeterminado",
          channel: "Canal",
          channelBaileys: "WhatsApp (no oficial / Código QR)",
          channelOfficial: "WhatsApp Oficial (EvoHub)",
          channelHelper:
            "Elige el tipo de conexión. No se puede cambiar después de creada.",
          channelLockedHelper:
            "El canal no se puede cambiar después de crear la conexión.",
          evohubSection: "Configuración de EvoHub (WhatsApp Oficial)",
          evohubBaseUrl: "URL base de EvoHub",
          evohubToken: "Token del canal (EvoHub)",
          evohubTokenHelper:
            "Token secreto del canal generado en el panel de EvoHub.",
          evohubPhoneNumberId: "Phone Number ID",
          evohubWabaId: "WABA ID",
          rodizioAgent: "Agente de rotación de vendedores",
          rodizioAgentAuto: "Automático (primer agente con vendedores)",
          defaultAgent: "Agente de IA predeterminado de esta conexión",
          defaultQueue: "Fila predeterminada",
          defaultQueueNone: "Ninguna",
          attendantTemplates: "Plantillas que los agentes pueden enviar",
          attendantTemplatesHelper:
            "Aparecen en la conversación cuando se cierra la ventana de 24h. Vacío: solo envían los administradores.",
          attendantTemplatesNone:
            "Ninguna plantilla aprobada se puede usar en la conversación",
          attendantTemplatesError:
            "No se pudieron cargar las plantillas de esta conexión. Las ya habilitadas siguen valiendo.",
          defaultQueueHelper:
            "Las conversaciones que llegan sin fila entran en esta fila, para que los usuarios vinculados a ella las vean. Al guardar, las conversaciones abiertas/pendientes sin fila de esta conexión también pasan a ella.",
          defaultQueueMenuHelper:
            "Esta conexión tiene menú de filas: el menú decide la fila y la fila predeterminada no se usa. Para usarla, quite las filas del menú.",
          defaultAgentNone: "Ninguno (solo por fila)",
          defaultAgentHelper:
            "Actúa en el primer contacto y en tickets sin fila con IA (y sin agente humano). Permite un agente por conexión, además del agente por fila.",
          rodizioAgentHelper:
            "Fallback: agente cuya config de rotación se usa cuando esta conexión no tiene pool propio abajo.",
          routingTitle: "Rotación y avisos (de esta conexión)",
          routingHint:
            "Pool de vendedores, conexión de aviso y responsable de calidad de esta conexión. Usado por campañas, automatizaciones e IA. Tiene prioridad sobre el agente.",
          sellerName: "Vendedor",
          sellerNumber: "Número (país+área)",
          sellerAliases: "Alias (coma)",
          sellerRemove: "Quitar",
          sellerAdd: "+ Vendedor",
          notifyConnection: "Conexión de aviso (vendedor/calidad)",
          notifyConnectionHelper:
            "Conexión (ideal: Baileys secundaria) por donde se envían los avisos, para no gastar en la conexión oficial.",
          notifyConnectionDefault: "Predeterminada (la del ticket)",
          qualityNumber: "Número del responsable de calidad",
          qualityNumberHelper:
            "Recibe el aviso cuando un cliente da una nota baja (1-4) en las encuestas de automatización.",
          evohubWebhookLabel:
            "URL de webhook (regístrala en el panel de EvoHub):",
          evohubWebhookCopied: "URL de webhook copiada.",
          copy: "Copiar"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "WhatsApp guardado con éxito."
      },
      qrCode: {
        message: "Lee el código QR para iniciar la sesión",
        extensionHint: "Autenticar a través de WhatsApp Web",
        startCapture: "Capturar sesión de WhatsApp Web",
        installExtension: "Instalar Extensión de Captura"
      },
      passkeyModal: {
        title: "Extensión de Captura de WhatsApp Web",
        instructions:
          "Usa la extensión del navegador para capturar la sesión autenticada de WhatsApp Web y enviarla al servidor.",
        connectorNotFound:
          "Extensión no detectada. Instala la extensión de captura passkey y recarga la página.",
        connectorReady:
          "Extensión detectada. Haz clic abajo para autenticarte a través de WhatsApp Web.",
        startCapture: "Iniciar Captura",
        waitingForCapture: "Esperando la captura de la sesión de WhatsApp Web…",
        existingSession: "WhatsApp Web ya tiene una sesión para {{number}}.",
        captureExisting: "Capturar esta sesión",
        clearAndContinue: "Borrar sesión local y continuar",
        importSent: "Sesión capturada y enviada con éxito.",
        importError: "Error en la captura: {{reason}}.",
        missingToken: "Falta el token de captura. Recarga la página.",
        downloadExtension: "Descargar extensión de captura",
        installInstructions: "Cómo instalar",
        hideInstructions: "Ocultar instrucciones",
        instructionsIntro:
          "Siga los pasos a continuación para instalar la extensión:",
        installStep1: "Descargue el archivo ZIP de la extensión.",
        installStep2:
          "Extraiga el archivo ZIP en una carpeta de su computadora.",
        installStep3: "Abra Google Chrome y vaya a chrome://extensions/.",
        installStep4:
          "Active el Modo de desarrollador con el interruptor de la esquina superior derecha.",
        installStep5: 'Haga clic en "Cargar descomprimida".',
        installStep6:
          "Seleccione la carpeta extraída que contiene los archivos de la extensión.",
        installStep7: "La extensión está instalada y lista para usar.",
        installStep8:
          "Actualice esta página con F5 e intente conectarse de nuevo."
      },
      contacts: {
        title: "Contactos",
        toasts: {
          deleted: "Contacto eliminado con éxito"
        },
        searchPlaceholder: "Buscar...",
        confirmationModal: {
          deleteTitle: "Eliminar ",
          importTitlte: "Importar contactos",
          deleteMessage:
            "¿Estás seguro de que deseas eliminar este contacto? Se perderán todas las conversaciones relacionadas.",
          importMessage: "¿Quieres importar todos los contactos del teléfono?"
        },
        buttons: {
          import: "Importar Contactos",
          add: "Agregar Contacto"
        },
        table: {
          name: "Nombre",
          whatsapp: "WhatsApp",
          email: "Correo electrónico",
          actions: "Acciones"
        }
      },
      contactModal: {
        title: {
          add: "Agregar contacto",
          edit: "Editar contacto"
        },
        form: {
          mainInfo: "Datos del contacto",
          extraInfo: "Información adicional",
          name: "Nombre",
          number: "Número de WhatsApp",
          email: "Correo electrónico",
          extraName: "Nombre del campo",
          extraValue: "Valor",
          disableBot: "Desativar bot de conversa"
        },
        buttons: {
          addExtraInfo: "Agregar información",
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Contacto guardado con éxito."
      },
      queueModal: {
        title: {
          add: "Agregar fila",
          edit: "Editar fila"
        },
        form: {
          name: "Nombre",
          color: "Color",
          greetingMessage: "Mensaje de bienvenida",
          complationMessage: "Mensaje de conclusión",
          outOfHoursMessage: "Mensaje fuera del horario",
          ratingMessage: "Mensaje de calificación",
          transferMessage: "Mensaje de transferencia",
          token: "Token"
        },
        toasts: {
          saved: "Cola guardada exitosamente"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar",
          attach: "Adjuntar archivo"
        },
        serviceHours: {
          dayWeek: "Día de la semana",
          startTimeA: "Hora de inicio - Turno A",
          endTimeA: "Hora de finalización - Turno A",
          startTimeB: "Hora de inicio - Turno B",
          endTimeB: "Hora de finalización - Turno B",
          monday: "Lunes",
          tuesday: "Martes",
          wednesday: "Miércoles",
          thursday: "Jueves",
          friday: "Viernes",
          saturday: "Sábado",
          sunday: "Domingo"
        }
      },
      userModal: {
        title: {
          add: "Agregar usuario",
          edit: "Editar usuario"
        },
        listItems: {
          adminProfile: "Administrador",
          userProfile: "Usuario"
        },
        form: {
          name: "Nombre",
          email: "Correo electrónico",
          password: "Contraseña",
          profile: "Perfil",
          whatsappNumber: "WhatsApp personal",
          whatsappNumberHint: "Recibe los avisos de clientes desde el número oficial (con código de país y área).",
          isSeller: "Vendedor (turno de la tienda y cartera)",
          isReception: "Recepción (registra visitas y distribuye clientes)",
          isSupport: "Apoyo (prueba de manejo, visita y evaluación)",
          storeHint: "El vendedor ve solo su cartera. Recepción ve todas y registra visitas.",
          sectors: "Sectores",
          sectorsHint: "Define el equipo del gerente. Puede quedar vacío.",
          noSectors: "Ningún sector registrado"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Usuario guardado con éxito."
      },
      scheduleModal: {
        title: {
          add: "Nuevo Agendamiento",
          edit: "Editar Agendamiento"
        },
        form: {
          body: "Mensaje",
          contact: "Contacto",
          sendAt: "Fecha de Agendamiento",
          sentAt: "Fecha de Envío",
          saveMessage: "Guardar mensaje en el ticket"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Agendamiento guardado con éxito."
      },
      tagModal: {
        title: {
          add: "Nueva Etiqueta",
          edit: "Editar Etiqueta",
          addKanban: "Nueva Columna",
          editKanban: "Editar Columna"
        },
        form: {
          name: "Nombre",
          color: "Color",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Etiqueta guardada con éxito.",
        successKanban: "Columna guardada con éxito."
      },
      chat: {
        noTicketMessage: "Selecciona un ticket para empezar a conversar."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop:
            "ARRASTRA Y SUELTA ARCHIVOS EN EL CAMPO ABAJO",
          titleFileList: "Lista de archivo(s)"
        }
      },
      todolist: {
        title: "Lista de tareas",
        form: {
          name: "Nombre de la tarea"
        },
        buttons: {
          add: "Añadir",
          save: "Guardar"
        }
      },
      integrationsHub: {
        title: "Integraciones",
        adminOnly: "Solo los administradores acceden a las integraciones.",
        intro: "Todo lo que entra y sale del sistema en un solo lugar: para qué sirve cada integración, quién suele usarla, sus direcciones (endpoints) y cómo se autentica.",
        inbound: "Reciben datos (entrada)",
        outbound: "Envían datos (salida)",
        who: "Quién la usa",
        endpoints: "Direcciones",
        auth: "Autenticación",
        legacy: "heredado",
        showExample: "Ver ejemplo",
        hideExample: "Ocultar ejemplo",
        copy: "Copiar",
        copied: "Copiado",
        cancel: "Cancelar",
        save: "Guardar",
        close: "Cerrar",
        messagesNote: "También puede usar un token de API (pestaña Tokens de API, finalidad Envío de mensajes) en lugar del token de la conexión, indicando la conexión en ?whatsappId=<id> en la URL.",
        tabs: {
          overview: "Resumen",
          forms: "Formularios",
          sources: "Fuentes de datos",
          webhooks: "Webhooks de salida",
          messages: "API de mensajes",
          tokens: "Tokens de API"
        },
        cards: {
          forms: {
            title: "Formularios de sitios y landing pages",
            purpose: "Recibe leads de formularios armados aquí. Se pega una línea en el sitio; cada envío crea (o encuentra) el contacto e inicia el flujo elegido.",
            who: "Landing pages, sitio de la tienda, RD Station, Elementor, WordPress, Webflow",
            auth: "Script de 1 línea (clave pública del formulario) + lista de sitios permitidos",
            action: "Formularios"
          },
          sources: {
            title: "Fuentes de datos (Bravos y sistemas internos)",
            purpose: "Recibe ventas, órdenes de servicio, vehículos, cuotas y alquileres. Alimenta la vista 360 del cliente e inicia flujos cuando el registro trae \"evento\".",
            who: "Bravos, Newcon, Alquiler, sistemas internos",
            auth: "Token de la fuente (uno por sistema)",
            action: "Fuentes de datos"
          },
          flows: {
            title: "Eventos de flujo",
            purpose: "Inicia los flujos con disparador \"Evento de la API\" para un número.",
            who: "n8n, API interna, cualquier sistema que quiera iniciar un flujo",
            auth: "Token de API (Eventos de flujo). El token antiguo del servidor sigue funcionando.",
            action: "Tokens de API"
          },
          messages: {
            title: "Envío de mensajes",
            purpose: "Envía texto o archivo a un número por una conexión.",
            who: "Sistemas que avisan al cliente (boletos, citas)",
            auth: "Token de la conexión, o token de API (Envío de mensajes) + ?whatsappId=",
            action: "Documentación"
          },
          contacts: {
            title: "Contactos",
            purpose: "Lista, crea y actualiza contactos.",
            who: "CRMs, planillas y sistemas externos",
            auth: "Token de API (Contactos). El token antiguo de la configuración sigue funcionando.",
            action: "Tokens de API"
          },
          whatsapp: {
            title: "WhatsApp oficial (Meta vía EvoHub)",
            purpose: "Recibe los mensajes y los estados de entrega/lectura del número oficial.",
            who: "EvoHub (configurado al registrar la conexión oficial)",
            auth: "Dirección por conexión, registrada en EvoHub",
            action: "Conexiones"
          },
          legacy: {
            title: "Jornadas antiguas",
            purpose: "Disparador de las jornadas anteriores a los Flujos. Para lo nuevo, use Eventos de flujo.",
            who: "Integraciones antiguas de la API interna",
            auth: "Mismo token de Eventos de flujo"
          },
          webhooks: {
            title: "Webhooks de salida",
            purpose: "Avisa a otros sistemas cuando llega o sale un mensaje, o cuando cambia la atención.",
            who: "n8n, Make, sistemas internos",
            auth: "Llamamos a la URL registrada (con secreto opcional)",
            action: "Webhooks",
            endpoint: "URL que usted registra"
          },
          flowHttp: {
            title: "Bloques \"Solicitud HTTP\" y \"Webhook\" de los flujos",
            purpose: "El flujo consulta o avisa a un sistema durante la ejecución.",
            who: "APIs de terceros y sistemas internos",
            auth: "Configurada en cada bloque del flujo",
            action: "Flujos",
            endpoint: "URL configurada en el bloque"
          }
        },
        forms: {
          title: "Formularios",
          new: "Nuevo formulario",
          hint: "Arme el formulario, elija el flujo que recibe los leads y pegue una línea en el sitio. Cada envío crea (o encuentra) el contacto por WhatsApp e inicia el flujo elegido.",
          empty: "Aún no hay formularios. Cree uno para recibir los leads del sitio.",
          col: {
            name: "Formulario",
            flow: "Flujo que recibe",
            count: "Envíos",
            last: "Último envío",
            active: "Activo",
            actions: "Acciones"
          },
          noFlow: "Sin flujo",
          flowNotActive: "Flujo inactivo",
          noFlowHint: "Los envíos crean el contacto, pero nada ocurre hasta que el flujo elegido esté publicado y activo.",
          install: "Instalar en el sitio",
          submissions: "Últimos envíos",
          edit: "Editar",
          delete: "Eliminar",
          deleted: "Formulario eliminado",
          keyChanged: "Nueva clave generada. Cambie el script en el sitio.",
          confirmDelete: "¿Eliminar el formulario? Desaparece del sitio y se borra el historial de envíos. Los contactos se mantienen.",
          confirmKey: "¿Generar una nueva clave? El script antiguo deja de funcionar de inmediato.",
          installTitle: "Instalar en el sitio",
          installStep1: "Copie esta línea y péguela en el HTML de la página, donde debe aparecer el formulario:",
          installStep2: "Listo: el formulario aparece con estilo. Los cambios hechos aquí llegan al sitio en hasta 1 minuto, sin cambiar el script.",
          installSites: "Solo estos sitios pueden enviar: {{sites}}.",
          installAnySite: "Cualquier sitio puede usar este formulario (puede limitarlo en la pestaña Publicación).",
          installFlowOk: "Los leads entran en el flujo \"{{flow}}\".",
          installFlowMissing: "Atención: elija un flujo publicado y activo.",
          advanced: "Avanzado (integraciones de servidor)",
          serverHint: "Para RD Station, Elementor u otro sistema que envíe desde un servidor, use esta dirección (POST, JSON):",
          eventInfo: "Evento disparado en los flujos: {{event}}",
          newKey: "Generar nueva clave",
          noSubmissions: "Aún no hay envíos.",
          s: {
            date: "Fecha",
            status: "Estado",
            contact: "Contacto",
            site: "Sitio",
            flows: "Flujos",
            details: "Detalles",
            server: "servidor"
          },
          status: {
            ok: "Recibido",
            invalid: "Rechazado",
            spam: "Robot",
            error: "Error"
          }
        },
        builder: {
          newTitle: "Nuevo formulario",
          editTitle: "Editar formulario",
          untitled: "Formulario",
          nameRequired: "Ponga un nombre al formulario.",
          saved: "Formulario guardado",
          tabs: {
            dest: "1. Destino",
            fields: "2. Campos",
            look: "3. Apariencia",
            publish: "4. Publicación"
          },
          name: "Nombre del formulario",
          nameHint: "Solo para que usted lo identifique.",
          destTitle: "A dónde van los leads",
          destHint: "Elija el flujo que recibe cada envío. El flujo decide qué hacer.",
          flow: "Flujo",
          noFlowChosen: "Ninguno (solo crea el contacto)",
          flowActive: "activo",
          flowInactive: "inactivo",
          flowDraft: "borrador",
          createFlow: "Crear un flujo nuevo para este formulario",
          flowCreated: "Flujo creado en borrador. Arme los pasos, publíquelo y actívelo en Flujos.",
          flowReady: "Flujo publicado y activo: los leads ya entran.",
          flowNotActive: "El flujo aún no está activo: publíquelo y actívelo en Flujos.",
          flowMissing: "Sin flujo: los envíos solo crean el contacto.",
          advanced: "Avanzado",
          eventKey: "Código del evento",
          eventKeyFromFlow: "Definido por el flujo elegido.",
          eventKeyHint: "Usado por los flujos con disparador \"Evento de la API\". Vacío = generado por el nombre.",
          serverNamesHint: "Integraciones de servidor: nombres de campo aceptados, separados por coma. Vacío = nombres estándar.",
          serverNames: {
            telefone: "Teléfono",
            nome: "Nombre",
            email: "E-mail"
          },
          default: "estándar",
          fieldsHint: "Nombre y WhatsApp son fijos. Agregue campos listos o cree los suyos; la vista previa muestra cómo queda en el sitio.",
          label: "Pregunta / etiqueta",
          options: "Opciones",
          optionsHint: "Una por línea.",
          placeholder: "Texto de ejemplo",
          inFlow: "En el flujo:",
          phoneAlwaysRequired: "El WhatsApp siempre es obligatorio.",
          required: "Obligatorio",
          fixedField: "Campo fijo",
          add: "Agregar:",
          customField: "Campo personalizado",
          preset: {
            email: "E-mail",
            modelo: "Modelo de interés",
            loja: "Tienda / sucursal",
            mensagem: "Mensaje",
            mensagemPlaceholder: "¿Cómo podemos ayudar?",
            aceite: "Autorizo recibir contacto por WhatsApp."
          },
          type: {
            text: "Texto corto",
            email: "E-mail",
            tel: "WhatsApp",
            textarea: "Texto largo",
            select: "Lista de opciones",
            checkbox: "Casilla"
          },
          newField: {
            text: "Nueva pregunta",
            textarea: "Comentarios",
            select: "Elija una opción",
            checkbox: "Acepto"
          },
          look: {
            title: "Título",
            subtitle: "Subtítulo",
            button: "Texto del botón",
            color: "Color principal",
            radius: "Esquinas",
            radius0: "Rectas",
            radius6: "Suaves",
            radius12: "Redondeadas",
            radius20: "Muy redondas",
            theme: "Tema",
            light: "Claro",
            dark: "Oscuro"
          },
          pub: {
            active: "Recibiendo envíos",
            after: "Después de enviar",
            showMessage: "Mostrar un mensaje en el formulario",
            redirect: "Llevar a una página de agradecimiento",
            message: "Mensaje de éxito",
            redirectUrl: "Dirección de la página de agradecimiento",
            sites: "Sitios permitidos",
            sitesHint: "Limite en qué sitios se puede usar el formulario. Sin ninguno, funciona en cualquier sitio.",
            addSite: "Agregar",
            anySite: "Cualquier sitio."
          },
          preview: "VISTA PREVIA — cómo aparece en el sitio"
        },
        tokens: {
          title: "Tokens de API",
          new: "Nuevo token",
          newTitle: "Nuevo token de API",
          create: "Crear token",
          hint: "Tokens para sistemas externos, separados por finalidad y por empresa. El token se muestra una sola vez, al crearlo. Los tokens antiguos (del servidor, de la configuración y de las conexiones) siguen funcionando.",
          empty: "Ningún token creado.",
          col: {
            name: "Nombre",
            scopes: "Finalidades",
            hint: "Termina en",
            created: "Creado",
            lastUsed: "Último uso",
            active: "Activo"
          },
          name: "Nombre",
          namePlaceholder: "Ej.: n8n, API interna, sitio",
          scopesTitle: "Para qué sirve este token",
          scope: {
            flows: "Eventos de flujo",
            contacts: "Contactos",
            messages: "Envío de mensajes"
          },
          scopeHint: {
            flows: "POST /flows/events — inicia flujos con disparador \"Evento de la API\".",
            contacts: "/contacts — listar, crear y actualizar contactos.",
            messages: "POST /api/messages/send — indique la conexión en ?whatsappId=<id>."
          },
          createdTitle: "Token creado",
          createdWarning: "Cópielo y guárdelo ahora: por seguridad, este token no se mostrará de nuevo.",
          usage: "Envíelo en el encabezado: Authorization: Bearer <token>",
          done: "Ya lo copié",
          delete: "Eliminar",
          deleted: "Token eliminado",
          confirmDelete: "¿Eliminar el token? Los sistemas que lo usan dejan de funcionar de inmediato."
        }
      },
      crmTasks: {
        title: "Tareas",
        new: "Nueva tarea",
        newTitle: "Nueva tarea",
        editTitle: "Editar tarea",
        saved: "Tarea guardada",
        empty: "No hay tareas.",
        confirmDelete: "¿Eliminar esta tarea?",
        complete: "Completar",
        reopen: "Reabrir",
        edit: "Editar",
        delete: "Eliminar",
        openChat: "Abrir conversación",
        late: "atrasada",
        noAssignee: "sin responsable",
        aiAssigneeHint: "La propia IA hace este seguimiento a la hora, por WhatsApp.",
        byPerson: "persona",
        cancel: "Cancelar",
        save: "Guardar",
        filters: {
          today: "Hoy y atrasadas",
          open: "Abiertas",
          overdue: "Atrasadas",
          done: "Completadas",
          mine: "Mías",
          all: "Todas"
        },
        col: {
          task: "Tarea",
          client: "Cliente",
          due: "Plazo",
          assignee: "Responsable",
          origin: "Creada por"
        },
        f: {
          title: "Qué hacer",
          due: "Cuándo",
          assignee: "Responsable",
          client: "Cliente",
          deal: "Negocio",
          noDeal: "Ninguno",
          description: "Detalles"
        }
      },
      aiApprovals: {
        title: "Aprobaciones de la IA",
        hint: "Acciones sensibles que los agentes de IA pidieron hacer. Al aprobar, se ejecutan de inmediato; al rechazar, no pasa nada.",
        tabs: {
          pending: "Pendientes",
          history: "Historial"
        },
        approve: "Aprobar",
        reject: "Rechazar",
        approved: "Aprobado y ejecutado",
        rejected: "Rechazado",
        openChat: "Abrir conversación",
        approver: "responsable",
        emptyPending: "No hay aprobaciones pendientes.",
        empty: "Nada por aquí.",
        status: {
          pending: "Pendiente",
          approved: "Aprobado",
          rejected: "Rechazado",
          failed: "Falló"
        }
      },
      agenda: {
        title: "Agenda",
        new: "Nueva cita",
        newTitle: "Nueva cita",
        rescheduleTitle: "Reprogramar",
        book: "Agendar",
        reschedule: "Reprogramar",
        booked: "Agendado",
        rescheduled: "Reprogramado",
        cancel: "Cerrar",
        back: "Volver",
        today: "Hoy",
        empty: "libre",
        showCanceled: "Mostrar canceladas",
        freeTimes: "Horarios libres",
        noSlots: "Sin horarios libres este día.",
        slotsError: "No pude cargar los horarios.",
        pickTime: "Elige un horario libre.",
        pickClient: "Elige el cliente.",
        cancelTitle: "Cancelar cita",
        cancelReason: "Motivo (opcional)",
        cancelAction: "Cancelar cita",
        tabs: {
          week: "Semana",
          settings: "Configuración"
        },
        days: {
          "0": "dom",
          "1": "lun",
          "2": "mar",
          "3": "mié",
          "4": "jue",
          "5": "vie",
          "6": "sáb"
        },
        status: {
          scheduled: "Agendada",
          confirmed: "Confirmada",
          done: "Asistió",
          no_show: "No asistió",
          canceled: "Cancelada"
        },
        actions: {
          openChat: "Abrir conversación",
          confirm: "Confirmar",
          done: "Asistió",
          noShow: "No asistió",
          reschedule: "Reprogramar",
          cancel: "Cancelar"
        },
        f: {
          type: "Tipo",
          client: "Cliente",
          date: "Día",
          car: "Auto de prueba",
          anyCar: "Cualquier auto libre",
          consultant: "Asesor técnico",
          anyConsultant: "Cualquier asesor libre",
          vehicle: "Vehículo de interés (opcional)",
          vehicleOwn: "Vehículo del cliente (modelo, año, placa)",
          notes: "Observaciones"
        },
        contact: {
          title: "Citas",
          new: "Agendar",
          none: "Ninguna cita agendada."
        },
        settings: {
          saved: "Configuración guardada",
          save: "Guardar",
          active: "Activo",
          inactive: "Apagado",
          hours: "Horario de atención (Brasilia)",
          typeHint: {
            test_drive: "Se agenda con un colaborador de apoyo libre y un auto de prueba libre.",
            visit: "Se agenda con un colaborador de apoyo libre, que recibe al cliente y llama al vendedor.",
            trade_in: "Se agenda con un colaborador de apoyo libre para evaluar el auto en parte de pago.",
            service: "Horarios libres de los asesores técnicos leídos en el momento desde tu API (Bravos). El asesor recibe el aviso y lo registra en Bravos."
          },
          f: {
            name: "Nombre",
            duration: "Duración (min)",
            minNotice: "Anticipación mínima (h)",
            maxDays: "Hasta cuántos días adelante",
            location: "Lugar (va en el recordatorio)",
            locationPh: "Ej.: Francauto VW — Av. Brasil, 1000"
          },
          api: {
            title: "Agenda de los asesores (tu API)",
            hint: "El ticketz no accede a la base de Bravos: consulta tu API interna cuando el cliente pide un horario.",
            url: "Dirección de la API",
            token: "Token (Bearer)",
            notify: "WhatsApp del taller (si el asesor no tiene)",
            test: "Probar conexión",
            testOk: "OK: {{n}} horario(s) libre(s) el {{date}}.",
            contract: "GET {url}/agenda?data=AAAA-MM-DD  (Authorization: Bearer {token})\n\nRespuesta: { \"horarios\": [ { \"inicio\": \"2026-12-21 08:00\", \"fim\": \"2026-12-21 09:00\", \"consultor\": { \"id\": \"12\", \"nome\": \"João\", \"whatsapp\": \"5516999990000\" } } ] }\n\nUn ítem por horario LIBRE de cada asesor. \"fim\" y \"whatsapp\" son opcionales. Hora de Brasilia (o ISO con huso)."
          },
          reminder: {
            title: "Recordatorio al cliente",
            hint: "Se envía la víspera a las 18h y 2h antes. Sin plantilla, solo llega a quien conversó en las últimas 24h. Usa una plantilla con botones Confirmar / Reprogramar / Cancelar.",
            template: "Plantilla aprobada",
            none: "Ninguna (solo dentro de 24h)",
            param: "Parámetro {{n}}"
          },
          support: {
            title: "Colaboradores de apoyo",
            hint: "Reciben pruebas de manejo, visitas y evaluaciones. Marca \"Apoyo\" en el usuario y registra su WhatsApp para recibir avisos.",
            manage: "Usuarios",
            none: "Ningún colaborador de apoyo: prueba, visita y evaluación no tienen horarios.",
            noWhatsapp: "sin WhatsApp"
          },
          cars: {
            title: "Autos de prueba",
            hint: "Cada auto solo puede tener una prueba por horario. La IA solo ofrece autos libres.",
            name: "Auto",
            plate: "Placa",
            active: "Activo",
            add: "Agregar"
          }
        }
      },
      aiControl: {
        title: "Central de la IA",
        hint: "Un solo lugar para encender y apagar la IA. El interruptor general detiene todo al instante; cada función tiene su interruptor y muestra si funciona o qué falta configurar. Al volver a encender el general, cada función vuelve como estaba.",
        refresh: "Actualizar",
        masterName: "el interruptor general",
        masterOn: "IA encendida",
        masterOff: "IA apagada",
        masterOnHint: "Las funciones encendidas abajo están actuando.",
        masterOffHint: "Ninguna IA está actuando: las conversaciones esperan a un agente, sin seguimiento, sin acciones y sin IA en los flujos.",
        masterOnToast: "IA encendida",
        masterOffToast: "IA apagada en todo el sistema",
        lastChange: "último cambio: {{name}} el {{at}}",
        confirmOffTitle: "¿Apagar toda la IA?",
        confirmOffText: "La IA se detiene al instante: no responde a clientes, no hace seguimiento, no toca el CRM y los flujos siguen sin IA. Las conversaciones esperan a un agente. Puedes volver a encenderla cuando quieras.",
        fix: "Resolver",
        configure: "Configurar",
        agentsTitle: "Agentes de IA",
        historyTitle: "Últimos cambios",
        noAgents: "Ningún agente registrado.",
        notUsed: "no está en uso",
        actionsOn: "{{n}} encendida(s)",
        actionsOff: "ninguna",
        modelRetired: "retirado",
        noKey: "sin clave de API",
        turnedOn: "encendió",
        turnedOff: "apagó",
        col: {
          agent: "Agente",
          usedIn: "Dónde actúa",
          actions: "Acciones en el sistema",
          key: "Clave de API",
          active: "Activo"
        },
        status: {
          ok: "Funcionando",
          warn: "Atención",
          error: "Con problema",
          off: "Apagada",
          offByMaster: "Detenida (general)"
        },
        features: {
          attendance: {
            title: "Atención de la IA",
            desc: "La IA responde a los clientes en las conexiones y colas configuradas. Apagada: las conversaciones esperan a un agente."
          },
          systemActions: {
            title: "Acciones en el sistema",
            desc: "La IA trabaja en el CRM, tareas, etiquetas, flujos, plantillas y cartera (según cada agente). Apagada: la IA solo conversa."
          },
          followUp: {
            title: "Seguimiento automático",
            desc: "La IA retoma el contacto sola (lead sin respuesta, negocio parado, cliente desaparecido) y hace los seguimientos que agendó. Apagado: las tareas de la IA vuelven al vendedor."
          },
          flows: {
            title: "IA en los flujos",
            desc: "Bloques de IA de los flujos: clasificar, escribir, extraer datos y pasar a un agente. Apagada: los flujos siguen por el camino sin IA."
          },
          humanCrm: {
            title: "CRM en la atención humana",
            desc: "Mientras una persona atiende, la IA lee la conversación y mantiene al día el negocio, la etapa, las tareas y los datos del cliente, sin hablar con el cliente. Lee tras 15 minutos de pausa y al finalizar. Apagada: el agente actualiza a mano."
          }
        },
        watch: {
          queues: "Colas acompañadas",
          noQueue: "Ninguna",
          agent: "Agente predeterminado",
          noAgent: "Ninguno",
          agentHint: "Usa el agente de la cola o de la conexión; el predeterminado vale donde no haya. Lo que registra solo o pide aprobar sigue las Acciones en el sistema del agente.",
          openRuns: "Últimas lecturas",
          runsTitle: "Últimas lecturas de la IA",
          empty: "Aún no hay lecturas.",
          openChat: "Abrir conversación",
          waitingApproval: "esperando aprobación",
          loadMore: "Cargar más",
          close: "Cerrar",
          filter: {
            all: "Todas",
            done: "Con registro",
            nothing: "Sin novedad",
            failed: "Con error"
          },
          runStatus: {
            done: "Registró en el CRM",
            nothing: "Nada que registrar",
            failed: "Falló"
          },
          trigger: {
            pause: "conversación en pausa",
            close: "atención finalizada"
          }
        },
        diag: {
          attendance_not_linked: "Ninguna conexión o cola tiene agente de IA: la IA no atiende a nadie.",
          attendance_linked: "Atendiendo en conexiones: {{conns}} · colas: {{queues}}",
          agent_missing: "{{where}}: el agente {{agent}} ya no existe.",
          agent_inactive: "{{where}}: el agente {{agent}} está desactivado.",
          agent_nokey: "{{where}}: el agente {{agent}} no tiene clave de API.",
          agent_retired: "{{where}}: el agente {{agent}} usa un modelo retirado. Cambia el modelo en el registro del agente.",
          conn_disconnected: "Conexión {{conn}} desconectada ({{status}}).",
          actions_none: "Ningún agente activo tiene acciones en el sistema encendidas.",
          actions_agents: "Agentes con acciones encendidas: {{agents}}",
          actions_pending: "{{n}} aprobación(es) de la IA esperando a alguien.",
          sellers_no_whatsapp: "{{n}} vendedor(es) sin WhatsApp registrado (no reciben avisos): {{names}}",
          notice_no_official: "Sin conexión oficial para enviar avisos al equipo.",
          notice_tpl_missing: "Plantilla {{name}} no encontrada en Meta: aprobaciones y avisos no llegan por WhatsApp.",
          notice_tpl_pending: "Plantilla {{name}} aún no aprobada por Meta ({{status}}).",
          notice_tpl_unknown: "No pude consultar la plantilla {{name}} en Meta ahora.",
          followup_none_active: "Ninguna regla de seguimiento encendida.",
          followup_active: "{{n}} regla(s) encendida(s): {{rules}}",
          rule_no_template: "Regla {{rule}} sin plantilla: solo habla con quien conversó en las últimas 24h.",
          followup_tasks_off: "Tareas de la propia IA apagadas (los seguimientos quedan con el vendedor).",
          followup_today: "{{n}} seguimiento(s) enviados hoy.",
          flows_no_ai: "Ningún flujo activo usa bloques de IA.",
          flows_ai: "{{n}} flujo(s) activo(s) con IA: {{flows}}",
          appointments_no_support: "Agenda: ningún colaborador de apoyo (prueba, visita y evaluación sin horarios).",
          appointments_no_cars: "Agenda: prueba de manejo encendida sin autos registrados.",
          appointments_service_api: "Agenda: taller encendido sin la dirección de la API.",
          appointments_no_reminder_tpl: "Agenda sin plantilla de recordatorio: {{types}} (solo recuerda a quien conversó en las últimas 24h).",
          watch_no_queue: "Ninguna cola marcada: la IA no acompaña ninguna atención.",
          watch_queues: "Acompañando las colas: {{queues}}",
          watch_actions_off: "\"Acciones en el sistema\" está apagada: la IA no puede registrar nada.",
          watch_agent_unusable: "El agente predeterminado {{agent}} está inactivo, sin clave de API o sin acciones del CRM activadas.",
          watch_no_agent: "Sin agente para las colas: {{queues}}. Elige un agente predeterminado con acciones en el sistema activadas.",
          watch_agent_partial: "Colas sin agente propio: {{queues}}. Solo acompaña las conexiones con agente; elige uno predeterminado para cubrir todas.",
          watch_today: "{{n}} conversación(es) leídas hoy, {{done}} con registro en el CRM.",
          watch_failed: "{{n}} lectura(s) con error hoy. Mira el motivo en Últimas lecturas."
        }
      },
      followUp: {
        title: "Seguimiento de la IA",
        hint: "La IA retoma el contacto sola: lead nuevo sin respuesta, negocio parado, cliente que dejó de responder y los seguimientos que ella misma agendó. Dentro de las 24h escribe; fuera, usa la plantilla elegida en la regla. Si el cliente tiene dueño en la cartera, la conversación va al vendedor, que recibe aviso. Responder o pedir SALIR lo detiene.",
        newRule: "Nueva regla",
        newTitle: "Nueva regla",
        editTitle: "Editar regla",
        saved: "Regla guardada",
        deleted: "Regla eliminada",
        confirmDelete: "¿Eliminar la regla \"{{name}}\"?",
        confirmDeleteHint: "El historial de contactos se conserva.",
        empty: "Aún no hay reglas. Crea la primera en \"Nueva regla\": nace apagada para que revises la vista previa.",
        emptyHistory: "Aún no hay seguimientos.",
        emptyPaused: "Ningún cliente en pausa.",
        pausedHint: "Clientes que pidieron SALIR tras un seguimiento o fueron pausados en el panel del contacto. La IA no les hace seguimiento.",
        resume: "Reanudar",
        loadMore: "Cargar más",
        openChat: "Abrir conversación",
        preview: "Vista previa: quién lo recibiría ahora",
        previewTitle: "Vista previa — {{name}}",
        previewInside: "Dentro del horario de envío.",
        previewOutside: "Fuera del horario de envío. Próxima ventana: {{at}}.",
        previewInactive: "La regla está apagada: no se envía nada hasta que la enciendas.",
        previewEmpty: "Nadie encaja en esta regla ahora.",
        previewSince: "desde {{at}}",
        previewAttempts: "{{n}} intento(s) ya hechos",
        edit: "Editar",
        delete: "Eliminar",
        on: "Encendida",
        off: "Apagada",
        all: "Todos",
        close: "Cerrar",
        cancel: "Cancelar",
        save: "Guardar",
        inactive: "inactivo",
        official: "oficial",
        noTemplateWarn: "Sin plantilla: la IA solo habla con quien conversó en las últimas 24h.",
        agentInactiveWarn: "El agente de esta regla está inactivo.",
        noReplyHint: "Con un embudo, solo entran clientes con negocio abierto en él (incluso conversaciones cerradas). Sin embudo: conversaciones abiertas o en espera.",
        goalHint: "La IA lee la conversación, la memoria del cliente y el negocio, y decide si vale contactar. Si no tiene sentido (ya compró, dijo que no), no envía.",
        templateHint: "Fuera de la ventana de 24h de WhatsApp la IA solo puede enviar una plantilla aprobada. Ella decide si la envía; el texto es este.",
        templateQrHint: "Conexión QR: fuera de las 24h la IA no inicia conversaciones (evita el bloqueo del número).",
        noOfficial: "Ninguna conexión oficial: la IA solo habla con quien conversó en las últimas 24h.",
        limitsHint: "Deja de intentar cuando el cliente responde (el conteo se reinicia) o pide SALIR. Los límites valen por cliente, sumando todas las reglas.",
        taskLimitsHint: "Las tareas de la IA siguen el horario y el límite diario. Si la IA no logra contactar, la tarea vuelve al vendedor con recordatorio.",
        tabs: {
          rules: "Reglas",
          history: "Historial",
          paused: "Clientes en pausa"
        },
        s: {
          when: "Cuándo",
          where: "Quién entra",
          goal: "Objetivo de la IA",
          template: "Fuera de la ventana de 24h",
          limits: "Límites",
          window: "Horario de envío (Brasilia)"
        },
        f: {
          name: "Nombre",
          agent: "Agente de IA",
          active: "Regla encendida",
          connection: "Conexión",
          connectionAuto: "La de la conversación del cliente",
          queues: "Colas",
          allQueues: "Todas las colas",
          pipeline: "Solo con negocio abierto en el embudo",
          pipelineRequired: "Embudo",
          anyPipeline: "Cualquiera (o sin negocio)",
          stages: "Etapas",
          allStages: "Todas las etapas",
          template: "Plantilla aprobada",
          noTemplate: "Ninguna (solo dentro de 24h)",
          param: "Parámetro {{n}}",
          maxAttempts: "Intentos sin respuesta",
          interval: "Intervalo mínimo",
          dailyLimit: "Máximo por día",
          notifyOwner: "Avisar al vendedor por WhatsApp cuando la IA haga seguimiento",
          rule: "Regla",
          result: "Resultado"
        },
        units: {
          minutes: "min",
          hours: "hora(s)",
          days: "día(s)"
        },
        meta: {
          after: "después de {{delay}}",
          pipeline: "embudo {{name}}",
          today: "Hoy: {{n}}/{{limit}}",
          limits: "hasta {{attempts}} intentos, {{interval}} entre contactos",
          lastRun: "última verificación {{at}}"
        },
        col: {
          when: "Cuándo",
          client: "Cliente",
          rule: "Regla",
          result: "Resultado",
          summary: "Mensaje / motivo",
          notified: "Vendedor avisado"
        },
        status: {
          done: "Enviado",
          nothing: "La IA no contactó",
          skipped: "Omitido",
          failed: "Falló"
        },
        kind: {
          text: "mensaje de la IA",
          template: "plantilla",
          none: "-"
        },
        window: {
          enabled: "Solo enviar en estos días y horarios"
        },
        triggers: {
          new_lead: {
            name: "Lead nuevo sin respuesta",
            desc: "El cliente escribió y nadie respondió, o lead nuevo (formulario, integración) sin ningún contacto nuestro.",
            delayLabel: "Sin respuesta hace",
            goalPlaceholder: "Ej.: saludar, entender qué auto le interesa y si quiere simular financiamiento o agendar visita."
          },
          stale_deal: {
            name: "Negocio parado en la etapa",
            desc: "Negocio abierto sin cambios y sin conversación desde hace un tiempo.",
            delayLabel: "Parado hace",
            goalPlaceholder: "Ej.: retomar la propuesta, aclarar dudas e invitar a una prueba de manejo."
          },
          no_reply: {
            name: "El cliente dejó de responder",
            desc: "El último mensaje fue nuestro y el cliente desapareció.",
            delayLabel: "Sin responder hace",
            goalPlaceholder: "Ej.: preguntar si quedó alguna duda sobre la propuesta, sin presionar."
          },
          agent_task: {
            name: "Tareas de la propia IA",
            desc: "Seguimientos que la IA agendó en la conversación (ej.: \"llámame mañana a las 10\"). A la hora, ella misma contacta.",
            delayLabel: "",
            goalPlaceholder: "Ej.: retomar exactamente lo acordado con el cliente."
          }
        },
        contact: {
          title: "Seguimiento de la IA",
          hint: "La IA puede retomar el contacto con este cliente sola.",
          pausedHint: "En pausa: la IA no hace seguimiento a este cliente.",
          on: "Encendido",
          off: "En pausa"
        }
      },
      metaWindow: {
        left: "Ventana de 24h de Meta: {{time}} para responder",
        closedTitle: "Ventana de 24h cerrada",
        lastCustomer: "Último mensaje del cliente: {{date}}.",
        neverSpoke: "Este cliente todavía no escribió a este número.",
        closedHint: "Por la regla de Meta, ahora solo se puede enviar una plantilla. Cuando el cliente responda, el campo vuelve.",
        acceptFirst: "Por la regla de Meta, solo se puede enviar una plantilla. Acepta la conversación para enviarla.",
        sendTemplate: "Enviar plantilla",
        badgeClosed: "24h cerrada",
        badgeLeft: "24h: {{time}}",
        category: { MARKETING: "Marketing", UTILITY: "Utilidad" },
        dialog: {
          template: "Plantilla",
          field: "Variable {{name}} del texto",
          headerField: "Variable {{name}} del título",
          buttonField: 'Final del enlace del botón "{{name}}"',
          example: "Ejemplo: {{value}}",
          useName: 'Usar "{{name}}"',
          cost: "Meta cobra por cada plantilla enviada.",
          empty: "No hay plantillas habilitadas para ti en esta conexión. Pide a un administrador que las habilite en Conexiones.",
          loadError: "No se pudieron cargar las plantillas. Inténtalo de nuevo en un momento.",
          cancel: "Cancelar",
          send: "Enviar",
          sent: "Plantilla enviada.",
          attach: {
            IMAGE: "Adjuntar imagen",
            VIDEO: "Adjuntar video",
            DOCUMENT: "Adjuntar documento"
          }
        }
      },
      inbox: {
        back: "Volver a las conversaciones",
        folders: {
          mine: "Mías",
          pending: "Esperando",
          all: "Todas",
          groups: "Grupos",
          closed: "Cerradas",
          connections: "Conexiones",
          queues: "Colas",
          users: "Agentes",
          views: "Vistas guardadas",
          noQueue: "Sin cola"
        },
        folderTitle: {
          connection: "Conexión",
          queue: "Cola",
          user: "Agente"
        },
        status: {
          all: "Todas",
          open: "Atendiendo",
          pending: "Esperando"
        },
        sort: {
          recent: "Más recientes",
          wait: "Mayor espera"
        },
        empty: {
          title: "Nada por aquí",
          message: "Ninguna conversación en esta carpeta con estos filtros."
        },
        search: "Buscar contacto, número o mensaje",
        searchResults: "Resultados de la búsqueda",
        unreadOnly: "Solo no leídas",
        tags: "Etiquetas",
        compact: "Lista compacta",
        comfortable: "Lista detallada",
        showFolders: "Mostrar carpetas",
        hideFolders: "Ocultar carpetas",
        newTicket: "Nueva conversación",
        saveView: "Guardar vista",
        viewName: "Nombre de la vista",
        viewSaved: "Vista guardada",
        deleteView: "Eliminar vista",
        noViews: "Guarde aquí los filtros que usa siempre.",
        waiting: "Cliente esperando respuesta hace {{time}}",
        count: "{{count}} en la lista",
        clearFilters: "Limpiar filtros",
        cancel: "Cancelar",
        save: "Guardar"
      },
      ticketsManager: {
        buttons: {
          newTicket: "Nuevo"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Colas"
      },
      tickets: {
        toasts: {
          deleted: "La atención que estabas siguiendo fue eliminada."
        },
        notification: {
          message: "Mensaje de",
          nomessages: "Ningún mensaje"
        },
        tabs: {
          open: { title: "Abiertas" },
          closed: { title: "Resueltos" },
          groups: { title: "Grupos" },
          search: { title: "Búsqueda" }
        },
        search: {
          placeholder: "Buscar atención y mensajes"
        },
        buttons: {
          showAll: "Todos"
        }
      },
      transferTicketModal: {
        title: "Transferir Ticket",
        fieldLabel: "Escribe para buscar usuarios",
        fieldQueueLabel: "Transferir a cola",
        fieldQueuePlaceholder: "Selecciona una cola",
        noOptions: "Ningún usuario encontrado con ese nombre",
        buttons: {
          ok: "Transferir",
          cancel: "Cancelar"
        }
      },
      ticketsList: {
        pendingHeader: "Esperando",
        assignedHeader: "Atendiendo",
        noTicketsTitle: "¡Nada aquí!",
        noTicketsMessage:
          "No se encontraron atenciones con ese estado o término de búsqueda",
        buttons: {
          accept: "Aceptar"
        }
      },
      newTicketModal: {
        title: "Crear Ticket",
        fieldLabel: "Escribe para buscar el contacto",
        add: "Agregar",
        buttons: {
          ok: "Guardar",
          cancel: "Cancelar"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Tablero",
          connections: "Conexiones",
          tickets: "Atenciones",
          quickMessages: "Respuestas Rápidas",
          contacts: "Contactos",
          queues: "Filas y Chatbot",
          tags: "Etiquetas",
          administration: "Administración",
          service: "Atención",
          users: "Usuarios",
          settings: "Configuraciones",
          helps: "Ayuda",
          messagesAPI: "API",
          waApi: "WA API",
          integrations: "Integraciones",
          crmSources: "Fuentes de datos (CRM)",
          deliveryReports: "Informes de entrega",
          crm: "Embudos (CRM)",
          flows: "Flujos",
          crmMetrics: "Métricas del CRM",
          aiApprovals: "Aprobaciones de la IA",
          agenda: "Agenda",
          aiControl: "Central de la IA",
          followUp: "Seguimiento de la IA",
          contents: "Contenidos",
          waUsage: "Costos / Uso",
          access: "Perfiles y sectores",
          aiAgents: "Agentes de IA",
          aiTraces: "Observabilidad IA",
          ctwaReport: "Leads (Click-to-WhatsApp)",
          schedules: "Agendamientos",
          campaigns: "Campañas",
          annoucements: "Anuncios",
          chats: "Chat Interno",
          financeiro: "Financiero",
          logout: "Cerrar sesión",
          management: "Gerencia",
          kanban: "Kanban",
          tasks: "Tareas",
          groupService: "Atención",
          groupSales: "Ventas",
          groupAutomation: "Automatización y marketing",
          groupReports: "Informes",
          wallet: "Cartera",
          visits: "Visitas a la tienda",
          contactLists: "Listas de contactos",
          campaignsConfig: "Config. de campañas"
        },
        appBar: {
          impersonated: "Acceso como otra empresa",
          i18n: {
            language: "Español",
            language_short: "ES"
          },
          user: {
            profile: "Perfil",
            subscriptionValidUntilLabel: "Suscripción válida hasta",
            darkmode: "Modo oscuro",
            lightmode: "Modo claro",
            language: "Seleccionar idioma",
            logout: "Cerrar sesión"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Número",
          body: "Mensaje",
          token: "Token registrado"
        },
        mediaMessage: {
          number: "Número",
          body: "Nombre del archivo",
          media: "Archivo",
          token: "Token registrado"
        }
      },
      notifications: {
        noTickets: "Ninguna notificación."
      },
      quickMessages: {
        title: "Respuestas Rápidas",
        buttons: {
          add: "Nueva Respuesta"
        },
        dialog: {
          shortcode: "Atajo",
          message: "Respuesta"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Búsqueda",
        subMenus: {
          list: "Panel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "En abierto",
        confirmationModal: {
          deleteTitle: "¿Estás seguro de que quieres eliminar esta Lane?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          name: "Nombre",
          color: "Color",
          tickets: "Tickets",
          actions: "Acciones"
        },
        buttons: {
          add: "Nueva Lane"
        },
        toasts: {
          deleted: "Lane eliminada con éxito."
        }
      },
      contactLists: {
        title: "Listas de Contactos",
        table: {
          name: "Nombre",
          contacts: "Contactos",
          actions: "Acciones"
        },
        buttons: {
          add: "Nueva Lista"
        },
        dialog: {
          name: "Nombre",
          company: "Empresa",
          okEdit: "Editar",
          okAdd: "Agregar",
          add: "Agregar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          deleted: "Registro eliminado",
          created: "Registro creado"
        }
      },
      contactListItems: {
        title: "Contactos",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nuevo",
          lists: "Listas",
          import: "Importar"
        },
        dialog: {
          name: "Nombre",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "Correo electrónico",
          okEdit: "Editar",
          okAdd: "Agregar",
          add: "Agregar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        table: {
          name: "Nombre",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "Correo electrónico",
          actions: "Acciones"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer.",
          importMessage:
            "¿Desea importar los contactos de esta hoja de cálculo?",
          importTitlte: "Importar"
        },
        toasts: {
          deleted: "Registro eliminado"
        }
      },
      campaigns: {
        title: "Campañas",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nueva Campaña",
          contactLists: "Listas de Contactos"
        },
        table: {
          name: "Nombre",
          whatsapp: "Conexión",
          contactList: "Lista de Contactos",
          status: "Estado",
          scheduledAt: "Agendamiento",
          completedAt: "Completada",
          confirmation: "Confirmación",
          actions: "Acciones"
        },
        dialog: {
          new: "Nueva Campaña",
          update: "Editar Campaña",
          readonly: "Solo Lectura",
          carousel: {
            title: "Tarjetas del carrusel ({n})",
            hint: "Esta plantilla es un carrusel: adjunta el medio de cada tarjeta (todos del mismo tipo, como en la plantilla aprobada) y completa las variables. Las variables aceptan {nome}, {numero}, etc.",
            card: "Tarjeta {n}",
            image: "Imagen",
            video: "Video",
            attachImage: "Adjuntar imagen",
            attachVideo: "Adjuntar video",
            noMedia: "Sin medio",
            textVar: "Variable del texto",
            linkVar: "Variable del enlace ({button})",
            missingMedia: "Adjunta el medio de la tarjeta {n} del carrusel.",
            missingVar: "Completa las variables de la tarjeta {n} del carrusel."
          },
          routing: {
            title: "Respuestas de esta campaña",
            hint: "Quien responda en hasta 7 días recibe la etiqueta (en la conversación y en el contacto) y la conversación va a la cola elegida — solo los agentes de esa cola responden. Vale incluso si el cliente tiene dueño en la cartera. Se puede cambiar en cualquier momento.",
            tag: "Etiqueta de la respuesta",
            queue: "Cola de quien responde",
            none: "Sin etiqueta",
            noQueue: "No cambiar la cola",
            saveNow: "Guardar etiqueta y cola",
            saved: "Etiqueta y cola de la campaña guardadas",
            queueUsers: "Quién atiende las respuestas en esta cola: {names}. Los administradores también las ven.",
            queueNoUsers: "Ningún agente está vinculado a esta cola — solo los administradores verán las respuestas. Vincula los usuarios a la cola en Usuarios."
          },
          form: {
            name: "Nombre",
            message1: "Mensaje 1",
            message2: "Mensaje 2",
            message3: "Mensaje 3",
            message4: "Mensaje 4",
            message5: "Mensaje 5",
            confirmationMessage1: "Mensaje de Confirmación 1",
            confirmationMessage2: "Mensaje de Confirmación 2",
            confirmationMessage3: "Mensaje de Confirmación 3",
            confirmationMessage4: "Mensaje de Confirmación 4",
            confirmationMessage5: "Mensaje de Confirmación 5",
            messagePlaceholder: "Contenido del mensaje",
            whatsapp: "Conexión",
            status: "Estado",
            scheduledAt: "Agendamiento",
            confirmation: "Confirmación",
            contactList: "Lista de Contacto",
            officialNotice:
              "Conexión oficial (EvoHub): el envío usa una plantilla aprobada por Meta.",
            template: "Plantilla (Meta)",
            templateSelect: "Selecciona una plantilla aprobada",
            templateLoading: "Cargando plantillas...",
            templateNone:
              "No se encontró ninguna plantilla aprobada para esta conexión.",
            templateBodyPreview: "Vista previa de la plantilla:",
            templateVariable: "Variable",
            templateVariableHelper:
              "Puedes usar {nome}, {numero}, {email} y variables personalizadas.",
            templateRequired:
              "Selecciona una plantilla aprobada para enviar en esta conexión oficial.",
            templateImageHint:
              "Si la plantilla tiene encabezado de imagen, adjunta la imagen a la campaña — se envía en el encabezado de la plantilla.",
            sellerButtonsTitle: "Al tocar el botón",
            sellerButtonsHint:
              "Marcado: el lead va directo al vendedor de turno (rotación de la conexión). Desmarcado: la IA/cola atiende normalmente.",
            sellerButtonsGoes: "va directo a la rotación de vendedores"
          },
          buttons: {
            add: "Agregar",
            edit: "Actualizar",
            okadd: "Ok",
            cancel: "Cancelar Disparos",
            restart: "Reiniciar Disparos",
            close: "Cerrar",
            attach: "Adjuntar Archivo",
            attachHeaderImage: "Adjuntar imagen del encabezado"
          }
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          success: "Operación realizada con éxito",
          cancel: "Campaña cancelada",
          restart: "Campaña reiniciada",
          deleted: "Registro eliminado"
        }
      },
      announcements: {
        title: "Anuncios",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nuevo Anuncio",
          contactLists: "Listas de Anuncios"
        },
        table: {
          priority: "Prioridad",
          title: "Título",
          text: "Texto",
          mediaName: "Archivo",
          status: "Estado",
          actions: "Acciones"
        },
        dialog: {
          edit: "Edición de Anuncio",
          add: "Nuevo Anuncio",
          update: "Editar Anuncio",
          readonly: "Solo Lectura",
          form: {
            priority: "Prioridad",
            title: "Título",
            text: "Texto",
            mediaPath: "Archivo",
            status: "Estado"
          },
          buttons: {
            add: "Agregar",
            edit: "Actualizar",
            okadd: "Ok",
            cancel: "Cancelar",
            close: "Cerrar",
            attach: "Adjuntar Archivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          success: "Operación realizada con éxito",
          deleted: "Registro eliminado"
        }
      },
      campaignsConfig: {
        title: "Configuraciones de Campañas",
        intervals: "Intervalos",
        messageInterval: "Intervalo entre mensajes (segundos)",
        longerIntervalAfter: "Intervalo mayor después de (mensajes)",
        longerInterval: "Intervalo mayor (segundos)",
        addVariable: "Agregar variable"
      },
      queues: {
        title: "Colas y Chatbot",
        table: {
          name: "Nombre",
          color: "Color",
          greeting: "Mensaje de bienvenida",
          actions: "Acciones"
        },
        toasts: {
          deleted: "Cola eliminada exitosamente"
        },
        buttons: {
          add: "Agregar cola"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage:
            "¿Estás seguro? ¡Esta acción no se puede deshacer! Las atenciones de esta cola seguirán existiendo, pero ya no tendrán ninguna cola asignada."
        }
      },
      queueSelect: {
        inputLabel: "Colas"
      },
      access: {
        title: "Perfiles y sectores",
        noPage: "Su perfil de acceso no incluye esta pantalla. Si la necesita, hable con el administrador.",
        save: "Guardar",
        cancel: "Cancelar",
        editAction: "Editar",
        deleteAction: "Eliminar",
        confirmDelete: "¿Eliminar {{name}}?",
        scopes: {
          own: {
            short: "Solo lo suyo",
            label: "Solo lo que es suyo",
            hint: "Conversaciones, clientes, negocios y tareas de los que es responsable, más las conversaciones en espera en sus colas."
          },
          sector: {
            short: "Sus sectores",
            label: "Sus sectores",
            hint: "Todo lo de las colas, embudos y personas de los sectores en los que está."
          },
          company: {
            short: "Toda la empresa",
            label: "Toda la empresa",
            hint: "Conversaciones, clientes, negocios y tareas de todos."
          }
        },
        groups: {
          team: "Equipo",
          customers: "Clientes y registros",
          marketing: "Marketing",
          reports: "Informes",
          setup: "Configuración del sistema"
        },
        permissions: {
          team_reassign: "Redistribuir clientes, conversaciones y negocios",
          users_manage: "Registrar y editar el equipo",
          ai_approvals: "Decidir aprobaciones de la IA",
          contacts_transfer: "Importar y exportar contactos",
          contacts_delete: "Eliminar contactos",
          tickets_delete: "Eliminar conversaciones",
          deals_delete: "Eliminar negocios",
          campaigns_manage: "Crear y enviar campañas",
          contents_manage: "Crear contenidos recurrentes",
          flows_manage: "Crear y publicar flujos",
          reports_view: "Ver panel e informes",
          costs_view: "Ver costos de WhatsApp",
          agenda_configure: "Configurar la agenda",
          pipelines_manage: "Configurar embudos y etapas",
          queues_manage: "Configurar colas",
          ai_manage: "Configurar los agentes de IA",
          integrations_manage: "Configurar integraciones",
          connections_manage: "Configurar conexiones",
          settings_manage: "Configuración general y finanzas"
        },
        roles: {
          tab: "Perfiles",
          hint: "El perfil define de quién ve los datos la persona y qué puede hacer. Se elige en el registro de cada usuario y vale al instante.",
          new: "Nuevo perfil",
          edit: "Editar perfil",
          name: "Nombre del perfil",
          scope: "De quién ve los datos",
          permissions: "Qué puede hacer",
          permissionsHint: "Atender y usar el CRM, la agenda y las tareas ya es parte de todo perfil.",
          users: "Personas con este perfil: {{n}}",
          adminAll: "Acceso total. No se puede modificar.",
          noPermissions: "Uso diario, sin permisos extra.",
          saved: "Perfil guardado.",
          deleted: "Perfil eliminado.",
          deleteHint: "Solo se puede eliminar un perfil que nadie esté usando."
        },
        sectors: {
          tab: "Sectores",
          hint: "El sector agrupa personas, colas, embudos y conexiones. Quien tiene perfil de sector, como el Gerente, sigue todo lo que está en sus sectores. Una persona puede estar en más de uno.",
          new: "Nuevo sector",
          edit: "Editar sector",
          name: "Nombre del sector",
          namePlaceholder: "Ej.: Nuevos, Usados, Posventa",
          empty: "Aún no hay sectores. Cree uno para cada área y agregue al gerente junto con su equipo.",
          noOptions: "Nada para elegir",
          links: {
            userIds: "Personas",
            queueIds: "Colas",
            pipelineIds: "Embudos",
            whatsappIds: "Conexiones"
          },
          linkHints: {
            userIds: "El gerente y su equipo.",
            queueIds: "El gerente ve todas las conversaciones de estas colas.",
            pipelineIds: "El gerente ve todos los negocios de estos embudos.",
            whatsappIds: "El gerente envía campañas por estas conexiones."
          },
          saved: "Sector guardado.",
          deleted: "Sector eliminado.",
          deleteHint: "Las personas, colas, embudos y conexiones siguen existiendo. Solo se deshace el grupo."
        }
      },
      users: {
        title: "Usuarios",
        table: {
          sectors: "Sectores",
          name: "Nombre",
          email: "Correo electrónico",
          profile: "Perfil",
          actions: "Acciones"
        },
        buttons: {
          add: "Agregar usuario"
        },
        toasts: {
          deleted: "Usuario eliminado con éxito."
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage:
            "Todos los datos del usuario se perderán. Las atenciones abiertas de este usuario se moverán a la cola."
        }
      },
      helps: {
        title: "Centro de Ayuda"
      },
      about: {
        aboutthe: "Acerca de",
        copyright: "Software libre licenciado bajo la AGPLv3",
        buttonclose: "Cerrar",
        title: "Acerca del sistema",
        abouttitle: "Origen y Mejoras",
        aboutdetail: "Este sistema es derivado indirecto del proyecto Whaticket Community, con mejoras compartidas por los desarrolladores del sistema EquipeChat a través del canal VemFazer en YouTube y posteriormente mejoradas por Claudemir Todo Bom.",
        aboutauthorsite: "Sitio del autor",
        aboutwhaticketsite: "Sitio de la Comunidad Whaticket en Github",
        aboutvemfazersite: "Sitio del canal Vem Fazer en Github",
        licenseheading: "Licencia de Código Abierto",
        licensedetail: "Este sistema está licenciado bajo la GNU Affero General Public License versión 3 (AGPLv3), lo que significa que cualquier usuario que tenga acceso a esta aplicación tiene derecho a obtener el código fuente de la versión en uso. Más información en los enlaces abajo:",
        licensefulltext: "Texto completo de la licencia",
        licensesourcecode: "Código fuente de esta versión",
        licenseShort: "Software libre licenciado bajo la AGPLv3.",
        sourceCodeOnRequest: "El código fuente de esta versión puede solicitarse al administrador del sistema."
      },
      schedules: {
        title: "Agendamentos",
        confirmationModal: {
          deleteTitle: "¿Está seguro de que desea eliminar esta programación?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          contact: "Contacto",
          body: "Mensaje",
          sendAt: "Fecha de Programación",
          sentAt: "Fecha de Envío",
          status: "Estado",
          actions: "Acciones"
        },
        buttons: {
          add: "Nuevo Agendamiento"
        },
        toasts: {
          deleted: "Agendamiento eliminado con éxito."
        }
      },
      tags: {
        title: "Etiquetas",
        confirmationModal: {
          deleteTitle: "¿Está seguro de que quiere eliminar esta etiqueta?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          name: "Nombre",
          color: "Color",
          tickets: "Atenciones",
          contacts: "Contactos",
          actions: "Acciones",
          id: "ID",
          kanban: "Kanban"
        },
        buttons: {
          add: "Nueva Etiqueta"
        },
        toasts: {
          deleted: "Etiqueta eliminada con éxito."
        }
      },
      whitelabel: {
        primaryColorLight: "Color primario claro",
        primaryColorDark: "Color primario oscuro",
        lightLogo: "Logo de la aplicación claro",
        darkLogo: "Logo de la aplicación oscuro",
        favicon: "Favicon de la aplicación",
        appname: "Nombre de la aplicación",
        logoHint: "Prefiera SVG y aspecto de 28:10",
        faviconHint: "Prefiera imagen SVG cuadrada o PNG de 512x512",
        loginLinks: "Enlaces del login",
        loginLinksHint:
          "Agregue pares de título y URL para mostrarlos debajo de la caja de login en escritorio y móvil.",
        linkTitle: "Título del enlace",
        linkUrl: "URL del enlace",
        removeLink: "Eliminar enlace",
        sidePanelImage: "Imagen lateral del login",
        sidePanelImageHint:
          "Se muestra a la izquierda del formulario de login en pantallas de escritorio.",
        backgroundContent: "Contenido de fondo del login",
        backgroundContentHint:
          "Acepta imágenes, archivos SVG y videos MP4 para el fondo de la pantalla de login.",
        noFileSelected: "Todavía no hay archivo seleccionado.",
        buildExtension: "Construir extensión WA Session Capture",
        buildingExtension: "Construyendo extensión…",
        downloadExtension: "Descargar extensión",
        extensionHint:
          "Construye una extensión Chrome personalizada. El ZIP descargado ya contiene los archivos de la extensión: extraiga y cargue la carpeta extraída como extensión desempaquetada.",
        extensionBuildStarted:
          "Construcción de la extensión iniciada. Se le notificará cuando esté lista.",
        extensionBuildFailed:
          "No se pudo iniciar la construcción de la extensión.",
        extensionBuilt: "Extensión construida con éxito.",
        extensionBuildUnknownError: "Error de construcción desconocido."
      },
      settings: {
        restartBackend: {
          button: "Reiniciar Backend",
          restarting: "Reiniciando…",
          success: "Reinicio del backend iniciado.",
          error: "Error al reiniciar el backend."
        },
        group: {
          general: "General",
          timeouts: "Tiempos de espera",
          officeHours: "Horas de oficina",
          groups: "Grupos",
          confidenciality: "Confidencialidad",
          api: "API",
          externalServices: "Servicios externos",
          serveradmin: "Administración del servidor"
        },
        success: "Configuraciones guardadas exitosamente.",
        copiedToClipboard: "Copiado al portapapeles",
        title: "Configuraciones",
        chatbotTicketTimeout:
          "Tiempo de espera del ticket del chatbot (minutos)",
        chatbotTicketTimeoutAction: "Acción después del tiempo de espera",
        settings: {
          userCreation: {
            name: "Creación de usuario",
            options: {
              enabled: "Habilitado",
              disabled: "Deshabilitado"
            }
          }
        },
        validations: {
          title: "Validaciones",
          options: {
            enabled: "Habilitado",
            disabled: "Deshabilitado"
          }
        },
        OfficeManagement: {
          title: "Gestión de despachos",
          options: {
            disabled: "Deshabilitado",
            ManagementByDepartment: "Gestión por departamento",
            ManagementByCompany: "Gestión por empresa"
          }
        },
        outOfHoursAction: {
          title: "Acción fuera del horario",
          options: {
            pending: "Dejar pendiente",
            closed: "Cerrar ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignorar mensajes de grupo",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        soundGroupNotifications: {
          title: "Notificaciones de sonido de grupo",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        groupsTab: {
          title: "Pestaña de grupos",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        VoiceAndVideoCalls: {
          title: "Llamadas de voz y vídeo",
          options: {
            enabled: "Ignorar",
            disabled: "informe de indisponibilidad"
          }
        },
        AutomaticChatbotOutput: {
          title: "Salida automática del chatbot",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        ShowNumericEmoticons: {
          title: "Mostrar emojis numéricos en la cola",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        QuickMessages: {
          title: "Respuestas rápidas",
          options: {
            enabled: "Por empresa",
            disabled: "Por Usuario"
          }
        },
        AllowRegistration: {
          title: "Permitir el registro",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        MultiThreadedWbot: {
          title: "Worker Multihilo de WhatsApp",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        FileUploadLimit: {
          title: "Límite de carga de archivos (MB)"
        },
        FileDownloadLimit: {
          title: "Límite de descarga de archivos (MB)"
        },
        messageVisibility: {
          title: "Visibilidad del mensaje",
          options: {
            respectMessageQueue: "Respetar fila de mensajes",
            respectTicketQueue: "Respetar fila de tickets"
          }
        },
        removeQueueAndUser: {
          title: "Mantener fila y usuario en ticket cerrado",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        GracePeriod: {
          title: "Período de gracia después del vencimiento (días)"
        },
        ticketAcceptedMessage: {
          title: "Mensaje de ticket aceptado",
          placeholder: "Ingrese su mensaje de ticket aceptado aquí"
        },
        transferMessage: {
          title: "Mensaje de transferencia",
          placeholder: "Ingrese su mensaje de transferencia aquí"
        },
        campaignSellerButtons: {
          title: "Botones de campaña que van directo a la rotación",
          placeholder: "Ej.: APROVECHAR AHORA, HABLAR CON VENDEDOR",
          helper:
            "Separe con comas. Cuando el cliente toca (o escribe) uno de estos botones, el lead va directo al vendedor de turno. Vacío: cualquier botón de campaña dispara."
        },
        mustacheVariables: {
          title: "Variables disponibles:"
        },
        WelcomeGreeting: {
          greetings: "hola",
          welcome: "bienvenido a",
          expirationTime: "Activo hasta"
        },
        Options: {
          title: "Opciones"
        },
        Companies: {
          title: "Empresas"
        },
        schedules: {
          title: "horarios",
          updateToNewFormat: "Actualizar al nuevo formato"
        },
        Plans: {
          title: "Planes",
          public: "Público",
          private: "Privado",
          usersLimit: "Límite de usuarios",
          connectionsLimit: "Límite de conexiones",
          queuesLimit: "Límite de colas",
          currencyCode: "Código de moneda (ISO 4217)"
        },
        Help: {
          title: "Ayuda"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Payment gateways"
        },
        i18nSettings: {
          title: "Traducciones"
        },
        AIProvider: {
          title: "Proveedor de IA"
        },
        AudioTranscriptions: {
          title: "Transcripciones de audio"
        },
        TagsMode: {
          title: "Modo de etiquetas",
          options: {
            ticket: "Ticket",
            contact: "Contacto",
            both: "Ticket y contacto"
          }
        },
        docker: {
          title: "Contenedores Docker",
          description:
            "Gestione los contenedores del servidor: verifique actualizaciones de imagen, pull+reinicie o reinicie.",
          selfBadge: "este backend",
          notChecked: "No verificado",
          updateAvailable: "Actualización disponible",
          upToDate: "Actualizado",
          unavailable: "No disponible",
          unavailableMessage:
            "Servicio Docker no disponible en este servidor. Verifique si el socket de Docker está montado en el contenedor del backend.",
          columns: {
            name: "Nombre",
            image: "Imagen",
            state: "Estado",
            created: "Creado el",
            update: "Actualización",
            actions: "Acciones"
          },
          actions: {
            refreshList: "Actualizar lista",
            checkUpdates: "Verificar actualizaciones",
            checkUpdate: "Verificar actualización",
            updateBackendFrontend: "Actualizar backend y frontend",
            updatingBackendFrontend: "Actualizando backend y frontend...",
            update: "Pull + reiniciar",
            restart: "Reiniciar"
          },
          toasts: {
            updateAvailable: "Actualización disponible para {{name}}",
            selfUpdate:
              "El backend se está actualizando y se reiniciará. Espere unos instantes y recargue la página.",
            selfRestart:
              "El backend se está reiniciando. Espere unos instantes y recargue la página.",
            restarted: "{{name}} reiniciado",
            noUpdates: "No hay actualizaciones disponibles."
          },
          confirm: {
            updateTitle: "Actualizar {{name}}",
            updateAllTitle: "Actualizar backend y frontend",
            updateAllBody:
              "Los contenedores de backend y frontend se actualizarán (pull + recreación). El contenedor del backend se reiniciará y la aplicación estará no disponible por unos instantes. ¿Desea continuar?",
            restartTitle: "Reiniciar {{name}}",
            updateBody:
              'Se hará el pull de la imagen "{{image}}" y el contenedor se recreará con la nueva versión. ¿Desea continuar?',
            restartBody:
              'El contenedor "{{name}}" se reiniciará. ¿Desea continuar?',
            selfWarning:
              "Este es el contenedor del backend: la aplicación estará no disponible por unos instantes."
          },
          dashboardBanner: {
            title: "Actualizaciones de contenedores disponibles",
            description:
              "Hay actualizaciones de imagen de backend y/o frontend disponibles.",
            updateAll: "Actualizar backend y frontend",
            updating: "Actualizando...",
            confirmBody:
              "Los contenedores de backend y frontend se actualizarán (pull + recreación). El contenedor del backend se reiniciará y la aplicación estará no disponible durante aproximadamente 1 minuto. ¿Desea continuar?"
          }
        }
      },
      messagesList: {
        mediaRetry: "Medio no cargado — descargar ahora",
        header: {
          assignedTo: "Asignado a:",
          buttons: {
            return: "Regresar",
            resolve: "Resolver",
            reopen: "Reabrir",
            accept: "Aceptar",
            call: "Llamar",
            endCall: "Cortar"
          }
        },
        openPaymentLink: "Abrir enlace de pago"
      },
      messagesInput: {
        placeholderShort: "Mensaje",
        placeholderOpen: "Ingrese un mensaje",
        placeholderClosed:
          "Reabra o acepte este ticket para enviar un mensaje.",
        signMessage: "Firmar",
        replying: "Respondiendo",
        editing: "Editando"
      },
      message: {
        edited: "Editada",
        forwarded: "Reenviado"
      },
      contactDrawer: {
        header: "Datos de contacto",
        buttons: {
          edit: "Editar contacto"
        },
        extraInfo: "Otra información"
      },
      ticketOptionsMenu: {
        schedule: "Agendamiento",
        delete: "Eliminar",
        transfer: "Transferir",
        appointmentsModal: {
          title: "Observaciones del Ticket",
          textarea: "Observación",
          placeholder: "Ingrese aquí la información que desea registrar"
        },
        confirmationModal: {
          title: "Eliminar el ticket del contacto",
          message:
            "¡Atención! Todas las mensajes relacionados con el ticket se perderán."
        },
        buttons: {
          delete: "Eliminar",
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
        delete: "Eliminar",
        edit: "Editar",
        forward: "Reenviar",
        history: "Historial",
        reply: "Responder",
        confirmationModal: {
          title: "¿Borrar mensaje?",
          message: "Esta acción no se puede deshacer."
        }
      },
      messageHistoryModal: {
        close: "Cerrar",
        title: "Historial de edición del mensaje"
      },
      presence: {
        unavailable: "Indisponible",
        available: "Disponible",
        composing: "Escribiendo",
        recording: "Grabando",
        paused: "Pausado"
      },
      privacyModal: {
        title: "Editar privacidad de Whatsapp",
        buttons: {
          cancel: "Cancelar",
          okEdit: "Ahorrar"
        },
        form: {
          menu: {
            all: "Todo",
            none: "Nadie",
            contacts: "Mis contactos",
            contact_blacklist: "Contactos seleccionados",
            match_last_seen: "Partido visto por última vez",
            known: "Conocido",
            disable: "Desactivado",
            hrs24: "24 Horas",
            dias7: "7 Días",
            dias90: "90 Días"
          },
          readreceipts:
            "Para actualizar la privacidad de Confirmaciones de lectura",
          profile: "Para actualizar la privacidad de la foto de perfil",
          status: "Para actualizar la privacidad del mensajes",
          online: "Para actualizar la privacidad en línea",
          last: "Para actualizar la privacidad de Última visita",
          groupadd: "Para actualizar la privacidad de Agregar grupos",
          calladd: "Para actualizar la privacidad de Agregar llamada",
          disappearing: "Para actualizar el modo de desaparición predeterminado"
        }
      },
      phoneNumberInput: {
        country: "País",
        phoneNumber: "Número de teléfono",
        localNumber: "Número de teléfono"
      },
      frontendErrors: {
        ERR_CONFIG_ERROR:
          "Error de configuración. Por favor, contacte al soporte.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Reloj fuera de sincronización. Por favor, verifique la configuración de fecha y hora de su dispositivo.",
        ERR_BACKEND_UNREACHABLE:
          "Backend inalcanzable. Por favor, intente nuevamente más tarde.",
        ERR_BACKEND_NOT_READY:
          "El backend se está iniciando y aún no está listo. Reintentando automáticamente."
      },
      backendErrors: {
        ERR_CRM_PIPELINE_NOT_FOUND: "Embudo no encontrado.",
        ERR_CRM_PIPELINE_NAME_REQUIRED: "Informe el nombre del embudo.",
        ERR_CRM_PIPELINE_HAS_DEALS: "Este embudo tiene negocios. Desactívelo en lugar de eliminarlo.",
        ERR_CRM_PIPELINE_NEEDS_OPEN_STAGE: "El embudo necesita al menos una etapa en curso.",
        ERR_CRM_PIPELINE_NEEDS_WON_STAGE: "El embudo necesita al menos una etapa de ganado.",
        ERR_CRM_PIPELINE_NEEDS_LOST_STAGE: "El embudo necesita al menos una etapa de perdido.",
        ERR_CRM_STAGE_NAME_REQUIRED: "Informe el nombre de la etapa.",
        ERR_CRM_STAGE_NOT_FOUND: "Etapa no encontrada.",
        ERR_CRM_STAGE_INVALID_KIND: "Tipo de etapa inválido.",
        ERR_CRM_STAGE_KIND_HAS_DEALS: "No se puede cambiar el tipo de una etapa con negocios.",
        ERR_CRM_STAGE_HAS_DEALS: "Esta etapa tiene negocios. Muévalos antes de eliminar.",
        ERR_CRM_STAGE_ORDER_INVALID: "Orden de etapas inválido. Recargue la página.",
        ERR_CRM_DEAL_NOT_FOUND: "Negocio no encontrado.",
        ERR_CRM_CONTACT_REQUIRED: "Seleccione el contacto (cliente).",
        ERR_CRM_LOST_REASON_REQUIRED: "Informe el motivo de la pérdida.",
        ERR_CRM_USER_NOT_FOUND: "Responsable no encontrado.",
        ERR_CRM_DEAL_TITLE_REQUIRED: "Informe el título del negocio.",
        ERR_CRM_NOTE_REQUIRED: "Escriba la anotación.",
        ERR_FLOW_NOT_FOUND: "Flujo no encontrado.",
        ERR_FLOW_NAME_REQUIRED: "Ingrese el nombre del flujo.",
        ERR_FLOW_NOT_PUBLISHED: "Publique el flujo antes de activarlo.",
        ERR_FLOW_ACTIVE: "Pause el flujo antes de eliminarlo.",
        ERR_FLOW_RUN_NOT_FOUND: "Ejecución no encontrada.",
        ERR_FLOW_NUMBER_REQUIRED: "Ingrese el número.",
        ERR_FLOW_TEST_CONTACT_REQUIRED: "Ingrese el número de prueba.",
        ERR_FLOW_NOT_MANUAL: "Este flujo no se puede iniciar manualmente (debe estar activo y tener disparador manual).",
        ERR_FLOW_TEST_FAILED: "No fue posible iniciar la prueba.",
        ERR_FLOW_INVALID: "El flujo tiene puntos a corregir.",
        ERR_METRICS_INVALID_PERIOD: "Período inválido: la fecha inicial debe ser anterior a la final.",
        ERR_REPORT_PERIOD_TOO_LONG: "Período demasiado largo: use como máximo 366 días.",
        ERR_REPORT_ITEM_REQUIRED: "Elija un envío para ver los destinatarios.",
        ERR_METRICS_PERIOD_TOO_LONG: "Período demasiado largo: elija hasta 2 años.",
        ERR_SOURCE_NOT_FOUND: "Fuente no encontrada.",
        ERR_SOURCE_INVALID_KEY: "Clave inválida: use minúsculas, números, _ o - (2 a 40).",
        ERR_SOURCE_NAME_REQUIRED: "Ingrese el nombre de la fuente.",
        ERR_SOURCE_KEY_IN_USE: "Ya existe una fuente con esa clave.",
        ERR_SOURCE_ACTIVE: "Desactive la fuente antes de eliminarla.",
        ERR_DEFAULT_QUEUE_NOT_FOUND: "Fila predeterminada no encontrada.",
        ERR_CONTENT_NOT_FOUND: "Contenido no encontrado.",
        ERR_CONTENT_NAME_REQUIRED: "Ingrese el nombre del contenido.",
        ERR_CONTENT_CATEGORY_NOT_FOUND: "Categoría no encontrada.",
        ERR_CONTENT_FINISHED: "Un contenido finalizado no se puede cambiar.",
        ERR_CONTENT_ACTIVE: "Pause el contenido antes de eliminarlo.",
        ERR_CONTENT_CATEGORY_INACTIVE: "La categoría del contenido está desactivada.",
        ERR_CONTENT_CONNECTION_REQUIRED: "Elija la conexión de envío.",
        ERR_CONTENT_OFFICIAL_CONNECTION: "Una plantilla oficial requiere una conexión oficial.",
        ERR_CONTENT_TEMPLATE_REQUIRED: "Elija la plantilla.",
        ERR_CONTENT_BAILEYS_CONNECTION: "El texto libre requiere una conexión común (no oficial).",
        ERR_CONTENT_TEXT_REQUIRED: "Escriba el texto del mensaje.",
        ERR_CONTENT_AUDIENCE_REQUIRED: "Defina el público: marque todos los contactos o elija un filtro.",
        ERR_CONTENT_SCHEDULE_REQUIRED: "Complete la agenda (fecha, hora y días).",
        ERR_CONTENT_SCHEDULE_PAST: "La agenda no tiene envíos futuros.",
        ERR_CONTENT_NOT_ACTIVE: "El contenido no está activo.",
        ERR_CONTENT_INVALID_STATUS: "Estado inválido.",
        ERR_CONTENT_TEST_NUMBER: "Ingrese un número válido con código de área.",
        ERR_CONTENT_TEST_FAILED: "Falló el envío de prueba:",
        ERR_CONTENT_INVALID_LIMIT: "Límite inválido (1 a 100 envíos, 1 a 365 días).",
        ERR_CONTENT_KEYWORDS_REQUIRED: "Ingrese al menos una palabra de salida.",
        ERR_CONTENT_INVALID_RATE: "Ritmo inválido: de 1 a 300 mensajes por minuto.",
        ERR_CONTENT_CATEGORY_NAME_REQUIRED: "Ingrese el nombre de la categoría.",
        ERR_CONTENT_CATEGORY_INVALID_KEY: "Nombre de categoría inválido (use al menos 2 letras o números).",
        ERR_CONTENT_CATEGORY_KEY_IN_USE: "Ya existe una categoría con ese nombre.",
        ERR_INVALID_DOCUMENT: "CPF/CNPJ inválido.",
        ERR_DOCUMENT_IN_USE: "Ese CPF/CNPJ ya está en otro contacto.",
        ERR_INVALID_ID: "Identificador inválido.",
        ERR_INTERNAL:
          "Error interno del servidor. Por favor, contacte con soporte.",
        ERR_FORBIDDEN: "No tienes permisos para acceder a este recurso.",
        ERR_CHECK_NUMBER: "No se pudo verificar el número de WhatsApp.",
        ERR_NO_OTHER_WHATSAPP:
          "Debe haber al menos un WhatsApp predeterminado.",
        ERR_NO_DEF_WAPP_FOUND:
          "No se encontró ningún WhatsApp predeterminado. Verifique la página de conexiones.",
        ERR_WAPP_NOT_INITIALIZED:
          "Esta sesión de WhatsApp no se ha inicializado. Verifique la página de conexiones.",
        ERR_WAPP_CHECK_CONTACT:
          "No se pudo verificar el contacto de WhatsApp. Verifique la página de conexiones",
        ERR_WAPP_INVALID_CONTACT: "Este no es un número de WhatsApp válido.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "No se pudo descargar medios de WhatsApp. Verifique la página de conexiones.",
        ERR_INVALID_CREDENTIALS:
          "Error de autenticación. Por favor, inténtelo de nuevo.",
        ERR_SENDING_WAPP_MSG:
          "Error al enviar mensaje de WhatsApp. Verifique la página de conexiones.",
        ERR_WA_WINDOW_CLOSED:
          "La ventana de 24h de Meta se cerró. Envía una plantilla para retomar la conversación.",
        ERR_WA_TEMPLATES_UNAVAILABLE:
          "No se pudieron cargar las plantillas de la conexión oficial. Inténtalo de nuevo en un momento.",
        ERR_WA_TEMPLATE_NOT_ALLOWED:
          "Esta plantilla no está habilitada para agentes en esta conexión.",
        ERR_WA_TEMPLATE_TICKET_NOT_OPEN:
          "Acepta o reabre la conversación antes de enviar la plantilla.",
        ERR_WA_TEMPLATE_MISSING_FIELD:
          "Completa todas las variables de la plantilla.",
        ERR_WA_TEMPLATE_MISSING_MEDIA:
          "Esta plantilla necesita un adjunto.",
        ERR_WA_TEMPLATE_INVALID_MEDIA:
          "El adjunto no es del tipo que acepta esta plantilla.",
        ERR_WA_TEMPLATE_SEND_FAILED:
          "Meta no aceptó la plantilla. Revisa las variables y el adjunto.",
        ERR_WA_OFFICIAL_LIMIT_REACHED:
          "Envío bloqueado: esta conexión oficial alcanzó su límite mensual de mensajes (o está bloqueada manualmente). Libérela en Costos / Uso.",
        ERR_DELETE_WAPP_MSG: "No se pudo eliminar el mensaje de WhatsApp.",
        ERR_EDITING_WAPP_MSG: "No se pudo editar el mensaje de WhatsApp.",
        ERR_OTHER_OPEN_TICKET: "Ya hay un ticket abierto para este contacto.",
        ERR_SESSION_EXPIRED: "Sesión expirada. Por favor, inicie sesión.",
        ERR_USER_CREATION_DISABLED:
          "La creación de usuarios está deshabilitada por el administrador.",
        ERR_NOT_FOUND: "Registro no encontrado.",
        ERR_CONTACT_OTHER_OWNER: "Este número ya es cliente de otro vendedor. Hable con su gerente para transferirlo.",
        ERR_SECTOR_NAME_REQUIRED: "Dé un nombre al sector.",
        ERR_SECTOR_NOT_FOUND: "Sector no encontrado.",
        ERR_ROLE_NOT_FOUND: "Perfil de acceso no encontrado.",
        ERR_ROLE_ADMIN_LOCKED: "El perfil Administrador no se puede modificar.",
        ERR_ROLE_NAME_REQUIRED: "Dé un nombre al perfil.",
        ERR_ROLE_SCOPE_INVALID: "Elija de quién ve los datos el perfil.",
        ERR_ROLE_DEFAULT_LOCKED: "Los perfiles listos se pueden editar, pero no eliminar.",
        ERR_ROLE_IN_USE: "Este perfil está en uso. Cambie el perfil de las personas antes de eliminarlo.",
        ERR_USER_SECTOR_REQUIRED: "Elija uno de sus sectores para esta persona.",
        ERR_LAST_ADMIN: "La empresa necesita al menos un administrador.",
        ERR_NO_AGENT_FOUND: "Agente no encontrado.",
        ERR_AGENT_NOT_APPROVED: "El agente debe aprobar la prueba y ser publicado antes de atender.",
        ERR_AGENT_INCOMPLETE: "Resuelva los puntos obligatorios antes de continuar.",
        ERR_AGENT_NO_KEY: "Falta la clave de Anthropic en este agente.",
        ERR_AGENT_KEY_INVALID: "Anthropic rechazó la clave de este agente. Revísela en el paso Función.",
        ERR_AGENT_NO_CREDIT: "La cuenta de Anthropic no tiene crédito.",
        ERR_AGENT_MODEL_UNAVAILABLE: "El modelo no está disponible para esta clave de Anthropic.",
        ERR_AGENT_BUILDER_FAILED: "La IA no respondió ahora. Intente de nuevo en unos minutos.",
        ERR_AGENT_BUILDER_BAD_ANSWER: "La IA devolvió una respuesta incompleta. Intente de nuevo.",
        ERR_AGENT_JOB_RUNNING: "La IA aún está trabajando en este agente. Espere a que termine.",
        ERR_AGENT_JOB_INTERRUPTED: "El trabajo se interrumpió. Empiece de nuevo.",
        ERR_AGENT_CONVERT_FIRST: "Convierta primero las instrucciones a la línea de tiempo.",
        ERR_AGENT_NOTHING_TO_CONVERT: "No hay instrucciones para convertir.",
        ERR_AGENT_NOTHING_TO_FIX: "La última prueba no encontró problemas para corregir.",
        ERR_AGENT_NOTHING_PUBLISHED: "Este agente aún no fue publicado.",
        ERR_AGENT_IMPROVEMENT_OUTDATED: "Esta corrección ya no vale. Pruebe el agente de nuevo.",
        ERR_NO_PERMISSION: "No tiene permisos para acceder a este recurso.",
        ERR_DUPLICATED_CONTACT: "Ya existe un contacto con este número.",
        ERR_NO_SETTING_FOUND:
          "No se encontró ninguna configuración con este ID.",
        ERR_NO_CONTACT_FOUND: "No se encontró ningún contacto con este ID.",
        ERR_NO_TICKET_FOUND: "No se encontró ningún ticket con este ID.",
        ERR_NO_USER_FOUND: "No se encontró ningún usuario con este ID.",
        ERR_NO_WAPP_FOUND: "No se encontró ningún WhatsApp con este ID.",
        ERR_CREATING_MESSAGE: "Error al crear el mensaje en la base de datos.",
        ERR_CREATING_TICKET: "Error al crear el ticket en la base de datos.",
        ERR_FETCH_WAPP_MSG:
          "Error al recuperar el mensaje de WhatsApp, tal vez sea muy antiguo.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Este color ya está en uso, elija otro.",
        ERR_WAPP_GREETING_REQUIRED:
          "El mensaje de saludo es obligatorio cuando hay más de una cola.",
        ERR_VISIT_NAME_REQUIRED: "Indique el nombre del cliente.",
        ERR_VISIT_PHONE_REQUIRED: "Indique un WhatsApp válido del cliente (con código de área).",
        ERR_VISIT_PIPELINE_REQUIRED: "Elija el embudo de la visita.",
        ERR_VISIT_SELLER_REQUIRED: "Elija el vendedor del cliente preferencial.",
        ERR_VISIT_NO_SELLER_PRESENT: "Ningún vendedor marcado como presente en el turno de hoy.",
        ERR_VISIT_SELLER_NOT_FOUND: "Vendedor no encontrado.",
        ERR_VISIT_NOT_FOUND: "Visita no encontrada.",
        ERR_VISIT_INVALID_STATUS: "Resultado de la visita inválido.",
        ERR_WALLET_USER_NOT_FOUND: "Usuario de destino no encontrado.",
        ERR_WALLET_NOTHING_TO_TRANSFER: "Seleccione los clientes a transferir.",
        ERR_TICKET_VIEWS_LIMIT: "Límite de 20 vistas guardadas. Elimine una para guardar otra.",
        ERR_TICKET_VIEWS_INVALID: "Vistas guardadas inválidas.",
        ERR_LEAD_FORM_NAME_REQUIRED: "Indique el nombre del formulario.",
        ERR_LEAD_FORM_EVENT_INVALID: "Evento inválido: use minúsculas, números, _ . -.",
        ERR_LEAD_FORM_ORIGIN_INVALID: "Sitio inválido en la lista de sitios permitidos.",
        ERR_LEAD_FORM_REDIRECT_INVALID: "Página de agradecimiento inválida: use una dirección que empiece con https://.",
        ERR_LEAD_FORM_NOT_FOUND: "Formulario no encontrado.",
        ERR_API_TOKEN_NAME_REQUIRED: "Indique el nombre del token.",
        ERR_API_TOKEN_SCOPE_REQUIRED: "Elija al menos una finalidad.",
        ERR_API_TOKEN_NOT_FOUND: "Token no encontrado.",
        ERR_API_TOKEN_WHATSAPP_REQUIRED: "Indique una conexión (whatsappId) de esta empresa.",
        ERR_LEAD_FORM_FLOW_NOT_FOUND: "Flujo no encontrado.",
        ERR_LEAD_FORM_FLOW_NO_TRIGGER: "Este flujo no empieza con \"Evento de la API\". Elija otro o cree uno nuevo.",
        ERR_LEAD_FORM_FLOW_NO_EVENT: "El disparador del flujo no tiene código de evento.",
        ERR_LEAD_FORM_REQUIRED_FIELD: "Complete los campos obligatorios.",
        ERR_CRM_TASK_TITLE_REQUIRED: "Indique qué hacer.",
        ERR_CRM_TASK_DUE_INVALID: "Fecha y hora inválidas.",
        ERR_CRM_TASK_NOT_FOUND: "Tarea no encontrada.",
        ERR_CRM_TASK_FORBIDDEN: "Solo el responsable, quien la creó o un admin puede cambiar esta tarea.",
        ERR_CRM_TASK_ASSIGNEE_NOT_FOUND: "Responsable no encontrado.",
        ERR_CRM_TASK_DEAL_OTHER_CONTACT: "El negocio es de otro cliente.",
        ERR_CRM_TASK_STATUS_INVALID: "Estado inválido.",
        ERR_AGENT_APPROVAL_NOT_FOUND: "Aprobación no encontrada.",
        ERR_AGENT_APPROVAL_FORBIDDEN: "No puede decidir esta aprobación.",
        ERR_AGENT_APPROVAL_ALREADY_DECIDED: "Esta aprobación ya fue decidida.",
        ERR_FOLLOWUP_RULE_NOT_FOUND: "Regla de seguimiento no encontrada.",
        ERR_FOLLOWUP_TRIGGER_INVALID: "Disparador inválido.",
        ERR_FOLLOWUP_NAME_REQUIRED: "Dale un nombre a la regla.",
        ERR_FOLLOWUP_AGENT_REQUIRED: "Elige el agente de IA que hará el seguimiento.",
        ERR_FOLLOWUP_CONNECTION_INVALID: "Conexión inválida.",
        ERR_FOLLOWUP_PIPELINE_REQUIRED: "Elige el embudo de los negocios parados.",
        ERR_FOLLOWUP_TASK_RULE_EXISTS: "Ya existe una regla de tareas de la IA. Edita la existente.",
        ERR_APPOINTMENT_TYPE_NOT_FOUND: "Tipo de cita no encontrado.",
        ERR_APPOINTMENT_TYPE_NAME_REQUIRED: "Dale un nombre al tipo de cita.",
        ERR_APPOINTMENT_API_URL_INVALID: "Dirección de API inválida (usa http:// o https://).",
        ERR_APPOINTMENT_API_REQUIRED: "Indica la dirección de la API del taller antes de encenderlo.",
        ERR_APPOINTMENT_CAR_NAME_REQUIRED: "Indica el nombre del auto.",
        ERR_APPOINTMENT_CAR_NOT_FOUND: "Auto no encontrado.",
        ERR_APPOINTMENT_CAR_IN_USE: "Este auto tiene pruebas agendadas. Desactívalo en vez de eliminarlo.",
        ERR_APPOINTMENT_DATE_INVALID: "Fecha inválida.",
        ERR_APPOINTMENT_NOT_FOUND: "Cita no encontrada.",
        ERR_APPOINTMENT_NOT_ACTIVE: "Esta cita ya fue cerrada o cancelada.",
        ERR_APPOINTMENT_STATUS_INVALID: "Estado inválido.",
        ERR_CAMPAIGN_TAG_NOT_FOUND: "Etiqueta no encontrada.",
        ERR_CAMPAIGN_CARD_FILE_REQUIRED: "Elige el archivo de la tarjeta.",
        ERR_CAMPAIGN_CARD_INVALID: "Tarjeta del carrusel inválida.",
        ERR_CAMPAIGN_CARD_MEDIA_TYPE: "La tarjeta acepta solo imagen o video.",
        ERR_CAMPAIGN_QUEUE_NOT_FOUND: "Cola no encontrada.",
        ERR_MEDIA_NOT_RETRYABLE: "Este medio no se puede descargar de nuevo.",
        ERR_MEDIA_DOWNLOAD_FAILED: "No pude descargar el medio ahora (Meta lo guarda 7 días). Intenta más tarde."
      },
      phoneCall: {
        hangup: "Cortar"
      },
      wavoipModal: {
        title: "Ingrese el token de su conexión en Wavoip",
        instructions:
          "Accediendo a la siguiente dirección puede crear una cuenta con 50 llamadas gratuitas para prueba",
        coupon: ""
      },
      openHours: {
        title: "Horarios de Atención",
        timezone: {
          placeholder: "Seleccione la zona horaria",
          searchPlaceholder: "Escribe para buscar...",
          selected: "Zona horaria seleccionada"
        },
        tabs: {
          weekly: "Horarios Semanales",
          overrides: "Excepciones y Feriados"
        },
        weekly: {
          title: "Horarios de Atención Semanales",
          description:
            "Configure los horarios regulares de atención para cada día de la semana.",
          rule: "Regla",
          days: "Días de la Semana",
          hours: "Horarios",
          closedMessage: "Cerrado (sin horarios definidos)",
          addHour: "Añadir Horario",
          addRule: "Añadir Nueva Regla Semanal",
          from: "Desde",
          to: "Hasta",
          until: "hasta"
        },
        overrides: {
          title: "Excepciones y Feriados",
          description:
            "Configure fechas específicas con horarios especiales o cierres (feriados, eventos, etc.).",
          exception: "Excepción",
          date: "Fecha",
          label: "Descripción",
          labelPlaceholder: "Ej: Navidad, Carnaval...",
          repeat: "Repetición",
          repeatNone: "No repetir",
          repeatYearly: "Anual",
          closedDay: "Cerrado en este día",
          specialHours: "Horarios Especiales",
          addHour: "Añadir Horario",
          addException: "Añadir Excepción o Feriado",
          from: "Desde",
          to: "Hasta",
          until: "hasta"
        },
        days: {
          mon: "Lunes",
          tue: "Martes",
          wed: "Miércoles",
          thu: "Jueves",
          fri: "Viernes",
          sat: "Sábado",
          sun: "Domingo"
        }
      }
    }
  }
};

export { messages };
