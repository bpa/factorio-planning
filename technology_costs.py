#!/usr/bin/env python3
"""Build the Factorio technology-cost page."""

from __future__ import annotations

import os
import sys
from pathlib import Path

from data_writer import write_technology_data
from locale_reader import read_locale
from technology_reader import build_technology_payload, read_technologies

DEFAULT_DATA_DIR = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Factorio\data")
FACTORIO_DATA = Path(os.environ.get("FACTORIO_DATA", os.environ.get("FACTORIO_DATA_DIR", str(DEFAULT_DATA_DIR))))
MOD_SETS = {
    "base": ("base",),
    "space-age": ("base", "quality", "elevated-rails", "recycler", "space-age"),
}
DATA_OUTPUT = Path(__file__).parent / "public" / "data"
TECHNOLOGY_OUTPUT = DATA_OUTPUT / "technologies.json"


def main() -> int:
    if not FACTORIO_DATA.is_dir():
        print(f"Error: Factorio data directory does not exist: {FACTORIO_DATA}", file=sys.stderr)
        return 1
    try:
        technology_datasets = {}
        for mod_name, packages in MOD_SETS.items():
            missing = [package for package in packages if not (FACTORIO_DATA / package).is_dir()]
            if missing:
                raise ValueError(f"Missing {mod_name} data packages under {FACTORIO_DATA}: {', '.join(missing)}")
            localized = read_locale(FACTORIO_DATA, packages)
            technology_prototypes = read_technologies(FACTORIO_DATA, packages)
            if not technology_prototypes:
                raise ValueError(f"No technology prototypes found for {mod_name} under {FACTORIO_DATA}")
            technology_datasets[mod_name] = build_technology_payload(technology_prototypes, localized["technology-name"])

        write_technology_data(technology_datasets, TECHNOLOGY_OUTPUT)
    except (OSError, UnicodeError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    print(f"Created {TECHNOLOGY_OUTPUT.resolve()} with {len(technology_datasets['base'])} Base and {len(technology_datasets['space-age'])} Space Age technologies.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
