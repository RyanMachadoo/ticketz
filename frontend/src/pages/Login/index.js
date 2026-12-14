import React, { useContext, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import Button from "@material-ui/core/Button";
import CssBaseline from "@material-ui/core/CssBaseline";
import TextField from "@material-ui/core/TextField";
import Link from "@material-ui/core/Link";
import Grid from "@material-ui/core/Grid";
import MenuItem from "@material-ui/core/MenuItem";
import Popover from "@material-ui/core/Popover";
import Fade from "@material-ui/core/Fade";
import Paper from "@material-ui/core/Paper";
import MenuList from "@material-ui/core/MenuList";
import IconButton from "@material-ui/core/IconButton";
import {
  makeStyles,
  useTheme,
  alpha,
  darken,
  lighten
} from "@material-ui/core/styles";
import CheckCircleIcon from "@material-ui/icons/CheckCircleRounded";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";
import LanguageIcon from "@material-ui/icons/Translate";
import Typography from "@material-ui/core/Typography";

import { i18n } from "../../translate/i18n";
import { messages } from "../../translate/languages";

import { AuthContext } from "../../context/Auth/AuthContext";
import useSettings from "../../hooks/useSettings";
import { getBackendURL } from "../../services/config";
import ColorModeContext from "../../layout/themeContext";
import { loadJSON } from "../../helpers/loadJSON";

const gitinfo = loadJSON("/gitinfo.json");

const parseLoginLinks = value => {
  if (!value) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(value);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(
      link => typeof link?.title === "string" && typeof link?.url === "string"
    );
  } catch (error) {
    return [];
  }
};

const isVideoFile = (filename = "") => /\.(mp4|webm|ogg)$/i.test(filename);

const getPublicAssetUrl = filename => {
  if (!filename) {
    return "";
  }

  return `${getBackendURL()}/public/${filename}`;
};

