# sportsreflector-telemetry

Lightweight, offline-first **TypeScript** and **Python** SDK for the **Open Multi-Sport Live AR & Telemetry Specification** — 162 auto-tracked athletic metrics across 33 domains (32 sports + Posture) and a strict **JSON Schema Draft 2020-12** telemetry event validator.

- **Canonical Specification & CSV/JSON Downloads:** https://sportsreflector.com/research/open-ar-sports-telemetry-spec
- **Free Interactive Benchmark Grader:** https://sportsreflector.com/tools/sports-benchmark-grader
- **Hosted MCP Server (AI Agents):** https://sportsreflector.com/developers/mcp
- **Zenodo DOI:** `10.5281/zenodo.24661986`

## Install

### TypeScript / JavaScript (npm)
bash
npm install sportsreflector-telemetry


### Python (PyPI)
bash
pip install sportsreflector-telemetry


## Quickstart

### TypeScript
ts
import { listDomains, getMetrics, getSchema, validateEvent } from "sportsreflector-telemetry";

console.log(listDomains().length); // 33 (32 sports + Posture)
console.log(getMetrics({ sport: "Boxing" }).length);

const result = validateEvent(payload);
console.log(result.valid, result.errors);


### Python
python
from sportsreflector_telemetry import list_domains, get_metrics, get_schema, validate_event

print(len(list_domains()))  # 33 (32 sports + Posture)
print(len(get_metrics(sport="Boxing")))

result = validate_event(payload)
print(result["valid"], result["errors"])


## License

- SDK code: **MIT**
- Bundled taxonomy & JSON Schema (`10.5281/zenodo.24661986`): **CC BY 4.0**

Reference bands, fault thresholds, and coaching cues are provided for educational reference and are not validated clinical or performance standards.