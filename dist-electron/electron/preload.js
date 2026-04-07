import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("retoolApi", {
    pickFiles: () => ipcRenderer.invoke("pick-files"),
    pickCloneList: () => ipcRenderer.invoke("pick-clonelist"),
    pickFolder: (recursive) => ipcRenderer.invoke("pick-folder", recursive),
    pickOutputFolder: () => ipcRenderer.invoke("pick-output-folder"),
    runPipeline: (payload) => ipcRenderer.invoke("run-pipeline", payload),
    runUpdate: (payload) => ipcRenderer.invoke("run-update", payload),
    loadConfig: (configPath) => ipcRenderer.invoke("load-config", configPath),
    saveConfig: (configPath, cfg) => ipcRenderer.invoke("save-config", configPath, cfg),
});
