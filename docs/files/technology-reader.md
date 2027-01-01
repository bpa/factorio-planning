# `technology_reader.py`

## Current Role

`read_technologies` loads static `technology` prototypes from each package's `prototypes/technology.lua`, then applies a limited set of direct static assignments from package update files. `build_technology_payload` exposes prerequisites, science cost/time, level information, and research-trigger presence to the technology page.

The browser payload retains statically represented `effects` entries of type `unlock-recipe`. Static update handling supports direct assignment of `effects` but does not implement arbitrary Lua update code.