import { createTheme, alpha, darken, lighten } from "@material-ui/core/styles";
import mobileStyles, { PHONE } from "./mobileStyles";

/**
 * Tema visual do sistema (14/12/2026 — padrão "SaaS clean", validado com o
 * Ryan). A cor principal continua vindo do Whitelabel (primaryColorLight /
 * primaryColorDark), então cada empresa cliente mantém a sua marca; o resto
 * (neutros, sombras, cantos, tipografia e animações) é fixo.
 *
 * As chaves "custom" da palette (chatBubbleFromMe, boxticket, barraSuperior…)
 * são usadas por várias telas antigas e foram mantidas com valores novos.
 */

export const FONT_FAMILY =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// Curvas e durações das animações (rápidas e sutis).
export const motion = {
  fast: 150,
  base: 220,
  slow: 320,
  ease: "cubic-bezier(0.2, 0, 0, 1)",
  easeOut: "cubic-bezier(0, 0, 0.2, 1)"
};

const NEUTRAL = {
  light: {
    bg: "#F4F6FA",
    paper: "#FFFFFF",
    subtle: "#F8FAFC",
    border: "#E6E9F0",
    borderStrong: "#D5DAE3",
    text: "#0F172A",
    textSecondary: "#5B6475",
    hover: "rgba(15, 23, 42, 0.04)"
  },
  dark: {
    bg: "#0B0F17",
    paper: "#131925",
    subtle: "#182030",
    border: "#232C3D",
    borderStrong: "#2E3950",
    text: "#E6EAF2",
    textSecondary: "#97A1B4",
    hover: "rgba(255, 255, 255, 0.05)"
  }
};

// Menu lateral: sempre escuro (nos dois modos), com destaque na cor da marca.
const SIDEBAR = {
  light: {
    bg: "#0F172A",
    bgElevated: "#172036",
    text: "#AAB4C8",
    textActive: "#FFFFFF",
    border: "rgba(255,255,255,0.06)"
  },
  dark: {
    bg: "#080B12",
    bgElevated: "#111725",
    text: "#97A1B4",
    textActive: "#FFFFFF",
    border: "rgba(255,255,255,0.05)"
  }
};

const safeColor = (c, fallback) => {
  try {
    alpha(c, 1);
    return c;
  } catch (e) {
    return fallback;
  }
};

export function buildShadows(mode) {
  const c = mode === "light" ? "15, 23, 42" : "0, 0, 0";
  const k = mode === "light" ? 1 : 2.2;
  const s = (y, b, o) => `0 ${y}px ${b}px rgba(${c}, ${Math.min(0.6, o * k)})`;
  const levels = [
    "none",
    `${s(1, 2, 0.05)}, ${s(1, 3, 0.06)}`,
    `${s(1, 2, 0.04)}, ${s(2, 6, 0.06)}`,
    `${s(2, 4, 0.04)}, ${s(4, 12, 0.07)}`,
    `${s(2, 6, 0.05)}, ${s(8, 20, 0.08)}`,
    `${s(4, 8, 0.05)}, ${s(12, 28, 0.1)}`,
    `${s(6, 12, 0.06)}, ${s(16, 36, 0.12)}`,
    `${s(8, 16, 0.06)}, ${s(20, 44, 0.14)}`,
    `${s(10, 20, 0.07)}, ${s(24, 56, 0.16)}`
  ];
  return Array.from(
    { length: 25 },
    (_, i) => levels[Math.min(i, levels.length - 1)]
  );
}

