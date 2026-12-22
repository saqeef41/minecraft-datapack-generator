import React, { useMemo, useState } from "react";
import JSZip from "jszip";

const MC_VERSIONS = [
  { label: "1.16 - 1.16.1", packFormat: 5, folderStyle: "legacy", usesFormatRange: false },
  { label: "1.16.2 - 1.16.5", packFormat: 6, folderStyle: "legacy", usesFormatRange: false },
  { label: "1.19.4", packFormat: 12, folderStyle: "legacy", usesFormatRange: false },
  { label: "1.20.1", packFormat: 15, folderStyle: "legacy", usesFormatRange: false },
  { label: "1.21.11", packFormat: 61, folderStyle: "modern", usesFormatRange: false },
  { label: "26.1", packFormat: 101, folderStyle: "modern", usesFormatRange: true, minFormat: [101, 0], maxFormat: [101, 99] },
  { label: "26.2", packFormat: 114, folderStyle: "modern", usesFormatRange: true, minFormat: [114, 0], maxFormat: [114, 99] },
  { label: "26.3", packFormat: 127, folderStyle: "modern", usesFormatRange: true, minFormat: [127, 0], maxFormat: [127, 99] },
  { label: "26.4", packFormat: 128, folderStyle: "modern", usesFormatRange: true, minFormat: [128, 0], maxFormat: [128, 99] }
];

const THEMES = {
  dark: {
    name: "Dark Mode",
    bg: "#0b0f17",
    surface: "#131a26",
    surfaceAlt: "#0c111a",
    border: "#253247",
    text: "#e6edf3",
    muted: "#94a3b8",
    accent: "#22c55e",
    accentText: "#052e16",
    primaryBtn: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)",
    primaryText: "#ffffff",
    codeBg: "#070a10",
    codeText: "#e2e8f0",
    shadow: "0 12px 30px rgba(0, 0, 0, 0.35)"
  },
  light: {
    name: "Light Mode",
    bg: "#f4f7fb",
    surface: "#ffffff",
    surfaceAlt: "#f8fafc",
    border: "#cbd5e1",
    text: "#0f172a",
    muted: "#475569",
    accent: "#16a34a",
    accentText: "#ffffff",
    primaryBtn: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
    primaryText: "#ffffff",
    codeBg: "#0f172a",
    codeText: "#f8fafc",
    shadow: "0 10px 24px rgba(15, 23, 42, 0.08)"
  },
  emerald: {
    name: "Emerald Craft",
    bg: "#071512",
    surface: "#0d241f",
    surfaceAlt: "#091b17",
    border: "#1c4a40",
    text: "#ecfdf5",
    muted: "#86efac",
    accent: "#10b981",
    accentText: "#032219",
    primaryBtn: "linear-gradient(135deg, #059669 0%, #34d399 100%)",
    primaryText: "#042117",
    codeBg: "#04100d",
    codeText: "#d1fae5",
    shadow: "0 12px 30px rgba(0, 0, 0, 0.4)"
  },
  sunset: {
    name: "Sunset Nether",
    bg: "#170c14",
    surface: "#261320",
    surfaceAlt: "#1d0e18",
    border: "#4d233d",
    text: "#fff1f2",
    muted: "#fda4af",
    accent: "#fb7185",
    accentText: "#2a0610",
    primaryBtn: "linear-gradient(135deg, #e11d48 0%, #f97316 100%)",
    primaryText: "#ffffff",
    codeBg: "#11070d",
    codeText: "#ffe4e6",
    shadow: "0 12px 30px rgba(0, 0, 0, 0.4)"
  },
  cyber: {
    name: "Cyber Neon",
    bg: "#090b1a",
    surface: "#121633",
    surfaceAlt: "#0d1026",
    border: "#2d3573",
    text: "#eef2ff",
    muted: "#a5b4fc",
    accent: "#38bdf8",
    accentText: "#061b29",
    primaryBtn: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
    primaryText: "#ffffff",
    codeBg: "#050714",
    codeText: "#e0f2fe",
    shadow: "0 12px 30px rgba(0, 0, 0, 0.45)"
  }
};

