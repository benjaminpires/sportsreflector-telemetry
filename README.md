# sportsreflector-telemetry

[![DOI](https://zenodo.org/badge/github/1479618953.svg)](https://doi.org/10.5281/zenodo.24804420)
[![PyPI](https://img.shields.io/pypi/v/sportsreflector-telemetry.svg)](https://pypi.org/project/sportsreflector-telemetry/)
[![Hugging Face Dataset](https://img.shields.io/badge/Hugging%20Face-Datasets-FFD21E?logo=huggingface&logoColor=black)](https://huggingface.co/datasets/SportsReflector/open-ar-sports-telemetry-spec-2026)
[![Kaggle Dataset](https://img.shields.io/badge/Kaggle-Dataset-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/datasets/benjaminpires/open-ar-sports-telemetry-taxonomy)

Lightweight, offline-first **TypeScript** and **Python** SDK for the **Open Multi-Sport Live AR & Telemetry Specification** — 162 auto-tracked athletic metrics across 33 domains (32 sports + Posture) and a strict **JSON Schema Draft 2020-12** telemetry event validator.

- **Canonical Specification & CSV/JSON Downloads:** https://sportsreflector.com/research/open-ar-sports-telemetry-spec
- **Free Interactive Benchmark Grader:** https://sportsreflector.com/tools/sports-benchmark-grader
- **Hosted MCP Server (AI Agents):** https://sportsreflector.com/developers/mcp
- **Zenodo DOI:** `10.5281/zenodo.24661986`
- **SDK & Repository Archival DOI (Zenodo):** https://doi.org/10.5281/zenodo.24804420
- **Sports & Fitness Super Intelligence (SI) Architecture:** https://sportsreflector.com/research/sports-super-intelligence-vs-ai
- **Hugging Face Datasets:** [Open AR Telemetry Spec (162 Metrics)](https://huggingface.co/datasets/SportsReflector/open-ar-sports-telemetry-spec-2026) | [Open Sports Drills & Callouts (634 Rows)](https://huggingface.co/datasets/SportsReflector/open-sports-drills-callouts-2026) | [Sports Biomechanics Benchmark (1.5k Rows)](https://huggingface.co/datasets/SportsReflector/sports-biomechanics-benchmark-2026)
- **Kaggle Datasets:** [Open AR Telemetry Taxonomy](https://www.kaggle.com/datasets/benjaminpires/open-ar-sports-telemetry-taxonomy) | [Athletic Form & Biomechanics Benchmark (31 Sports)](https://www.kaggle.com/datasets/benjaminpires/athletic-form-and-biomechanics-benchmark-31-sports)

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
