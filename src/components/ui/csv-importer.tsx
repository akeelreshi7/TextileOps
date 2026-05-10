"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface CSVImporterProps {
  onImport: (data: any[]) => Promise<void>;
  expectedColumns?: string[];
}

export function CSVImporter({ onImport, expectedColumns }: CSVImporterProps) {
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    setSuccess(false);
    setIsProcessing(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          if (results.errors.length > 0) {
            throw new Error(results.errors[0].message);
          }
          
          const data = results.data;
          
          if (expectedColumns && data.length > 0) {
            const columns = Object.keys(data[0] as object);
            const missing = expectedColumns.filter(c => !columns.includes(c));
            if (missing.length > 0) {
              throw new Error(`Missing required columns: ${missing.join(', ')}`);
            }
          }

          await onImport(data);
          setSuccess(true);
        } catch (err: any) {
          setError(err.message || "Failed to import CSV");
        } finally {
          setIsProcessing(false);
        }
      },
      error: (error) => {
        setError(`CSV Parsing error: ${error.message}`);
        setIsProcessing(false);
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-2xl p-8 transition-colors text-center ${
        dragActive ? 'border-brand-teal bg-brand-teal/5' : 'border-white/10 hover:border-white/20 bg-navy-800'
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        accept=".csv" 
        className="hidden" 
        ref={fileInputRef}
        onChange={(e) => e.target.files && handleFile(e.target.files[0])}
      />
      
      {isProcessing ? (
        <div className="flex flex-col items-center gap-4 text-text-muted">
          <Loader2 className="w-8 h-8 animate-spin text-brand-teal" />
          <p>Processing CSV...</p>
        </div>
      ) : success ? (
        <div className="flex flex-col items-center gap-4 text-brand-teal">
          <CheckCircle2 className="w-8 h-8" />
          <p className="font-bold">Import Successful!</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 text-text-muted cursor-pointer">
          <div className="p-4 bg-white/5 rounded-full">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div>
            <p className="font-bold text-white mb-1">Click to upload or drag and drop</p>
            <p className="text-sm">CSV files only</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-left">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
