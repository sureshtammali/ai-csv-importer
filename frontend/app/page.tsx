"use client";

import { useState, useCallback } from "react";
import Papa from "papaparse";
import Sidebar from "./components/Sidebar";
import DropZone from "./components/DropZone";
import DataTable from "./components/DataTable";
import StepBadge from "./components/StepBadge";

type Step = 1 | 2 | 3 | 4;

interface ImportResult {
  imported: Record<string, unknown>[];
  skipped: { skip_reason: string; original: Record<string, unknown> }[];
  total_imported: number;
  total_skipped: number;
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Home() {
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setError(null);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        setPreview(res.data as Record<string, unknown>[]);
        setStep(2);
      },
      error: (err) => setError(err.message),
    });
  }, []);

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API}/api/import`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      setResult(data);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setFile(null);
    setPreview([]);
    setResult(null);
    setError(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />

      {/* Main content — fixed height column, only inner scrolls */}
      <div className="flex-1 ml-60 flex flex-col h-screen overflow-hidden">

        {/* Top bar — never scrolls */}
        <header className="shrink-0 z-20 bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">CSV Lead Importer</h1>
            <p className="text-xs text-slate-400 mt-0.5">AI-powered field mapping to GrowEasy CRM format</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              AI Ready
            </span>
          </div>
        </header>

        {/* Page body — only this scrolls */}
        <main className="flex-1 overflow-y-auto flex flex-col px-8 py-8 gap-6 min-h-0 fade-up">

          {/* Step indicator */}
          <div className="bg-white rounded-2xl border border-slate-200 px-6 py-5">
            <div className="overflow-x-auto">
              <StepBadge step={step} />
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm fade-up">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* ── Step 1: Upload ── */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 fade-up">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">Upload CSV File</h2>
                <p className="text-sm text-slate-500 mt-0.5">Select or drag a CSV file to begin. No AI processing yet.</p>
              </div>
              <DropZone onFile={handleFile} />
            </div>
          )}

          {/* ── Step 2: Preview ── */}
          {step === 2 && (
            <div className="flex flex-col min-h-0 fade-up" style={{flex: 1}}>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col min-h-0 h-full">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5 shrink-0">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Data Preview</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      <span className="font-semibold text-slate-700">{preview.length}</span> rows detected in{" "}
                      <span className="text-green-600 font-medium">{file?.name}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={reset}
                      className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      Change File
                    </button>
                    <button onClick={() => setStep(3)}
                      className="px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5">
                      Continue
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto rounded-xl border border-slate-200 min-h-0">
                  <DataTable rows={preview} caption="CSV Preview" />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Confirm ── */}
          {step === 3 && (
            <div className="fade-up space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Confirm Import</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Review the details below before sending to AI for extraction.</p>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">File</p>
                    <p className="text-sm font-semibold text-slate-800 mt-1 truncate">{file?.name}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Rows</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{preview.length}</p>
                  </div>
                  <div className="rounded-xl bg-green-50 border border-green-200 p-4">
                    <p className="text-xs text-green-700 font-medium uppercase tracking-wide">AI Model</p>
                    <p className="text-sm font-semibold text-green-800 mt-1">Gemini 2.5 Flash</p>
                  </div>
                </div>

                {/* Info box */}
                <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <svg className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-xs text-blue-700">
                    AI will intelligently map your CSV columns to GrowEasy CRM fields. Records without an email or phone number will be skipped automatically.
                  </p>
                </div>

                {/* Loading state */}
                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <svg className="animate-spin w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      AI is extracting CRM fields — this may take a moment...
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full shimmer-bar w-full" />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button onClick={() => setStep(2)} disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50">
                    ← Back
                  </button>
                  <button onClick={handleImport} disabled={loading}
                    className="px-6 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Run AI Import
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4: Results ── */}
          {step === 4 && result && (
            <div className="space-y-5 fade-up">

              {/* Stat cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Rows", value: preview.length, icon: "📄", bg: "bg-slate-50", border: "border-slate-200", text: "text-slate-900" },
                  { label: "Imported", value: result.total_imported, icon: "✅", bg: "bg-green-50", border: "border-green-200", text: "text-green-700" },
                  { label: "Skipped", value: result.total_skipped, icon: "⚠️", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
                  { label: "Success Rate", value: `${Math.round((result.total_imported / (preview.length || 1)) * 100)}%`, icon: "📊", bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700" },
                ].map(({ label, value, icon, bg, border, text }) => (
                  <div key={label} className={`rounded-2xl border ${border} ${bg} p-5`}>
                    <div className="text-2xl mb-2">{icon}</div>
                    <p className={`text-2xl font-bold ${text}`}>{value}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Imported table */}
              {result.imported.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col min-h-0" style={{maxHeight: '420px'}}>
                  <div className="flex items-center justify-between mb-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <h2 className="text-base font-semibold text-slate-900">Imported Records</h2>
                      <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{result.total_imported}</span>
                    </div>
                  </div>
                  <div className="flex-1 overflow-auto rounded-xl border border-slate-200 min-h-0">
                    <DataTable rows={result.imported} caption="Imported CRM Records" />
                  </div>
                </div>
              )}

              {/* Skipped table */}
              {result.skipped.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col min-h-0" style={{maxHeight: '360px'}}>
                  <div className="flex items-center gap-2 mb-4 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <h2 className="text-base font-semibold text-slate-900">Skipped Records</h2>
                    <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">{result.total_skipped}</span>
                  </div>
                  <div className="flex-1 overflow-auto rounded-xl border border-slate-200 min-h-0">
                    <DataTable
                      rows={result.skipped.map((s) => ({ skip_reason: s.skip_reason, ...s.original }))}
                      caption="Skipped Records"
                      variant="skipped"
                    />
                  </div>
                </div>
              )}

              <button onClick={reset}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Import Another File
              </button>
            </div>
          )}
        </main>

        {/* Footer — never scrolls */}
        <footer className="shrink-0 px-8 py-3 border-t border-slate-200 bg-white">
          <p className="text-xs text-slate-400">
            © 2026 GrowEasy · AI CSV Importer · Powered by Gemini 2.5 Flash
          </p>
        </footer>
      </div>
    </div>
  );
}
