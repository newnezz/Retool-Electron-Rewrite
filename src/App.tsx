import { useMemo, useState } from "react";
import "./App.css";

type PipelineResult = {
  processedFiles: string[];
  outputFiles: string[];
  keptTitles: number;
  removedTitles: number;
};

function App() {
  const [inputFiles, setInputFiles] = useState<string[]>([]);
  const [outputFolder, setOutputFolder] = useState("");
  const [includeContains, setIncludeContains] = useState("");
  const [excludeContains, setExcludeContains] = useState("");
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const canRun = useMemo(() => inputFiles.length > 0 && outputFolder, [inputFiles, outputFolder]);

  async function addFiles() {
    const files = await window.retoolApi.pickFiles();
    setInputFiles((prev) => [...new Set([...prev, ...files])]);
  }

  async function addFolder(recursive: boolean) {
    const out = await window.retoolApi.pickFolder(recursive);
    if (out[0]) {
      setStatus(`Selected folder: ${out[0]} (${out[1] ?? "flat"})`);
    }
  }

  async function chooseOutputFolder() {
    const folder = await window.retoolApi.pickOutputFolder();
    if (folder) setOutputFolder(folder);
  }

  async function runPipeline() {
    if (!canRun || busy) return;
    setBusy(true);
    setStatus("Processing DAT files...");
    try {
      const response = (await window.retoolApi.runPipeline({
        inputFiles,
        outputFolder,
        options: {
          includeContains: includeContains.split(",").map((v) => v.trim()).filter(Boolean),
          excludeContains: excludeContains.split(",").map((v) => v.trim()).filter(Boolean),
        },
      })) as PipelineResult;
      setResult(response);
      setStatus("Done.");
    } catch (err) {
      setStatus(`Error: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  async function updateSupportData() {
    setBusy(true);
    setStatus("Updating support data...");
    try {
      const response = (await window.retoolApi.runUpdate({
        tasks: [
          {
            name: "Clone Lists",
            downloadRoot:
              "https://raw.githubusercontent.com/unexpectedpanda/retool-clonelists-metadata/main/clonelists",
            localDir: "support-data/clonelists",
          },
          {
            name: "Metadata",
            downloadRoot:
              "https://raw.githubusercontent.com/unexpectedpanda/retool-clonelists-metadata/main/metadata",
            localDir: "support-data/metadata",
          },
        ],
      })) as { checked: number; downloaded: number; failed: number };
      setStatus(
        `Support data update complete. checked=${response.checked}, downloaded=${response.downloaded}, failed=${response.failed}`
      );
    } catch (err) {
      setStatus(`Update failed: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <h1>Retool Electron (TypeScript Rewrite)</h1>

      <section className="panel">
        <h2>Input DAT Files</h2>
        <div className="row">
          <button onClick={addFiles}>Add DAT files</button>
          <button onClick={() => addFolder(false)}>Add folder</button>
          <button onClick={() => addFolder(true)}>Add folder recursive</button>
        </div>
        <ul>
          {inputFiles.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>Output + Filters</h2>
        <div className="row">
          <button onClick={chooseOutputFolder}>Choose output folder</button>
          <span>{outputFolder || "No output folder selected"}</span>
        </div>
        <label>
          Include (comma separated)
          <input value={includeContains} onChange={(e) => setIncludeContains(e.target.value)} />
        </label>
        <label>
          Exclude (comma separated)
          <input value={excludeContains} onChange={(e) => setExcludeContains(e.target.value)} />
        </label>
      </section>

      <section className="panel">
        <div className="row">
          <button disabled={!canRun || busy} onClick={runPipeline}>
            Run pipeline
          </button>
          <button disabled={busy} onClick={updateSupportData}>
            Update support data
          </button>
        </div>
        <p>{status}</p>
        {result ? (
          <div>
            <p>
              Kept: {result.keptTitles} | Removed: {result.removedTitles}
            </p>
            <h3>Output files</h3>
            <ul>
              {result.outputFiles.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default App;
