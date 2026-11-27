import React, { useState } from "react";
import {
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";
import { formatCurrency, sourceLabel } from "../../components/Crm/utils";
import DealModal from "../../components/Crm/DealModal";
import {
  InlineBar,
  Section,
  StatTile,
  TilesRow,
  days,
  int,
  pct
} from "../../components/Metrics";

const t = (k, o) => i18n.t(`metrics.crm.${k}`, o);
const KIND_COLORS = { won: "#2E7D32", lost: "#C62828" };

/** Aba "Funis" da página de métricas. */
const FunnelTab = ({ data, filters, onSelectPipeline, onReload }) => {
  const [dealId, setDealId] = useState(null);
  if (!data) return null;
  const s = data.summary;
  const cohort = filters.mode === "cohort";
  const funnel = data.funnel;
  const maxEntered = funnel
    ? Math.max(0, ...funnel.rows.map(r => r.entered))
    : 0;
  const maxLost = Math.max(0, ...data.lostReasons.map(r => r.count));

  return (
    <>
      <DealModal
        open={!!dealId}
        dealId={dealId}
        onClose={() => setDealId(null)}
        onSaved={onReload}
      />
      <TilesRow>
        <StatTile
          label={cohort ? t("tiles.cohortCreated") : t("tiles.created")}
          value={int(s.created)}
        />
        <StatTile
          label={t("tiles.won")}
          value={int(s.won)}
          hint={formatCurrency(s.wonValue)}
        />
        <StatTile
          label={t("tiles.lost")}
          value={int(s.lost)}
          hint={formatCurrency(s.lostValue)}
        />
        <StatTile
          label={t("tiles.winRate")}
          value={pct(s.winRate)}
          help={t("help.winRate")}
        />
        <StatTile
          label={t("tiles.avgTicket")}
          value={s.avgTicket === null ? null : formatCurrency(s.avgTicket)}
        />
        <StatTile
          label={t("tiles.cycle")}
          value={days(s.avgCycleDays)}
          help={t("help.cycle")}
        />
        <StatTile
          label={t("tiles.openNow")}
          value={int(s.openNow)}
          hint={formatCurrency(s.openNowValue)}
          help={t("help.openNow")}
        />
        <StatTile
          label={t("tiles.stuck", { days: filters.stuckDays })}
          value={int(s.stuck)}
        />
      </TilesRow>

      {funnel ? (
        <Section
          title={t("funnel.title")}
          subtitle={cohort ? t("funnel.cohortHint") : t("funnel.activityHint")}
          actions={
            <Typography variant="body2">
              {t("funnel.overall")}: <b>{pct(funnel.overallConversion)}</b>
            </Typography>
          }
        >
          <Table size="small" data-testid="metrics-funnel">
            <TableHead>
              <TableRow>
                <TableCell>{t("cols.stage")}</TableCell>
                <TableCell style={{ width: "22%" }}>
                  {cohort ? t("cols.reached") : t("cols.entered")}
                </TableCell>
                <TableCell align="right">{t("cols.advanced")}</TableCell>
                <TableCell align="right">{t("cols.conversion")}</TableCell>
                <TableCell align="right">{t("cols.avgDays")}</TableCell>
                <TableCell align="right">{t("cols.openNow")}</TableCell>
                <TableCell align="right">{t("cols.openValue")}</TableCell>
                <TableCell align="right">
                  {t("cols.stuck", { days: filters.stuckDays })}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {funnel.rows.map(r => (
                <TableRow key={r.stageId}>
                  <TableCell>
                    <Box
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 2,
                          background:
                            KIND_COLORS[r.kind] || r.color || "#90A4AE"
                        }}
                      />
                      {r.name}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <Box style={{ width: 36, textAlign: "right" }}>
                        {int(r.entered)}
                      </Box>
                      <InlineBar
                        value={r.entered}
                        max={maxEntered}
                        title={`${r.name}: ${int(r.entered)}`}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    {r.advanced === null ? "" : int(r.advanced)}
                  </TableCell>
                  <TableCell align="right">
                    {r.kind === "open" ? pct(r.conversion) : ""}
                  </TableCell>
                  <TableCell align="right">
                    {r.kind === "open" ? days(r.avgDays) : ""}
                  </TableCell>
                  <TableCell align="right">
                    {r.openNow === null ? "" : int(r.openNow)}
                  </TableCell>
                  <TableCell align="right">
                    {r.openValue === null ? "" : formatCurrency(r.openValue)}
                  </TableCell>
                  <TableCell align="right">
                    {r.stuck === null ? "" : int(r.stuck)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      ) : (
        <Section title={t("pipelines.title")} subtitle={t("pipelines.hint")}>
          <Table size="small" data-testid="metrics-pipelines">
            <TableHead>
              <TableRow>
                <TableCell>{t("cols.pipeline")}</TableCell>
                <TableCell align="right">{t("cols.created")}</TableCell>
                <TableCell align="right">{t("cols.won")}</TableCell>
                <TableCell align="right">{t("cols.lost")}</TableCell>
                <TableCell align="right">{t("cols.winRate")}</TableCell>
                <TableCell align="right">{t("cols.wonValue")}</TableCell>
                <TableCell align="right">{t("cols.openNow")}</TableCell>
                <TableCell align="right">{t("cols.openValue")}</TableCell>
                <TableCell align="right">
                  {t("cols.stuck", { days: filters.stuckDays })}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.pipelines.map(p => (
                <TableRow
                  key={p.pipelineId}
                  hover
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectPipeline(p.pipelineId)}
                >
                  <TableCell>
                    <Box
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 2,
                          background: p.color || "#90A4AE"
                        }}
                      />
                      {p.name}
                    </Box>
                  </TableCell>
                  <TableCell align="right">{int(p.created)}</TableCell>
                  <TableCell align="right">{int(p.won)}</TableCell>
                  <TableCell align="right">{int(p.lost)}</TableCell>
                  <TableCell align="right">{pct(p.winRate)}</TableCell>
                  <TableCell align="right">
                    {formatCurrency(p.wonValue)}
                  </TableCell>
                  <TableCell align="right">{int(p.openNow)}</TableCell>
                  <TableCell align="right">
                    {formatCurrency(p.openNowValue)}
                  </TableCell>
                  <TableCell align="right">{int(p.stuck)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}

      <Box style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Box style={{ flex: "2 1 520px", minWidth: 0 }}>
          <Section title={t("users.title")}>
            <Table size="small" data-testid="metrics-users">
              <TableHead>
                <TableRow>
                  <TableCell>{t("cols.user")}</TableCell>
                  <TableCell align="right">{t("cols.created")}</TableCell>
                  <TableCell align="right">{t("cols.won")}</TableCell>
                  <TableCell align="right">{t("cols.lost")}</TableCell>
                  <TableCell align="right">{t("cols.winRate")}</TableCell>
                  <TableCell align="right">{t("cols.wonValue")}</TableCell>
                  <TableCell align="right">{t("cols.open")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!data.users.length && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography variant="body2" color="textSecondary">
                        {t("empty")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {data.users.map(u => (
                  <TableRow key={u.userId || 0}>
                    <TableCell>{u.name || t("noOwner")}</TableCell>
                    <TableCell align="right">{int(u.created)}</TableCell>
                    <TableCell align="right">{int(u.won)}</TableCell>
                    <TableCell align="right">{int(u.lost)}</TableCell>
                    <TableCell align="right">{pct(u.winRate)}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(u.wonValue)}
                    </TableCell>
                    <TableCell align="right">{int(u.open)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>
        </Box>
        <Box style={{ flex: "1 1 360px", minWidth: 0 }}>
          <Section title={t("sources.title")}>
            <Table size="small" data-testid="metrics-sources">
              <TableHead>
                <TableRow>
                  <TableCell>{t("cols.source")}</TableCell>
                  <TableCell align="right">{t("cols.created")}</TableCell>
                  <TableCell align="right">{t("cols.won")}</TableCell>
                  <TableCell align="right">{t("cols.winRate")}</TableCell>
                  <TableCell align="right">{t("cols.wonValue")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!data.sources.length && (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography variant="body2" color="textSecondary">
                        {t("empty")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {data.sources.map(r => (
                  <TableRow key={r.source}>
                    <TableCell>{sourceLabel(r.source)}</TableCell>
                    <TableCell align="right">{int(r.created)}</TableCell>
                    <TableCell align="right">{int(r.won)}</TableCell>
                    <TableCell align="right">{pct(r.winRate)}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(r.wonValue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>
        </Box>
      </Box>

      <Box style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Box style={{ flex: "1 1 380px", minWidth: 0 }}>
          <Section title={t("lost.title")}>
            {!data.lostReasons.length && (
              <Typography variant="body2" color="textSecondary">
                {t("lost.empty")}
              </Typography>
            )}
            {data.lostReasons.map(r => (
              <Box
                key={r.reason || "_"}
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(120px, 1fr) 2fr 90px",
                  gap: 8,
                  alignItems: "center",
                  padding: "4px 0"
                }}
              >
                <Typography variant="body2" noWrap title={r.reason || ""}>
                  {r.reason || t("lost.noReason")}
                </Typography>
                <InlineBar
                  value={r.count}
                  max={maxLost}
                  title={`${r.reason || t("lost.noReason")}: ${int(r.count)} (${pct(
                    r.share
                  )}) · ${formatCurrency(r.value)}`}
                />
                <Typography variant="body2" align="right">
                  {int(r.count)} · {pct(r.share)}
                </Typography>
              </Box>
            ))}
          </Section>
        </Box>
        <Box style={{ flex: "2 1 520px", minWidth: 0 }}>
          <Section
            title={t("stuck.title", { days: filters.stuckDays })}
            subtitle={
              data.stuckTotal > data.stuck.length
                ? t("stuck.limited", {
                    shown: data.stuck.length,
                    total: data.stuckTotal
                  })
                : t("stuck.hint")
            }
          >
            <Box style={{ maxHeight: 360, overflowY: "auto" }}>
              <Table size="small" stickyHeader data-testid="metrics-stuck">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("cols.deal")}</TableCell>
                    <TableCell>{t("cols.stage")}</TableCell>
                    <TableCell>{t("cols.user")}</TableCell>
                    <TableCell align="right">{t("cols.value")}</TableCell>
                    <TableCell align="right">{t("cols.daysInStage")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!data.stuck.length && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography variant="body2" color="textSecondary">
                          {t("stuck.empty")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {data.stuck.map(d => (
                    <TableRow
                      key={d.dealId}
                      hover
                      style={{ cursor: "pointer" }}
                      onClick={() => setDealId(d.dealId)}
                    >
                      <TableCell>
                        <Typography variant="body2" style={{ fontWeight: 500 }}>
                          {d.title}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {d.contactName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{d.stageName}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {d.pipelineName}
                        </Typography>
                      </TableCell>
                      <TableCell>{d.userName || t("noOwner")}</TableCell>
                      <TableCell align="right">
                        {formatCurrency(d.value)}
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={`${d.days} ${i18n.t("metrics.units.days")}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Section>
        </Box>
      </Box>
    </>
  );
};

export default FunnelTab;
