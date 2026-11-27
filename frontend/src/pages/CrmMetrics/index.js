import React, { useCallback, useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  Tooltip
} from "@material-ui/core";
import { ToggleButton, ToggleButtonGroup } from "@material-ui/lab";
import GetAppIcon from "@material-ui/icons/GetApp";
import RefreshIcon from "@material-ui/icons/Refresh";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { PeriodFilter, usePeriodDefault } from "../../components/Metrics";
import FunnelTab from "./FunnelTab";
import FlowsTab from "./FlowsTab";

const useStyles = makeStyles(theme => ({
  content: {
    flex: 1,
    overflowY: "auto",
    padding: theme.spacing(1, 0),
    ...theme.scrollbarStyles
  },
  filters: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    padding: theme.spacing(1),
    marginBottom: theme.spacing(1)
  }
}));

const STUCK_OPTIONS = [3, 7, 15, 30];

/**
 * Métricas do CRM (fase 3): funis e fluxos. Validado com o Ryan (27/11/2026):
 * página própria, todos veem tudo, período por atividade OU safra (seletor),
 * "parado" escolhido na tela, exportação Excel com negócios detalhados.
 */
const CrmMetrics = () => {
  const classes = useStyles();
  const periodDefault = usePeriodDefault();
  const [tab, setTab] = useState("funnels");
  const [period, setPeriod] = useState(periodDefault);
  const [mode, setMode] = useState("activity");
  const [pipelineId, setPipelineId] = useState("");
  const [stuckDays, setStuckDays] = useState(7);
  const [pipelines, setPipelines] = useState([]);
  const [crm, setCrm] = useState(null);
  const [flows, setFlows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api
      .get("/crm/pipelines")
      .then(({ data }) => setPipelines(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const params = useCallback(
    () => ({
      from: period.from,
      to: period.to,
      mode,
      pipelineId: pipelineId || undefined,
      stuckDays
    }),
    [period, mode, pipelineId, stuckDays]
  );

  const load = useCallback(async () => {
    if (!period.from || !period.to) return;
    setLoading(true);
    try {
      if (tab === "funnels") {
        const { data } = await api.get("/crm/metrics", { params: params() });
        setCrm(data);
      } else {
        const { data } = await api.get("/flows/metrics", {
          params: { from: period.from, to: period.to }
        });
        setFlows(data);
      }
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [tab, params, period]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await api.get("/crm/metrics/export", {
        params: params(),
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `metricas-crm-${period.from}-a-${period.to}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toastError(err);
    }
    setExporting(false);
  };

  return (
    <MainContainer>
      <MainHeader>
        <Title>{i18n.t("metrics.title")}</Title>
        <MainHeaderButtonsWrapper>
          <Tooltip title={i18n.t("metrics.refresh")}>
            <span>
              <Button
                onClick={load}
                disabled={loading}
                startIcon={<RefreshIcon />}
              >
                {i18n.t("metrics.refresh")}
              </Button>
            </span>
          </Tooltip>
          {tab === "funnels" && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<GetAppIcon />}
              disabled={exporting || !crm}
              onClick={handleExport}
            >
              {i18n.t("metrics.export")}
            </Button>
          )}
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
      >
        <Tab value="funnels" label={i18n.t("metrics.tabs.funnels")} />
        <Tab value="flows" label={i18n.t("metrics.tabs.flows")} />
      </Tabs>

      <Paper variant="outlined" className={classes.filters}>
        <PeriodFilter value={period} onChange={setPeriod} />
        {tab === "funnels" && (
          <>
            <FormControl
              variant="outlined"
              size="small"
              style={{ minWidth: 190 }}
            >
              <InputLabel>{i18n.t("metrics.filters.pipeline")}</InputLabel>
              <Select
                value={pipelineId}
                label={i18n.t("metrics.filters.pipeline")}
                onChange={e => setPipelineId(e.target.value)}
                data-testid="metrics-pipeline"
              >
                <MenuItem value="">
                  {i18n.t("metrics.filters.allPipelines")}
                </MenuItem>
                {pipelines.map(p => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Tooltip title={i18n.t("metrics.filters.modeHelp")}>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={mode}
                onChange={(_, v) => v && setMode(v)}
              >
                <ToggleButton value="activity" data-testid="mode-activity">
                  {i18n.t("metrics.filters.activity")}
                </ToggleButton>
                <ToggleButton value="cohort" data-testid="mode-cohort">
                  {i18n.t("metrics.filters.cohort")}
                </ToggleButton>
              </ToggleButtonGroup>
            </Tooltip>
            <FormControl
              variant="outlined"
              size="small"
              style={{ minWidth: 150 }}
            >
              <InputLabel>{i18n.t("metrics.filters.stuck")}</InputLabel>
              <Select
                value={stuckDays}
                label={i18n.t("metrics.filters.stuck")}
                onChange={e => setStuckDays(e.target.value)}
              >
                {STUCK_OPTIONS.map(d => (
                  <MenuItem key={d} value={d}>
                    {i18n.t("metrics.filters.stuckDays", { days: d })}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </>
        )}
        {loading && <CircularProgress size={20} />}
      </Paper>

      <Box className={classes.content}>
        {tab === "funnels" ? (
          <FunnelTab
            data={crm}
            filters={{ mode, stuckDays }}
            onSelectPipeline={id => setPipelineId(id)}
            onReload={load}
          />
        ) : (
          <FlowsTab data={flows} />
        )}
      </Box>
    </MainContainer>
  );
};

export default CrmMetrics;
