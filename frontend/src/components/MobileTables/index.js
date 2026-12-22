import { useEffect } from "react";

/**
 * Tabelas em cartões no celular (22/12/2026, validado com o Ryan).
 *
 * Vale para todas as telas de uma vez: copia o título de cada coluna para as
 * células (data-label) e o tema (theme/mobileStyles.js) mostra cada linha como
 * um cartão. No computador nada muda. Para uma tabela ficar de fora, use
 * data-nocards na <Table>.
 */

const PHONE = "(max-width:599.95px)";

const setAttr = (el, name, value) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

const headersOf = table => {
  const row = table.tHead?.rows[table.tHead.rows.length - 1];
  if (!row) return null;
  const labels = [];
  Array.from(row.cells).forEach(cell => {
    for (let i = 0; i < (cell.colSpan || 1); i += 1) {
      labels.push(cell.textContent.trim());
    }
  });
  return labels;
};

const text = el => el.textContent.replace(/\s+/g, "");

// Texto da célula que está fora de `selector`.
const textOutside = (cell, selector) =>
  text(cell).length -
  Array.from(cell.querySelectorAll(selector))
    .filter(el => !el.parentElement.closest(selector))
    .reduce((sum, el) => sum + text(el).length, 0);

const BUTTONS = "button, a.MuiButtonBase-root, .MuiIconButton-root";

const cellKind = (cell, label, last) => {
  const avatar = cell.querySelector(".MuiAvatar-root");
  if (
    !text(cell) &&
    !cell.querySelector(
      `${BUTTONS}, svg, img, input, .MuiSkeleton-root, .MuiAvatar-root`
    )
  ) {
    return "empty";
  }
  if (avatar && !label && !textOutside(cell, ".MuiAvatar-root"))
    return "avatar";
  // Última coluna só com botões = ações (a linha fica sem título).
  if (last && cell.querySelector(BUTTONS) && !textOutside(cell, BUTTONS)) {
    return "actions";
  }
  return "text";
};

const label = table => {
  if (table.hasAttribute("data-nocards")) return;
  const labels = headersOf(table);
  if (!labels) return;
  setAttr(table, "data-cards", "");
  Array.from(table.tBodies).forEach(body =>
    Array.from(body.rows).forEach(row => {
      let col = 0;
      Array.from(row.cells).forEach((cell, i, cells) => {
        const span = cell.colSpan || 1;
        const wide = span > 1 && row.cells.length <= 2;
        const title = wide ? "" : labels[col] || "";
        setAttr(cell, "data-label", title);
        setAttr(
          cell,
          "data-cell",
          wide ? "wide" : cellKind(cell, title, i === cells.length - 1)
        );
        col += span;
      });
    })
  );
};

const MobileTables = () => {
  useEffect(() => {
    const media = window.matchMedia(PHONE);
    let observer = null;
    let frame = 0;

    const run = () => {
      frame = 0;
      document.querySelectorAll("table.MuiTable-root").forEach(label);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    const stop = () => {
      observer?.disconnect();
      observer = null;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const update = () => {
      stop();
      if (!media.matches) return;
      observer = new MutationObserver(schedule);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
      schedule();
    };

    update();
    // Safari antigo só tem addListener.
    if (media.addEventListener) media.addEventListener("change", update);
    else media.addListener(update);
    return () => {
      stop();
      if (media.removeEventListener)
        media.removeEventListener("change", update);
      else media.removeListener(update);
    };
  }, []);

  return null;
};

export default MobileTables;
