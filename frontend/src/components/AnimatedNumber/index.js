import React, { useEffect, useRef, useState } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Número que "conta" até o valor novo (dashboard). Textos (ex.: "1/2",
 * "0h 5m") aparecem direto. Respeita "reduzir movimento" do sistema.
 */
const AnimatedNumber = ({ value, duration = 700 }) => {
  const isNumber = typeof value === "number" && Number.isFinite(value);
  const [shown, setShown] = useState(isNumber ? 0 : value);
  const from = useRef(0);

  useEffect(() => {
    if (!isNumber || reduceMotion()) {
      setShown(value);
      if (isNumber) from.current = value;
      return undefined;
    }
    const start = performance.now();
    const a = from.current;
    let frame;
    const tick = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(a + (value - a) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, isNumber, duration]);

  return <>{isNumber ? Number(shown).toLocaleString() : shown}</>;
};

export default AnimatedNumber;
