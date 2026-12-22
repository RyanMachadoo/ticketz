import React, { useState, useEffect, useContext } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import CircularProgress from "@material-ui/core/CircularProgress";
import MenuItem from "@material-ui/core/MenuItem";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Checkbox from "@material-ui/core/Checkbox";
import Typography from "@material-ui/core/Typography";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import QueueSelect from "../QueueSelect";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";
import Autocomplete from "@material-ui/lab/Autocomplete";
import { can } from "../../helpers/access";

const useStyles = makeStyles(theme => ({
  // título e botões ficam à vista; só os campos rolam
  form: {
    display: "flex",
    flexDirection: "column",
    flex: "1 1 auto",
    minHeight: 0
  },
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

const UserSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Required"),
  password: Yup.string().min(5, "Too Short!").max(50, "Too Long!"),
  email: Yup.string().email("Invalid email").required("Required")
});

const UserModal = ({ open, onClose, userId }) => {
  const classes = useStyles();

  const initialState = {
    name: "",
    email: "",
    password: "",
    roleId: "",
    whatsappNumber: "",
    isSeller: false,
    isReception: false,
    isSupport: false
  };

  const { user: loggedInUser } = useContext(AuthContext);

  const [user, setUser] = useState(initialState);
  const [selectedQueueIds, setSelectedQueueIds] = useState([]);
  const [roles, setRoles] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [sectorIds, setSectorIds] = useState([]);
  const isAdmin = loggedInUser?.profile === "admin";
  const manages = can(loggedInUser, "users.manage");

  // Perfis e setores (22/12/2026): o gerente só recebe os que pode usar.
  useEffect(() => {
    if (!open || !manages) return;
    Promise.all([api.get("/access/roles"), api.get("/access/sectors")])
      .then(([r, s]) => {
        setRoles(r.data);
        setSectors(s.data);
        if (!userId && !isAdmin && s.data.length === 1) {
          setSectorIds([s.data[0].id]);
        }
      })
      .catch(toastError);
  }, [open, manages, isAdmin, userId]);

  const currentRole = roles.find(x => x.id === user.roleId);
  const roleLocked = !!userId && !!currentRole && !currentRole.canGrant;
  // Gerente: só as filas dos setores dele.
  const queueOptions = isAdmin
    ? null
    : sectors
        .flatMap(s => s.queueIds)
        .concat((loggedInUser?.queues || []).map(q => q.id));

  // Vendedor e Recepção já vêm com a função da loja marcada.
  const chooseRole = (form, id) => {
    form.setFieldValue("roleId", id);
    const key = roles.find(x => x.id === id)?.key;
    if (key === "seller") form.setFieldValue("isSeller", true);
    if (key === "reception") form.setFieldValue("isReception", true);
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      try {
        const { data } = await api.get(`/users/${userId}`);
        setUser(prevState => {
          return {
            ...prevState,
            ...data,
            roleId: data.roleId || "",
            whatsappNumber: data.whatsappNumber || "",
            isSeller: !!data.isSeller,
            isReception: !!data.isReception,
            isSupport: !!data.isSupport
          };
        });
        const userQueueIds = data.queues?.map(queue => queue.id);
        setSelectedQueueIds(userQueueIds);
        setSectorIds(data.sectorIds || []);
      } catch (err) {
        toastError(err);
      }
    };

    fetchUser();
  }, [userId, open]);

  const handleClose = () => {
    onClose();
    setUser(initialState);
    setSelectedQueueIds([]);
    setSectorIds([]);
  };

  const handleSaveUser = async values => {
    // `profile` (admin/usuário) sai do perfil de acesso, no servidor.
    const { profile, ...data } = values;
    const userData = manages
      ? { ...data, queueIds: selectedQueueIds, sectorIds }
      : data;
    try {
      if (userId) {
        await api.put(`/users/${userId}`, userData);
      } else {
        await api.post("/users", userData);
      }
      toast.success(i18n.t("userModal.success"));
      handleClose();
    } catch (err) {
      toastError(err); // mantém a janela aberta para corrigir
    }
  };

  return (
    <div className={classes.root}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        scroll="paper"
      >
        <DialogTitle id="form-dialog-title">
          {userId
            ? `${i18n.t("userModal.title.edit")}`
            : `${i18n.t("userModal.title.add")}`}
        </DialogTitle>
        <Formik
          initialValues={user}
          enableReinitialize={true}
          validationSchema={UserSchema}
          onSubmit={(values, actions) => {
            setTimeout(() => {
              handleSaveUser(values);
              actions.setSubmitting(false);
            }, 400);
          }}
        >
          {({ touched, errors, isSubmitting }) => (
            <Form className={classes.form}>
              <DialogContent dividers>
                <div className={classes.multFieldLine}>
                  <Field
                    as={TextField}
                    label={i18n.t("userModal.form.name")}
                    autoFocus
                    name="name"
                    error={touched.name && Boolean(errors.name)}
                    helperText={touched.name && errors.name}
                    variant="outlined"
                    margin="dense"
                    fullWidth
                  />
                  <Field
                    as={TextField}
                    label={i18n.t("userModal.form.password")}
                    type="password"
                    name="password"
                    error={touched.password && Boolean(errors.password)}
                    helperText={touched.password && errors.password}
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    inputProps={{
                      autoComplete: "off"
                    }}
                  />
                </div>
                <div className={classes.multFieldLine}>
                  <Field
                    as={TextField}
                    label={i18n.t("userModal.form.email")}
                    name="email"
                    error={touched.email && Boolean(errors.email)}
                    helperText={touched.email && errors.email}
                    variant="outlined"
                    margin="dense"
                    fullWidth
                  />
                </div>
                {manages && (
                  <>
                    <Field name="roleId">
                      {({ field, form }) => (
                        <TextField
                          select
                          label={i18n.t("userModal.form.profile")}
                          value={roles.length ? field.value : ""}
                          onChange={e => chooseRole(form, e.target.value)}
                          disabled={roleLocked}
                          helperText={(() => {
                            const s = roles.find(x => x.id === field.value);
                            return s
                              ? i18n.t(`access.scopes.${s.scope}.hint`)
                              : " ";
                          })()}
                          variant="outlined"
                          margin="dense"
                          fullWidth
                          required
                          inputProps={{ "data-testid": "user-role" }}
                        >
                          {roles
                            .filter(x => x.canGrant || x.id === field.value)
                            .map(x => (
                              <MenuItem key={x.id} value={x.id}>
                                {x.name}
                              </MenuItem>
                            ))}
                        </TextField>
                      )}
                    </Field>
                    <Autocomplete
                      multiple
                      disableCloseOnSelect
                      options={sectors}
                      getOptionLabel={o => o.name}
                      getOptionSelected={(o, v) => o.id === v.id}
                      value={sectors.filter(s => sectorIds.includes(s.id))}
                      onChange={(_e, v) => setSectorIds(v.map(s => s.id))}
                      noOptionsText={i18n.t("userModal.form.noSectors")}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={i18n.t("userModal.form.sectors")}
                          helperText={i18n.t("userModal.form.sectorsHint")}
                          variant="outlined"
                          margin="dense"
                          inputProps={{
                            ...params.inputProps,
                            "data-testid": "user-sectors"
                          }}
                        />
                      )}
                    />
                  </>
                )}
                <Field
                  as={TextField}
                  label={i18n.t("userModal.form.whatsappNumber")}
                  name="whatsappNumber"
                  placeholder="5516999999999"
                  helperText={i18n.t("userModal.form.whatsappNumberHint")}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                  inputProps={{ "data-testid": "user-whatsapp" }}
                />
                <Can
                  perform="user-modal:editProfile"
                  yes={() => (
                    <div style={{ marginTop: 4 }}>
                      <Field name="isSeller">
                        {({ field, form }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                color="primary"
                                checked={!!field.value}
                                onChange={e =>
                                  form.setFieldValue(
                                    "isSeller",
                                    e.target.checked
                                  )
                                }
                                inputProps={{ "data-testid": "user-is-seller" }}
                              />
                            }
                            label={i18n.t("userModal.form.isSeller")}
                          />
                        )}
                      </Field>
                      <Field name="isReception">
                        {({ field, form }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                color="primary"
                                checked={!!field.value}
                                onChange={e =>
                                  form.setFieldValue(
                                    "isReception",
                                    e.target.checked
                                  )
                                }
                                inputProps={{
                                  "data-testid": "user-is-reception"
                                }}
                              />
                            }
                            label={i18n.t("userModal.form.isReception")}
                          />
                        )}
                      </Field>
                      <Field name="isSupport">
                        {({ field, form }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                color="primary"
                                checked={!!field.value}
                                onChange={e =>
                                  form.setFieldValue(
                                    "isSupport",
                                    e.target.checked
                                  )
                                }
                                inputProps={{
                                  "data-testid": "user-is-support"
                                }}
                              />
                            }
                            label={i18n.t("userModal.form.isSupport")}
                          />
                        )}
                      </Field>
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        display="block"
                      >
                        {i18n.t("userModal.form.storeHint")}
                      </Typography>
                    </div>
                  )}
                />
                <Can
                  perform="user-modal:editQueues"
                  yes={() => (
                    <QueueSelect
                      selectedQueueIds={selectedQueueIds}
                      onChange={values => setSelectedQueueIds(values)}
                      onlyIds={queueOptions}
                    />
                  )}
                />
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handleClose}
                  color="secondary"
                  disabled={isSubmitting}
                  variant="outlined"
                >
                  {i18n.t("userModal.buttons.cancel")}
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  disabled={isSubmitting}
                  variant="contained"
                  className={classes.btnWrapper}
                >
                  {userId
                    ? `${i18n.t("userModal.buttons.okEdit")}`
                    : `${i18n.t("userModal.buttons.okAdd")}`}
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

export default UserModal;
