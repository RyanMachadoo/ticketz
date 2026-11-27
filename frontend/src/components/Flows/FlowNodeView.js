import React, { createContext, memo, useContext, useEffect } from "react";
import { Handle, Position, useUpdateNodeInternals } from "reactflow";
import { Typography } from "@material-ui/core";
import { i18n } from "../../translate/i18n";
import {
  NODE_DEFS,
  categoryColor,
  nodeLabel,
  nodeSummary,
  outputsOf,
  outputLabel
} from "./nodeCatalog";

/**
 * Contexto do editor para os blocos: listas (funis, usuários, filas, tags)
 * para o resumo, problemas de validação e destaque de uma execução.
 */
export const FlowEditorContext = createContext({
  lists: {},
  issues: {},
  highlight: {},
  metrics: null
});

const HIGHLIGHT_COLORS = {
  ok: "#2E7D32",
  error: "#C62828",
  waiting: "#EF6C00",
  skipped: "#90A4AE"
};

const FlowNodeView = ({ id, type, data, selected }) => {
  const { lists, issues, highlight, metrics } = useContext(FlowEditorContext);
  const m = metrics ? metrics[id] : null;
  const def = NODE_DEFS[type] || {};
  const color = categoryColor(def.category);
  const Icon = def.icon;
  const node = { id, type, data };
  const outputs = outputsOf(node);
  const isTrigger = def.category === "trigger";
  const issue = issues?.[id];
  const hl = highlight?.[id];
  const border = issue
    ? "#C62828"
    : hl
      ? HIGHLIGHT_COLORS[hl]
      : selected
        ? color
        : "#CFD8DC";
  const width = Math.max(220, outputs.length * 78);
  const outputsKey = outputs.join("|");
  const updateNodeInternals = useUpdateNodeInternals();

  // A pergunta muda de saídas quando as opções mudam: avisa o React Flow.
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, outputsKey, width, updateNodeInternals]);

  return (
    <div
      style={{
        width,
        background: "#fff",
        border: `2px solid ${border}`,
        borderRadius: 8,
        boxShadow: selected
          ? `0 0 0 3px ${color}33`
          : "0 1px 3px rgba(0,0,0,0.15)",
        fontFamily: "inherit",
        opacity: highlight && Object.keys(highlight).length && !hl ? 0.45 : 1
      }}
      title={issue || ""}
    >
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: "#78909C", width: 10, height: 10 }}
        />
      )}
      <div
        style={{
          background: color,
          color: "#fff",
          padding: "4px 8px",
          borderTopLeftRadius: 6,
          borderTopRightRadius: 6,
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
          fontWeight: 600
        }}
      >
        {Icon ? <Icon style={{ fontSize: 16 }} /> : null}
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}
        >
          {data?.label || nodeLabel(type)}
        </span>
      </div>
      <div style={{ padding: "6px 8px 18px" }}>
        <Typography
          variant="caption"
          color="textSecondary"
          component="div"
          style={{ lineHeight: 1.3, wordBreak: "break-word" }}
        >
          {nodeSummary(node, lists)}
        </Typography>
        {issue && (
          <Typography
            variant="caption"
            component="div"
            style={{ color: "#C62828", marginTop: 4, lineHeight: 1.2 }}
          >
            {issue}
          </Typography>
        )}
        {m && (
          <div
            data-testid={`node-metrics-${id}`}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              marginTop: 6,
              fontSize: 11
            }}
          >
            <span
              title={i18n.t("metrics.node.reached")}
              style={{
                background: "#ECEFF1",
                borderRadius: 4,
                padding: "1px 6px",
                fontWeight: 600
              }}
            >
              {i18n.t("metrics.node.reachedShort", { count: m.reached })}
            </span>
            {m.errors > 0 && (
              <span
                title={i18n.t("metrics.node.errors")}
                style={{
                  background: "#FFEBEE",
                  color: "#B71C1C",
                  borderRadius: 4,
                  padding: "1px 6px"
                }}
              >
                {i18n.t("metrics.node.errorsShort", { count: m.errors })}
              </span>
            )}
            {m.waitingNow > 0 && (
              <span
                title={i18n.t("metrics.node.waiting")}
                style={{
                  background: "#FFF3E0",
                  color: "#8D4B00",
                  borderRadius: 4,
                  padding: "1px 6px"
                }}
              >
                {i18n.t("metrics.node.waitingShort", { count: m.waitingNow })}
              </span>
            )}
            {m.delivery && m.delivery.total > 0 && (
              <span
                title={i18n.t("metrics.node.delivery")}
                style={{
                  background: "#E8F5E9",
                  color: "#1B5E20",
                  borderRadius: 4,
                  padding: "1px 6px"
                }}
              >
                {i18n.t("metrics.node.readShort", {
                  rate: m.delivery.readRate ?? 0
                })}
              </span>
            )}
          </div>
        )}
      </div>
      {outputs.map((handle, i) => {
        const left = `${((i + 1) / (outputs.length + 1)) * 100}%`;
        const isFail =
          handle === "fail" || handle === "timeout" || handle === "no";
        return (
          <React.Fragment key={handle}>
            <Handle
              type="source"
              id={handle}
              position={Position.Bottom}
              style={{
                left,
                background: isFail ? "#C62828" : color,
                width: 10,
                height: 10
              }}
            />
            {outputs.length > 1 && (
              <span
                style={{
                  position: "absolute",
                  bottom: 2,
                  left,
                  transform: "translateX(-50%)",
                  fontSize: 9,
                  color: "#546E7A",
                  whiteSpace: "nowrap",
                  maxWidth: 74,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  pointerEvents: "none"
                }}
              >
                {outputLabel(node, handle)}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default memo(FlowNodeView);
