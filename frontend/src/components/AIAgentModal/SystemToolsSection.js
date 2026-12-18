import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import { Button, Typography } from "@material-ui/core";
import ToggleButton from "@material-ui/lab/ToggleButton";
import ToggleButtonGroup from "@material-ui/lab/ToggleButtonGroup";
import { i18n } from "../../translate/i18n";

/**
 * Ações do agente no sistema (18/12/2026): para cada ferramenta interna,
 * Desligado / Automático / Pedir aprovação.
 */

const t = k => i18n.t(`aiAgents.systemTools.${k}`);

const GROUPS = [
  { key: "read", tools: ["consultar_cliente"] },
  {
    key: "deals",
    tools: [
      "negocio_salvar",
      "negocio_mover_etapa",
      "negocio_ganho",
      "negocio_perdido"
    ]
  },
  {
    key: "contact",
    tools: ["contato_atualizar", "etiquetas_alterar", "nota_registrar"]
  },
  {
    key: "automation",
    tools: ["tarefa_criar", "fluxo_iniciar", "template_enviar"]
  },
  { key: "wallet", tools: ["carteira_definir_dono"] },
  {
    key: "schedule",
    tools: [
      "agenda_consultar",
      "agendamento_marcar",
      "agendamento_remarcar",
      "agendamento_cancelar"
    ]
  }
];

// Ferramentas só de leitura: nunca pedem aprovação.
const READ_ONLY = ["consultar_cliente", "agenda_consultar"];

export const RECOMMENDED = {
  consultar_cliente: "auto",
  negocio_salvar: "auto",
  negocio_mover_etapa: "auto",
  negocio_ganho: "auto",
  negocio_perdido: "approval",
  contato_atualizar: "auto",
  etiquetas_alterar: "auto",
  nota_registrar: "auto",
  tarefa_criar: "auto",
  fluxo_iniciar: "auto",
  template_enviar: "approval",
  carteira_definir_dono: "approval",
  agenda_consultar: "auto",
  agendamento_marcar: "auto",
  agendamento_remarcar: "auto",
  agendamento_cancelar: "auto"
};

const useStyles = makeStyles(theme => ({
  head: { display: "flex", gap: theme.spacing(1), margin: theme.spacing(1, 0) },
  group: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: theme.palette.text.secondary,
    margin: theme.spacing(1.5, 0, 0.5)
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1.5),
    padding: theme.spacing(0.75, 0),
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  text: { flex: 1, minWidth: 0 },
  name: { fontWeight: 600, fontSize: 14 },
  desc: { fontSize: 12.5, color: theme.palette.text.secondary },
  toggle: {
    flex: "none",
    "& .MuiToggleButton-root": {
      textTransform: "none",
      padding: "3px 10px",
      fontSize: 12.5
    },
    "& .Mui-selected.mode-auto": {
      backgroundColor: "#DCFCE7",
      color: "#166534"
    },
    "& .Mui-selected.mode-approval": {
      backgroundColor: "#FEF3C7",
      color: "#92400E"
    }
  }
}));

const SystemToolsSection = ({ value, onChange }) => {
  const classes = useStyles();
  const modes = value || {};
  const set = (tool, mode) => {
    const next = { ...modes };
    if (mode === "off") delete next[tool];
    else next[tool] = mode;
    onChange(next);
  };

  return (
    <div data-testid="agent-system-tools">
      <Typography variant="subtitle1">{t("title")}</Typography>
      <Typography variant="body2" color="textSecondary">
        {t("hint")}
      </Typography>
      <div className={classes.head}>
        <Button
          size="small"
          variant="outlined"
          color="primary"
          onClick={() => onChange({ ...RECOMMENDED })}
          data-testid="agent-tools-recommended"
        >
          {t("recommended")}
        </Button>
        <Button
          size="small"
          onClick={() => onChange({})}
          data-testid="agent-tools-none"
        >
          {t("none")}
        </Button>
      </div>
      {GROUPS.map(g => (
        <div key={g.key}>
          <div className={classes.group}>{t(`groups.${g.key}`)}</div>
          {g.tools.map(tool => {
            const mode = modes[tool] || "off";
            return (
              <div
                key={tool}
                className={classes.row}
                data-testid={`agent-tool-${tool}`}
              >
                <div className={classes.text}>
                  <div className={classes.name}>{t(`tools.${tool}.name`)}</div>
                  <div className={classes.desc}>{t(`tools.${tool}.desc`)}</div>
                </div>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={mode}
                  onChange={(e, v) => v && set(tool, v)}
                  className={classes.toggle}
                >
                  <ToggleButton
                    value="off"
                    data-testid={`agent-tool-${tool}-off`}
                  >
                    {t("modes.off")}
                  </ToggleButton>
                  <ToggleButton
                    value="auto"
                    className="mode-auto"
                    data-testid={`agent-tool-${tool}-auto`}
                  >
                    {t("modes.auto")}
                  </ToggleButton>
                  {!READ_ONLY.includes(tool) && (
                    <ToggleButton
                      value="approval"
                      className="mode-approval"
                      data-testid={`agent-tool-${tool}-approval`}
                    >
                      {t("modes.approval")}
                    </ToggleButton>
                  )}
                </ToggleButtonGroup>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default SystemToolsSection;
