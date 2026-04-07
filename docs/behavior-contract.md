# Retool Electron Behavior Contract

This document defines compatibility targets for the Electron rewrite.

## Input formats

- Accept `.dat` files in LogiqX XML format.
- Accept `.dat` files in CLRMAMEPro text format.
- Unknown formats should not crash processing.

## Core processing contract

- Parse `<game>` and `<machine>` entries from LogiqX DATs.
- Build normalized title objects with:
  - full name
  - description
  - categories
  - ROM hashes and size when present
- Apply include and exclude user filters.
- Write a new output DAT without mutating input files.

## Update support-data contract

- Support hash-based incremental updates using remote `hash.json`.
- Compare local SHA-256 with remote digest.
- Download only changed or missing files.
- Support these data domains:
  - clone lists
  - metadata
  - MIA
  - RetroAchievements

## GUI workflow contract

- User can add individual DAT files.
- User can choose input folder paths.
- User can choose output folder.
- User can run processing and view a result summary.
- User can trigger support-data update from UI.

## Packaging contract

- Build targets:
  - Windows NSIS installer
  - macOS DMG
  - Linux AppImage, DEB, RPM

## Validation contract

- Unit tests cover parser/filter behavior.
- Output files are generated for provided input files.
- Build must pass for renderer and Electron main process.
