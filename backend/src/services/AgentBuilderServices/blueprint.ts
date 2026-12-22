import crypto from "crypto";

/**
 * A time-line do agente (22/12/2026, validado com o Ryan): o que a tela edita
 * e de onde saem as instruções. O texto que o modelo lê é SEMPRE montado por
 * compileBlueprint; ninguém escreve o prompt à mão.
 */
export interface BlueprintStage {
  id: string;
  title: string;
  goal: string; // o que precisa acontecer nesta etapa
  ask: string[]; // o que descobrir
  how: string; // como conduzir
  next: string; // quando avançar
}

export interface Blueprint {
  area: string;
  company: string;
  about: string; // descrição livre de quem criou
  goal: string;
  persona: {
    name: string;
    tone: string; // friendly | formal | direct
    treatment: string; // voce | senhor
    emoji: string; // never | few | free
    greeting: string;
    phrases: string[];
    avoid: string[];
  };
  stages: BlueprintStage[];
  rules: string[];
  // answer vazio = pendência: o agente não pode inventar a resposta
  questions: { q: string; answer: string }[];
  objections: { says: string; answer: string }[];
  handoff: string[];
  never: string[];
  outOfScope: string[];
  extra: string; // o que veio das instruções antigas e não coube nas etapas
  cases: { title: string; customer: string; expected: string }[];
}

export const TONES: Record<string, string> = {
  friendly: "próximo e simpático, como alguém da loja conversando no WhatsApp",
  formal: "formal e cordial",
  direct: "direto e prático, sem rodeios"
};
const TREATMENTS: Record<string, string> = {
  voce: "Trate o cliente por você.",
  senhor: "Trate o cliente por senhor ou senhora."
};
const EMOJIS: Record<string, string> = {
  never: "Não use emoji.",
  few: "Use no máximo um emoji por mensagem, e só quando combinar.",
  free: "Pode usar emojis com naturalidade."
};

