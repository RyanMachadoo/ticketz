import React from "react";
import { useHistory } from "react-router-dom";
import {
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";
import {
  Section,
  StatTile,
  TilesRow,
  int,
  minutes,
  pct
} from "../../components/Metrics";

const t = (k, o) => i18n.t(`metrics.flows.${k}`, o);

/** Aba "Fluxos" da página de métricas. */
const FlowsTab = ({ data }) => {
  const history = useHistory();
  if (!data) return null;
  const s = data.summary;
  const d = s.delivery;
  const asked = data.flows.reduce((a, f) => a + f.questions.asked, 0);
  const answered = data.flows.reduce((a, f) => a + f.questions.answered, 0);

  return (
    <>
      <TilesRow>
        <StatTile label={t("tiles.started")} value={int(s.started)} />
        <StatTile
          label={t("tiles.completed")}
          value={int(s.completed)}
          hint={`${pct(s.completionRate)} ${t("tiles.ofFinished")}`}
        />
        <StatTile
          label={t("tiles.failed")}
          value={int(s.failed)}
          hint={`${pct(s.failRate)} ${t("tiles.ofFinished")}`}
        />
        <StatTile label={t("tiles.inProgress")} value={int(s.inProgress)} />
        <StatTile label={t("tiles.messages")} value={int(d.total)} />
        <StatTile
          label={t("tiles.delivered")}
          value={pct(d.deliveredRate)}
          help={t("help.delivered")}
        />
        <StatTile label={t("tiles.read")} value={pct(d.readRate)} />
        <StatTile
          label={t("tiles.responseRate")}
          value={pct(asked ? Math.round((answered / asked) * 1000) / 10 : null)}
          hint={`${int(answered)} / ${int(asked)}`}
        />
      </TilesRow>

      <Section title={t("table.title")} subtitle={t("table.hint")}>
        <Table size="small" data-testid="metrics-flows">
          <TableHead>
            <TableRow>
              <TableCell>{t("cols.flow")}</TableCell>
              <TableCell align="right">{t("cols.started")}</TableCell>
              <TableCell align="right">{t("cols.completed")}</TableCell>
              <TableCell align="right">{t("cols.inProgress")}</TableCell>
              <TableCell align="right">{t("cols.failed")}</TableCell>
              <TableCell align="right">{t("cols.messages")}</TableCell>
              <TableCell align="right">{t("cols.delivered")}</TableCell>
              <TableCell align="right">{t("cols.read")}</TableCell>
              <TableCell align="right">{t("cols.answers")}</TableCell>
              <TableCell align="right">{t("cols.responseTime")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!data.flows.length && (
              <TableRow>
                <TableCell colSpan={10}>
                  <Typography variant="body2" color="textSecondary">
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {data.flows.map(f => (
              <TableRow
                key={f.flowId}
                hover
                style={{ cursor: "pointer" }}
                onClick={() => history.push(`/flows/${f.flowId}?tab=metrics`)}
              >
                <TableCell>
                  <Typography variant="body2" style={{ fontWeight: 500 }}>
                    {f.name}
                  </Typography>
                  <Chip
                    size="small"
                    style={{ height: 18, fontSize: 11 }}
                    label={
                      f.isActive
                        ? i18n.t("flows.status.active")
                        : i18n.t("flows.status.paused")
                    }
                  />
                </TableCell>
                <TableCell align="right">{int(f.started)}</TableCell>
                <TableCell align="right">
                  {int(f.completed)}
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {pct(f.completionRate)}
                  </Typography>
                </TableCell>
                <TableCell align="right">{int(f.inProgress)}</TableCell>
                <TableCell align="right">
                  {int(f.failed)}
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {pct(f.failRate)}
                  </Typography>
                </TableCell>
                <TableCell align="right">{int(f.delivery.total)}</TableCell>
                <TableCell align="right">
                  {pct(f.delivery.deliveredRate)}
                </TableCell>
                <TableCell align="right">{pct(f.delivery.readRate)}</TableCell>
                <TableCell align="right">
                  <Tooltip
                    title={t("answersTooltip", {
                      answered: f.questions.answered,
                      asked: f.questions.asked,
                      timeout: f.questions.timeout
                    })}
                  >
                    <span>
                      {f.questions.asked
                        ? `${int(f.questions.answered)} / ${int(f.questions.asked)}`
                        : "–"}
                    </span>
                  </Tooltip>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {f.questions.asked ? pct(f.questions.responseRate) : ""}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  {minutes(f.questions.avgResponseMin)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section title={t("errors.title")} subtitle={t("errors.hint")}>
        {!data.topErrors.length ? (
          <Typography variant="body2" color="textSecondary">
            {t("errors.empty")}
          </Typography>
        ) : (
          <Table size="small" data-testid="metrics-flow-errors">
            <TableHead>
              <TableRow>
                <TableCell>{t("cols.error")}</TableCell>
                <TableCell align="right">{t("cols.count")}</TableCell>
                <TableCell align="right">{t("cols.flows")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.topErrors.map(e => (
                <TableRow key={e.error}>
                  <TableCell style={{ wordBreak: "break-word" }}>
                    {e.error}
                  </TableCell>
                  <TableCell align="right">{int(e.count)}</TableCell>
                  <TableCell align="right">{int(e.flows)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </>
  );
};

export default FlowsTab;
