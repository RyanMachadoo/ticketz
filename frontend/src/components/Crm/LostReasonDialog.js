import React, { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";

/**
 * Pergunta o motivo da perda (obrigatório). As opções vêm do funil; "Outro"
 * (ou funil sem motivos cadastrados) libera um texto livre.
 */
const LostReasonDialog = ({ open, reasons, onCancel, onConfirm }) => {
  const [reason, setReason] = useState("");
  const [other, setOther] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setOther("");
    }
  }, [open]);

  const list = Array.isArray(reasons) ? reasons : [];
  const needsText = !list.length || /^outro/i.test(reason);
  const finalReason = needsText
    ? [list.length ? reason : "", other.trim()].filter(Boolean).join(": ")
    : reason;
  const valid = needsText ? !!other.trim() : !!reason;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>{i18n.t("crm.lost.title")}</DialogTitle>
      <DialogContent>
        {list.length > 0 && (
          <FormControl variant="outlined" margin="dense" fullWidth>
            <InputLabel>{i18n.t("crm.lost.reason")}</InputLabel>
            <Select
              value={reason}
              onChange={e => setReason(e.target.value)}
              label={i18n.t("crm.lost.reason")}
              autoFocus
            >
              {list.map(r => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        {needsText && (
          <TextField
            label={i18n.t("crm.lost.describe")}
            value={other}
            onChange={e => setOther(e.target.value)}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
            autoFocus={!list.length}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color="secondary" variant="outlined">
          {i18n.t("crm.common.cancel")}
        </Button>
        <Button
          onClick={() => onConfirm(finalReason)}
          color="primary"
          variant="contained"
          disabled={!valid}
        >
          {i18n.t("crm.lost.confirm")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LostReasonDialog;