const text = (v: any, max: number): string =>
  String(v ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
const line = (v: any, max: number): string =>
  text(v, max * 2)
    .replace(/\s+/g, " ")
    .slice(0, max);
const lines = (v: any, count: number, max = 300): string[] =>
  (Array.isArray(v) ? v : [])
    .map(x => line(x, max))
    .filter(Boolean)
    .slice(0, count);
const list = (v: any): any[] =>
  (Array.isArray(v) ? v : []).filter(x => x && typeof x === "object");
const oneOf = (v: any, options: Record<string, string>, fallback: string) =>
  Object.prototype.hasOwnProperty.call(options, String(v)) ? String(v) : fallback;

/** Aceita o que veio da tela ou do modelo e devolve só o que é válido. */
export function sanitizeBlueprint(raw: any): Blueprint {
  const b = raw && typeof raw === "object" ? raw : {};
  const p = b.persona && typeof b.persona === "object" ? b.persona : {};
  const used = new Set<string>();
  const stages = list(b.stages)
    .map(s => {
      let id = String(s.id || "").replace(/[^\w-]/g, "").slice(0, 24);
      if (!id || used.has(id)) id = crypto.randomBytes(4).toString("hex");
      used.add(id);
      return {
        id,
        title: line(s.title, 80),
        goal: line(s.goal, 300),
        ask: lines(s.ask, 10, 160),
        how: text(s.how, 800),
        next: line(s.next, 300)
      };
    })
    .filter(s => s.title || s.goal || s.how)
    .slice(0, 12);
  return {
    area: line(b.area, 30) || "other",
    company: line(b.company, 120),
    about: text(b.about, 3000),
    goal: text(b.goal, 600),
    persona: {
      name: line(p.name, 40),
      tone: oneOf(p.tone, TONES, "friendly"),
      treatment: oneOf(p.treatment, TREATMENTS, "voce"),
      emoji: oneOf(p.emoji, EMOJIS, "few"),
      greeting: text(p.greeting, 400),
      phrases: lines(p.phrases, 12, 160),
      avoid: lines(p.avoid, 12, 160)
    },
    stages,
    rules: lines(b.rules, 30),
    questions: list(b.questions)
      .map(x => ({ q: line(x.q, 240), answer: text(x.answer, 800) }))
      .filter(x => x.q)
      .slice(0, 40),
    objections: list(b.objections)
      .map(x => ({ says: line(x.says, 200), answer: text(x.answer, 500) }))
      .filter(x => x.says)
      .slice(0, 20),
    handoff: lines(b.handoff, 20),
    never: lines(b.never, 20),
    outOfScope: lines(b.outOfScope, 15),
    extra: text(b.extra, 6000),
    cases: list(b.cases)
      .map(x => ({
        title: line(x.title, 80),
        customer: text(x.customer, 500),
        expected: text(x.expected, 400)
      }))
      .filter(x => x.customer)
      .slice(0, 4)
  };
}

const bullets = (items: string[]): string => items.map(i => `- ${i}`).join("\n");

/** Monta as instruções que o modelo lê no atendimento. */
export function compileBlueprint(b: Blueprint): string {
  const known = b.questions.filter(x => x.answer);
  const unknown = b.questions.filter(x => !x.answer);
  const objections = b.objections.filter(x => x.answer);
  const section = (title: string, body: string) =>
    body.trim() ? `## ${title}\n${body.trim()}` : "";

  return [
    section(
      "QUEM VOCÊ É",
      [
        `Você é ${b.persona.name || "o atendente virtual"}${b.company ? `, da ${b.company}` : ""}, e atende clientes pelo WhatsApp.`,
        b.goal ? `Seu objetivo: ${b.goal}` : ""
      ].join("\n")
    ),
    section(
      "COMO VOCÊ FALA",
      bullets(
        [
          `Tom ${TONES[b.persona.tone]}.`,
          TREATMENTS[b.persona.treatment],
          EMOJIS[b.persona.emoji],
          b.persona.greeting
            ? `Primeira mensagem, neste estilo (adapte ao que o cliente escreveu): "${b.persona.greeting}"`
            : "",
          b.persona.phrases.length
            ? `Expressões que combinam com você: ${b.persona.phrases.map(x => `"${x}"`).join(", ")}.`
            : "",
          b.persona.avoid.length
            ? `Não use: ${b.persona.avoid.map(x => `"${x}"`).join(", ")}.`
            : ""
        ].filter(Boolean)
      )
    ),
    section(
      "ROTEIRO DA CONVERSA",
      b.stages.length
        ? [
            "Siga as etapas na ordem, sem anunciar que existe um roteiro. Descubra em que etapa a conversa está pelo que já foi dito. Pule o que o cliente já respondeu e nunca repita uma pergunta. Se ele perguntar algo, responda primeiro e depois retome a etapa.",
            ...b.stages.map((s, i) =>
              [
                `${i + 1}. ${s.title.toUpperCase()}`,
                s.goal ? `   Objetivo: ${s.goal}` : "",
                s.ask.length
                  ? `   Descubra, uma pergunta por vez: ${s.ask.join("; ")}.`
                  : "",
                s.how ? `   Como fazer: ${s.how.replace(/\n+/g, " ")}` : "",
                s.next ? `   Avance quando: ${s.next}` : ""
              ]
                .filter(Boolean)
                .join("\n")
            )
          ].join("\n")
        : ""
    ),
    section("REGRAS DO NEGÓCIO", bullets(b.rules)),
    section(
      "O QUE VOCÊ SABE",
      known.map(x => `- ${x.q} ${x.answer.replace(/\n+/g, " ")}`).join("\n")
    ),
    section(
      "O QUE VOCÊ AINDA NÃO SABE",
      unknown.length
        ? `Estas instruções não trazem resposta para os assuntos abaixo. Se o cliente perguntar, procure na base de conhecimento, se você tiver uma. Sem resposta lá, não chute: diga que vai confirmar com a equipe e, se for importante para ele, passe a conversa para uma pessoa.\n${bullets(unknown.map(x => x.q))}`
        : ""
    ),
    section(
      "QUANDO O CLIENTE RESISTIR",
      objections
        .map(x => `- Se disser algo como "${x.says}": ${x.answer.replace(/\n+/g, " ")}`)
        .join("\n")
    ),
    section(
      "QUANDO PASSAR PARA UMA PESSOA",
      b.handoff.length
        ? `Chame a ferramenta de transferência na mesma resposta quando:\n${bullets(b.handoff)}`
        : ""
    ),
    section(
      "O QUE NÃO É COM VOCÊ",
      b.outOfScope.length
        ? `Explique com gentileza e passe para a equipe certa:\n${bullets(b.outOfScope)}`
        : ""
    ),
    section("NUNCA", bullets(b.never)),
    section("OUTRAS INSTRUÇÕES", b.extra)
  ]
    .filter(Boolean)
    .join("\n\n");
}

export interface CheckItem {
  key: string;
  step: string; // passo da time-line onde se resolve
  level: "block" | "warn";
  count?: number;
}

/** O que falta para o agente ficar completo. */
export function reviewBlueprint(b: Blueprint): CheckItem[] {
  const out: CheckItem[] = [];
  const add = (
    when: boolean,
    key: string,
    step: string,
    level: CheckItem["level"] = "warn",
    count?: number
  ) => {
    if (when) out.push({ key, step, level, ...(count ? { count } : {}) });
  };
  add(!b.goal, "goal", "role", "block");
  add(!b.persona.name, "name", "voice");
  add(!b.persona.greeting, "greeting", "voice");
  add(b.stages.length < 2, "stages", "script", "block");
  add(!b.rules.length, "rules", "knowledge");
  const pending = b.questions.filter(x => !x.answer).length;
  add(pending > 0, "questions", "knowledge", "warn", pending);
  add(!b.handoff.length, "handoff", "limits", "block");
  add(!b.never.length, "never", "limits");
  return out;
}

/** Marca do conteúdo testado: mudou algo que muda a resposta, testa de novo. */
export const hashOf = (value: any): string =>
  crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
