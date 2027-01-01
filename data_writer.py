from __future__ import annotations

import json
from pathlib import Path
from typing import Any


def write_technology_data(datasets: dict[str, dict[str, Any]], output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(datasets, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

