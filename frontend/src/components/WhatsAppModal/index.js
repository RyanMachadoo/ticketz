import React, { useState, useEffect } from "react";
import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
  DialogActions,
  CircularProgress,
  TextField,
  Switch,
  FormControlLabel,
  FormControl,
  FormGroup,
  Typography,
  Tooltip,
  Paper,
  Grid,
  Checkbox,
  MenuItem
} from "@material-ui/core";

import api from "../../services/api";
import { getBackendURL } from "../../services/config";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import QueueSelect from "../QueueSelect";
import AttendantTemplatesField from "./AttendantTemplatesField";
import HelpOutlineOutlinedIcon from "@material-ui/icons/HelpOutlineOutlined";
import { copyToClipboard } from "../../helpers/copyToClipboard";

import { SelectLanguage } from "../SelectLanguage";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    flexWrap: "wrap"
  },

  multFieldLine: {
    display: "flex",
    "& > *:not(:last-child)": {
      marginRight: theme.spacing(1)
    }
  },

  btnWrapper: {
    position: "relative"
  },

  buttonProgress: {
    color: green[500],
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -12,
    marginLeft: -12
  }
}));

const SessionSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Required")
});

const WhatsAppModal = ({ open, onClose, whatsAppId }) => {
  const classes = useStyles();
  const initialState = {
    name: "",
    greetingMessage: "",
    complationMessage: "",
    outOfHoursMessage: "",
    ratingMessage: "",
    transferMessage: "",
    isDefault: false,
    token: "",
    provider: "beta",
    language: localStorage.getItem("language") || "",
    // Canal da conexão: "whatsapp" (não oficial / Baileys / QR Code)
    // ou "whatsapp_oficial" (API oficial da Meta via EvoHub).
    channel: "whatsapp",
    evohubBaseUrl: "https://api.evohub.ai/meta",
    evohubToken: "",
    evohubPhoneNumberId: "",
    evohubWabaId: "",
    // Agente de IA padrão desta conexão (primeiro contato / sem fila com IA).
    defaultAiAgentId: "",
    // Rodízio de vendedores por conexão: aponta para um agente de IA (fallback).
    rodizioAgentId: "",
    // Roteamento próprio da conexão (fonte preferida).
    sellers: [],
    notifyWhatsappId: "",
    qualityNumber: "",
    defaultQueueId: "",
    // Conexão oficial: templates que os atendentes podem enviar pela conversa.
    attendantTemplates: []
  };
  const [whatsApp, setWhatsApp] = useState(initialState);
  const [selectedQueueIds, setSelectedQueueIds] = useState([]);
  const [agents, setAgents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [allQueues, setAllQueues] = useState([]);

  // Filas da empresa (para o select "Fila padrão").
  useEffect(() => {
    api
      .get("/queue")
      .then(({ data }) => setAllQueues(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchSession = async () => {
      if (!whatsAppId) return;

      try {
        const { data } = await api.get(`whatsapp/${whatsAppId}?session=0`);
        setWhatsApp(prev => ({
          ...prev,
          ...data,
          channel: data.channel || "whatsapp",
          evohubBaseUrl: data.evohubBaseUrl || "https://api.evohub.ai/meta",
          evohubToken: data.evohubToken || "",
          evohubPhoneNumberId: data.evohubPhoneNumberId || "",
          evohubWabaId: data.evohubWabaId || "",
          defaultAiAgentId: data.defaultAiAgentId ?? "",
          rodizioAgentId: data.rodizioAgentId ?? "",
          sellers: Array.isArray(data.sellers)
            ? data.sellers.map(s => ({
                nome: s.nome || "",
                numero: s.numero || "",
                ativo: s.ativo === undefined ? true : !!s.ativo,
                aliases: Array.isArray(s.aliases)
                  ? s.aliases.join(", ")
                  : s.aliases || ""
              }))
            : [],
          notifyWhatsappId: data.notifyWhatsappId ?? "",
          qualityNumber: data.qualityNumber || "",
          defaultQueueId: data.defaultQueueId ?? "",
          attendantTemplates: data.attendantTemplates || []
        }));

        const whatsQueueIds = data.queues?.map(queue => queue.id);
        setSelectedQueueIds(whatsQueueIds);
      } catch (err) {
        toastError(err);
      }
    };
    fetchSession();
  }, [whatsAppId]);

  // Lista de agentes de IA (para o select "Agente do rodízio").
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const { data } = await api.get("/ai-agents");
        setAgents(Array.isArray(data) ? data : data?.records || []);
      } catch (err) {
        // best-effort: sem agentes, o select só mostra "Automático".
      }
    };
    fetchAgents();
  }, []);

  // Lista de conexões (para o select da conexão de aviso — ideal: Baileys).
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const { data } = await api.get("/whatsapp");
        setConnections(Array.isArray(data) ? data : data?.records || []);
      } catch (err) {
        // best-effort
      }
    };
    fetchConnections();
  }, []);

  const handleSaveWhatsApp = async values => {
    const whatsappData = { ...values, queueIds: selectedQueueIds };
    delete whatsappData["queues"];
    delete whatsappData["session"];
    // Normaliza o roteamento (aliases string -> array; "" -> null).
    whatsappData.sellers = (values.sellers || []).map(s => ({
      nome: (s.nome || "").trim(),
      numero: (s.numero || "").replace(/\D/g, ""),
      ativo: s.ativo === undefined ? true : !!s.ativo,
      aliases: (s.aliases || "")
        .split(",")
        .map(a => a.trim())
        .filter(Boolean)
    }));
    whatsappData.notifyWhatsappId =
      values.notifyWhatsappId === "" ? null : Number(values.notifyWhatsappId);
    whatsappData.qualityNumber = (values.qualityNumber || "").replace(/\D/g, "");
    whatsappData.defaultQueueId =
      values.defaultQueueId === "" ? null : Number(values.defaultQueueId);

    try {
      if (whatsAppId) {
        await api.put(`/whatsapp/${whatsAppId}`, whatsappData);
      } else {
        await api.post("/whatsapp", whatsappData);
      }
      toast.success(i18n.t("whatsappModal.success"));
      handleClose();
    } catch (err) {
      toastError(err);
    }
  };

  const handleClose = () => {
    onClose();
    setWhatsApp(initialState);
  };

  return (
    <div className={classes.root}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>
          {whatsAppId
            ? i18n.t("whatsappModal.title.edit")
            : i18n.t("whatsappModal.title.add")}
        </DialogTitle>
        <Formik
          initialValues={whatsApp}
          enableReinitialize={true}
          validationSchema={SessionSchema}
          onSubmit={(values, actions) => {
            setTimeout(() => {
              handleSaveWhatsApp(values);
              actions.setSubmitting(false);
            }, 400);
          }}
        >
          {({ values, touched, errors, isSubmitting, setFieldValue }) => (
            <Form>
              <DialogContent dividers>
                <div className={classes.multFieldLine}>
                  <Grid spacing={2} container>
                    <Grid item>
                      <Field
                        as={TextField}
                        label={i18n.t("whatsappModal.form.name")}
                        autoFocus
                        name="name"
                        error={touched.name && Boolean(errors.name)}
                        helperText={touched.name && errors.name}
                        variant="outlined"
                        margin="dense"
                        className={classes.textField}
                      />
                    </Grid>
                    <Grid style={{ paddingTop: 15 }} item>
                      <FormControlLabel
                        control={
                          <Field
                            as={Switch}
                            color="primary"
                            name="isDefault"
                            checked={values.isDefault}
                          />
                        }
                        label={i18n.t("whatsappModal.form.default")}
                      />
                    </Grid>
                  </Grid>
                </div>
                <div>
                  <Field
                    as={TextField}
                    select
                    label={i18n.t("whatsappModal.form.channel")}
                    name="channel"
                    fullWidth
                    variant="outlined"
                    margin="dense"
                    disabled={!!whatsAppId}
                    helperText={
                      whatsAppId
                        ? i18n.t("whatsappModal.form.channelLockedHelper")
                        : i18n.t("whatsappModal.form.channelHelper")
                    }
                  >
                    <MenuItem value="whatsapp">
                      {i18n.t("whatsappModal.form.channelBaileys")}
                    </MenuItem>
                    <MenuItem value="whatsapp_oficial">
                      {i18n.t("whatsappModal.form.channelOfficial")}
                    </MenuItem>
                  </Field>
                </div>
                {values.channel === "whatsapp_oficial" && (
                  <Paper
                    variant="outlined"
                    style={{
                      padding: 12,
                      marginTop: 8,
                      marginBottom: 4
                    }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      {i18n.t("whatsappModal.form.evohubSection")}
                    </Typography>
                    <div>
                      <Field
                        as={TextField}
                        label={i18n.t("whatsappModal.form.evohubBaseUrl")}
                        name="evohubBaseUrl"
                        fullWidth
                        variant="outlined"
                        margin="dense"
                      />
                    </div>
                    <div>
                      <Field
                        as={TextField}
                        label={i18n.t("whatsappModal.form.evohubToken")}
                        name="evohubToken"
                        type="password"
                        autoComplete="new-password"
                        fullWidth
                        variant="outlined"
                        margin="dense"
                        helperText={i18n.t(
                          "whatsappModal.form.evohubTokenHelper"
                        )}
                      />
                    </div>
                    <div>
                      <Field
                        as={TextField}
                        label={i18n.t(
                          "whatsappModal.form.evohubPhoneNumberId"
                        )}
                        name="evohubPhoneNumberId"
                        fullWidth
                        variant="outlined"
                        margin="dense"
                      />
                    </div>
                    <div>
                      <Field
                        as={TextField}
                        label={i18n.t("whatsappModal.form.evohubWabaId")}
                        name="evohubWabaId"
                        fullWidth
                        variant="outlined"
                        margin="dense"
                      />
                    </div>
                    {whatsAppId && (
                      <div style={{ marginTop: 8 }}>
                        <Typography
                          variant="caption"
                          display="block"
                          gutterBottom
                        >
                          {i18n.t("whatsappModal.form.evohubWebhookLabel")}
                        </Typography>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8
                          }}
                        >
                          <TextField
                            value={`${getBackendURL()}/webhooks/evohub/${whatsAppId}`}
                            fullWidth
                            variant="outlined"
                            margin="dense"
                            InputProps={{ readOnly: true }}
                            onFocus={e => e.target.select()}
                          />
                          <Button
                            size="small"
                            onClick={() => {
                              copyToClipboard(
                                `${getBackendURL()}/webhooks/evohub/${whatsAppId}`
                              );
                              toast.success(
                                i18n.t(
                                  "whatsappModal.form.evohubWebhookCopied"
                                )
                              );
                            }}
                          >
                            {i18n.t("whatsappModal.form.copy")}
                          </Button>
                        </div>
                      </div>
                    )}
                  </Paper>
                )}
                <div>
                  <Field
                    as={TextField}
                    select
                    label={i18n.t("whatsappModal.form.defaultAgent")}
                    name="defaultAiAgentId"
                    fullWidth
                    variant="outlined"
                    margin="dense"
                    helperText={i18n.t("whatsappModal.form.defaultAgentHelper")}
                  >
                    <MenuItem value="">
                      {i18n.t("whatsappModal.form.defaultAgentNone")}
                    </MenuItem>
                    {agents.map(a => (
                      <MenuItem key={a.id} value={a.id}>
                        {a.name}
                      </MenuItem>
                    ))}
                  </Field>
                </div>
                <div>
                  <Field
                    as={TextField}
                    select
                    label={i18n.t("whatsappModal.form.rodizioAgent")}
                    name="rodizioAgentId"
                    fullWidth
                    variant="outlined"
                    margin="dense"
                    helperText={i18n.t("whatsappModal.form.rodizioAgentHelper")}
                  >
                    <MenuItem value="">
                      {i18n.t("whatsappModal.form.rodizioAgentAuto")}
                    </MenuItem>
                    {agents.map(a => (
                      <MenuItem key={a.id} value={a.id}>
                        {a.name}
                      </MenuItem>
                    ))}
                  </Field>
                </div>

                <Paper
                  variant="outlined"
                  style={{ padding: 12, marginTop: 8, marginBottom: 8 }}
                >
                  <Typography variant="subtitle2" gutterBottom>
                    {i18n.t("whatsappModal.form.routingTitle")}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    style={{ display: "block", marginBottom: 8 }}
                  >
                    {i18n.t("whatsappModal.form.routingHint")}
                  </Typography>

                  {(values.sellers || []).map((s, idx) => (
                    <Grid
                      container
                      spacing={1}
                      alignItems="center"
                      key={idx}
                      style={{ marginBottom: 2 }}
                    >
                      <Grid item xs={12} sm={4}>
                        <TextField
                          label={i18n.t("whatsappModal.form.sellerName")}
                          value={s.nome || ""}
                          onChange={e =>
                            setFieldValue(`sellers.${idx}.nome`, e.target.value)
                          }
                          fullWidth
                          variant="outlined"
                          margin="dense"
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          label={i18n.t("whatsappModal.form.sellerNumber")}
                          value={s.numero || ""}
                          onChange={e =>
                            setFieldValue(`sellers.${idx}.numero`, e.target.value)
                          }
                          fullWidth
                          variant="outlined"
                          margin="dense"
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          label={i18n.t("whatsappModal.form.sellerAliases")}
                          value={s.aliases || ""}
                          onChange={e =>
                            setFieldValue(`sellers.${idx}.aliases`, e.target.value)
                          }
                          fullWidth
                          variant="outlined"
                          margin="dense"
                        />
                      </Grid>
                      <Grid item xs={6} sm={1}>
                        <FormControlLabel
                          control={
                            <Switch
                              size="small"
                              checked={s.ativo !== false}
                              onChange={e =>
                                setFieldValue(
                                  `sellers.${idx}.ativo`,
                                  e.target.checked
                                )
                              }
                            />
                          }
                          label=""
                        />
                      </Grid>
                      <Grid item xs={6} sm={1}>
                        <Button
                          size="small"
                          color="secondary"
                          onClick={() =>
                            setFieldValue(
                              "sellers",
                              (values.sellers || []).filter((_, i) => i !== idx)
                            )
                          }
                        >
                          {i18n.t("whatsappModal.form.sellerRemove")}
                        </Button>
                      </Grid>
                    </Grid>
                  ))}
                  <Button
                    size="small"
                    onClick={() =>
                      setFieldValue("sellers", [
                        ...(values.sellers || []),
                        { nome: "", numero: "", aliases: "", ativo: true }
                      ])
                    }
                  >
                    {i18n.t("whatsappModal.form.sellerAdd")}
                  </Button>

                  <div style={{ marginTop: 8 }}>
                    <Field
                      as={TextField}
                      select
                      label={i18n.t("whatsappModal.form.notifyConnection")}
                      name="notifyWhatsappId"
                      fullWidth
                      variant="outlined"
                      margin="dense"
                      helperText={i18n.t(
                        "whatsappModal.form.notifyConnectionHelper"
                      )}
                    >
                      <MenuItem value="">
                        {i18n.t("whatsappModal.form.notifyConnectionDefault")}
                      </MenuItem>
                      {connections.map(c => (
                        <MenuItem key={c.id} value={c.id}>
                          {c.name} (
                          {c.channel === "whatsapp_oficial"
                            ? "oficial"
                            : "baileys"}
                          )
                        </MenuItem>
                      ))}
                    </Field>
                  </div>
                  <div>
                    <Field
                      as={TextField}
                      label={i18n.t("whatsappModal.form.qualityNumber")}
                      name="qualityNumber"
                      fullWidth
                      variant="outlined"
                      margin="dense"
                      helperText={i18n.t("whatsappModal.form.qualityNumberHelper")}
                    />
                  </div>
                </Paper>

                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.greetingMessage")}
                    type="greetingMessage"
                    multiline
                    rows={4}
                    fullWidth
                    name="greetingMessage"
                    spellCheck={true}
                    error={
                      touched.greetingMessage && Boolean(errors.greetingMessage)
                    }
                    helperText={
                      touched.greetingMessage && errors.greetingMessage
                    }
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <div>
                  <Typography style={{ fontSize: "11px" }}>
                    {`Variaveis: ( {{ms}}=> Turno, 
                  {{name}}=> Nome do contato, 
                  {{protocol}}=> protocolo, {{hora}}=> hora )`}
                  </Typography>
                </div>
                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.complationMessage")}
                    type="complationMessage"
                    multiline
                    rows={4}
                    fullWidth
                    name="complationMessage"
                    spellCheck={true}
                    error={
                      touched.complationMessage &&
                      Boolean(errors.complationMessage)
                    }
                    helperText={
                      touched.complationMessage && errors.complationMessage
                    }
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.transferMessage")}
                    type="transferMessage"
                    multiline
                    rows={4}
                    fullWidth
                    name="transferMessage"
                    spellCheck={true}
                    error={
                      touched.transferMessage && Boolean(errors.transferMessage)
                    }
                    helperText={
                      touched.transferMessage && errors.transferMessage
                    }
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.outOfHoursMessage")}
                    type="outOfHoursMessage"
                    multiline
                    rows={4}
                    fullWidth
                    name="outOfHoursMessage"
                    spellCheck={true}
                    error={
                      touched.outOfHoursMessage &&
                      Boolean(errors.outOfHoursMessage)
                    }
                    helperText={
                      touched.outOfHoursMessage && errors.outOfHoursMessage
                    }
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.ratingMessage")}
                    type="ratingMessage"
                    multiline
                    rows={4}
                    fullWidth
                    name="ratingMessage"
                    spellCheck={true}
                    error={
                      touched.ratingMessage && Boolean(errors.ratingMessage)
                    }
                    helperText={touched.ratingMessage && errors.ratingMessage}
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <div>
                  <Field
                    as={TextField}
                    label={i18n.t("queueModal.form.token")}
                    type="token"
                    fullWidth
                    name="token"
                    variant="outlined"
                    margin="dense"
                  />
                </div>
                <QueueSelect
                  selectedQueueIds={selectedQueueIds}
                  onChange={selectedIds => setSelectedQueueIds(selectedIds)}
                />
                <div>
                  <Field
                    as={TextField}
                    select
                    label={i18n.t("whatsappModal.form.defaultQueue")}
                    name="defaultQueueId"
                    fullWidth
                    variant="outlined"
                    margin="dense"
                    inputProps={{ "data-testid": "default-queue" }}
                    helperText={
                      values.channel !== "whatsapp_oficial" &&
                      selectedQueueIds.length > 0
                        ? i18n.t("whatsappModal.form.defaultQueueMenuHelper")
                        : i18n.t("whatsappModal.form.defaultQueueHelper")
                    }
                  >
                    <MenuItem value="">
                      {i18n.t("whatsappModal.form.defaultQueueNone")}
                    </MenuItem>
                    {allQueues.map(q => (
                      <MenuItem key={q.id} value={q.id}>
                        {q.name}
                      </MenuItem>
                    ))}
                  </Field>
                </div>
                {whatsAppId && values.channel === "whatsapp_oficial" && (
                  <AttendantTemplatesField
                    whatsAppId={whatsAppId}
                    value={values.attendantTemplates}
                    onChange={v => setFieldValue("attendantTemplates", v)}
                  />
                )}
                <div>
                  <Field
                    as={SelectLanguage}
                    name="language"
                    fullWidth
                    variant="outlined"
                    margin="dense"
                  />
                </div>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handleClose}
                  color="secondary"
                  disabled={isSubmitting}
                  variant="outlined"
                >
                  {i18n.t("whatsappModal.buttons.cancel")}
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  disabled={isSubmitting}
                  variant="contained"
                  className={classes.btnWrapper}
                >
                  {whatsAppId
                    ? i18n.t("whatsappModal.buttons.okEdit")
                    : i18n.t("whatsappModal.buttons.okAdd")}
                  {isSubmitting && (
                    <CircularProgress
                      size={24}
                      className={classes.buttonProgress}
                    />
                  )}
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </div>
  );
};

export default React.memo(WhatsAppModal);