const useStyles = makeStyles(theme => {
  const primary = theme.palette.primary.main;
  const isLight = theme.palette.type === "light";
  return {
    root: {
      position: "fixed",
      inset: 0,
      display: "flex",
      overflow: "hidden",
      backgroundColor: theme.palette.background.paper
    },
    // ---- painel da marca (esquerda) ----
    brandPane: {
      position: "relative",
      flex: "1 1 52%",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-end",
      padding: theme.spacing(6),
      color: "#fff",
      background: `linear-gradient(140deg, ${darken(primary, 0.55)} 0%, ${darken(primary, 0.2)} 55%, ${primary} 100%)`,
      [theme.breakpoints.down("sm")]: { display: "none" }
    },
    blob: {
      position: "absolute",
      borderRadius: "50%",
      filter: "blur(70px)",
      opacity: 0.55,
      animation: "$float 16s ease-in-out infinite alternate",
      willChange: "transform"
    },
    blob1: {
      width: 420,
      height: 420,
      top: -120,
      left: -80,
      background: lighten(primary, 0.25)
    },
    blob2: {
      width: 360,
      height: 360,
      bottom: -100,
      right: -60,
      background: "#22D3EE",
      opacity: 0.35,
      animationDelay: "-6s"
    },
    blob3: {
      width: 260,
      height: 260,
      top: "35%",
      left: "45%",
      background: "#A78BFA",
      opacity: 0.3,
      animationDelay: "-11s"
    },
    grid: {
      position: "absolute",
      inset: 0,
      backgroundImage:
        "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
      backgroundSize: "44px 44px",
      maskImage:
        "radial-gradient(ellipse at 30% 40%, #000 30%, transparent 75%)",
      WebkitMaskImage:
        "radial-gradient(ellipse at 30% 40%, #000 30%, transparent 75%)"
    },
    brandMedia: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      backgroundSize: "cover",
      backgroundPosition: "center"
    },
    brandShade: {
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(180deg, rgba(2,6,23,0) 35%, rgba(2,6,23,0.75) 100%)"
    },
    brandContent: {
      position: "relative",
      zIndex: 1,
      maxWidth: 520,
      animation: "tzFadeUp 600ms 120ms cubic-bezier(0, 0, 0.2, 1) both"
    },
    brandName: {
      display: "inline-block",
      fontSize: 13,
      fontWeight: 700,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      padding: "6px 12px",
      borderRadius: 999,
      background: "rgba(255,255,255,0.14)",
      border: "1px solid rgba(255,255,255,0.22)",
      backdropFilter: "blur(8px)",
      marginBottom: theme.spacing(3)
    },
    tagline: {
      fontSize: "clamp(1.8rem, 2.6vw, 2.6rem)",
      fontWeight: 700,
      lineHeight: 1.15,
      letterSpacing: "-0.025em",
      marginBottom: theme.spacing(2)
    },
    description: {
      fontSize: "1.02rem",
      lineHeight: 1.6,
      opacity: 0.85,
      marginBottom: theme.spacing(3)
    },
    features: {
      listStyle: "none",
      padding: 0,
      margin: 0,
      display: "grid",
      gap: 10
    },
    feature: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontSize: 14.5,
      fontWeight: 500,
      opacity: 0.95,
      "& svg": { fontSize: 20, color: "#86EFAC" }
    },
    // ---- formulário (direita) ----
    formPane: {
      position: "relative",
      flex: "1 1 48%",
      maxWidth: 640,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      overflowY: "auto",
      padding: theme.spacing(10, 4, 6),
      backgroundColor: theme.palette.background.paper,
      [theme.breakpoints.down("sm")]: {
        maxWidth: "none",
        padding: theme.spacing(10, 2.5, 6),
        background: isLight
          ? `radial-gradient(1200px 500px at 50% -10%, ${alpha(primary, 0.12)}, transparent 70%), ${theme.palette.background.paper}`
          : theme.palette.background.paper
      }
    },
    formBox: {
      width: "100%",
      maxWidth: 380,
      animation: "tzFadeUp 500ms cubic-bezier(0, 0, 0.2, 1) both"
    },
    logoImg: {
      display: "block",
      maxWidth: 190,
      maxHeight: 64,
      marginBottom: theme.spacing(4),
      content: `url("${theme.calculatedLogo()}")`
    },
    welcome: {
      fontSize: "1.65rem",
      fontWeight: 700,
      letterSpacing: "-0.02em",
      marginBottom: 6
    },
    subtitle: {
      color: theme.palette.text.secondary,
      marginBottom: theme.spacing(2)
    },
    form: { width: "100%" },
    submit: {
      margin: theme.spacing(2.5, 0, 1.5),
      height: 46,
      fontSize: "0.98rem",
      borderRadius: 10,
      boxShadow: `0 8px 20px ${alpha(primary, 0.28)}`,
      "&:hover": { boxShadow: `0 10px 26px ${alpha(primary, 0.36)}` }
    },
    topActions: {
      position: "absolute",
      top: theme.spacing(2),
      right: theme.spacing(2),
      display: "flex",
      gap: theme.spacing(1),
      zIndex: 2
    },
    roundAction: {
      border: `1px solid ${theme.palette.divider}`,
      backgroundColor: theme.palette.background.paper,
      color: theme.palette.text.secondary,
      "&:hover": {
        color: theme.palette.text.primary,
        backgroundColor: theme.palette.action.hover
      }
    },
    langMenu: { zIndex: 3 },
    langMenuPaper: { minWidth: 160, overflow: "hidden" },
    linksContainer: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: theme.spacing(1),
      marginTop: theme.spacing(3)
    },
    footerLink: {
      display: "inline-flex",
      alignItems: "center",
      minHeight: 34,
      padding: theme.spacing(0.5, 1.5),
      borderRadius: 999,
      textDecoration: "none",
      color: theme.palette.text.secondary,
      fontWeight: 600,
      fontSize: "0.82rem",
      border: `1px solid ${theme.palette.divider}`,
      transition: "transform 150ms, color 150ms, border-color 150ms",
      "&:hover": {
        transform: "translateY(-1px)",
        color: primary,
        borderColor: alpha(primary, 0.5),
        textDecoration: "none"
      }
    },
    versionInfo: {
      position: "absolute",
      right: theme.spacing(2),
      bottom: theme.spacing(1.25),
      fontSize: "11px",
      color: theme.palette.text.secondary,
      opacity: 0.8
    },
    "@keyframes float": {
      "0%": { transform: "translate3d(0, 0, 0) scale(1)" },
      "50%": { transform: "translate3d(40px, -30px, 0) scale(1.08)" },
      "100%": { transform: "translate3d(-30px, 20px, 0) scale(0.96)" }
    }
  };
});

