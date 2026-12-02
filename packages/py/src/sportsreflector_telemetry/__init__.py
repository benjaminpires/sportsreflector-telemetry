"""Offline Python SDK for the SportsReflector Open AR Sports Telemetry Specification."""

from __future__ import annotations

import copy
import json
from importlib import resources
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

__all__ = [
    "list_domains",
    "get_metrics",
    "get_metric",
    "get_schema",
    "validate_event",
]

_DATA_DIR = resources.files("sportsreflector_telemetry").joinpath("data")
_RAW_TAXONOMY: Any = json.loads(
    _DATA_DIR.joinpath("sportsreflector_ar_metrics_taxonomy_2026.json").read_text(encoding="utf-8")
)
_RAW_SCHEMA: dict[str, Any] = json.loads(
    _DATA_DIR.joinpath("sportsreflector_ar_telemetry_event.schema.json").read_text(encoding="utf-8")
)


def _extract_metrics(raw: Any) -> list[dict[str, Any]]:
    if isinstance(raw, list):
        return raw
    if isinstance(raw, dict):
        for key in ("metrics", "definitions", "items", "data"):
            if isinstance(raw.get(key), list):
                return raw[key]
    return []


_METRICS: list[dict[str, Any]] = _extract_metrics(_RAW_TAXONOMY)
_VALIDATOR = Draft202012Validator(_RAW_SCHEMA, format_checker=FormatChecker())


def _domain_of(metric: dict[str, Any]) -> str:
    return str(metric.get("sport") or metric.get("domain") or "").strip()


def _mode_of(metric: dict[str, Any]) -> str:
    return str(metric.get("ar_tracking_mode") or metric.get("tracking_mode") or "").strip()


def list_domains() -> list[str]:
    """Return all sorted domains (32 sports + Posture)."""
    return sorted({_domain_of(m) for m in _METRICS if _domain_of(m)})


def get_metrics(
    *,
    sport: str | None = None,
    metric_type: str | None = None,
    ar_tracking_mode: str | None = None,
    event_key: str | None = None,
    query: str | None = None,
) -> list[dict[str, Any]]:
    """Filter the 162 telemetry metric definitions."""
    s = sport.lower() if sport else None
    t = metric_type.lower() if metric_type else None
    mode = ar_tracking_mode.lower() if ar_tracking_mode else None
    ek = event_key.lower() if event_key else None
    q = query.lower() if query else None

    results: list[dict[str, Any]] = []
    for m in _METRICS:
        if s and _domain_of(m).lower() != s:
            continue
        if t and str(m.get("metric_type") or "").lower() != t:
            continue
        if mode and _mode_of(m).lower() != mode:
            continue
        if ek and str(m.get("event_key") or "").lower() != ek:
            continue
        if q and q not in json.dumps(m).lower():
            continue
        results.append(m)
    return results


def get_metric(id_or_event_key: str) -> dict[str, Any] | None:
    """Look up a single metric definition by metric_id, id, or event_key."""
    target = id_or_event_key.lower()
    for m in _METRICS:
        if (
            str(m.get("metric_id") or m.get("id") or "").lower() == target
            or str(m.get("event_key") or "").lower() == target
        ):
            return m
    return None


def get_schema() -> dict[str, Any]:
    """Return a copy of the JSON Schema Draft 2020-12 event definition."""
    return copy.deepcopy(_RAW_SCHEMA)


def validate_event(payload: Any) -> dict[str, Any]:
    """Validate an AR telemetry event object against Draft 2020-12 without coercion."""
    errors = [
        {
            "path": "/" + "/".join(str(p) for p in err.absolute_path) if err.absolute_path else "/",
            "keyword": err.validator,
            "message": err.message,
        }
        for err in sorted(_VALIDATOR.iter_errors(payload), key=lambda e: list(e.absolute_path))
    ]

    matching_metrics: list[dict[str, Any]] = []
    if isinstance(payload, dict):
        ek = payload.get("event_key")
        mid = payload.get("metric_id")
        ek_l = ek.lower() if isinstance(ek, str) else None
        mid_l = mid.lower() if isinstance(mid, str) else None
        if ek_l or mid_l:
            matching_metrics = [
                m
                for m in _METRICS
                if (ek_l and str(m.get("event_key") or "").lower() == ek_l)
                or (mid_l and str(m.get("metric_id") or m.get("id") or "").lower() == mid_l)
            ]

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "matching_metrics": matching_metrics,
    }