import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runRetoolPipeline } from "../src/core/engine.js";
import { runSupportDataUpdate } from "../src/core/updater.js";
import { loadUserConfig, saveUserConfig } from "../src/core/config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
const { app, BrowserWindow, dialog, ipcMain } = require("electron");

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 840,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../../dist/index.html"));
  }
}

app.whenReady().then(() => {
  ipcMain.handle("pick-files", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile", "multiSelections"],
      filters: [{ name: "DAT files", extensions: ["dat"] }],
    });
    return result.canceled ? [] : result.filePaths;
  });
  ipcMain.handle("pick-clonelist", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Clone list", extensions: ["json"] }],
    });
    return result.canceled ? "" : result.filePaths[0];
  });

  ipcMain.handle("pick-folder", async (_evt: unknown, recursive: boolean) => {
    const result = await dialog.showOpenDialog({
      properties: ["openDirectory"],
    });
    if (result.canceled || !result.filePaths[0]) return [];
    return [result.filePaths[0], recursive ? "recursive" : "flat"];
  });

  ipcMain.handle("pick-output-folder", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openDirectory", "createDirectory"],
    });
    return result.canceled ? "" : result.filePaths[0];
  });

  ipcMain.handle("run-pipeline", async (_evt: unknown, payload: Parameters<typeof runRetoolPipeline>[0]) => runRetoolPipeline(payload));
  ipcMain.handle("run-update", async (_evt: unknown, payload: Parameters<typeof runSupportDataUpdate>[0]) => runSupportDataUpdate(payload));
  ipcMain.handle("load-config", async (_evt: unknown, configPath: string) => loadUserConfig(configPath));
  ipcMain.handle("save-config", async (_evt: unknown, configPath: string, cfg: Parameters<typeof saveUserConfig>[1]) =>
    saveUserConfig(configPath, cfg)
  );

  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