const Login = () => {
  const classes = useStyles();
  const theme = useTheme();
  const { getPublicSetting } = useSettings();
  const { colorMode } = useContext(ColorModeContext);

  const [langMenuAnchor, setLangMenuAnchor] = useState(null);
  const currentLanguage =
    localStorage.getItem("language") || i18n.language || "en";

  const handleChooseLanguage = lang => {
    setLangMenuAnchor(null);
    localStorage.setItem("language", lang);
    window.location.reload(false);
  };

  const [user, setUser] = useState({ email: "", password: "" });
  const [allowSignup, setAllowSignup] = useState(false);
  const [loginLinks, setLoginLinks] = useState([]);
  const [sidePanelImage, setSidePanelImage] = useState("");
  const [backgroundContent, setBackgroundContent] = useState("");

  const { handleLogin } = useContext(AuthContext);

  const handleChangeInput = event => {
    setUser(prevUser => ({
      ...prevUser,
      [event.target.name]: event.target.value.trim()
    }));
  };

  const handlSubmit = event => {
    event.preventDefault();
    handleLogin(user);
  };

  useEffect(() => {
    Promise.all([
      getPublicSetting("allowSignup"),
      getPublicSetting("loginPageLinks"),
      getPublicSetting("loginSidePanelImage"),
      getPublicSetting("loginBackgroundContent")
    ])
      .then(
        ([
          allowSignupValue,
          loginLinksValue,
          sidePanelImageValue,
          backgroundContentValue
        ]) => {
          setAllowSignup(allowSignupValue === "enabled");
          setLoginLinks(parseLoginLinks(loginLinksValue));
          setSidePanelImage(sidePanelImageValue || "");
          setBackgroundContent(backgroundContentValue || "");
        }
      )
      .catch(error => {
        console.log("Error reading setting", error);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const backgroundAssetUrl = getPublicAssetUrl(backgroundContent);
  const sidePanelImageUrl = getPublicAssetUrl(sidePanelImage);
  const shouldRenderBackgroundVideo = isVideoFile(backgroundContent);
  const showSidePanelImage = !!sidePanelImageUrl;
  const isLightMode = theme.palette.type === "light";

  const features = i18n.t("login.features", { returnObjects: true });
  const brandMediaUrl = sidePanelImageUrl || backgroundAssetUrl;

  return (
    <div className={classes.root}>
      <CssBaseline />
      <aside className={classes.brandPane}>
        {brandMediaUrl && shouldRenderBackgroundVideo && !sidePanelImageUrl ? (
          <video className={classes.brandMedia} autoPlay loop muted playsInline>
            <source src={backgroundAssetUrl} />
          </video>
        ) : brandMediaUrl ? (
          <div
            className={classes.brandMedia}
            style={{ backgroundImage: `url("${brandMediaUrl}")` }}
            role="img"
            aria-label={theme.appName || i18n.t("login.title")}
          />
        ) : (
          <>
            <span className={`${classes.blob} ${classes.blob1}`} />
            <span className={`${classes.blob} ${classes.blob2}`} />
            <span className={`${classes.blob} ${classes.blob3}`} />
            <span className={classes.grid} />
          </>
        )}
        {brandMediaUrl && <span className={classes.brandShade} />}
        <div className={classes.brandContent}>
          {theme.appName && (
            <span className={classes.brandName}>{theme.appName}</span>
          )}
          <Typography component="h2" className={classes.tagline}>
            {i18n.t("login.tagline")}
          </Typography>
          <Typography className={classes.description}>
            {i18n.t("login.description")}
          </Typography>
          {Array.isArray(features) && (
            <ul className={classes.features}>
              {features.map(f => (
                <li key={f} className={classes.feature}>
                  <CheckCircleIcon />
                  {f}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <main className={classes.formPane}>
        <div className={classes.topActions}>
          <IconButton
            className={classes.roundAction}
            size="small"
            onClick={event => setLangMenuAnchor(event.currentTarget)}
            aria-label={i18n.t("mainDrawer.appBar.i18n.language")}
          >
            <LanguageIcon fontSize="small" />
          </IconButton>
          <IconButton
            className={classes.roundAction}
            size="small"
            onClick={colorMode.toggleColorMode}
            aria-label={
              isLightMode ? "Switch to dark mode" : "Switch to light mode"
            }
          >
            {isLightMode ? (
              <Brightness4Icon fontSize="small" />
            ) : (
              <Brightness7Icon fontSize="small" />
            )}
          </IconButton>
        </div>
        <Popover
          className={classes.langMenu}
          open={Boolean(langMenuAnchor)}
          anchorEl={langMenuAnchor}
          onClose={() => setLangMenuAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          TransitionComponent={Fade}
          TransitionProps={{ timeout: 180 }}
          disableScrollLock
        >
          <Paper className={classes.langMenuPaper}>
            <MenuList>
              {Object.keys(messages).map(lang => (
                <MenuItem
                  key={lang}
                  onClick={() => handleChooseLanguage(lang)}
                  selected={currentLanguage === lang}
                >
                  {messages[lang].translations.mainDrawer.appBar.i18n.language}
                </MenuItem>
              ))}
            </MenuList>
          </Paper>
        </Popover>

        <div className={classes.formBox}>
          <img className={classes.logoImg} alt={i18n.t("login.title")} />
          <Typography component="h1" className={classes.welcome}>
            {i18n.t("login.welcome")}
          </Typography>
          <Typography variant="body2" className={classes.subtitle}>
            {i18n.t("login.subtitle")}
          </Typography>
          <form className={classes.form} noValidate onSubmit={handlSubmit}>
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              id="email"
              label={i18n.t("login.form.email")}
              name="email"
              value={user.email}
              onChange={handleChangeInput}
              autoComplete="email"
              autoFocus
            />
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="password"
              label={i18n.t("login.form.password")}
              type="password"
              id="password"
              value={user.password}
              onChange={handleChangeInput}
              autoComplete="current-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              className={classes.submit}
            >
              {i18n.t("login.buttons.submit")}
            </Button>
            {allowSignup && (
              <Grid container justifyContent="center">
                <Grid item>
                  <Link
                    href="#"
                    variant="body2"
                    component={RouterLink}
                    to="/signup"
                  >
                    {i18n.t("login.buttons.register")}
                  </Link>
                </Grid>
              </Grid>
            )}
          </form>
          {loginLinks.length > 0 && (
            <div className={classes.linksContainer}>
              {loginLinks.map((link, index) => (
                <a
                  className={classes.footerLink}
                  href={link.url}
                  key={`${link.url}-${index}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.title}
                </a>
              ))}
            </div>
          )}
        </div>
        <Typography className={classes.versionInfo}>
          {`${gitinfo.tagName || `${gitinfo.branchName || "N/A"} ${gitinfo.commitHash || "N/A"}`}`}
          {" / "}
          {`${gitinfo.buildTimestamp || "N/A"}`}
        </Typography>
      </main>
    </div>
  );
};

export default Login;
