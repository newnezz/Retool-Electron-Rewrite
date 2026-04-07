import { useMemo, useState } from "react";
import "./App.css";
import type { MatchMode } from "./core/types";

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
  const [postFilters, setPostFilters] = useState("");
  const [matchMode, setMatchMode] = useState<MatchMode>("contains");
  const [enable1g1r, setEnable1g1r] = useState(true);
  const [regionOrder, setRegionOrder] = useState("USA,Europe,Japan,World,Asia");
  const [languageOrder, setLanguageOrder] = useState(
    "English,Japanese,French,German,Spanish,Italian"
  );
  const [cloneListPath, setCloneListPath] = useState("");
  const [globalInclude, setGlobalInclude] = useState("");
  const [globalExclude, setGlobalExclude] = useState("");
  const [systemInclude, setSystemInclude] = useState("");
  const [systemExclude, setSystemExclude] = useState("");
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

  async function chooseCloneList() {
    const file = await window.retoolApi.pickCloneList();
    if (file) setCloneListPath(file);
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
          includes: includeContains
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          excludes: excludeContains
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          postFilters: postFilters
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
        },
        selection: {
          enable1g1r,
          regionOrder: regionOrder.split(",").map((v) => v.trim()).filter(Boolean),
          languageOrder: languageOrder.split(",").map((v) => v.trim()).filter(Boolean),
          cloneListPath: cloneListPath || undefined,
        },
        overrides: {
          globalIncludes: globalInclude
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          globalExcludes: globalExclude
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          systemIncludes: systemInclude
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          systemExcludes: systemExclude
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          systemPostFilters: postFilters
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((value) => ({ value, mode: matchMode })),
          globalPostFilters: [],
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
        <div className="row">
          <button onClick={chooseCloneList}>Choose clone list</button>
          <span>{cloneListPath || "No clone list selected"}</span>
        </div>
        <label>
          Include (comma separated)
          <input value={includeContains} onChange={(e) => setIncludeContains(e.target.value)} />
        </label>
        <label>
          Exclude (comma separated)
          <input value={excludeContains} onChange={(e) => setExcludeContains(e.target.value)} />
        </label>
        <label>
          Post filters (comma separated)
          <input value={postFilters} onChange={(e) => setPostFilters(e.target.value)} />
        </label>
        <label>
          Match mode
          <select value={matchMode} onChange={(e) => setMatchMode(e.target.value as MatchMode)}>
            <option value="contains">contains</option>
            <option value="full">full</option>
            <option value="regex">regex</option>
          </select>
        </label>
        <label>
          1G1R parent selection
          <input
            type="checkbox"
            checked={enable1g1r}
            onChange={(e) => setEnable1g1r(e.target.checked)}
          />
        </label>
        <label>
          Region order (comma separated)
          <input value={regionOrder} onChange={(e) => setRegionOrder(e.target.value)} />
        </label>
        <label>
          Language order (comma separated)
          <input value={languageOrder} onChange={(e) => setLanguageOrder(e.target.value)} />
        </label>
        <label>
          Global include rules (comma separated)
          <input value={globalInclude} onChange={(e) => setGlobalInclude(e.target.value)} />
        </label>
        <label>
          Global exclude rules (comma separated)
          <input value={globalExclude} onChange={(e) => setGlobalExclude(e.target.value)} />
        </label>
        <label>
          System include rules (comma separated)
          <input value={systemInclude} onChange={(e) => setSystemInclude(e.target.value)} />
        </label>
        <label>
          System exclude rules (comma separated)
          <input value={systemExclude} onChange={(e) => setSystemExclude(e.target.value)} />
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
