/// <reference types="vite/client" />

interface Window {
  retoolApi: {
    pickFiles: () => Promise<string[]>;
    pickCloneList: () => Promise<string>;
    pickFolder: (recursive: boolean) => Promise<string[]>;
    pickOutputFolder: () => Promise<string>;
    runPipeline: (payload: unknown) => Promise<unknown>;
    runUpdate: (payload: unknown) => Promise<unknown>;
    loadConfig: (configPath: string) => Promise<unknown>;
    saveConfig: (configPath: string, cfg: unknown) => Promise<void>;
  };
}
