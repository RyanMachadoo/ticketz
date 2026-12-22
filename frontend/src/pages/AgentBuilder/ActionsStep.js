import React from "react";
import {
  Divider,
  FormControlLabel,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import SystemToolsSection from "../../components/AIAgentModal/SystemToolsSection";
import ToolsEditor from "./ToolsEditor";
import { m, t } from "./shared";

const DEFAULT_STOCK = {
  kind: "estoque",
  description: "",
  baseUrl: "",
  path: "/seminovos"
};

const ActionsStep = ({ cfg, setCfg }) => {
  const stock = cfg.tools.find(x => x.kind === "estoque");
  const others = cfg.tools.filter(x => x.kind !== "estoque");
  const setStock = next => setCfg({ tools: next ? [next, ...others] : others });

  return (
    <>
      <Typography style={{ fontWeight: 600 }}>{t("actions.stock")}</Typography>
      <FormControlLabel
        control={
          <Switch
            color="primary"
            checked={!!stock}
            onChange={e => setStock(e.target.checked ? DEFAULT_STOCK : null)}
            inputProps={{ "data-testid": "stock-switch" }}
          />
        }
        label={t("actions.stockHint")}
      />
      {stock && (
        <>
          <TextField
            label={m("estoqueBaseUrl")}
            helperText={m("estoqueBaseUrlHint")}
            value={stock.baseUrl || ""}
            onChange={e => setStock({ ...stock, baseUrl: e.target.value })}
            placeholder="https://www.sualoja.com.br"
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            label={m("estoquePath")}
            helperText={m("estoquePathHint")}
            value={stock.path || ""}
            onChange={e => setStock({ ...stock, path: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            label={m("toolDesc")}
            helperText={t("actions.stockDescHint")}
            value={stock.description || ""}
            onChange={e => setStock({ ...stock, description: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
          />
        </>
      )}
      <Divider style={{ margin: "20px 0" }} />
      <SystemToolsSection
        value={cfg.systemTools}
        onChange={systemTools => setCfg({ systemTools })}
      />
      <Divider style={{ margin: "20px 0" }} />
      <Typography style={{ fontWeight: 600 }}>
        {t("actions.external")}
      </Typography>
      <Typography variant="body2" color="textSecondary">
        {t("actions.externalHint")}
      </Typography>
      <ToolsEditor
        tools={others}
        onChange={next => setCfg({ tools: stock ? [stock, ...next] : next })}
        kinds={[
          ["http", "addHttp"],
          ["webhook", "addWebhook"],
          ["transfer", "addTransfer"]
        ]}
      />
    </>
  );
};

export default ActionsStep;
