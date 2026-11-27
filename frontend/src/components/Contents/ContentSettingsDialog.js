import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

// React já escapa o texto; sem escape do i18next (datas com "/" viravam &#x2F;)
const t = (k, o) =>
  i18n.t(`contents.settings.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });
const DAY_ORDER = ["1", "2", "3", "4", "5", "6", "0"];
const HOURS = Array.from({ length: 25 }, (_, i) => i);
const numOrNull = v =>
  v === "" || v === null || v === undefined ? null : Number(v);

/** Regras gerais dos conteúdos (admin): limites, opt-out, ritmo e horário. */
const ContentSettingsDialog = ({ open, onClose, onSaved }) => {
  const [form, setForm] = useState(null);
  const [cats, setCats] = useState([]);
  const [newCat, setNewCat] = useState(null);

  const load = async () => {
    try {
      const [{ data: s }, { data: c }] = await Promise.all([
        api.get("/content-settings"),
        api.get("/content-categories")
      ]);
      setForm({ ...s, optOutKeywords: (s.optOutKeywords || []).join(", ") });
      setCats(c.map(x => ({ ...x, dirty: false })));
    } catch (err) {
      toastError(err);
      onClose();
    }
  };

  useEffect(() => {
    if (open) {
      setForm(null);
      setNewCat(null);
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || !form) return null;
  const w = form.sendWindow || { enabled: false, days: {} };
  const setDay = (d, value) =>
    setForm({ ...form, sendWindow: { ...w, days: { ...w.days, [d]: value } } });
  const setCat = (id, patch) =>
    setCats(cs =>
      cs.map(c => (c.id === id ? { ...c, ...patch, dirty: true } : c))
    );

  const save = async () => {
    try {
      for (const c of cats.filter(x => x.dirty)) {
        // eslint-disable-next-line no-await-in-loop
        await api.put(`/content-categories/${c.id}`, {
          name: c.name,
          limitCount: numOrNull(c.limitCount),
          limitDays: Number(c.limitDays) || 30,
          isActive: c.isActive
        });
      }
      if (newCat && newCat.name?.trim()) {
        await api.post("/content-categories", {
          key: newCat.key,
          name: newCat.name,
          limitCount: numOrNull(newCat.limitCount),
          limitDays: Number(newCat.limitDays) || 30
        });
      }
      await api.put("/content-settings", {
        globalLimitCount: numOrNull(form.globalLimitCount),
        globalLimitDays: Number(form.globalLimitDays) || 30,
        optOutKeywords: form.optOutKeywords,
        optOutReply: form.optOutReply,
        sendPerMinute: Number(form.sendPerMinute),
        sendWindow: form.sendWindow
      });
      toast.success(i18n.t("contents.toasts.settingsSaved"));
      onSaved();
    } catch (err) {
      toastError(err);
      load();
    }
  };

  const numField = (value, onChange, props = {}) => (
    <TextField
      type="number"
      size="small"
      value={value ?? ""}
      onChange={e => onChange(e.target.value)}
      inputProps={{ min: 1, style: { width: 64 } }}
      {...props}
    />
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{t("title")}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
          {t("categories")}
        </Typography>
        <Typography variant="caption" color="textSecondary" display="block">
          {t("categoriesHint")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("category")}</TableCell>
              <TableCell>{t("limit")}</TableCell>
              <TableCell align="center">{t("active")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cats.map(c => (
              <TableRow key={c.id} data-testid={`cat-row-${c.key}`}>
                <TableCell>
                  <TextField
                    size="small"
                    value={c.name}
                    onChange={e => setCat(c.id, { name: e.target.value })}
                    fullWidth
                  />
                  <Typography variant="caption" color="textSecondary">
                    {c.key}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    {numField(
                      c.limitCount,
                      v => setCat(c.id, { limitCount: v }),
                      { placeholder: "∞" }
                    )}
                    <Typography variant="body2">{t("per")}</Typography>
                    {numField(c.limitDays, v => setCat(c.id, { limitDays: v }))}
                    <Typography variant="body2">{t("days")}</Typography>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Switch
                    color="primary"
                    checked={!!c.isActive}
                    onChange={e => setCat(c.id, { isActive: e.target.checked })}
                  />
                </TableCell>
              </TableRow>
            ))}
            {newCat && (
              <TableRow>
                <TableCell>
                  <TextField
                    size="small"
                    placeholder={t("newName")}
                    value={newCat.name}
                    onChange={e =>
                      setNewCat({
                        ...newCat,
                        name: e.target.value,
                        key: e.target.value
                          .normalize("NFD")
                          .replace(/[̀-ͯ]/g, "")
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "_")
                          .replace(/^_+|_+$/g, "")
                          .slice(0, 40)
                      })
                    }
                    fullWidth
                  />
                  <Typography variant="caption" color="textSecondary">
                    {newCat.key || "–"}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    {numField(
                      newCat.limitCount,
                      v => setNewCat({ ...newCat, limitCount: v }),
                      { placeholder: "∞" }
                    )}
                    <Typography variant="body2">{t("per")}</Typography>
                    {numField(newCat.limitDays, v =>
                      setNewCat({ ...newCat, limitDays: v })
                    )}
                    <Typography variant="body2">{t("days")}</Typography>
                  </Box>
                </TableCell>
                <TableCell />
              </TableRow>
            )}
          </TableBody>
        </Table>
        {!newCat && (
          <Button
            size="small"
            color="primary"
            onClick={() =>
              setNewCat({ name: "", key: "", limitCount: 2, limitDays: 30 })
            }
          >
            {t("addCategory")}
          </Button>
        )}

        <Box
          mt={2}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap"
          }}
        >
          <Typography variant="body2" style={{ fontWeight: 600 }}>
            {t("globalLimit")}
          </Typography>
          {numField(
            form.globalLimitCount,
            v => setForm({ ...form, globalLimitCount: v }),
            { placeholder: "∞" }
          )}
          <Typography variant="body2">{t("per")}</Typography>
          {numField(form.globalLimitDays, v =>
            setForm({ ...form, globalLimitDays: v })
          )}
          <Typography variant="body2">{t("days")}</Typography>
        </Box>
        <Typography variant="caption" color="textSecondary" display="block">
          {t("globalLimitHint")}
        </Typography>

        <Divider style={{ margin: "12px 0" }} />
        <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
          {t("optOut")}
        </Typography>
        <TextField
          label={t("keywords")}
          value={form.optOutKeywords}
          onChange={e => setForm({ ...form, optOutKeywords: e.target.value })}
          helperText={t("keywordsHint")}
          variant="outlined"
          margin="dense"
          fullWidth
        />
        <TextField
          label={t("reply")}
          value={form.optOutReply || ""}
          onChange={e => setForm({ ...form, optOutReply: e.target.value })}
          helperText={t("replyHint")}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={2}
        />

        <Divider style={{ margin: "12px 0" }} />
        <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
          {t("sending")}
        </Typography>
        <Box style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {numField(
            form.sendPerMinute,
            v => setForm({ ...form, sendPerMinute: v }),
            { inputProps: { min: 1, max: 300, style: { width: 64 } } }
          )}
          <Typography variant="body2">{t("perMinute")}</Typography>
        </Box>
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={!!w.enabled}
              onChange={e =>
                setForm({
                  ...form,
                  sendWindow: { ...w, enabled: e.target.checked }
                })
              }
            />
          }
          label={t("windowEnabled")}
        />
        <Typography variant="caption" color="textSecondary" display="block">
          {t("windowHint")}
        </Typography>
        {w.enabled &&
          DAY_ORDER.map(d => {
            const range = w.days?.[d];
            return (
              <Box
                key={d}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <FormControlLabel
                  style={{ width: 150 }}
                  control={
                    <Checkbox
                      color="primary"
                      checked={!!range}
                      onChange={e =>
                        setDay(d, e.target.checked ? [8, 18] : null)
                      }
                    />
                  }
                  label={i18n.t(`flows.days.${d}`)}
                />
                {range ? (
                  <>
                    <Select
                      value={range[0]}
                      onChange={e =>
                        setDay(d, [
                          Number(e.target.value),
                          Math.max(range[1], Number(e.target.value) + 1)
                        ])
                      }
                    >
                      {HOURS.slice(0, 24).map(h => (
                        <MenuItem key={h} value={h}>{`${h}h`}</MenuItem>
                      ))}
                    </Select>
                    <Typography variant="body2">
                      {i18n.t("flows.settings.until")}
                    </Typography>
                    <Select
                      value={range[1]}
                      onChange={e =>
                        setDay(d, [range[0], Number(e.target.value)])
                      }
                    >
                      {HOURS.filter(h => h > range[0]).map(h => (
                        <MenuItem key={h} value={h}>{`${h}h`}</MenuItem>
                      ))}
                    </Select>
                  </>
                ) : (
                  <Typography variant="body2" color="textSecondary">
                    {i18n.t("flows.settings.noSend")}
                  </Typography>
                )}
              </Box>
            );
          })}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{i18n.t("flows.buttons.cancel")}</Button>
        <Button
          color="primary"
          variant="contained"
          onClick={save}
          data-testid="save-content-settings"
        >
          {i18n.t("flows.buttons.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContentSettingsDialog;
