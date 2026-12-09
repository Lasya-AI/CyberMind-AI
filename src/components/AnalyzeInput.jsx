import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Image as ImageIcon,
  Search,
  UploadCloud,
  X,
  AlertCircle,
  Sparkles,
  FileImage,
  ShieldCheck,
} from "lucide-react";
import Button from "./Button.jsx";
import { SAMPLE_MESSAGES } from "../data/mockData.js";

const MAX_CHARS = 2000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const TABS = [
  { id: "message", label: "Message Analysis", icon: MessageSquare },
  { id: "screenshot", label: "Screenshot OCR", icon: ImageIcon },
];

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AnalyzeInput({
  value,
  onChange,
  onAnalyze,
  onAnalyzeScreenshot,
  isAnalyzing,
}) {
  const [activeTab, setActiveTab] = useState("message");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function validateAndSelectFile(file) {
    setFileError("");
    if (!file) return;

    const isAllowedType =
      ALLOWED_MIME_TYPES.includes(file.type) ||
      /\.(png|jpe?g|webp)$/i.test(file.name);

    if (!isAllowedType) {
      setSelectedFile(null);
      setFileError("Unsupported file format. Please upload a PNG, JPG, JPEG, or WebP screenshot.");
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setFileError("The selected image file appears to be empty.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setSelectedFile(null);
      setFileError(`Image size (${formatFileSize(file.size)}) exceeds the 5 MB backend limit.`);
      return;
    }

    setSelectedFile(file);
  }

  function clearFile() {
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      validateAndSelectFile(dropped);
    }
  }

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl border border-cyanx/25 p-5 sm:p-7">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-cyanx/15 via-signal/15 to-cyber/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Segmented tab switcher */}
      <div
        className="relative mb-6 inline-flex w-full flex-wrap gap-1.5 rounded-xl border border-line bg-hull/85 p-1.5 sm:w-auto"
        role="tablist"
        aria-label="Content type"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={[
                "relative flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-initial",
                isActive ? "text-white" : "text-ink-dim hover:text-ink",
              ].join(" ")}
            >
              {isActive && (
                <motion.span
                  layoutId="cm-analyze-tab"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-lg border border-cyanx/40 bg-gradient-to-r from-cyanx/18 via-signal/18 to-cyber/18"
                />
              )}
              <Icon size={15} className="relative z-10" aria-hidden="true" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "message" ? (
          <motion.div
            key="tab-message"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="message-input"
                className="text-xs font-medium uppercase tracking-wider text-ink-faint"
              >
                Suspicious SMS, Email, or Chat Text
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
                <ShieldCheck size={12} className="text-safe" aria-hidden="true" />
                Never logged in plain text
              </span>
            </div>

            <textarea
              id="message-input"
              value={value}
              maxLength={MAX_CHARS}
              onChange={(event) => onChange(event.target.value)}
              placeholder="Paste the suspicious message here — for example, an urgent bank KYC alert, job offer requesting a fee, or delivery notification..."
              rows={8}
              className="w-full resize-y rounded-2xl border border-line bg-hull/90 p-4 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:border-cyanx focus:shadow-[0_0_24px_-8px_rgba(34,211,238,0.35)] outline-none transition-all"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs tabular-nums text-ink-faint">
                {value.length} / {MAX_CHARS} characters
              </span>

              {value && (
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="text-xs text-ink-faint hover:text-ink transition-colors"
                >
                  Clear text
                </button>
              )}
            </div>

            <div className="mt-5 rounded-2xl border border-line/75 bg-hull/55 p-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-ink-dim">
                <Sparkles size={13} className="text-cyanx" aria-hidden="true" />
                Try a sample message
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_MESSAGES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onChange(sample.text)}
                    className="rounded-full border border-line bg-panel/85 px-3.5 py-1.5 text-xs font-medium text-ink-dim transition-all hover:border-cyanx/50 hover:text-white"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-ink-faint">
                Scored via TF-IDF + Logistic Regression and rule-based indicators.
              </p>
              <Button
                onClick={onAnalyze}
                disabled={!value.trim() || isAnalyzing}
                icon={Search}
                size="lg"
                className="w-full sm:w-auto"
              >
                {isAnalyzing ? "Analyzing..." : "Analyze Message"}
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="tab-screenshot"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <p className="mb-2 block text-xs font-medium uppercase tracking-wider text-ink-faint">
              Suspicious Chat, SMS, or Payment Screenshot
            </p>

            <input
              ref={fileInputRef}
              id="screenshot-file-input"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={(event) => validateAndSelectFile(event.target.files?.[0] || null)}
              className="sr-only"
            />

            {!selectedFile ? (
              <label
                htmlFor="screenshot-file-input"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={[
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all",
                  isDragging
                    ? "border-cyanx bg-cyanx/10"
                    : "border-line bg-hull/75 hover:border-cyanx/55 hover:bg-hull",
                ].join(" ")}
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyanx/35 bg-gradient-to-br from-cyanx/15 to-cyber/15 text-cyanx">
                  <UploadCloud size={22} aria-hidden="true" />
                </span>
                <p className="font-display text-base font-semibold text-ink">
                  Drag and drop your screenshot here
                </p>
                <p className="mt-1.5 text-sm text-ink-dim">
                  or{" "}
                  <span className="font-medium text-cyanx underline underline-offset-4">
                    browse files
                  </span>{" "}
                  from your device
                </p>
                <p className="mt-3 font-mono text-[11px] text-ink-faint">
                  PNG, JPG, JPEG, WebP · Max 5 MB · EasyOCR extraction
                </p>
              </label>
            ) : (
              <div className="rounded-2xl border border-line bg-hull/80 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {previewUrl && (
                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-line bg-void sm:w-44">
                      <img
                        src={previewUrl}
                        alt="Uploaded screenshot preview"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileImage size={16} className="shrink-0 text-cyanx" aria-hidden="true" />
                        <p className="truncate text-sm font-medium text-ink">{selectedFile.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={clearFile}
                        aria-label="Remove selected screenshot"
                        className="rounded-lg p-1 text-ink-faint transition-colors hover:bg-panel hover:text-ink"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <p className="mt-1 font-mono text-xs text-ink-faint">
                      {formatFileSize(selectedFile.size)} · {selectedFile.type || "image"}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-ink-dim">
                      EasyOCR extracts text from this screenshot on the backend and runs it through
                      the same ML and indicator risk engine.
                    </p>

                    <div className="mt-3">
                      <label
                        htmlFor="screenshot-file-input"
                        className="cursor-pointer text-xs font-medium text-cyanx hover:underline"
                      >
                        Choose a different image
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {fileError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-alarm/40 bg-alarm/10 px-4 py-3 text-xs text-alarm"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{fileError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-ink-faint">
                Tip: tightly cropped screenshots run OCR faster.
              </p>
              <Button
                onClick={() => selectedFile && onAnalyzeScreenshot(selectedFile)}
                disabled={!selectedFile || isAnalyzing}
                icon={Search}
                size="lg"
                className="w-full sm:w-auto"
              >
                {isAnalyzing ? "Extracting & Analyzing..." : "Analyze Screenshot"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
