/**
 * Estilos globais do celular (22/12/2026). Entram no MuiCssBaseline do tema e
 * só valem abaixo de 600px: no computador nada muda.
 */
export const PHONE = "@media (max-width:599.95px)";

const FULL_DIALOG =
  ".MuiDialog-paperFullWidth:not(.MuiDialog-paperWidthXs), .MuiDialog-paperWidthMd, .MuiDialog-paperWidthLg, .MuiDialog-paperWidthXl";

// Desdobra seletores com "&" e soma "body" na frente: o CssBaseline é o
// primeiro estilo da página, então precisa de um pouco mais de peso para valer
// sobre o padrão dos componentes.
const flatten = rules => {
  const out = {};
  const add = (selectors, props) => {
    const own = {};
    Object.entries(props).forEach(([key, value]) => {
      if (value && typeof value === "object") {
        add(
          key
            .split(",")
            .flatMap(k => selectors.map(s => k.trim().replace("&", s))),
          value
        );
      } else own[key] = value;
    });
    if (Object.keys(own).length) out[selectors.join(", ")] = own;
  };
  Object.entries(rules).forEach(([key, props]) =>
    add(
      key.split(",").map(k => `body ${k.trim()}`),
      props
    )
  );
  return out;
};

const rules = n => ({
  // Menos de 16px faz o iPhone dar zoom na tela ao tocar num campo.
  ".MuiInputBase-input, input, textarea, select": { fontSize: "16px" },

  // ---- janelas: formulários em tela cheia, avisos curtos continuam caixas
  ".MuiDialog-paper": { margin: "16px", maxWidth: "calc(100% - 32px)" },
  ".MuiDialog-paperFullWidth": { width: "calc(100% - 32px)" },
  [FULL_DIALOG]: {
    width: "100% !important",
    maxWidth: "100% !important",
    height: "100%",
    maxHeight: "none !important",
    margin: "0 !important",
    border: "0 !important",
    borderRadius: "0 !important"
  },
  // Com <form> no meio, os botões do rodapé ficam sempre à vista.
  ".MuiDialog-paperFullWidth > form": {
    display: "flex",
    flexDirection: "column",
    flex: "1 1 auto",
    minHeight: 0
  },
  ".MuiDialogTitle-root": { padding: "14px 16px 10px" },
  ".MuiDialogContent-root": { padding: "12px 16px" },
  ".MuiDialogActions-root": { padding: "10px 16px 12px", flexWrap: "wrap" },

  // ---- rótulo comprido corta com "…" em vez de passar por cima do vizinho
  ".MuiInputLabel-formControl": {
    maxWidth: "100%",
    overflowX: "clip",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  ".MuiInputLabel-formControl.MuiInputLabel-shrink": { maxWidth: "133%" },
  ".MuiInputLabel-outlined": { maxWidth: "calc(100% - 28px)" },
  ".MuiInputLabel-outlined.MuiInputLabel-shrink": {
    maxWidth: "calc(133% - 28px)"
  },

  // ---- tabelas em cartões (components/MobileTables marca as células)
  "table[data-cards]": {
    display: "block",
    minWidth: "0 !important",
    "& > thead": { display: "none" },
    "& > tbody, & > tfoot": { display: "block" },
    "& > tbody > tr": {
      display: "block",
      position: "relative",
      margin: "0 0 10px",
      padding: "6px 12px",
      border: `1px solid ${n.border}`,
      borderRadius: 12,
      backgroundColor: n.paper
    },
    // Cada célula: título da coluna à esquerda, conteúdo à direita dele.
    "& > tbody > tr > td, & > tbody > tr > th": {
      display: "block",
      position: "relative",
      width: "auto !important",
      minWidth: "0 !important",
      maxWidth: "none !important",
      minHeight: 30,
      padding: "5px 0 5px 38%",
      border: 0,
      textAlign: "left",
      whiteSpace: "normal",
      overflowWrap: "anywhere"
    },
    "& > tbody > tr > td::before, & > tbody > tr > th::before": {
      content: "attr(data-label)",
      position: "absolute",
      left: 0,
      top: 7,
      width: "36%",
      fontSize: 12,
      fontWeight: 600,
      lineHeight: 1.15,
      color: n.textSecondary
    },
    "& > tbody > tr > td > div:not(.MuiAvatar-root)": {
      justifyContent: "flex-start"
    },
    '& > tbody > tr > [data-label=""]': { paddingLeft: 0 },
    '& > tbody > tr > [data-label=""]::before': { display: "none" },
    '& > tbody > tr > [data-cell="actions"]': {
      paddingLeft: 0,
      paddingRight: 0,
      paddingBottom: 2,
      textAlign: "right"
    },
    '& > tbody > tr > [data-cell="actions"]::before': { display: "none" },
    // Foto do contato: no canto do cartão, sem gastar uma linha.
    '& > tbody > tr > [data-cell="avatar"]': {
      position: "absolute",
      top: 8,
      right: 10,
      padding: 0,
      zIndex: 1
    },
    '& > tbody > tr > [data-cell="avatar"] + td': { paddingRight: 48 },
    '& > tbody > tr > [data-cell="empty"]': { display: "none" }
  }
});

const mobileStyles = n => flatten(rules(n));

export default mobileStyles;
