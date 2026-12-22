import React, { useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import { DeleteOutline, Edit } from "@material-ui/icons";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";

const useStyles = makeStyles(theme => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  hint: { marginBottom: theme.spacing(2) },
  stat: { marginRight: 6 }
}));

const Flows = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const isAdmin = can(user, "flows.manage");

  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [toDelete, setToDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/flows");
      setFlows(data);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    try {
      const { data } = await api.post("/flows", form);
      setCreating(false);
      history.push(`/flows/${data.id}`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleActive = async (flow, active) => {
    try {
      await api.post(`/flows/${flow.id}/active`, { active });
      toast.success(
        i18n.t(active ? "flows.toasts.activated" : "flows.toasts.paused")
      );
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/flows/${toDelete.id}`);
      toast.success(i18n.t("flows.toasts.deleted"));
      setToDelete(null);
      load();
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          toDelete ? `${i18n.t("flows.confirmDelete")} "${toDelete.name}"?` : ""
        }
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
      >
        {i18n.t("flows.confirmDeleteText")}
      </ConfirmationModal>

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{i18n.t("flows.new")}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label={i18n.t("flows.fields.name")}
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            label={i18n.t("flows.fields.description")}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
            minRows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>
            {i18n.t("flows.buttons.cancel")}
          </Button>
          <Button
            color="primary"
            variant="contained"
            disabled={!form.name.trim()}
            onClick={handleCreate}
          >
            {i18n.t("flows.buttons.create")}
          </Button>
        </DialogActions>
      </Dialog>

      <MainHeader>
        <Title>{i18n.t("flows.title")}</Title>
        <MainHeaderButtonsWrapper>
          {isAdmin && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                setForm({ name: "", description: "" });
                setCreating(true);
              }}
            >
              {i18n.t("flows.new")}
            </Button>
          )}
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <Paper className={classes.mainPaper} variant="outlined">
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("flows.hint")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{i18n.t("flows.fields.name")}</TableCell>
              <TableCell>{i18n.t("flows.fields.trigger")}</TableCell>
              <TableCell>{i18n.t("flows.fields.version")}</TableCell>
              <TableCell>{i18n.t("flows.fields.runs")}</TableCell>
              <TableCell align="center">
                {i18n.t("flows.fields.active")}
              </TableCell>
              <TableCell align="center">
                {i18n.t("flows.fields.actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRowSkeleton columns={6} />
            ) : (
              flows.map(flow => (
                <TableRow key={flow.id} hover>
                  <TableCell
                    style={{ cursor: "pointer" }}
                    onClick={() => history.push(`/flows/${flow.id}`)}
                  >
                    <Typography variant="body2" style={{ fontWeight: 600 }}>
                      {flow.name}
                    </Typography>
                    {flow.description && (
                      <Typography variant="caption" color="textSecondary">
                        {flow.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {flow.triggerType
                      ? i18n.t(`flows.nodes.trigger_${flow.triggerType}.title`)
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {flow.publishedVersion ? (
                      `v${flow.publishedVersion.version}`
                    ) : (
                      <Chip
                        size="small"
                        label={i18n.t("flows.status.neverPublished")}
                      />
                    )}
                    {flow.publishedVersion && flow.hasDraftChanges && (
                      <Chip
                        size="small"
                        style={{ marginLeft: 6 }}
                        label={i18n.t("flows.status.draftChanges")}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Tooltip title={i18n.t("flows.runs.inProgress")}>
                      <Chip
                        size="small"
                        className={classes.stat}
                        label={`▶ ${(flow.stats?.running || 0) + (flow.stats?.waiting || 0)}`}
                      />
                    </Tooltip>
                    <Tooltip title={i18n.t("flows.runs.status.completed")}>
                      <Chip
                        size="small"
                        className={classes.stat}
                        style={{ background: "#E8F5E9" }}
                        label={`✓ ${flow.stats?.completed || 0}`}
                      />
                    </Tooltip>
                    <Tooltip title={i18n.t("flows.runs.status.failed")}>
                      <Chip
                        size="small"
                        className={classes.stat}
                        style={{ background: "#FFEBEE" }}
                        label={`✕ ${flow.stats?.failed || 0}`}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip
                      title={
                        !flow.publishedVersionId
                          ? i18n.t("flows.publishFirst")
                          : ""
                      }
                    >
                      <span>
                        <Switch
                          color="primary"
                          checked={!!flow.isActive}
                          disabled={!isAdmin || !flow.publishedVersionId}
                          onChange={e => handleActive(flow, e.target.checked)}
                        />
                      </span>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => history.push(`/flows/${flow.id}`)}
                    >
                      <Edit />
                    </IconButton>
                    {isAdmin && (
                      <Tooltip
                        title={
                          flow.isActive ? i18n.t("flows.pauseToDelete") : ""
                        }
                      >
                        <span>
                          <IconButton
                            size="small"
                            disabled={flow.isActive}
                            onClick={() => setToDelete(flow)}
                          >
                            <DeleteOutline />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </MainContainer>
  );
};

export default Flows;