export default function buildTheme({
  mode = "light",
  primaryColorLight,
  primaryColorDark,
  locale,
  extras = {}
}) {
  const isLight = mode === "light";
  const n = NEUTRAL[mode];
  const sb = SIDEBAR[mode];
  const primary = safeColor(
    isLight ? primaryColorLight : primaryColorDark,
    isLight ? "#2563EB" : "#60A5FA"
  );
  const primarySoft = alpha(primary, isLight ? 0.1 : 0.18);
  const shadows = buildShadows(mode);

  const theme = createTheme(
    {
      shape: { borderRadius: 10 },
      shadows,
      typography: {
        fontFamily: FONT_FAMILY,
        fontSize: 14,
        h1: { fontWeight: 700, letterSpacing: "-0.02em" },
        h2: { fontWeight: 700, letterSpacing: "-0.02em" },
        h3: { fontWeight: 700, letterSpacing: "-0.015em" },
        h4: { fontWeight: 700, letterSpacing: "-0.01em" },
        h5: { fontWeight: 650, letterSpacing: "-0.01em" },
        h6: { fontWeight: 600, letterSpacing: "-0.005em", fontSize: "1.1rem" },
        subtitle1: { fontWeight: 500 },
        subtitle2: { fontWeight: 600 },
        button: { fontWeight: 600, textTransform: "none", letterSpacing: 0 },
        overline: { fontWeight: 600, letterSpacing: "0.08em" }
      },
      transitions: {
        easing: {
          easeInOut: motion.ease,
          easeOut: motion.easeOut,
          easeIn: "cubic-bezier(0.4, 0, 1, 1)",
          sharp: motion.ease
        },
        duration: {
          shortest: 120,
          shorter: 160,
          short: 200,
          standard: 240,
          complex: 300,
          enteringScreen: 220,
          leavingScreen: 180
        }
      },
      scrollbarStyles: {
        scrollbarWidth: "thin",
        scrollbarColor: `${n.borderStrong} transparent`,
        "&::-webkit-scrollbar": { width: "8px", height: "8px" },
        "&::-webkit-scrollbar-track": { background: "transparent" },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: n.borderStrong,
          borderRadius: 8,
          border: "2px solid transparent",
          backgroundClip: "content-box"
        },
        "&::-webkit-scrollbar-thumb:hover": {
          backgroundColor: alpha(primary, 0.5)
        }
      },
      scrollbarStylesSoft: {
        scrollbarWidth: "thin",
        scrollbarColor: `${alpha(sb.text, 0.25)} transparent`,
        "&::-webkit-scrollbar": { width: "6px" },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: alpha(sb.text, 0.25),
          borderRadius: 8
        }
      },
      palette: {
        type: mode,
        primary: { main: primary },
        secondary: { main: isLight ? "#F43F5E" : "#FB7185" },
        success: { main: isLight ? "#16A34A" : "#22C55E" },
        warning: { main: isLight ? "#D97706" : "#F59E0B" },
        error: { main: isLight ? "#DC2626" : "#F87171" },
        info: { main: isLight ? "#0284C7" : "#38BDF8" },
        divider: n.border,
        text: { primary: n.text, secondary: n.textSecondary },
        action: { hover: n.hover, selected: primarySoft },
        background: { default: n.bg, paper: n.paper },
        // ---- chaves usadas pelas telas existentes (valores novos) ----
        textPrimary: primary,
        textCommon: isLight ? "#0F172A" : "#fff",
        borderPrimary: primary,
        primarySoft,
        sidebar: sb,
        neutral: n,
        backgroundContrast: {
          default: n.subtle,
          paper: n.subtle,
          border: n.border
        },
        dark: { main: isLight ? "#1E293B" : "#475569" },
        light: { main: isLight ? "#F1F5F9" : "#1E293B" },
        chatBubbleFromMe: {
          main: isLight ? lighten(primary, 0.88) : darken(primary, 0.55)
        },
        chatBubbleReceived: { main: isLight ? "#FFFFFF" : "#1C2433" },
        chatBackground: { main: isLight ? "#EEF1F6" : "#0E131D" },
        tabHeaderBackground: isLight ? n.paper : n.paper,
        optionsBackground: n.subtle,
        options: n.subtle,
        fontecor: primary,
        fancyBackground: n.bg,
        bordabox: n.border,
        newmessagebox: n.paper,
        inputdigita: isLight ? "#F1F4F9" : "#1C2433",
        contactdrawer: n.paper,
        announcements: n.subtle,
        login: n.paper,
        announcementspopover: n.paper,
        chatlist: { main: n.subtle },
        boxlist: n.subtle,
        boxchatlist: n.subtle,
        total: n.paper,
        messageIcons: n.textSecondary,
        inputBackground: isLight ? "#FFFFFF" : "#1C2433",
        barraSuperior: n.paper,
        boxticket: n.subtle,
        campaigntab: n.subtle
      },
      props: {
        MuiButtonBase: { disableRipple: false },
        MuiButton: { disableElevation: true },
        MuiPaper: { elevation: 0 },
        MuiCard: { elevation: 0 },
        MuiAppBar: { elevation: 0 },
        MuiTooltip: { arrow: true, enterDelay: 300 },
        MuiDialog: { transitionDuration: { enter: 240, exit: 160 } }
      },
      overrides: {
        MuiCssBaseline: {
          "@global": {
            html: {
              WebkitFontSmoothing: "antialiased",
              MozOsxFontSmoothing: "grayscale"
            },
            body: {
              backgroundColor: n.bg,
              fontFamily: FONT_FAMILY,
              fontFeatureSettings: '"cv11", "ss01"'
            },
            "::selection": { backgroundColor: alpha(primary, 0.22) },
            "*:focus-visible": {
              outline: `2px solid ${alpha(primary, 0.6)}`,
              outlineOffset: 2
            },
            "@keyframes tzFadeUp": {
              from: { opacity: 0, transform: "translateY(8px)" },
              to: { opacity: 1, transform: "none" }
            },
            "@keyframes tzFadeIn": { from: { opacity: 0 }, to: { opacity: 1 } },
            "@keyframes tzScaleIn": {
              from: { opacity: 0, transform: "scale(0.97)" },
              to: { opacity: 1, transform: "none" }
            },
            "@keyframes tzBubbleIn": {
              from: { opacity: 0, transform: "translateY(4px) scale(0.98)" },
              to: { opacity: 1, transform: "none" }
            },
            "@keyframes tzPulse": {
              "0%": { boxShadow: `0 0 0 0 ${alpha(primary, 0.45)}` },
              "70%": { boxShadow: `0 0 0 8px ${alpha(primary, 0)}` },
              "100%": { boxShadow: `0 0 0 0 ${alpha(primary, 0)}` }
            },
            // Entrada suave de cada página (o conteúdo principal do layout).
            ".tz-page-enter": {
              animation: `tzFadeUp ${motion.slow}ms ${motion.easeOut} both`
            },
            [PHONE]: mobileStyles(n),
            "@media (prefers-reduced-motion: reduce)": {
              "*, *::before, *::after": {
                animationDuration: "0.01ms !important",
                animationIterationCount: "1 !important",
                transitionDuration: "0.01ms !important",
                scrollBehavior: "auto !important"
              }
            }
          }
        },
        MuiPaper: {
          rounded: { borderRadius: 12 },
          outlined: { borderColor: n.border },
          elevation1: { boxShadow: shadows[1], border: `1px solid ${n.border}` }
        },
        MuiCard: {
          root: { borderRadius: 14, border: `1px solid ${n.border}` }
        },
        MuiButton: {
          root: {
            borderRadius: 8,
            padding: "7px 16px",
            transition: `background-color ${motion.fast}ms ${motion.ease}, box-shadow ${motion.fast}ms ${motion.ease}, transform ${motion.fast}ms ${motion.ease}, border-color ${motion.fast}ms`,
            "&:active": { transform: "scale(0.98)" }
          },
          contained: {
            boxShadow: "none",
            "&:hover": { boxShadow: shadows[2] }
          },
          containedPrimary: {
            "&:hover": {
              backgroundColor: darken(primary, 0.08),
              boxShadow: `0 4px 14px ${alpha(primary, 0.28)}`
            }
          },
          outlined: { padding: "6px 15px", borderColor: n.borderStrong },
          outlinedPrimary: {
            borderColor: alpha(primary, 0.45),
            "&:hover": {
              backgroundColor: alpha(primary, 0.06),
              borderColor: primary
            }
          },
          sizeSmall: { padding: "4px 10px", borderRadius: 7 },
          sizeLarge: { padding: "10px 22px", fontSize: "0.95rem" }
        },
        MuiIconButton: {
          root: {
            transition: `background-color ${motion.fast}ms ${motion.ease}, transform ${motion.fast}ms ${motion.ease}, color ${motion.fast}ms`,
            "&:active": { transform: "scale(0.92)" }
          }
        },
        MuiFab: { root: { boxShadow: shadows[4] } },
        MuiOutlinedInput: {
          root: {
            borderRadius: 8,
            transition: `box-shadow ${motion.fast}ms ${motion.ease}`,
            "& $notchedOutline": {
              borderColor: n.borderStrong,
              transition: `border-color ${motion.fast}ms`
            },
            "&:hover $notchedOutline": {
              borderColor: isLight ? "#AEB6C4" : "#46536B"
            },
            "&$focused": { boxShadow: `0 0 0 3px ${alpha(primary, 0.16)}` },
            "&$focused $notchedOutline": {
              borderColor: primary,
              borderWidth: 1
            }
          },
          inputMarginDense: { paddingTop: 10, paddingBottom: 10 }
        },
        MuiInputLabel: {
          outlined: {
            "&$marginDense": { transform: "translate(14px, 11px) scale(1)" }
          }
        },
        MuiFilledInput: { root: { borderRadius: "8px 8px 0 0" } },
        MuiSelect: {
          select: { "&:focus": { backgroundColor: "transparent" } }
        },
        MuiDialog: {
          paper: {
            borderRadius: 16,
            boxShadow: shadows[8],
            border: `1px solid ${n.border}`
          }
        },
        MuiDialogTitle: {
          root: {
            padding: "18px 24px 10px",
            "& .MuiTypography-h6": { fontWeight: 650, fontSize: "1.08rem" }
          }
        },
        MuiDialogActions: { root: { padding: "12px 20px 16px", gap: 4 } },
        MuiBackdrop: {
          root: {
            backgroundColor: isLight
              ? "rgba(15, 23, 42, 0.38)"
              : "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(2px)"
          }
        },
        MuiMenu: {
          paper: {
            borderRadius: 10,
            border: `1px solid ${n.border}`,
            boxShadow: shadows[5]
          }
        },
        MuiPopover: {
          paper: {
            borderRadius: 12,
            border: `1px solid ${n.border}`,
            boxShadow: shadows[5]
          }
        },
        MuiMenuItem: {
          root: {
            fontSize: "0.9rem",
            borderRadius: 6,
            margin: "1px 6px",
            transition: `background-color ${motion.fast}ms`,
            "&$selected": {
              backgroundColor: primarySoft,
              "&:hover": { backgroundColor: alpha(primary, 0.16) }
            }
          }
        },
        MuiList: { padding: { paddingTop: 6, paddingBottom: 6 } },
        MuiListItem: {
          root: {
            "&$selected": {
              backgroundColor: primarySoft,
              "&:hover": { backgroundColor: alpha(primary, 0.16) }
            }
          },
          button: {
            transition: `background-color ${motion.fast}ms ${motion.ease}`
          }
        },
        MuiTooltip: {
          tooltip: {
            backgroundColor: isLight ? "#0F172A" : "#E6EAF2",
            color: isLight ? "#fff" : "#0F172A",
            fontSize: 12,
            fontWeight: 500,
            borderRadius: 6,
            padding: "6px 10px"
          },
          arrow: { color: isLight ? "#0F172A" : "#E6EAF2" }
        },
        MuiTabs: {
          root: { minHeight: 44 },
          indicator: { height: 3, borderRadius: "3px 3px 0 0" }
        },
        MuiTab: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            minHeight: 44,
            transition: `color ${motion.fast}ms, background-color ${motion.fast}ms`,
            "&:hover": { backgroundColor: n.hover }
          },
          textColorPrimary: {
            color: n.textSecondary,
            "&$selected": { color: primary }
          }
        },
        MuiChip: {
          root: { borderRadius: 8, fontWeight: 500 },
          sizeSmall: { borderRadius: 6, height: 22, fontSize: 12 }
        },
        MuiBadge: { badge: { fontWeight: 700, fontSize: 11 } },
        MuiAvatar: {
          root: { fontWeight: 600 },
          colorDefault: {
            backgroundColor: alpha(primary, 0.14),
            color: primary
          }
        },
        MuiTableContainer: { root: { borderRadius: 12 } },
        MuiTableCell: {
          root: { borderBottom: `1px solid ${n.border}`, padding: "12px 16px" },
          head: {
            fontSize: 12,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: n.textSecondary,
            backgroundColor: n.subtle
          },
          sizeSmall: { padding: "8px 12px" }
        },
        MuiTableRow: {
          root: { transition: `background-color ${motion.fast}ms` },
          hover: { "&:hover": { backgroundColor: `${n.hover} !important` } }
        },
        MuiSwitch: {
          root: { padding: 8 },
          track: {
            borderRadius: 11,
            opacity: 1,
            backgroundColor: isLight ? "#CBD2DC" : "#3A465C"
          },
          thumb: {
            boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
            width: 16,
            height: 16,
            margin: 2
          },
          switchBase: {
            "&$checked + $track": { opacity: 1 },
            "&$checked": { color: "#fff" }
          },
          colorPrimary: {
            "&$checked": { color: "#fff" },
            "&$checked + $track": { backgroundColor: primary }
          },
          colorSecondary: {
            "&$checked": { color: "#fff" },
            "&$checked + $track": { backgroundColor: primary }
          }
        },
        MuiCheckbox: { root: { borderRadius: 6 } },
        MuiDivider: { root: { backgroundColor: n.border } },
        MuiAppBar: {
          colorPrimary: { backgroundColor: n.paper, color: n.text }
        },
        MuiDrawer: {
          paper: { borderRight: "none" },
          paperAnchorDockedLeft: { borderRight: "none" }
        },
        MuiAccordion: {
          root: {
            border: `1px solid ${n.border}`,
            boxShadow: "none",
            "&:before": { display: "none" },
            "&$expanded": { margin: "8px 0" }
          },
          rounded: {
            borderRadius: 12,
            "&:first-child, &:last-child": { borderRadius: 12 }
          }
        },
        MuiLinearProgress: { root: { borderRadius: 4, height: 6 } },
        MuiSkeleton: {
          root: {
            backgroundColor: isLight
              ? "rgba(15,23,42,0.07)"
              : "rgba(255,255,255,0.07)"
          },
          rounded: { borderRadius: 8 }
        },
        MuiSnackbarContent: { root: { borderRadius: 10 } }
      },
      ...extras
    },
    locale
  );
  return theme;
}
