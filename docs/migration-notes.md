# Migration Notes: Python Retool to Electron Retool

## What changed

- UI moved from PySide to Electron + React.
- Processing moved to TypeScript modules under `src/core`.
- Update workflow moved to TypeScript hash-based updater.

## Preserved behavior

- DAT import from local files.
- Output DAT generation with filtered titles.
- Support-data update using hash comparison.

## Current compatibility scope

- LogiqX parsing: implemented.
- CLRMAMEPro header parsing: implemented.
- Basic include/exclude filtering: implemented.

## Follow-up parity tasks

- Port full 1G1R title-selection logic from Python modules.
- Port full clone-list variants orchestration.
- Port all override/filter modes exactly.
- Expand fixture parity tests against existing `tests/goldens`.

## Rollback strategy

- Python `retool.py` and `retoolgui.py` remain unchanged in root repository.
- Electron rewrite lives under `electron-retool` and can be developed in parallel.
