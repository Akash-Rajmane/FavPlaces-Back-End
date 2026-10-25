import { pushTimeseries } from "prometheus-remote-write";
import { register } from "../middleware/metrics.js";
import logger from "./logger.js";

const pusherLogger = logger.child({ component: "metrics-pusher" });

let pushTimer = null;
let isPushing = false;

export const pushMetricsToRemote = async () => {
  const remoteUrl = process.env.PROMETHEUS_REMOTE_WRITE_URL;
  const username = process.env.PROMETHEUS_REMOTE_WRITE_USERNAME;
  const password = process.env.PROMETHEUS_REMOTE_WRITE_PASSWORD;

  if (!remoteUrl || !username || !password) {
    return;
  }

  if (isPushing) return;
  isPushing = true;

  try {
    const metricsJson = await register.getMetricsAsJSON();
    const timeseries = [];
    const now = Date.now();
    const environment = String(process.env.NODE_ENV || "development");

    for (const m of metricsJson) {
      if (!m.values || !Array.isArray(m.values)) continue;
      for (const v of m.values) {
        if (typeof v.value !== "number" || isNaN(v.value)) continue;

        const cleanLabels = {
          __name__: String(m.name),
          service: "favplaces-server",
          environment,
        };

        if (v.labels) {
          for (const [k, val] of Object.entries(v.labels)) {
            if (val !== undefined && val !== null) {
              cleanLabels[k] = String(val);
            }
          }
        }

        timeseries.push({
          labels: cleanLabels,
          samples: [
            {
              value: v.value,
              timestamp: now,
            },
          ],
        });
      }
    }

    if (timeseries.length === 0) return;

    await pushTimeseries(timeseries, {
      url: remoteUrl,
      auth: { username, password },
    });
  } catch (error) {
    pusherLogger.debug("Remote write push failed", { error: error.message });
  } finally {
    isPushing = false;
  }
};

export const startMetricsPusher = () => {
  const isEnabled =
    process.env.PROMETHEUS_REMOTE_WRITE_ENABLED !== "false" &&
    Boolean(process.env.PROMETHEUS_REMOTE_WRITE_URL);

  if (!isEnabled) {
    return;
  }

  const intervalMs = Number(process.env.PROMETHEUS_PUSH_INTERVAL_MS || 15000);

  pusherLogger.info("Starting direct cloud metrics pusher", {
    intervalMs,
    url: process.env.PROMETHEUS_REMOTE_WRITE_URL,
  });

  setTimeout(() => {
    pushMetricsToRemote().catch(() => {});
  }, 2000);

  pushTimer = setInterval(() => {
    pushMetricsToRemote().catch(() => {});
  }, intervalMs);

  if (pushTimer.unref) {
    pushTimer.unref();
  }
};

export const stopMetricsPusher = () => {
  if (pushTimer) {
    clearInterval(pushTimer);
    pushTimer = null;
  }
};
