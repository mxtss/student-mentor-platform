
"use client";

import Editor from "@monaco-editor/react";

type Props = {
  code: string;
  language: string;
  readOnly: boolean;
  onChange: (v: string) => void;
};

export default function CodeEditor({
  code,
  language,
  readOnly,
  onChange,
}: Props) {
  return (
    <div className="h-full min-h-[450px] overflow-hidden rounded-xl border border-white/5 bg-[#191a28]">
      <Editor
        height="100%"
        theme="vs-dark"
        language={language}
        value={code}
        onChange={(v) => onChange(v ?? "")}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', Consolas, monospace",
          fontLigatures: true,
          lineHeight: 24,
          padding: { top: 20, bottom: 20 },
          readOnly,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          roundedSelection: true,
          renderLineHighlight: "all",
          wordWrap: "on",
          tabSize: 4,
          bracketPairColorization: { enabled: true },
          guides: {
            indentation: true,
            bracketPairs: true,
          },
        }}
      />
    </div>
  );
}
