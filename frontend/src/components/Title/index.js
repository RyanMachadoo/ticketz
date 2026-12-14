import React from "react";
import Typography from "@material-ui/core/Typography";
import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles(theme => ({
  title: {
    fontSize: "1.375rem",
    fontWeight: 700,
    letterSpacing: "-0.015em",
    color: theme.palette.text.primary,
    margin: 0,
    lineHeight: 1.3
  }
}));

export default function Title(props) {
  const classes = useStyles();
  return (
    <Typography variant="h5" component="h1" className={classes.title}>
      {props.children}
    </Typography>
  );
}
