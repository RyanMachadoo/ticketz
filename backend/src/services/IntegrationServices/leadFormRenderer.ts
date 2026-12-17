/**
 * Desenho do formulário no site (17/12/2026). Este JavaScript é servido em
 * /public/forms/renderer.js (prévia no sistema) e embutido no
 * /public/forms/<chave>/embed.js (script de 1 linha que o site cola).
 *
 * Roda dentro de um Shadow DOM: o CSS do site não quebra o formulário e o
 * formulário não mexe no visual do site. Sem dependências.
 */
export const RENDERER_JS = String.raw`(function () {
  if (window.LeadFormEmbed && window.LeadFormEmbed.version >= 1) return;

  var ERRORS = {
    ERR_LEAD_FORM_PHONE_INVALID: "Confira o WhatsApp com DDD.",
    ERR_LEAD_FORM_PHONE_REQUIRED: "Informe o seu WhatsApp com DDD.",
    ERR_LEAD_FORM_REQUIRED_FIELD: "Preencha os campos obrigatórios.",
    ERR_LEAD_FORM_ORIGIN_NOT_ALLOWED: "Este site não está autorizado a enviar este formulário.",
    ERR_LEAD_FORM_TOO_MANY: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
    ERR_LEAD_FORM_NOT_FOUND: "Este formulário não está mais disponível."
  };

  function h(tag, attrs, children) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      if (k === "text") e.textContent = attrs[k];
      else if (k === "className") e.className = attrs[k];
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function css(a) {
    var dark = a.theme === "dark";
    var bg = dark ? "#111827" : "#ffffff";
    var fg = dark ? "#F9FAFB" : "#1F2937";
    var muted = dark ? "#9CA3AF" : "#6B7280";
    var line = dark ? "#374151" : "#D1D5DB";
    var field = dark ? "#1F2937" : "#ffffff";
    var r = Number(a.radius || 0);
    var c = a.color || "#2563EB";
    return [
      ":host{all:initial;display:block;margin:16px 0}",
      "*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}",
      ".card{background:" + bg + ";color:" + fg + ";border:1px solid " + line + ";border-radius:" + (r + 4) + "px;padding:22px;max-width:460px;margin:0 auto}",
      "h3{margin:0 0 4px;font-size:20px;line-height:1.3}",
      ".sub{margin:0 0 16px;color:" + muted + ";font-size:14px;line-height:1.45}",
      ".f{margin-bottom:12px}",
      "label.l{display:block;font-size:13px;font-weight:600;margin-bottom:5px}",
      ".req{color:#DC2626;margin-left:2px}",
      "input,select,textarea{width:100%;font-size:15px;padding:10px 12px;border:1px solid " + line + ";border-radius:" + r + "px;background:" + field + ";color:" + fg + ";outline:none}",
      "textarea{min-height:84px;resize:vertical}",
      "input:focus,select:focus,textarea:focus{border-color:" + c + ";box-shadow:0 0 0 3px " + c + "33}",
      ".chk{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.4}",
      ".chk input{width:auto;margin-top:2px;accent-color:" + c + "}",
      ".bad input,.bad select,.bad textarea{border-color:#DC2626}",
      ".hint{color:#DC2626;font-size:12px;margin-top:4px}",
      "button{width:100%;margin-top:6px;padding:12px;border:0;border-radius:" + r + "px;background:" + c + ";color:#fff;font-size:15px;font-weight:700;cursor:pointer}",
      "button[disabled]{opacity:.6;cursor:default}",
      ".msg{margin-top:12px;font-size:14px;line-height:1.45}",
      ".msg.err{color:#DC2626}",
      ".ok{text-align:center;padding:24px 8px;font-size:16px;line-height:1.5}",
      ".ok b{display:block;font-size:34px;color:" + c + ";margin-bottom:6px}",
      ".hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}"
    ].join("\n");
  }

  function maskPhone(v) {
    var d = String(v || "").replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function render(root, cfg, opts) {
    opts = opts || {};
    var a = cfg.appearance || {};
    while (root.firstChild) root.removeChild(root.firstChild);
    root.appendChild(h("style", { text: css(a) }));

    var card = h("div", { className: "card" });
    root.appendChild(card);
    if (a.title) card.appendChild(h("h3", { text: a.title }));
    if (a.subtitle) card.appendChild(h("p", { className: "sub", text: a.subtitle }));

    var form = h("form", { novalidate: "novalidate" });
    card.appendChild(form);
    var inputs = [];

    (cfg.fields || []).forEach(function (f, i) {
      var id = "lf-" + i + "-" + f.name;
      var wrap = h("div", { className: "f" });
      var input;
      if (f.type === "checkbox") {
        input = h("input", { type: "checkbox", id: id, name: f.name });
        var lab = h("label", { className: "chk", "for": id }, [input, h("span", { text: f.label })]);
        if (f.required) lab.appendChild(h("span", { className: "req", text: "*" }));
        wrap.appendChild(lab);
      } else {
        var label = h("label", { className: "l", "for": id, text: f.label });
        if (f.required) label.appendChild(h("span", { className: "req", text: "*" }));
        wrap.appendChild(label);
        if (f.type === "select") {
          input = h("select", { id: id, name: f.name }, [h("option", { value: "", text: f.placeholder || "Selecione" })]);
          (f.options || []).forEach(function (o) { input.appendChild(h("option", { value: o, text: o })); });
        } else if (f.type === "textarea") {
          input = h("textarea", { id: id, name: f.name, placeholder: f.placeholder || "" });
        } else {
          input = h("input", {
            id: id,
            name: f.name,
            type: f.type === "tel" ? "tel" : f.type === "email" ? "email" : "text",
            placeholder: f.placeholder || "",
            inputmode: f.type === "tel" ? "tel" : null,
            autocomplete: f.name === "nome" ? "name" : f.type === "tel" ? "tel" : f.type === "email" ? "email" : null
          });
          if (f.type === "tel") input.addEventListener("input", function () { input.value = maskPhone(input.value); });
        }
        wrap.appendChild(input);
      }
      form.appendChild(wrap);
      inputs.push({ f: f, el: input, wrap: wrap });
    });

    var hp = h("input", { className: "hp", name: "_hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    form.appendChild(hp);
    var btn = h("button", { type: "submit", text: a.buttonText || "Enviar" });
    form.appendChild(btn);
    var msg = h("div", { className: "msg", role: "status" });
    form.appendChild(msg);

    function valid() {
      var ok = true;
      inputs.forEach(function (it) {
        var old = it.wrap.querySelector(".hint");
        if (old) it.wrap.removeChild(old);
        it.wrap.className = "f";
        var v = it.f.type === "checkbox" ? it.el.checked : String(it.el.value || "").trim();
        var problem = "";
        if (it.f.required && !v) problem = "Obrigatório";
        else if (v && it.f.type === "tel" && String(v).replace(/\D/g, "").length < 10) problem = "WhatsApp com DDD";
        else if (v && it.f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) problem = "E-mail inválido";
        if (problem) {
          ok = false;
          it.wrap.className = "f bad";
          it.wrap.appendChild(h("div", { className: "hint", text: problem }));
        }
      });
      return ok;
    }

    function success() {
      if (cfg.redirectUrl && !opts.preview) {
        window.location.href = cfg.redirectUrl;
        return;
      }
      while (card.firstChild) card.removeChild(card.firstChild);
      card.appendChild(h("div", { className: "ok" }, [h("b", { text: "✓" }), h("span", { text: a.successMessage || "Recebemos seus dados!" })]));
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msg.className = "msg";
      msg.textContent = "";
      if (!valid()) return;
      var data = { _src: "embed", _hp: hp.value };
      inputs.forEach(function (it) {
        data[it.f.name] = it.f.type === "checkbox" ? (it.el.checked ? "sim" : "") : String(it.el.value || "").trim();
      });
      try {
        var q = new URLSearchParams(window.location.search);
        ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (k) {
          if (q.get(k)) data[k] = q.get(k);
        });
        data.pagina = window.location.href.split("#")[0].slice(0, 300);
      } catch (e) { /* sem URL */ }
      if (opts.preview) { success(); return; }
      btn.disabled = true;
      fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (res && res.ok) return success();
          msg.className = "msg err";
          msg.textContent = ERRORS[res && res.error] || "Não foi possível enviar. Tente novamente.";
        })
        .catch(function () {
          btn.disabled = false;
          msg.className = "msg err";
          msg.textContent = "Sem conexão. Tente novamente.";
        });
    });
  }

  function mount(target, cfg, opts) {
    var host = document.createElement("div");
    host.className = "lead-form-embed";
    if (target && target.tagName === "SCRIPT" && target.parentNode) target.parentNode.insertBefore(host, target);
    else if (target) target.appendChild(host);
    else document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    render(root, cfg, opts);
    return { update: function (next) { render(root, next, opts); } };
  }

  window.LeadFormEmbed = { version: 1, mount: mount };
})();`;
