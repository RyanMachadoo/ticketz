import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import { i18n } from "../../translate/i18n";

const nowBrt = () => {
  // "2026-11-27T10:00:00-03:00" no horário de Brasília
  const d = new Date(Date.now() - 3 * 3600 * 1000);
  return `${d.toISOString().slice(0, 19)}-03:00`;
};

/**
 * Modo teste: roda o RASCUNHO para um número, com esperas encurtadas
 * (até 1 min) e prazos de resposta de até 2 min. As ações são reais
 * (mensagens, negócios com "[Teste]", avisos vão para o próprio número).
 */
const FlowTestDialog = ({ open, onClose, onStart, triggerType }) => {
  const [number, setNumber] = useState("");
  const [vars, setVars] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      const base = [
        { key: "nome", value: "" },
        {
          key: "referencia",
          value: `TESTE-${Date.now().toString(36).toUpperCase()}`
        }
      ];
      if (triggerType === "api")
        base.push({ key: "dataEvento", value: nowBrt() });
      setVars(base);
      setBusy(false);
    }
  }, [open, triggerType]);

  const handleStart = async () => {
    setBusy(true);
    const variables = {};
    vars.forEach(v => {
      if (v.key.trim()) variables[v.key.trim()] = v.value;
    });
    const ok = await onStart({ number, variables });
    if (!ok) setBusy(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{i18n.t("flows.test.title")}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          {i18n.t("flows.test.hint")}
        </Typography>
        <TextField
          autoFocus
          label={i18n.t("flows.test.number")}
          placeholder="5516999999999"
          value={number}
          onChange={e => setNumber(e.target.value)}
          variant="outlined"
          margin="dense"
          fullWidth
        />
        <Typography variant="subtitle2" style={{ marginTop: 12 }}>
          {i18n.t("flows.test.variables")}
        </Typography>
        <Typography variant="caption" color="textSecondary" display="block">
          {i18n.t("flows.test.variablesHint")}
        </Typography>
        {vars.map((v, i) => (
          <Box
            key={`v${i}`}
            style={{ display: "flex", gap: 8, alignItems: "center" }}
          >
            <TextField
              label={i18n.t("flows.test.varName")}
              value={v.key}
              onChange={e =>
                setVars(
                  vars.map((x, j) =>
                    j === i ? { ...x, key: e.target.value } : x
                  )
                )
              }
              variant="outlined"
              margin="dense"
              style={{ width: 180 }}
            />
            <TextField
              label={i18n.t("flows.test.varValue")}
              value={v.value}
              onChange={e =>
                setVars(
                  vars.map((x, j) =>
                    j === i ? { ...x, value: e.target.value } : x
                  )
                )
              }
              variant="outlined"
              margin="dense"
              fullWidth
            />
            <IconButton
              size="small"
              onClick={() => setVars(vars.filter((_, j) => j !== i))}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}
        <Button
          size="small"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setVars([...vars, { key: "", value: "" }])}
        >
          {i18n.t("flows.test.addVariable")}
        </Button>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{i18n.t("flows.buttons.cancel")}</Button>
        <Button
          color="primary"
          variant="contained"
          disabled={busy || number.replace(/\D/g, "").length < 10}
          onClick={handleStart}
        >
          {i18n.t("flows.test.start")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FlowTestDialog;
