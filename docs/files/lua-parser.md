# `lua_parser.py`

## Current Role

The tokenizer and `parse_prototypes` extract literal Lua tables containing a requested `type` and a string `name`. `TableReader` supports signed and unsigned numbers, strings, booleans, nil, keyed, and sequence values. The parser is used by the technology reader.

## Boundary

This is not a Lua interpreter. Function calls, computed expressions, loops, and `require` results are not evaluated. The reader may encounter a prototype table while omitting computed field values, or miss a prototype whose type/name is generated dynamically. New data loaders must surface missing required fields instead of treating absent parsed values as reliable defaults.

Add parser fixtures for each new static technology shape; do not expand into a general Lua runtime.