import React, { useEffect, useRef } from "react";
import clsx from "clsx";
import { makeStyles, alpha } from "@material-ui/core/styles";
import { ButtonBase, Typography } from "@material-ui/core";
import CheckIcon from "@material-ui/icons/Check";
import PriorityHighIcon from "@material-ui/icons/PriorityHigh";
import { STEPS, t } from "./shared";

const DOT = 30;
const useStyles = makeStyles(theme => ({
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    width: 264,
    flex: "none",
    overflowY: "auto",
    [theme.breakpoints.down("sm")]: {
      display: "flex",
      width: "100%",
      overflowX: "auto",
      paddingBottom: theme.spacing(0.5)
    }
  },
  item: {
    position: "relative",
    // a linha que liga os passos
    "&:not(:last-child)::after": {
      content: '""',
      position: "absolute",
      left: 8 + DOT / 2 - 1,
      top: 10 + DOT,
      bottom: -10,
      width: 2,
      backgroundColor: theme.palette.divider
    },
    [theme.breakpoints.down("sm")]: {
      flex: "1 0 auto",
      "&:not(:last-child)::after": {
        left: "50%",
        right: "-50%",
        top: 8 + DOT / 2 - 1,
        bottom: "auto",
        width: "auto",
        height: 2
      }
    }
  },
  done: {
    "&:not(:last-child)::after": { backgroundColor: theme.palette.primary.main }
  },
  button: {
    width: "100%",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    gap: theme.spacing(1.5),
    padding: theme.spacing(1),
    borderRadius: 10,
    textAlign: "left",
    "&:hover": { backgroundColor: theme.palette.action.hover },
    "&.Mui-focusVisible": {
      outline: `2px solid ${theme.palette.primary.main}`
    },
    "&:disabled": { opacity: 0.45 },
    [theme.breakpoints.down("sm")]: {
      flexDirection: "column",
      alignItems: "center",
      gap: 2,
      minWidth: 74,
      padding: theme.spacing(1, 0.5)
    }
  },
  current: {
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.12) }
  },
  dot: {
    position: "relative",
    zIndex: 1,
    width: DOT,
    height: DOT,
    flex: "none",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 700,
    border: `2px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.secondary,
    "& svg": { fontSize: 17 }
  },
  dotDone: {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.primary.main,
    color: "#fff"
  },
  dotCurrent: {
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main
  },
  dotWarn: {
    borderColor: theme.palette.warning.main,
    color: theme.palette.warning.main
  },
  title: {
    fontWeight: 600,
    fontSize: 14,
    lineHeight: 1.3,
    [theme.breakpoints.down("sm")]: { fontSize: 11.5, textAlign: "center" }
  },
  sub: {
    fontSize: 12.5,
    lineHeight: 1.35,
    color: theme.palette.text.secondary,
    overflowWrap: "anywhere",
    [theme.breakpoints.down("sm")]: { display: "none" }
  }
}));

/** status: { passo: { state: "done" | "warn" | "todo", text } } */
const Timeline = ({ current, status, onSelect, disabled }) => {
  const classes = useStyles();
  const list = useRef(null);
  // No celular a linha rola de lado: deixa o passo atual à vista.
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector('[aria-current="step"]');
    if (!el || box.scrollWidth <= box.clientWidth) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    box.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }, [current]);
  return (
    <ol ref={list} className={classes.list} aria-label={t("timeline")}>
      {STEPS.map((step, i) => {
        const s = status[step] || { state: "todo" };
        const active = step === current;
        return (
          <li
            key={step}
            className={clsx(classes.item, s.state === "done" && classes.done)}
          >
            <ButtonBase
              className={clsx(classes.button, active && classes.current)}
              onClick={() => onSelect(step)}
              disabled={disabled && !active}
              aria-current={active ? "step" : undefined}
              data-testid={`step-${step}`}
              data-state={s.state}
            >
              <span
                className={clsx(
                  classes.dot,
                  s.state === "done" && classes.dotDone,
                  s.state === "warn" && classes.dotWarn,
                  active && s.state === "todo" && classes.dotCurrent
                )}
              >
                {s.state === "done" ? (
                  <CheckIcon />
                ) : s.state === "warn" ? (
                  <PriorityHighIcon />
                ) : (
                  i + 1
                )}
              </span>
              <span style={{ minWidth: 0 }}>
                <Typography
                  component="span"
                  display="block"
                  className={classes.title}
                >
                  {t(`steps.${step}`)}
                </Typography>
                {s.text && (
                  <Typography
                    component="span"
                    display="block"
                    className={classes.sub}
                  >
                    {s.text}
                  </Typography>
                )}
              </span>
            </ButtonBase>
          </li>
        );
      })}
    </ol>
  );
};

export default Timeline;
