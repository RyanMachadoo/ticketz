import React, { useRef } from "react";
import {
  Box,
  Button,
  Grid,
  IconButton,
  TextField,
  Typography
} from "@material-ui/core";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import { i18n } from "../../translate/i18n";

const t = (k, vars) => {
  let s = i18n.t(`campaigns.dialog.carousel.${k}`);
  Object.entries(vars || {}).forEach(([key, v]) => {
    s = s.replace(`{${key}}`, v);
  });
  return s;
};

const up = v => String(v || "").toUpperCase();
const placeholderCount = text => {
  const nums = (String(text || "").match(/{{\s*(\d+)\s*}}/g) || []).map(m =>
    Number(m.replace(/\D/g, ""))
  );
  return nums.length ? Math.max(...nums) : 0;
};

/** Cartões do carrossel na definição do template (vazio se não for carrossel). */
export const carouselCardsOf = tmpl => {
  const comps = Array.isArray(tmpl?.components) ? tmpl.components : [];
  const carousel = comps.find(c => up(c?.type) === "CAROUSEL");
  return Array.isArray(carousel?.cards) ? carousel.cards : [];
};

/** O que cada cartão pede: formato da mídia, variáveis do texto e dos links. */
export const cardInfo = card => {
  const comps = Array.isArray(card?.components) ? card.components : [];
  const header = comps.find(c => up(c?.type) === "HEADER");
  const body = comps.find(c => up(c?.type) === "BODY");
  const block = comps.find(c => up(c?.type) === "BUTTONS");
  const buttons = Array.isArray(block?.buttons) ? block.buttons : [];
  return {
    format: up(header?.format) === "VIDEO" ? "VIDEO" : "IMAGE",
    bodyText: String(body?.text || ""),
    bodyVars: placeholderCount(body?.text),
    urlButtons: buttons
      .map((b, index) => ({ ...b, index }))
      .filter(b => up(b.type) === "URL" && placeholderCount(b.url) > 0),
    quickReplies: buttons
      .filter(b => up(b?.type) === "QUICK_REPLY" && b?.text)
      .map(b => String(b.text))
  };
};

/** Estrutura de templateCards para o template escolhido (mantém o que já havia). */
export const cardsSkeleton = (tmpl, prev) => {
  const old = Array.isArray(prev) ? prev : [];
  return carouselCardsOf(tmpl).map((card, i) => {
    const info = cardInfo(card);
    const o = old[i] || {};
    const buttonParams = {};
    info.urlButtons.forEach(b => {
      buttonParams[String(b.index)] = (o.buttonParams || {})[b.index] ?? "";
    });
    return {
      mediaPath: o.mediaPath || null,
      mediaName: o.mediaName || null,
      bodyParams: Array.from(
        { length: info.bodyVars },
        (_, k) => (o.bodyParams || [])[k] ?? ""
      ),
      buttonParams
    };
  });
};

/**
 * O que falta para salvar: mídia de cada cartão e variáveis preenchidas.
 * Devolve a mensagem do primeiro problema ou null.
 */
export const carouselProblem = (tmplCards, values, cardFiles) => {
  const cards = Array.isArray(values.templateCards) ? values.templateCards : [];
  for (let i = 0; i < tmplCards.length; i += 1) {
    const info = cardInfo(tmplCards[i]);
    const card = cards[i] || {};
    if (!cardFiles[i] && !card.mediaPath) {
      return t("missingMedia", { n: i + 1 });
    }
    const params = card.bodyParams || [];
    for (let k = 0; k < info.bodyVars; k += 1) {
      if (!String(params[k] ?? "").trim()) {
        return t("missingVar", { n: i + 1 });
      }
    }
    for (const b of info.urlButtons) {
      if (!String((card.buttonParams || {})[b.index] ?? "").trim()) {
        return t("missingVar", { n: i + 1 });
      }
    }
  }
  return null;
};

