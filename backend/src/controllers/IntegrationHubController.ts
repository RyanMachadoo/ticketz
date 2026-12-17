import { Request, Response } from "express";
import * as Forms from "../services/IntegrationServices/LeadFormService";
import * as Tokens from "../services/IntegrationServices/ApiTokenService";
import { RENDERER_JS } from "../services/IntegrationServices/leadFormRenderer";

/** Área de Integrações: formulários, tokens de API e envio público. */

const cid = (req: Request) => Number(req.user.companyId);

export const listForms = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await Forms.listLeadForms(cid(req)));

export const createForm = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(await Forms.createLeadForm(cid(req), req.body));

export const updateForm = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Forms.updateLeadForm(cid(req), Number(req.params.formId), req.body)
  );

export const regenerateFormKey = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Forms.regenerateLeadFormKey(cid(req), Number(req.params.formId))
  );

export const deleteForm = async (
  req: Request,
  res: Response
): Promise<Response> => {
  await Forms.deleteLeadForm(cid(req), Number(req.params.formId));
  return res.json({ ok: true });
};

export const formSubmissions = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(await Forms.listSubmissions(cid(req), Number(req.params.formId)));

export const formEvents = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await Forms.listFormEvents(cid(req)));

export const listTokens = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await Tokens.listApiTokens(cid(req)));

export const createToken = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Tokens.createApiToken(cid(req), Number(req.user.id), req.body)
  );

export const updateToken = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Tokens.updateApiToken(cid(req), Number(req.params.tokenId), req.body)
  );

export const deleteToken = async (
  req: Request,
  res: Response
): Promise<Response> => {
  await Tokens.deleteApiToken(cid(req), Number(req.params.tokenId));
  return res.json({ ok: true });
};

const escapeHtml = (s: string) =>
  String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/**
 * POST /public/forms/:publicKey — chamado pelo site/landing page.
 * - JSON / fetch: responde JSON.
 * - <form> HTML comum: redireciona para a página de obrigado do formulário
 *   (ou para `_redirect`, se for do mesmo site permitido); sem página
 *   configurada, mostra uma confirmação simples.
 */
export const publicSubmit = async (
  req: Request,
  res: Response
): Promise<Response | void> => {
  const isHtmlForm =
    req.is("application/x-www-form-urlencoded") ||
    req.is("multipart/form-data");
  const result = await Forms.submitLeadForm(req.params.publicKey, req.body, {
    origin: req.headers.origin as string,
    referer: req.headers.referer as string,
    ip: (
      String(req.headers["x-forwarded-for"] || "").split(",")[0] ||
      req.ip ||
      ""
    ).trim()
  });

  if (!isHtmlForm) {
    return res
      .status(result.status)
      .json(
        result.ok
          ? { ok: true, resultados: result.results || [] }
          : { ok: false, error: result.code }
      );
  }

  const asked = String(req.body?._redirect || "").trim();
  let target = result.redirect || "";
  if (asked && /^https?:\/\//i.test(asked)) {
    try {
      const askedHost = new URL(asked).host;
      const from = req.headers.origin || req.headers.referer;
      if (from && new URL(String(from)).host === askedHost) target = asked;
    } catch {
      // ignora _redirect inválido
    }
  }
  if (target) {
    const url = new URL(target);
    if (!result.ok) url.searchParams.set("erro", result.code || "erro");
    return res.redirect(303, url.toString());
  }
  const msg = result.ok
    ? "Recebemos seus dados. Em breve entraremos em contato."
    : "Não foi possível enviar. Confira o telefone e tente novamente.";
  return res
    .status(result.ok ? 200 : result.status)
    .type("html")
    .send(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(
        msg
      )}</title><body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:90vh;color:#222"><p style="font-size:18px;text-align:center;max-width:420px">${escapeHtml(
        msg
      )}</p></body>`
    );
};

// ------------------------------------------------------------------
// Construtor de formulários (17/12/2026)
// ------------------------------------------------------------------

export const flowOptions = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await Forms.listFlowOptions(cid(req)));

export const createFlowForForm = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Forms.createFlowForForm(cid(req), Number(req.user.id), req.body)
  );

const publicBase = (req: Request) => {
  const env = String(process.env.BACKEND_URL || "").replace(/\/+$/, "");
  if (env) return env;
  const proto = String(
    req.headers["x-forwarded-proto"] || req.protocol || "https"
  ).split(",")[0];
  return `${proto}://${req.get("host")}`;
};

/** GET /public/forms/renderer.js — desenho do formulário (prévia do sistema). */
export const rendererJs = async (
  _req: Request,
  res: Response
): Promise<Response> =>
  res
    .type("application/javascript")
    .set("Cache-Control", "public, max-age=300")
    .send(RENDERER_JS);

/**
 * GET /public/forms/:publicKey/embed.js — script de 1 linha colado no site.
 * Desenha o formulário onde o <script> estiver. Mudanças feitas no sistema
 * aparecem no site em até 1 minuto (cache curto).
 */
export const embedJs = async (
  req: Request,
  res: Response
): Promise<Response> => {
  res.type("application/javascript").set("Cache-Control", "public, max-age=60");
  const form = await Forms.findPublicForm(req.params.publicKey);
  if (!form) {
    return res.send(
      'console.warn("[formulário] não encontrado ou desativado: confira o script copiado do sistema.");'
    );
  }
  const cfg = Forms.embedConfig(
    form,
    `${publicBase(req)}/public/forms/${form.publicKey}`
  );
  // JSON dentro de <script>: protege contra "</script>" em textos do formulário
  const json = JSON.stringify(cfg).replace(/</g, "\\u003c");
  return res.send(
    `${RENDERER_JS}\n(function(){var s=document.currentScript;window.LeadFormEmbed.mount(s,${json});})();`
  );
};
