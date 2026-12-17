import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@material-ui/core";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddIcon from "@material-ui/icons/Add";
import { i18n } from "../../translate/i18n";
import { NODE_DEFS, nodeLabel, VARIABLES } from "./nodeCatalog";

const UNITS = ["minutes", "hours", "days"];
const OPS = [
  "equals",
  "not_equals",
  "contains",
  "not_contains",
  "gt",
  "lt",
  "exists",
  "not_exists",
  "in"
];
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

const t = key => i18n.t(`flows.config.${key}`);

/** Botões de resposta rápida de um template da Meta. */
export const templateButtons = tpl => {
  const comps = Array.isArray(tpl?.components) ? tpl.components : [];
  const block = comps.find(c => String(c?.type).toUpperCase() === "BUTTONS");
  return (Array.isArray(block?.buttons) ? block.buttons : [])
    .filter(b => String(b?.type).toUpperCase() === "QUICK_REPLY" && b?.text)
    .map(b => String(b.text));
};

// Eventos dos formulários de sites (área Integrações): um clique preenche o
// gatilho "Evento da API". (17/12/2026)
const FormEventChips = ({ onPick, readOnly, current }) => {
  const [events, setEvents] = useState([]);
  useEffect(() => {
    let alive = true;
    api
      .get("/lead-forms/events")
      .then(({ data }) => alive && setEvents(Array.isArray(data) ? data : []))
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, []);
  if (!events.length) return null;
  return (
    <Box style={{ margin: "4px 0 8px" }} data-testid="flow-form-events">
      <Box style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>
        {i18n.t("flows.config.formEvents")}
      </Box>
      {events.map(ev => (
        <Chip
          key={`${ev.eventKey}-${ev.form}`}
          size="small"
          label={ev.form}
          title={ev.eventKey}
          color={current === ev.eventKey ? "primary" : "default"}
          clickable={!readOnly}
          onClick={readOnly ? undefined : () => onPick(ev.eventKey)}
          style={{ margin: 2 }}
        />
      ))}
    </Box>
  );
};

const Field = ({ label, value, onChange, readOnly, ...rest }) => (
  <TextField
    label={label}
    value={value ?? ""}
    onChange={e => onChange(e.target.value)}
    variant="outlined"
    margin="dense"
    fullWidth
    disabled={readOnly}
    {...rest}
  />
);

const Choice = ({
  label,
  value,
  onChange,
  options,
  readOnly,
  allowEmpty,
  emptyLabel
}) => (
  <FormControl variant="outlined" margin="dense" fullWidth disabled={readOnly}>
    <InputLabel>{label}</InputLabel>
    <Select
      value={value ?? ""}
      onChange={e => onChange(e.target.value)}
      label={label}
    >
      {allowEmpty && (
        <MenuItem value="">
          <em>{emptyLabel || "-"}</em>
        </MenuItem>
      )}
      {options.map(o => (
        <MenuItem key={o.value} value={o.value}>
          {o.label}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
);

const Duration = ({ amount, unit, onAmount, onUnit, readOnly, label }) => (
  <Box style={{ display: "flex", gap: 8 }}>
    <Field
      label={label}
      type="number"
      value={amount}
      onChange={v => onAmount(Number(v))}
      readOnly={readOnly}
      inputProps={{ min: 1 }}
    />
    <Choice
      label={t("unit")}
      value={unit}
      onChange={onUnit}
      readOnly={readOnly}
      options={UNITS.map(u => ({
        value: u,
        label: i18n.t(`flows.units.${u}`)
      }))}
    />
  </Box>
);

/**
 * Painel lateral de configuração do bloco selecionado.
 * lists: { pipelines, users, queues, tags, whatsapps, templates }
 */
const NodeConfigPanel = ({ node, onChange, onDelete, lists, readOnly }) => {
  if (!node) {
    return (
      <Typography variant="body2" color="textSecondary" style={{ padding: 16 }}>
        {t("selectHint")}
      </Typography>
    );
  }
  const d = node.data || {};
  const set = patch => onChange({ ...d, ...patch });
  const pipelines = lists.pipelines || [];
  const stagesOf = pid =>
    (pipelines.find(p => p.id === Number(pid)) || {}).stages || [];
  const allStages = pipelines.flatMap(p =>
    (p.stages || []).map(s => ({
      ...s,
      pipelineName: p.name,
      pipelineId: p.id
    }))
  );
  const templates = lists.templates || [];
  const tplValue = d.templateName
    ? `${d.templateName}|||${d.language || "pt_BR"}`
    : "";
  const findTpl = v => {
    const [name, language] = String(v).split("|||");
    return templates.find(x => x.name === name && x.language === language);
  };

  const templatePicker = withButtons => (
    <>
      <Choice
        label={t("template")}
        value={
          templates.some(x => `${x.name}|||${x.language}` === tplValue)
            ? tplValue
            : ""
        }
        readOnly={readOnly}
        allowEmpty
        emptyLabel={
          d.templateName
            ? `${d.templateName} (${t("templateNotFound")})`
            : t("templateSelect")
        }
        options={templates.map(x => ({
          value: `${x.name}|||${x.language}`,
          label: `${x.name} (${x.language})`
        }))}
        onChange={v => {
          const tpl = findTpl(v);
          if (!tpl) return set({ templateName: "", params: [] });
          const params = Array.from(
            { length: tpl.variablesCount || 0 },
            (_, i) => (d.params || [])[i] ?? (i === 0 ? "{nome}" : "")
          );
          const patch = {
            templateName: tpl.name,
            language: tpl.language,
            params
          };
          if (withButtons) patch.buttons = templateButtons(tpl);
          return set(patch);
        }}
      />
      {!templates.length && (
        <Typography variant="caption" color="error" display="block">
          {t("noTemplates")}
        </Typography>
      )}
      {d.templateName && !findTpl(tplValue) && (
        <Typography
          variant="caption"
          style={{ color: "#EF6C00" }}
          display="block"
        >
          {t("templateCurrent")}: {d.templateName} ({d.language || "pt_BR"}) —{" "}
          {t("templateNotFound")}
        </Typography>
      )}
      {(findTpl(tplValue)?.bodyText || null) && (
        <Box
          style={{
            background: "#F5F5F5",
            borderRadius: 4,
            padding: 8,
            margin: "4px 0",
            whiteSpace: "pre-wrap",
            fontSize: 12
          }}
        >
          {findTpl(tplValue).bodyText}
        </Box>
      )}
      {(d.params || []).map((p, i) => (
        <Field
          key={`p${i}`}
          label={`${t("variable")} {{${i + 1}}}`}
          value={p}
          readOnly={readOnly}
          onChange={v =>
            set({ params: (d.params || []).map((x, j) => (j === i ? v : x)) })
          }
        />
      ))}
    </>
  );

  const renderBody = () => {
    switch (node.type) {
      case "trigger_api":
        return (
          <>
            <Field
              label={t("eventKey")}
              value={d.eventKey}
              readOnly={readOnly}
              onChange={v => set({ eventKey: v.trim() })}
              helperText={t("eventKeyHint")}
            />
            <FormEventChips
              readOnly={readOnly}
              current={d.eventKey}
              onPick={v => set({ eventKey: v })}
            />
            <Box
              style={{
                background: "#F5F5F5",
                borderRadius: 4,
                padding: 8,
                fontSize: 11,
                fontFamily: "monospace",
                whiteSpace: "pre-wrap"
              }}
            >
              {`POST /flows/events\nAuthorization: Bearer <token de API: Eventos de fluxo>\n{\n  "evento": "${d.eventKey || "os_encerrada"}",\n  "numero": "5516999999999",\n  "nome": "Maria",\n  "dataEvento": "2026-11-27T10:00:00-03:00",\n  "externalRef": "OS-12345",\n  "loja": "Franca"\n}`}
            </Box>
          </>
        );
      case "trigger_deal":
        return (
          <>
            <Choice
              label={t("pipeline")}
              value={d.pipelineId}
              readOnly={readOnly}
              onChange={v => set({ pipelineId: v, stageId: "" })}
              options={pipelines.map(p => ({ value: p.id, label: p.name }))}
            />
            <Choice
              label={t("dealOn")}
              value={d.on}
              readOnly={readOnly}
              onChange={v => set({ on: v })}
              options={["created", "stage_changed", "won", "lost"].map(o => ({
                value: o,
                label: i18n.t(`flows.dealOn.${o}`)
              }))}
            />
            {(d.on === "created" || d.on === "stage_changed") && (
              <Choice
                label={t("stageOptional")}
                value={d.stageId}
                readOnly={readOnly}
                allowEmpty
                emptyLabel={t("anyStage")}
                onChange={v => set({ stageId: v })}
                options={stagesOf(d.pipelineId).map(s => ({
                  value: s.id,
                  label: s.name
                }))}
              />
            )}
          </>
        );
      case "trigger_message":
        return (
          <>
            <Choice
              label={t("connection")}
              value={d.whatsappId}
              readOnly={readOnly}
              allowEmpty
              emptyLabel={t("anyConnection")}
              onChange={v => set({ whatsappId: v })}
              options={(lists.whatsapps || []).map(w => ({
                value: w.id,
                label: w.name
              }))}
            />
            <Choice
              label={t("match")}
              value={d.match}
              readOnly={readOnly}
              onChange={v => set({ match: v })}
              options={[
                { value: "keywords", label: t("matchKeywords") },
                { value: "any", label: t("matchAny") }
              ]}
            />
            {d.match === "keywords" && (
              <Field
                label={t("keywords")}
                value={(d.keywords || []).join(", ")}
                readOnly={readOnly}
                onChange={v =>
                  set({ keywords: v.split(",").map(s => s.trim()) })
                }
                helperText={t("keywordsHint")}
              />
            )}
            {d.match === "any" && (
              <Typography variant="caption" style={{ color: "#EF6C00" }}>
                {t("matchAnyWarning")}
              </Typography>
            )}
          </>
        );
      case "trigger_manual":
        return <Typography variant="body2">{t("manualHint")}</Typography>;
      case "wait":
        return (
          <>
            <Duration
              label={t("waitFor")}
              amount={d.amount}
              unit={d.unit}
              readOnly={readOnly}
              onAmount={v => set({ amount: v })}
              onUnit={v => set({ unit: v })}
            />
            <Choice
              label={t("countFrom")}
              value={d.base}
              readOnly={readOnly}
              onChange={v => set({ base: v })}
              options={[
                { value: "now", label: t("fromNow") },
                { value: "event", label: t("fromEvent") }
              ]}
            />
          </>
        );
      case "wait_reply":
        return (
          <>
            <Duration
              label={t("timeout")}
              amount={d.timeoutAmount}
              unit={d.timeoutUnit}
              readOnly={readOnly}
              onAmount={v => set({ timeoutAmount: v })}
              onUnit={v => set({ timeoutUnit: v })}
            />
            <Typography variant="caption" color="textSecondary">
              {t("waitReplyHint")}
            </Typography>
          </>
        );
      case "condition":
        return (
          <>
            <Choice
              label={t("matchRules")}
              value={d.match}
              readOnly={readOnly}
              onChange={v => set({ match: v })}
              options={[
                { value: "all", label: t("matchAll") },
                { value: "any", label: t("matchOne") }
              ]}
            />
            {(d.rules || []).map((r, i) => (
              <Box
                key={`r${i}`}
                style={{
                  border: "1px solid #ECEFF1",
                  borderRadius: 4,
                  padding: 6,
                  marginTop: 6
                }}
              >
                <Field
                  label={t("ruleField")}
                  value={r.field}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      rules: d.rules.map((x, j) =>
                        j === i ? { ...x, field: v.replace(/[{}]/g, "") } : x
                      )
                    })
                  }
                  helperText={t("ruleFieldHint")}
                />
                <Choice
                  label={t("ruleOp")}
                  value={r.op}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      rules: d.rules.map((x, j) =>
                        j === i ? { ...x, op: v } : x
                      )
                    })
                  }
                  options={OPS.map(o => ({
                    value: o,
                    label: i18n.t(`flows.ops.${o}`)
                  }))}
                />
                {!["exists", "not_exists"].includes(r.op) && (
                  <Field
                    label={t("ruleValue")}
                    value={r.value}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        rules: d.rules.map((x, j) =>
                          j === i ? { ...x, value: v } : x
                        )
                      })
                    }
                  />
                )}
                {!readOnly && (d.rules || []).length > 1 && (
                  <Button
                    size="small"
                    onClick={() =>
                      set({ rules: d.rules.filter((_, j) => j !== i) })
                    }
                  >
                    {t("removeRule")}
                  </Button>
                )}
              </Box>
            ))}
            {!readOnly && (
              <Button
                size="small"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() =>
                  set({
                    rules: [
                      ...(d.rules || []),
                      { field: "", op: "equals", value: "" }
                    ]
                  })
                }
              >
                {t("addRule")}
              </Button>
            )}
          </>
        );
      case "split":
        return (
          <Field
            label={t("percentA")}
            type="number"
            value={d.percentA}
            readOnly={readOnly}
            onChange={v =>
              set({ percentA: Math.max(1, Math.min(99, Number(v) || 50)) })
            }
          />
        );
      case "send_template":
        return (
          <>
            {templatePicker(false)}
            <Typography variant="caption" color="textSecondary">
              {t("templateHint")}
            </Typography>
          </>
        );
      case "send_text":
        return (
          <>
            <Field
              label={t("message")}
              value={d.text}
              readOnly={readOnly}
              onChange={v => set({ text: v })}
              multiline
              minRows={4}
            />
            <Typography variant="caption" style={{ color: "#EF6C00" }}>
              {t("textWindowWarning")}
            </Typography>
          </>
        );
      case "ask":
        return (
          <>
            <Choice
              label={t("askMode")}
              value={d.mode}
              readOnly={readOnly}
              onChange={v => set({ mode: v })}
              options={[
                { value: "template", label: t("askModeTemplate") },
                { value: "text", label: t("askModeText") }
              ]}
            />
            {d.mode === "text" ? (
              <>
                <Field
                  label={t("question")}
                  value={d.text}
                  readOnly={readOnly}
                  onChange={v => set({ text: v })}
                  multiline
                  minRows={3}
                />
                <Typography
                  variant="caption"
                  style={{ color: "#EF6C00" }}
                  display="block"
                >
                  {t("textWindowWarning")}
                </Typography>
              </>
            ) : (
              templatePicker(true)
            )}
            <Typography variant="subtitle2" style={{ marginTop: 8 }}>
              {t("options")}
            </Typography>
            {(d.buttons || []).map((b, i) => (
              <Box
                key={`b${i}`}
                style={{ display: "flex", alignItems: "center" }}
              >
                <Field
                  label={`${t("option")} ${i + 1}`}
                  value={b}
                  readOnly={readOnly || d.mode !== "text"}
                  onChange={v =>
                    set({ buttons: d.buttons.map((x, j) => (j === i ? v : x)) })
                  }
                />
                {!readOnly && d.mode === "text" && (
                  <IconButton
                    size="small"
                    onClick={() =>
                      set({ buttons: d.buttons.filter((_, j) => j !== i) })
                    }
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
            ))}
            {!readOnly &&
              d.mode === "text" &&
              (d.buttons || []).length < 10 && (
                <Button
                  size="small"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => set({ buttons: [...(d.buttons || []), ""] })}
                >
                  {t("addOption")}
                </Button>
              )}
            <Duration
              label={t("timeout")}
              amount={d.timeoutAmount}
              unit={d.timeoutUnit}
              readOnly={readOnly}
              onAmount={v => set({ timeoutAmount: v })}
              onUnit={v => set({ timeoutUnit: v })}
            />
            <Typography variant="caption" color="textSecondary">
              {t("askHint")}
            </Typography>
          </>
        );
      case "notify":
        return (
          <>
            <Choice
              label={t("notifyTarget")}
              value={d.target}
              readOnly={readOnly}
              onChange={v => set({ target: v })}
              options={[
                { value: "quality", label: t("notifyQuality") },
                { value: "owner", label: t("notifyOwner") },
                { value: "number", label: t("notifyNumber") }
              ]}
            />
            {d.target === "number" && (
              <Field
                label={t("number")}
                value={d.number}
                readOnly={readOnly}
                onChange={v => set({ number: v })}
                placeholder="5516999999999"
              />
            )}
            {d.target !== "quality" && (
              <Field
                label={t("message")}
                value={d.text}
                readOnly={readOnly}
                onChange={v => set({ text: v })}
                multiline
                minRows={4}
              />
            )}
            <Typography variant="caption" color="textSecondary">
              {t(d.target === "quality" ? "notifyQualityHint" : "notifyHint")}
            </Typography>
          </>
        );
      case "transfer":
        return (
          <>
            <Choice
              label={t("transferTo")}
              value={d.mode}
              readOnly={readOnly}
              onChange={v => set({ mode: v })}
              options={[
                { value: "rodizio", label: t("transferRodizio") },
                { value: "queue", label: t("transferQueue") }
              ]}
            />
            {d.mode === "queue" && (
              <Choice
                label={t("queue")}
                value={d.queueId}
                readOnly={readOnly}
                onChange={v => set({ queueId: v })}
                options={(lists.queues || []).map(q => ({
                  value: q.id,
                  label: q.name
                }))}
              />
            )}
            {d.mode === "rodizio" && (
              <Field
                label={t("reason")}
                value={d.motivo}
                readOnly={readOnly}
                onChange={v => set({ motivo: v })}
              />
            )}
          </>
        );
      case "deal_create":
        return (
          <>
            <Choice
              label={t("pipeline")}
              value={d.pipelineId}
              readOnly={readOnly}
              onChange={v =>
                set({
                  pipelineId: v,
                  stageId:
                    (stagesOf(v).find(s => s.kind === "open") || {}).id || ""
                })
              }
              options={pipelines.map(p => ({ value: p.id, label: p.name }))}
            />
            <Choice
              label={t("stage")}
              value={d.stageId}
              readOnly={readOnly}
              onChange={v => set({ stageId: v })}
              options={stagesOf(d.pipelineId).map(s => ({
                value: s.id,
                label: s.name
              }))}
            />
            <Field
              label={t("dealTitle")}
              value={d.title}
              readOnly={readOnly}
              onChange={v => set({ title: v })}
            />
            <Field
              label={t("dealValue")}
              value={d.value}
              readOnly={readOnly}
              onChange={v => set({ value: v })}
              placeholder="0,00"
            />
            <Choice
              label={t("owner")}
              value={d.userId}
              readOnly={readOnly}
              allowEmpty
              emptyLabel={t("noOwner")}
              onChange={v => set({ userId: v })}
              options={(lists.users || []).map(u => ({
                value: u.id,
                label: u.name
              }))}
            />
          </>
        );
      case "deal_move": {
        const target = allStages.find(s => s.id === Number(d.stageId));
        return (
          <>
            <Choice
              label={t("stage")}
              value={d.stageId}
              readOnly={readOnly}
              onChange={v => set({ stageId: v })}
              options={allStages.map(s => ({
                value: s.id,
                label: `${s.pipelineName} › ${s.name}`
              }))}
            />
            {target?.kind === "lost" && (
              <Field
                label={t("lostReason")}
                value={d.lostReason}
                readOnly={readOnly}
                onChange={v => set({ lostReason: v })}
              />
            )}
            <Typography variant="caption" color="textSecondary">
              {t("dealMoveHint")}
            </Typography>
          </>
        );
      }
      case "deal_assign":
        return (
          <Choice
            label={t("owner")}
            value={d.userId}
            readOnly={readOnly}
            onChange={v => set({ userId: v })}
            options={(lists.users || []).map(u => ({
              value: u.id,
              label: u.name
            }))}
          />
        );
      case "ai_classify":
      case "ai_generate":
      case "ai_extract":
      case "ai_agent": {
        const agents = lists.agents || [];
        const agentPicker = (
          <>
            <Choice
              label={t("aiAgent")}
              value={d.agentId}
              readOnly={readOnly}
              onChange={v => set({ agentId: v })}
              options={agents.map(a => ({
                value: a.id,
                label: `${a.name}${a.isActive === false ? ` (${t("aiInactive")})` : ""}`
              }))}
            />
            {!agents.length && (
              <Typography variant="caption" color="error" display="block">
                {t("aiNoAgents")}
              </Typography>
            )}
          </>
        );
        const inputPicker = withConversation => (
          <>
            <Choice
              label={t("aiInput")}
              value={d.input}
              readOnly={readOnly}
              onChange={v => set({ input: v })}
              options={[
                { value: "reply", label: t("aiInputReply") },
                ...(withConversation
                  ? [{ value: "conversation", label: t("aiInputConversation") }]
                  : []),
                { value: "custom", label: t("aiInputCustom") }
              ]}
            />
            {d.input === "custom" && (
              <Field
                label={t("aiText")}
                value={d.text}
                readOnly={readOnly}
                onChange={v => set({ text: v })}
                multiline
                minRows={2}
              />
            )}
          </>
        );
        if (node.type === "ai_classify") {
          return (
            <>
              {agentPicker}
              {inputPicker(false)}
              <Typography variant="subtitle2" style={{ marginTop: 8 }}>
                {t("aiCategories")}
              </Typography>
              {(d.categories || []).map((c, i) => (
                <Box
                  key={`cat${i}`}
                  style={{ display: "flex", gap: 4, alignItems: "flex-start" }}
                >
                  <Box style={{ flex: 1 }}>
                    <Field
                      label={`${t("aiCategory")} ${i + 1}`}
                      value={c.label}
                      readOnly={readOnly}
                      onChange={v =>
                        set({
                          categories: d.categories.map((x, j) =>
                            j === i ? { ...x, label: v } : x
                          )
                        })
                      }
                    />
                    <Field
                      label={t("aiCategoryDescription")}
                      value={c.description}
                      readOnly={readOnly}
                      onChange={v =>
                        set({
                          categories: d.categories.map((x, j) =>
                            j === i ? { ...x, description: v } : x
                          )
                        })
                      }
                    />
                  </Box>
                  {!readOnly && (d.categories || []).length > 2 && (
                    <IconButton
                      size="small"
                      style={{ marginTop: 12 }}
                      onClick={() =>
                        set({
                          categories: d.categories.filter((_, j) => j !== i)
                        })
                      }
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              ))}
              {!readOnly && (d.categories || []).length < 8 && (
                <Button
                  size="small"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    set({
                      categories: [
                        ...(d.categories || []),
                        { label: "", description: "" }
                      ]
                    })
                  }
                >
                  {t("aiAddCategory")}
                </Button>
              )}
              <Field
                label={t("aiInstructions")}
                value={d.instructions}
                readOnly={readOnly}
                onChange={v => set({ instructions: v })}
                multiline
                minRows={2}
              />
              <Typography variant="caption" color="textSecondary">
                {t("aiClassifyHint").replace(/ID/g, node.id)}
              </Typography>
            </>
          );
        }
        if (node.type === "ai_generate") {
          return (
            <>
              {agentPicker}
              <Field
                label={t("aiInstructions")}
                value={d.instructions}
                readOnly={readOnly}
                onChange={v => set({ instructions: v })}
                multiline
                minRows={4}
                placeholder={t("aiGeneratePlaceholder")}
              />
              <Field
                label={t("aiMaxChars")}
                type="number"
                value={d.maxChars}
                readOnly={readOnly}
                inputProps={{ min: 80, max: 2000 }}
                onChange={v => set({ maxChars: Number(v) || 600 })}
              />
              <Choice
                label={t("aiGenerateSend")}
                value={d.send ? "send" : "var"}
                readOnly={readOnly}
                onChange={v => set({ send: v === "send" })}
                options={[
                  { value: "var", label: t("aiGenerateVar") },
                  { value: "send", label: t("aiGenerateSendNow") }
                ]}
              />
              {d.send && (
                <Typography
                  variant="caption"
                  style={{ color: "#EF6C00" }}
                  display="block"
                >
                  {t("textWindowWarning")}
                </Typography>
              )}
              <Typography variant="caption" color="textSecondary">
                {t("aiGenerateHint").replace(/ID/g, node.id)}
              </Typography>
            </>
          );
        }
        if (node.type === "ai_extract") {
          const targetOptions = [
            { value: "", label: t("aiTargetNone") },
            { value: "deal.title", label: t("aiTargetTitle") },
            { value: "deal.value", label: t("aiTargetValue") },
            ...(lists.pipelines || []).flatMap(p =>
              (p.customFields || []).map(f => ({
                value: `deal.field:${f.key}`,
                label: `${t("aiTargetField")}: ${f.label} (${p.name})`
              }))
            )
          ].filter(
            (o, i, arr) => arr.findIndex(x => x.value === o.value) === i
          );
          return (
            <>
              {agentPicker}
              {inputPicker(true)}
              <Typography variant="subtitle2" style={{ marginTop: 8 }}>
                {t("aiFields")}
              </Typography>
              {(d.fields || []).map((f, i) => (
                <Box
                  key={`f${i}`}
                  style={{
                    border: "1px solid #ECEFF1",
                    borderRadius: 4,
                    padding: 6,
                    marginTop: 6
                  }}
                >
                  <Field
                    label={t("aiFieldKey")}
                    value={f.key}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        fields: d.fields.map((x, j) =>
                          j === i
                            ? {
                                ...x,
                                key: v
                                  .normalize("NFD")
                                  .replace(/[\u0300-\u036f]/g, "")
                                  .replace(/[^a-zA-Z0-9_]/g, "_")
                              }
                            : x
                        )
                      })
                    }
                  />
                  <Choice
                    label={t("aiFieldType")}
                    value={f.type || "text"}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        fields: d.fields.map((x, j) =>
                          j === i ? { ...x, type: v } : x
                        )
                      })
                    }
                    options={["text", "number", "boolean"].map(o => ({
                      value: o,
                      label: t(`aiType_${o}`)
                    }))}
                  />
                  <Field
                    label={t("aiFieldDescription")}
                    value={f.description}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        fields: d.fields.map((x, j) =>
                          j === i ? { ...x, description: v } : x
                        )
                      })
                    }
                  />
                  <Choice
                    label={t("aiFieldTarget")}
                    value={f.target || ""}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        fields: d.fields.map((x, j) =>
                          j === i ? { ...x, target: v } : x
                        )
                      })
                    }
                    options={targetOptions}
                  />
                  {!readOnly && (d.fields || []).length > 1 && (
                    <Button
                      size="small"
                      onClick={() =>
                        set({ fields: d.fields.filter((_, j) => j !== i) })
                      }
                    >
                      {t("aiRemoveField")}
                    </Button>
                  )}
                </Box>
              ))}
              {!readOnly && (d.fields || []).length < 15 && (
                <Button
                  size="small"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    set({
                      fields: [
                        ...(d.fields || []),
                        { key: "", type: "text", description: "", target: "" }
                      ]
                    })
                  }
                >
                  {t("aiAddField")}
                </Button>
              )}
              <Field
                label={t("aiInstructions")}
                value={d.instructions}
                readOnly={readOnly}
                onChange={v => set({ instructions: v })}
                multiline
                minRows={2}
              />
              <Typography variant="caption" color="textSecondary">
                {t("aiExtractHint").replace(/ID/g, node.id)}
              </Typography>
            </>
          );
        }
        return (
          <>
            {agentPicker}
            <Field
              label={t("aiGoal")}
              value={d.goal}
              readOnly={readOnly}
              onChange={v => set({ goal: v })}
              multiline
              minRows={3}
              placeholder={t("aiGoalPlaceholder")}
            />
            <Duration
              label={t("aiAgentTimeout")}
              amount={d.timeoutAmount}
              unit={d.timeoutUnit}
              readOnly={readOnly}
              onAmount={v => set({ timeoutAmount: v })}
              onUnit={v => set({ timeoutUnit: v })}
            />
            <Typography variant="caption" color="textSecondary">
              {t("aiAgentHint").replace(/ID/g, node.id)}
            </Typography>
          </>
        );
      }
      case "consult":
        return (
          <>
            <Choice
              label={t("consultSource")}
              value={d.sourceKey}
              readOnly={readOnly}
              allowEmpty
              emptyLabel={t("anySource")}
              onChange={v => set({ sourceKey: v })}
              options={(lists.sources || []).map(s => ({
                value: s.key,
                label: s.name
              }))}
            />
            <Field
              label={t("consultKind")}
              value={d.kind}
              readOnly={readOnly}
              onChange={v =>
                set({
                  kind: v
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^a-z0-9_]/g, "")
                })
              }
              helperText={t("consultKindHint")}
            />
            <Box style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {["veiculo", "venda", "os", "cota", "locacao"].map(k => (
                <Button
                  key={k}
                  size="small"
                  variant={d.kind === k ? "contained" : "outlined"}
                  color="primary"
                  disabled={readOnly}
                  onClick={() => set({ kind: k })}
                  style={{ minWidth: 0, padding: "0 8px" }}
                >
                  {i18n.t(`crmRecords.kinds.${k}`)}
                </Button>
              ))}
            </Box>
            <Field
              label={t("consultStatuses")}
              value={d.statuses}
              readOnly={readOnly}
              onChange={v => set({ statuses: v })}
              helperText={t("consultStatusesHint")}
            />
            <Field
              label={t("consultDays")}
              type="number"
              value={d.withinDays}
              readOnly={readOnly}
              inputProps={{ min: 1 }}
              onChange={v => set({ withinDays: v === "" ? "" : Number(v) })}
              helperText={t("consultDaysHint")}
            />
            <Typography variant="subtitle2" style={{ marginTop: 8 }}>
              {t("consultRules")}
            </Typography>
            {(d.rules || []).map((r, i) => (
              <Box
                key={`cr${i}`}
                style={{
                  border: "1px solid #ECEFF1",
                  borderRadius: 4,
                  padding: 6,
                  marginTop: 6
                }}
              >
                <Field
                  label={t("ruleField")}
                  value={r.field}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      rules: d.rules.map((x, j) =>
                        j === i ? { ...x, field: v.replace(/[{}]/g, "") } : x
                      )
                    })
                  }
                  helperText={t("consultRuleFieldHint")}
                />
                <Choice
                  label={t("ruleOp")}
                  value={r.op}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      rules: d.rules.map((x, j) =>
                        j === i ? { ...x, op: v } : x
                      )
                    })
                  }
                  options={OPS.map(o => ({
                    value: o,
                    label: i18n.t(`flows.ops.${o}`)
                  }))}
                />
                {!["exists", "not_exists"].includes(r.op) && (
                  <Field
                    label={t("ruleValue")}
                    value={r.value}
                    readOnly={readOnly}
                    onChange={v =>
                      set({
                        rules: d.rules.map((x, j) =>
                          j === i ? { ...x, value: v } : x
                        )
                      })
                    }
                  />
                )}
                {!readOnly && (
                  <Button
                    size="small"
                    onClick={() =>
                      set({ rules: d.rules.filter((_, j) => j !== i) })
                    }
                  >
                    {t("removeRule")}
                  </Button>
                )}
              </Box>
            ))}
            {!readOnly && (
              <Button
                size="small"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() =>
                  set({
                    rules: [
                      ...(d.rules || []),
                      { field: "", op: "equals", value: "" }
                    ]
                  })
                }
              >
                {t("addRule")}
              </Button>
            )}
            <Typography variant="caption" color="textSecondary" display="block">
              {t("consultHint").replace("ID", node.id)}
            </Typography>
          </>
        );
      case "tag":
        return (
          <Choice
            label={t("tag")}
            value={d.tagId}
            readOnly={readOnly}
            onChange={v => set({ tagId: v })}
            options={(lists.tags || []).map(x => ({
              value: x.id,
              label: x.name
            }))}
          />
        );
      case "http":
        return (
          <>
            <Choice
              label={t("method")}
              value={d.method}
              readOnly={readOnly}
              onChange={v => set({ method: v })}
              options={METHODS.map(m => ({ value: m, label: m }))}
            />
            <Field
              label="URL"
              value={d.url}
              readOnly={readOnly}
              onChange={v => set({ url: v })}
              placeholder="https://..."
            />
            <Typography variant="subtitle2" style={{ marginTop: 8 }}>
              {t("headers")}
            </Typography>
            {(d.headers || []).map((h, i) => (
              <Box
                key={`h${i}`}
                style={{ display: "flex", gap: 4, alignItems: "center" }}
              >
                <Field
                  label={t("headerName")}
                  value={h.key}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      headers: d.headers.map((x, j) =>
                        j === i ? { ...x, key: v } : x
                      )
                    })
                  }
                />
                <Field
                  label={t("headerValue")}
                  value={h.value}
                  readOnly={readOnly}
                  onChange={v =>
                    set({
                      headers: d.headers.map((x, j) =>
                        j === i ? { ...x, value: v } : x
                      )
                    })
                  }
                />
                {!readOnly && (
                  <IconButton
                    size="small"
                    onClick={() =>
                      set({ headers: d.headers.filter((_, j) => j !== i) })
                    }
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
            ))}
            {!readOnly && (
              <Button
                size="small"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() =>
                  set({
                    headers: [...(d.headers || []), { key: "", value: "" }]
                  })
                }
              >
                {t("addHeader")}
              </Button>
            )}
            {!["GET", "DELETE"].includes(d.method) && (
              <Field
                label={t("body")}
                value={d.body}
                readOnly={readOnly}
                onChange={v => set({ body: v })}
                multiline
                minRows={4}
                placeholder='{"cliente": "{nome}"}'
              />
            )}
            <Typography variant="caption" color="textSecondary">
              {t("httpHint").replace("ID", node.id)}
            </Typography>
          </>
        );
      case "webhook":
        return (
          <>
            <Field
              label={t("webhookEvent")}
              value={d.event}
              readOnly={readOnly}
              onChange={v => set({ event: v })}
              placeholder="lead_qualificado"
            />
            <Typography variant="caption" color="textSecondary">
              {t("webhookHint")}
            </Typography>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Box style={{ padding: 12 }}>
      <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
        {nodeLabel(node.type)}
      </Typography>
      <Typography
        variant="caption"
        color="textSecondary"
        display="block"
        gutterBottom
      >
        {i18n.t(`flows.nodes.${node.type}.description`)}
      </Typography>
      <Field
        label={t("blockName")}
        value={d.label}
        readOnly={readOnly}
        onChange={v => set({ label: v })}
        placeholder={nodeLabel(node.type)}
      />
      {renderBody()}
      {NODE_DEFS[node.type]?.category !== "trigger" && (
        <>
          <Divider style={{ margin: "12px 0 8px" }} />
          <Typography variant="caption" color="textSecondary" display="block">
            {t("variables")}: {VARIABLES.join(" ")}
          </Typography>
          <Typography variant="caption" color="textSecondary" display="block">
            ID: {node.id}
          </Typography>
        </>
      )}
      {!readOnly && (
        <Button
          style={{ color: "#C62828", marginTop: 12 }}
          startIcon={<DeleteOutlineIcon />}
          onClick={onDelete}
        >
          {t("deleteBlock")}
        </Button>
      )}
    </Box>
  );
};

export default NodeConfigPanel;
