import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

const t = k => i18n.t(`campaigns.dialog.routing.${k}`);

/**
 * Resposta da campanha (18/12/2026): etiqueta na conversa/contato e fila de
 * quem responde. Dá para mudar mesmo com a campanha em andamento ou encerrada.
 */
const CampaignReplyRouting = ({
  values,
  setFieldValue,
  campaignId,
  editable
}) => {
  const [tags, setTags] = useState([]);
  const [queues, setQueues] = useState([]);
  const [users, setUsers] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/tags/list")
      .then(({ data }) => setTags(Array.isArray(data) ? data : []))
      .catch(() => setTags([]));
    api
      .get("/queue")
      .then(({ data }) => setQueues(Array.isArray(data) ? data : []))
      .catch(() => setQueues([]));
    api
      .get("/users/list")
      .then(({ data }) => setUsers(Array.isArray(data) ? data : null))
      .catch(() => setUsers(null));
  }, []);

  // Quem vai ver as respostas: usuários vinculados à fila escolhida.
  const queueUsers =
    values.queueId && users
      ? users.filter(u => (u.queues || []).some(q => q.id === values.queueId))
      : null;

  const saveNow = async () => {
    setSaving(true);
    try {
      await api.put(`/campaigns/${campaignId}/routing`, {
        tagId: values.tagId || null,
        queueId: values.queueId || null
      });
      toast.success(t("saved"));
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Grid xs={12} item>
      <Box
        border="1px solid rgba(0,0,0,0.12)"
        borderRadius={8}
        p={1.5}
        data-testid="campaign-routing"
      >
        <Typography variant="subtitle2">{t("title")}</Typography>
        <Typography variant="caption" color="textSecondary" display="block">
          {t("hint")}
        </Typography>
        <Grid container spacing={2}>
          <Grid xs={12} md={6} item>
            <FormControl variant="outlined" margin="dense" fullWidth>
              <InputLabel shrink>{t("tag")}</InputLabel>
              <Select
                value={values.tagId || ""}
                label={t("tag")}
                notched
                displayEmpty
                onChange={e => setFieldValue("tagId", e.target.value)}
                renderValue={v =>
                  v ? (tags.find(x => x.id === v) || {}).name || v : t("none")
                }
                data-testid="campaign-tag"
              >
                <MenuItem value="">
                  <em>{t("none")}</em>
                </MenuItem>
                {tags.map(tag => (
                  <MenuItem key={tag.id} value={tag.id}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        background: tag.color,
                        marginRight: 8
                      }}
                    />
                    {tag.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid xs={12} md={6} item>
            <FormControl variant="outlined" margin="dense" fullWidth>
              <InputLabel shrink>{t("queue")}</InputLabel>
              <Select
                value={values.queueId || ""}
                label={t("queue")}
                notched
                displayEmpty
                onChange={e => setFieldValue("queueId", e.target.value)}
                renderValue={v =>
                  v
                    ? (queues.find(x => x.id === v) || {}).name || v
                    : t("noQueue")
                }
                data-testid="campaign-queue"
              >
                <MenuItem value="">
                  <em>{t("noQueue")}</em>
                </MenuItem>
                {queues.map(q => (
                  <MenuItem key={q.id} value={q.id}>
                    {q.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        {queueUsers && (
          <Typography
            variant="caption"
            display="block"
            style={{
              color: queueUsers.length ? undefined : "#b71c1c",
              fontWeight: queueUsers.length ? undefined : 600
            }}
            color={queueUsers.length ? "textSecondary" : undefined}
            data-testid="campaign-queue-users"
          >
            {queueUsers.length
              ? t("queueUsers").replace(
                  "{names}",
                  queueUsers.map(u => u.name).join(", ")
                )
              : t("queueNoUsers")}
          </Typography>
        )}
        {!editable && campaignId && (
          <Box textAlign="right">
            <Button
              size="small"
              color="primary"
              variant="outlined"
              onClick={saveNow}
              disabled={saving}
              data-testid="campaign-routing-save"
            >
              {t("saveNow")}
            </Button>
          </Box>
        )}
      </Box>
    </Grid>
  );
};

export default CampaignReplyRouting;
