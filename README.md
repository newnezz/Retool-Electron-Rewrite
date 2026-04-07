# Retool Electron Rewrite

Electron + React + TypeScript rewrite for Retool.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Package installers

```bash
npm run dist
```

This project is configured for:

- Windows (NSIS)
- macOS (DMG)
- Linux (AppImage, DEB, RPM)

## Structure

- `electron/`: Electron main + preload process
- `src/core/`: TypeScript processing engine
- `src/`: React renderer UI
- `docs/behavior-contract.md`: migration behavior contract
- `docs/migration-notes.md`: migration scope and compatibility notes
# Retool-Electron-Rewrite
