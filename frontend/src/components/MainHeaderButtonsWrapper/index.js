import React from "react";

import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles(theme => ({
  MainHeaderButtonsWrapper: {
    flex: "none",
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    "& > *": {
      margin: 0
    },
    // Celular: os botões descem para a própria linha e dividem a largura.
    [theme.breakpoints.down("xs")]: {
      flex: "1 1 100%",
      marginLeft: 0,
      minWidth: 0,
      "& > *": { flex: "1 1 auto", minWidth: 0 },
      "& > .MuiIconButton-root": { flex: "none" },
      "& > .MuiTextField-root": { flexBasis: "100%" }
    }
  }
}));

const MainHeaderButtonsWrapper = ({ children }) => {
  const classes = useStyles();

  return <div className={classes.MainHeaderButtonsWrapper}>{children}</div>;
};

export default MainHeaderButtonsWrapper;