export default function App() {
  const [packName, setPackName] = useState("liam_datapack");
  const [description, setDescription] = useState("Datapack dibuat oleh liam blox");
  const [versionIdx, setVersionIdx] = useState(5); // 26.1
  const [idea, setIdea] = useState("Grass block menjatuhkan diamond dan emerald saat dihancurkan");
  const [author, setAuthor] = useState("liam blox");
  const [themeKey, setThemeKey] = useState("dark");
  const [selectedFile, setSelectedFile] = useState("pack.mcmeta");
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const theme = THEMES[themeKey] || THEMES.dark;
  const selectedVersion = MC_VERSIONS[versionIdx];
  const safeNamespace = (packName || "custom_pack")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_");

  const files = useMemo(() => {
    const isModern = selectedVersion.folderStyle === "modern";
    const funcFolder = isModern ? "function" : "functions";
    const lootFolder = isModern ? "loot_table" : "loot_tables";

    const packMetaObj = selectedVersion.usesFormatRange
      ? {
          pack: {
            description: `${description} (${selectedVersion.label})`,
            pack_format: selectedVersion.packFormat,
            min_format: selectedVersion.minFormat,
            max_format: selectedVersion.maxFormat
          }
        }
      : {
          pack: {
            pack_format: selectedVersion.packFormat,
            description: `${description} (${selectedVersion.label})`
          }
        };

    return {
      "pack.mcmeta": JSON.stringify(packMetaObj, null, 2),
      [`data/minecraft/tags/${funcFolder}/load.json`]: JSON.stringify(
        { values: [`${safeNamespace}:load`] },
        null,
        2
      ),
      [`data/minecraft/tags/${funcFolder}/tick.json`]: JSON.stringify(
        { values: [`${safeNamespace}:tick`] },
        null,
        2
      ),
      [`data/${safeNamespace}/${funcFolder}/load.mcfunction`]: [
        `# Generated by ${author} Datapack Generator`,
        `# Idea: ${idea}`,
        `tellraw @a {"text":"[${safeNamespace}] Datapack loaded for MC ${selectedVersion.label} by ${author}","color":"green"}`
      ].join("\n"),
      [`data/${safeNamespace}/${funcFolder}/tick.mcfunction`]: [
        `# Tick loop for ${safeNamespace}`,
        `execute as @a at @s run particle minecraft:end_rod ~ ~2.2 ~ 0.1 0.1 0.1 0.01 1`
      ].join("\n"),
      [`data/${safeNamespace}/${lootFolder}/blocks/grass_block.json`]: JSON.stringify(
        {
          type: "minecraft:block",
          pools: [
            {
              rolls: 1,
              entries: [
                { type: "minecraft:item", name: "minecraft:diamond", weight: 20 },
                { type: "minecraft:item", name: "minecraft:emerald", weight: 30 },
                { type: "minecraft:item", name: "minecraft:dirt", weight: 50 }
              ]
            }
          ]
        },
        null,
        2
      )
    };
  }, [safeNamespace, description, selectedVersion, idea, author]);

  const fileNames = Object.keys(files);
  const currentContent = files[selectedFile] ?? files[fileNames[0]];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const root = zip.folder(safeNamespace);
      Object.entries(files).forEach(([path, content]) => {
        root.file(path, content);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeNamespace}_MC_${selectedVersion.label.replace(/\s+/g, "_")}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const cardStyle = {
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    borderRadius: 16,
    padding: 18,
    boxShadow: theme.shadow
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    marginTop: 6,
    marginBottom: 14,
    padding: "10px 12px",
    borderRadius: 10,
    border: `1px solid ${theme.border}`,
    background: theme.surfaceAlt,
    color: theme.text,
    fontSize: 14,
    outline: "none"
  };

  const pillBtn = (active) => ({
    padding: "8px 12px",
    borderRadius: 999,
    border: `1px solid ${active ? theme.accent : theme.border}`,
    background: active ? theme.accent : theme.surfaceAlt,
    color: active ? theme.accentText : theme.text,
    fontWeight: 600,
    fontSize: 12,
    cursor: "pointer",
    transition: "all 0.18s ease"
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.bg,
        color: theme.text,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: 24,
        transition: "background 0.25s ease, color 0.25s ease"
      }}
    >
      <div style={{ maxWidth: 1160, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 20
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 28, letterSpacing: "-0.02em" }}>
              Minecraft Datapack Generator
            </h1>
            <p style={{ margin: "6px 0 0", color: theme.muted, fontSize: 14 }}>
              by <strong>{author}</strong> • Namespace: <code>{safeNamespace}</code> • Versi:{" "}
              <strong>{selectedVersion.label}</strong>
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {Object.entries(THEMES).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setThemeKey(key)}
                  style={pillBtn(themeKey === key)}
                >
                  {cfg.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isExporting}
              style={{
                padding: "11px 18px",
                borderRadius: 12,
                border: "none",
                background: theme.primaryBtn,
                color: theme.primaryText,
                fontWeight: 700,
                fontSize: 14,
                cursor: isExporting ? "wait" : "pointer",
                boxShadow: theme.shadow,
                opacity: isExporting ? 0.75 : 1
              }}
            >
              {isExporting ? "Menyiapkan ZIP..." : "Download Datapack (.zip)"}
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18 }}>
          <div style={cardStyle}>
            <label style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>
              Nama Datapack / Namespace
            </label>
            <input
              style={inputStyle}
              value={packName}
              onChange={(e) => setPackName(e.target.value)}
            />

            <label style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>
              Versi Minecraft
            </label>
            <select
              style={inputStyle}
              value={versionIdx}
              onChange={(e) => setVersionIdx(Number(e.target.value))}
            >
              {MC_VERSIONS.map((v, idx) => (
                <option key={v.label} value={idx}>
                  {v.label} (format {v.packFormat})
                </option>
              ))}
            </select>

            <label style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>Author</label>
            <input
              style={inputStyle}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />

            <label style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>Deskripsi</label>
            <input
              style={inputStyle}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>
              Ide Datapack
            </label>
            <textarea
              rows={4}
              style={{ ...inputStyle, marginBottom: 0, resize: "vertical" }}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
          </div>

          <div style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                marginBottom: 14,
                flexWrap: "wrap"
              }}
            >
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                {fileNames.map((name) => {
                  const active = selectedFile === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setSelectedFile(name)}
                      style={{
                        padding: "7px 12px",
                        borderRadius: 10,
                        border: `1px solid ${active ? theme.accent : theme.border}`,
                        background: active ? theme.accent : theme.surfaceAlt,
                        color: active ? theme.accentText : theme.text,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      {name.split("/").pop()}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.text,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                {copied ? "Tersalin!" : "Copy File"}
              </button>
            </div>

            <div style={{ fontSize: 12, color: theme.muted, marginBottom: 8 }}>{selectedFile}</div>
            <pre
              style={{
                margin: 0,
                background: theme.codeBg,
                border: `1px solid ${theme.border}`,
                color: theme.codeText,
                padding: 16,
                borderRadius: 12,
                overflowX: "auto",
                fontSize: 13,
                lineHeight: 1.55
              }}
            >
              {currentContent}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
```[cite: 12]
