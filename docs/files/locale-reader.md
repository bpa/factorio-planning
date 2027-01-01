# `locale_reader.py`

## Current Role

`read_locale` merges English `.cfg` files under each package's `locale/en` directory and retains `[item-name]` and `[technology-name]`. Later packages overwrite earlier labels. Missing labels fall back to internal prototype names in the page writer.