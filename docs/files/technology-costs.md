# `technology_costs.py`

## Current Role

This is the generator entry point. It defines the Factorio data directory, ordered `MOD_SETS`, default dataset, and the technology JSON output path. For each dataset it reads locale and technology data, applies labels, and writes static JSON for the React app.

Base reads `base`; Space Age reads `base`, `quality`, `elevated-rails`, `recycler`, and `space-age` in that order. Later package definitions win in the relevant reader. Keep this package order and default Base behavior unchanged unless product requirements change.