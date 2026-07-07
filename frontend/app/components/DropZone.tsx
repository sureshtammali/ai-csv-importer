"use client";

import { useCallback, useState } from "react";

interface DropZoneProps {
  onFile: (file: File) => void;
}

export default function DropZone({ onFile }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Only .csv files are supported.");
      return;
    }
    setError(null);
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="space-y-3">
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center w-full h-60 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200
          ${dragging ? "border-green-400 bg-green-50 scale-[1.01]" : "border-slate-200 bg-slate-50 hover:border-green-400 hover:bg-green-50/50"}`}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${dragging ? "bg-green-100" : "bg-white border border-slate-200"}`}>
          <svg className={`w-7 h-7 transition-colors ${dragging ? "text-green-600" : "text-slate-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        <p className="text-slate-700 font-semibold text-sm">
          {dragging ? "Release to upload" : "Drag & drop your CSV file here"}
        </p>
        <p className="text-slate-400 text-xs mt-1">
          or <span className="text-green-600 font-medium underline underline-offset-2">click to browse</span>
        </p>
        <div className="flex items-center gap-3 mt-4 text-xs text-slate-400">
          <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md font-mono">.csv</span>
          <span>Max 10 MB</span>
        </div>
        <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
      </label>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}

      <p className="text-center text-xs text-slate-400">
        Supports Facebook Leads, Google Ads, Excel exports, CRM sheets & more
      </p>
    </div>
  );
}
