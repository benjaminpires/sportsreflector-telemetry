import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";

export interface TelemetryMetric {
  [key: string]: unknown;
  sport?: string;
  domain?: string;
  metric_id?: string;
  id?: string;
  event_key?: string;
  metric_name?: string;
  name?: string;
  metric_type?: string;
  ar_tracking_mode?: string;
  tracking_mode?: string;
}

export interface MetricFilter {
  sport?: string;
  metric_type?: string;
  ar_tracking_mode?: string;
  event_key?: string;
  query?: string;
}

export interface ValidationErrorDetail {
  path: string;
  keyword: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationErrorDetail[];
  matching_metrics: TelemetryMetric[];
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "..", "data");

const rawTaxonomy: unknown = JSON.parse(
  readFileSync(join(dataDir, "sportsreflector_ar_metrics_taxonomy_2026.json"), "utf8")
);
const rawSchema: Record<string, unknown> = JSON.parse(
  readFileSync(join(dataDir, "sportsreflector_ar_telemetry_event.schema.json"), "utf8")
);

function extractMetrics(raw: unknown): TelemetryMetric[] {
  if (Array.isArray(raw)) return raw as TelemetryMetric[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["metrics", "definitions", "items", "data"]) {
      if (Array.isArray(obj[key])) return obj[key] as TelemetryMetric[];
    }
  }
  return [];
}

const METRICS: TelemetryMetric[] = extractMetrics(rawTaxonomy);

const Ajv2020 = (Ajv2020Module as unknown as { default?: typeof Ajv2020Module }).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as unknown as { default?: typeof addFormatsModule }).default ?? addFormatsModule;

const ajv = new (Ajv2020 as any)({
  strict: false,
  allErrors: true,
  coerceTypes: false,
  useDefaults: false,
});
(addFormats as any)(ajv);

const validateCompiled = ajv.compile(rawSchema);

const getDomainValue = (m: TelemetryMetric): string =>
  String(m.sport ?? m.domain ?? "").trim();

const getModeValue = (m: TelemetryMetric): string =>
  String(m.ar_tracking_mode ?? m.tracking_mode ?? "").trim();

export function listDomains(): string[] {
  return Array.from(new Set(METRICS.map(getDomainValue).filter(Boolean))).sort();
}

export function getMetrics(filter: MetricFilter = {}): TelemetryMetric[] {
  const sport = filter.sport?.toLowerCase();
  const metricType = filter.metric_type?.toLowerCase();
  const mode = filter.ar_tracking_mode?.toLowerCase();
  const eventKey = filter.event_key?.toLowerCase();
  const query = filter.query?.toLowerCase();

  return METRICS.filter((m) => {
    if (sport && getDomainValue(m).toLowerCase() !== sport) return false;
    if (metricType && String(m.metric_type ?? "").toLowerCase() !== metricType) return false;
    if (mode && getModeValue(m).toLowerCase() !== mode) return false;
    if (eventKey && String(m.event_key ?? "").toLowerCase() !== eventKey) return false;
    if (query && !JSON.stringify(m).toLowerCase().includes(query)) return false;
    return true;
  });
}

export function getMetric(idOrEventKey: string): TelemetryMetric | undefined {
  const target = idOrEventKey.toLowerCase();
  return METRICS.find(
    (m) =>
      String(m.metric_id ?? m.id ?? "").toLowerCase() === target ||
      String(m.event_key ?? "").toLowerCase() === target
  );
}

export function getSchema(): Record<string, unknown> {
  return structuredClone(rawSchema);
}

export function validateEvent(payload: unknown): ValidationResult {
  const valid = Boolean(validateCompiled(payload));
  const errors: ValidationErrorDetail[] = (validateCompiled.errors ?? []).map((err: any) => ({
    path: err.instancePath || "/",
    keyword: err.keyword ?? "unknown",
    message: err.message ?? "Validation error",
  }));

  let matching_metrics: TelemetryMetric[] = [];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const key = typeof obj.event_key === "string" ? obj.event_key.toLowerCase() : null;
    const mid = typeof obj.metric_id === "string" ? obj.metric_id.toLowerCase() : null;
    if (key || mid) {
      matching_metrics = METRICS.filter(
        (m) =>
          (key && String(m.event_key ?? "").toLowerCase() === key) ||
          (mid && String(m.metric_id ?? m.id ?? "").toLowerCase() === mid)
      );
    }
  }

  return { valid, errors, matching_metrics };
}