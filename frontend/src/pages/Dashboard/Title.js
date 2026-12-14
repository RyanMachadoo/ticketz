import React from "react";
import Typography from "@material-ui/core/Typography";

const Title = props => {
  return (
    <Typography
      component="h2"
      variant="subtitle1"
      gutterBottom
      style={{ fontWeight: 650 }}
    >
      {props.children}
    </Typography>
  );
};

export default Title;
