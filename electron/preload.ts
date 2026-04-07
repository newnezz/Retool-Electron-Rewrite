import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("retoolApi", {
  pickFiles: () => ipcRenderer.invoke("pick-files"),
  pickCloneList: () => ipcRenderer.invoke("pick-clonelist"),
  pickFolder: (recursive: boolean) => ipcRenderer.invoke("pick-folder", recursive),
  pickOutputFolder: () => ipcRenderer.invoke("pick-output-folder"),
  runPipeline: (payload: unknown) => ipcRenderer.invoke("run-pipeline", payload),
  runUpdate: (payload: unknown) => ipcRenderer.invoke("run-update", payload),
  loadConfig: (configPath: string) => ipcRenderer.invoke("load-config", configPath),
  saveConfig: (configPath: string, cfg: unknown) =>
    ipcRenderer.invoke("save-config", configPath, cfg),
});
