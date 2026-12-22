import React, { useLayoutEffect, useRef } from "react";
import { Button, IconButton, TextField, Typography } from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import { t } from "./shared";

/**
 * Lista de frases editáveis: uma por linha, Enter cria a próxima.
 */
const ListField = ({
  title,
  hint,
  items,
  onChange,
  placeholder,
  addLabel,
  testid
}) => {
  const box = useRef(null);
  const focus = useRef(null);
  // Foca a linha nova antes da próxima tecla, para não perder letras.
  useLayoutEffect(() => {
    if (focus.current === null) return;
    box.current
      ?.querySelectorAll("textarea:not([aria-hidden])")
      [focus.current]?.focus();
    focus.current = null;
  });
  const set = (i, v) => onChange(items.map((x, k) => (k === i ? v : x)));
  const add = at => {
    const next = [...items];
    next.splice(at, 0, "");
    onChange(next);
    focus.current = at;
  };

  return (
    <div ref={box} style={{ marginBottom: 20 }} data-testid={testid}>
      {title && (
        <Typography style={{ fontWeight: 600 }} gutterBottom={!hint}>
          {title}
        </Typography>
      )}
      {hint && (
        <Typography variant="body2" color="textSecondary" gutterBottom>
          {hint}
        </Typography>
      )}
      {items.map((x, i) => (
        <div
          // a posição identifica a linha: o texto muda a cada tecla
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            marginTop: 6
          }}
        >
          <TextField
            value={x}
            onChange={e => set(i, e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (x.trim()) add(i + 1);
              }
            }}
            placeholder={placeholder}
            variant="outlined"
            size="small"
            fullWidth
            multiline
            inputProps={{ "aria-label": title || placeholder }}
          />
          <IconButton
            size="small"
            onClick={() => onChange(items.filter((_, k) => k !== i))}
            aria-label={t("remove")}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </div>
      ))}
      <Button
        size="small"
        color="primary"
        startIcon={<AddIcon />}
        onClick={() => add(items.length)}
        style={{ marginTop: 6 }}
        data-testid={testid && `${testid}-add`}
      >
        {addLabel || t("add")}
      </Button>
    </div>
  );
};

export default ListField;