const CardBlock = ({
  index,
  tplCard,
  card,
  file,
  disabled,
  onPickFile,
  onRemoveMedia,
  setFieldValue
}) => {
  const inputRef = useRef(null);
  const info = cardInfo(tplCard);
  const accept = info.format === "VIDEO" ? "video/*" : "image/*";
  const fileName = file ? file.name : card.mediaName;

  return (
    <Box
      border="1px solid rgba(0,0,0,0.15)"
      borderRadius={8}
      p={1.5}
      mt={1}
      data-testid={`carousel-card-${index}`}
    >
      <Typography variant="subtitle2">
        {t("card", { n: index + 1 })} ·{" "}
        {info.format === "VIDEO" ? t("video") : t("image")}
      </Typography>
      {info.bodyText && (
        <Typography
          variant="caption"
          color="textSecondary"
          display="block"
          style={{ whiteSpace: "pre-wrap" }}
        >
          {info.bodyText}
        </Typography>
      )}
      <input
        type="file"
        accept={accept}
        ref={inputRef}
        style={{ display: "none" }}
        data-testid={`carousel-file-${index}`}
        onChange={e => {
          const f = e.target.files && e.target.files[0];
          if (f) onPickFile(index, f);
          e.target.value = null;
        }}
      />
      <Box display="flex" alignItems="center" mt={0.5}>
        {fileName ? (
          <>
            <Button
              startIcon={<AttachFileIcon />}
              size="small"
              data-testid={`carousel-media-name-${index}`}
            >
              {fileName}
            </Button>
            {!disabled && (
              <IconButton
                size="small"
                color="secondary"
                onClick={() => onRemoveMedia(index)}
                data-testid={`carousel-remove-${index}`}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            )}
          </>
        ) : (
          !disabled && (
            <Button
              size="small"
              color="primary"
              variant="outlined"
              onClick={() => inputRef.current && inputRef.current.click()}
              data-testid={`carousel-attach-${index}`}
            >
              {info.format === "VIDEO" ? t("attachVideo") : t("attachImage")}
            </Button>
          )
        )}
        {!fileName && disabled && (
          <Typography variant="caption" color="error">
            {t("noMedia")}
          </Typography>
        )}
      </Box>
      {(info.bodyVars > 0 || info.urlButtons.length > 0) && (
        <Grid container spacing={1}>
          {Array.from({ length: info.bodyVars }, (_, k) => (
            <Grid xs={12} md={6} item key={`cv-${index}-${k}`}>
              <TextField
                label={`${t("textVar")} {{${k + 1}}}`}
                value={(card.bodyParams || [])[k] ?? ""}
                onChange={e =>
                  setFieldValue(
                    `templateCards[${index}].bodyParams[${k}]`,
                    e.target.value
                  )
                }
                variant="outlined"
                margin="dense"
                fullWidth
                disabled={disabled}
                inputProps={{ "data-testid": `carousel-var-${index}-${k}` }}
              />
            </Grid>
          ))}
          {info.urlButtons.map(b => (
            <Grid xs={12} md={6} item key={`cu-${index}-${b.index}`}>
              <TextField
                label={t("linkVar", { button: b.text || "" })}
                helperText={b.url}
                value={(card.buttonParams || {})[b.index] ?? ""}
                onChange={e =>
                  setFieldValue(
                    `templateCards[${index}].buttonParams.${b.index}`,
                    e.target.value
                  )
                }
                variant="outlined"
                margin="dense"
                fullWidth
                disabled={disabled}
                inputProps={{
                  "data-testid": `carousel-url-${index}-${b.index}`
                }}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

/** Bloco "Cartões do carrossel" dentro da seção de template oficial. */
const CarouselCards = ({
  tplCards,
  values,
  setFieldValue,
  disabled,
  cardFiles,
  onPickFile,
  onRemoveMedia
}) => {
  const cards = Array.isArray(values.templateCards) ? values.templateCards : [];
  return (
    <Box mt={1.5} data-testid="carousel-cards">
      <Typography variant="subtitle2">
        {t("title", { n: tplCards.length })}
      </Typography>
      <Typography variant="caption" color="textSecondary" display="block">
        {t("hint")}
      </Typography>
      {tplCards.map((tplCard, i) => (
        <CardBlock
          key={`card-${i}`}
          index={i}
          tplCard={tplCard}
          card={cards[i] || {}}
          file={cardFiles[i]}
          disabled={disabled}
          onPickFile={onPickFile}
          onRemoveMedia={onRemoveMedia}
          setFieldValue={setFieldValue}
        />
      ))}
    </Box>
  );
};

export default CarouselCards;
