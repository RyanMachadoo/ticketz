import React, { useState } from "react";
import clsx from "clsx";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Button,
  ButtonBase,
  Collapse,
  IconButton,
  Paper,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import ListField from "./ListField";
import { t } from "./shared";

const useStyles = makeStyles(theme => ({
  stage: {
    position: "relative",
    paddingLeft: 44,
    paddingBottom: theme.spacing(1.5),
    "&::before": {
      content: '""',
      position: "absolute",
      left: 14,
      top: 14,
      bottom: -14,
      width: 2,
      backgroundColor: theme.palette.divider
    },
    "&:last-child::before": { display: "none" }
  },
  dot: {
    position: "absolute",
    left: 0,
    top: 10,
    width: 30,
    height: 30,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 700,
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.background.paper,
    border: `2px solid ${theme.palette.primary.main}`
  },
  card: { overflow: "hidden" },
  dragging: { opacity: 0.45 },
  over: {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.05)
  },
  head: { display: "flex", alignItems: "center", paddingRight: 4 },
  handle: {
    display: "flex",
    padding: theme.spacing(1, 0.25, 1, 0.75),
    color: theme.palette.text.secondary,
    cursor: "grab",
    [theme.breakpoints.down("sm")]: { display: "none" }
  },
  open: {
    flex: 1,
    minWidth: 0,
    display: "block",
    textAlign: "left",
    padding: theme.spacing(1.25, 1),
    borderRadius: 6,
    "&.Mui-focusVisible": {
      outline: `2px solid ${theme.palette.primary.main}`
    }
  },
  title: { fontWeight: 600, overflowWrap: "anywhere" },
  body: { padding: theme.spacing(0, 2, 2) },
  chevron: { transition: "transform .2s" }
}));

const uid = () => Math.random().toString(16).slice(2, 10);

/** Roteiro da conversa: etapas que se arrastam, abrem e editam. */
const StageTimeline = ({ stages, onChange }) => {
  const classes = useStyles();
  const [open, setOpen] = useState(null);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);

  const patch = (id, data) =>
    onChange(stages.map(s => (s.id === id ? { ...s, ...data } : s)));
  const move = (from, to) => {
    if (from === to || to < 0 || to >= stages.length) return;
    const next = [...stages];
    const [s] = next.splice(from, 1);
    next.splice(to, 0, s);
    onChange(next);
  };
  const add = at => {
    const s = { id: uid(), title: "", goal: "", ask: [], how: "", next: "" };
    const next = [...stages];
    next.splice(at, 0, s);
    onChange(next);
    setOpen(s.id);
  };

  const field = (s, key, extra = {}) => (
    <TextField
      label={t(`stage.${key}`)}
      placeholder={t(`stage.${key}Example`)}
      value={s[key]}
      onChange={e => patch(s.id, { [key]: e.target.value })}
      variant="outlined"
      margin="dense"
      fullWidth
      InputLabelProps={{ shrink: true }}
      inputProps={{ "data-testid": `stage-${key}` }}
      {...extra}
    />
  );

  return (
    <div data-testid="stage-timeline">
      {stages.map((s, i) => (
        <div
          key={s.id}
          className={classes.stage}
          data-testid={`stage-${i}`}
          onDragOver={e => {
            if (drag === null) return;
            e.preventDefault();
            setOver(i);
          }}
          onDrop={e => {
            e.preventDefault();
            if (drag !== null) move(drag, i);
            setDrag(null);
            setOver(null);
          }}
        >
          <span className={classes.dot}>{i + 1}</span>
          <Paper
            variant="outlined"
            className={clsx(
              classes.card,
              drag === i && classes.dragging,
              over === i && drag !== i && drag !== null && classes.over
            )}
          >
            <div className={classes.head}>
              <span
                className={classes.handle}
                draggable
                onDragStart={e => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", s.id);
                  setDrag(i);
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOver(null);
                }}
                title={t("stage.drag")}
                data-testid={`stage-handle-${i}`}
              >
                <DragIndicatorIcon fontSize="small" />
              </span>
              <ButtonBase
                className={classes.open}
                onClick={() => setOpen(open === s.id ? null : s.id)}
                aria-expanded={open === s.id}
                data-testid={`stage-open-${i}`}
              >
                <Typography className={classes.title}>
                  {s.title || t("stage.untitled")}
                </Typography>
                {open !== s.id && (
                  <Typography variant="body2" color="textSecondary">
                    {s.goal}
                    {s.ask.length > 0 &&
                      `${s.goal ? " · " : ""}${t("stage.asks", { list: s.ask.join(", ") })}`}
                  </Typography>
                )}
              </ButtonBase>
              <Tooltip title={t("stage.up")}>
                <span>
                  <IconButton
                    size="small"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                    aria-label={t("stage.up")}
                    data-testid={`stage-up-${i}`}
                  >
                    <ArrowUpwardIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={t("stage.down")}>
                <span>
                  <IconButton
                    size="small"
                    disabled={i === stages.length - 1}
                    onClick={() => move(i, i + 1)}
                    aria-label={t("stage.down")}
                  >
                    <ArrowDownwardIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <ExpandMoreIcon
                className={classes.chevron}
                style={{ transform: open === s.id ? "rotate(180deg)" : "none" }}
                color="action"
              />
            </div>
            <Collapse in={open === s.id} unmountOnExit>
              <div className={classes.body}>
                {field(s, "title")}
                {field(s, "goal", { multiline: true })}
                <div style={{ marginTop: 12 }}>
                  <ListField
                    title={t("stage.ask")}
                    hint={t("stage.askHint")}
                    items={s.ask}
                    onChange={ask => patch(s.id, { ask })}
                    placeholder={t("stage.askExample")}
                    testid="stage-ask"
                  />
                </div>
                {field(s, "how", { multiline: true, minRows: 2 })}
                {field(s, "next", { multiline: true })}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    marginTop: 8
                  }}
                >
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => add(i + 1)}
                  >
                    {t("stage.addBelow")}
                  </Button>
                  <Button
                    size="small"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() => {
                      onChange(stages.filter(x => x.id !== s.id));
                      setOpen(null);
                    }}
                    data-testid={`stage-remove-${i}`}
                  >
                    {t("stage.remove")}
                  </Button>
                </div>
              </div>
            </Collapse>
          </Paper>
        </div>
      ))}
      <div style={{ paddingLeft: 44 }}>
        <Button
          color="primary"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => add(stages.length)}
          disabled={stages.length >= 12}
          data-testid="stage-add"
        >
          {t("stage.add")}
        </Button>
      </div>
    </div>
  );
};

export default StageTimeline;
