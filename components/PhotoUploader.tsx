"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { compressPhoto, isSupportedPhoto, MAX_INPUT_SIZE } from "@/lib/photo-upload";
import { Button } from "./Button";

const SESSION_CODE_KEY = "wedding-upload-code";
const SESSION_NAME_KEY = "wedding-upload-name";
const MAX_CONCURRENCY = 2;
const RETRY_DELAYS_MS = [1_000, 3_000, 6_000] as const;

type UploadStatus = "queued" | "compressing" | "uploading" | "done" | "error";

interface QueueItem {
  fileId: string;
  fileName: string;
  originalFile: File | null;
  compressedBlob: File | null;
  previewUrl: string | null;
  guestName: string;
  eventCode: string;
  status: UploadStatus;
  error: string | null;
}

class SigningError extends Error {
  constructor(
    message: string,
    readonly retryable = false,
  ) {
    super(message);
  }
}

const sleep = (milliseconds: number) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

const readJsonMessage = async (response: Response): Promise<string> => {
  try {
    const result: unknown = await response.json();
    if (
      typeof result === "object" &&
      result !== null &&
      "error" in result &&
      typeof result.error === "string"
    ) {
      return result.error;
    }
  } catch {
    // The fallback message is clearer than exposing an upstream response.
  }
  return "Il caricamento non è riuscito. Riprova.";
};

const getStatusLabel = (status: UploadStatus): string => {
  switch (status) {
    case "queued":
      return "In attesa";
    case "compressing":
      return "Ottimizzazione…";
    case "uploading":
      return "Caricamento…";
    case "done":
      return "Completata";
    case "error":
      return "Errore";
  }
};

export function PhotoUploader() {
  const [eventCode, setEventCode] = useState("");
  const [guestName, setGuestName] = useState("");
  const [items, setItems] = useState<QueueItem[]>([]);
  const [formError, setFormError] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [schedulerVersion, setSchedulerVersion] = useState(0);
  const itemsRef = useRef<QueueItem[]>([]);
  const processingIds = useRef(new Set<string>());
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const paramsCode = new URLSearchParams(window.location.search).get("code")?.trim() ?? "";
    let storedCode = "";
    let storedName = "";

    try {
      storedCode = sessionStorage.getItem(SESSION_CODE_KEY) ?? "";
      storedName = sessionStorage.getItem(SESSION_NAME_KEY) ?? "";
    } catch {
      // The form still works when storage is unavailable.
    }

    const resolvedCode = paramsCode || storedCode;
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    if (paramsCode) {
      try {
        sessionStorage.setItem(SESSION_CODE_KEY, paramsCode);
      } catch {
        // Session storage is a convenience, not an upload requirement.
      }
    }

    queueMicrotask(() => {
      if (resolvedCode) setEventCode(resolvedCode);
      if (storedName) setGuestName(storedName);
    });
  }, []);

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  useEffect(() => {
    const hasActiveUploads = items.some(
      ({ status }) => status === "queued" || status === "compressing" || status === "uploading",
    );
    if (!hasActiveUploads) return;

    const preventAccidentalClose = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", preventAccidentalClose);
    return () => window.removeEventListener("beforeunload", preventAccidentalClose);
  }, [items]);

  const updateItem = useCallback((fileId: string, patch: Partial<QueueItem>) => {
    setItems((current) =>
      current.map((item) => (item.fileId === fileId ? { ...item, ...patch } : item)),
    );
  }, []);

  const processItem = useCallback(
    async (fileId: string) => {
      let item = itemsRef.current.find((candidate) => candidate.fileId === fileId);
      if (!item) return;

      try {
        let compressed = item.compressedBlob;
        let previewUrl = item.previewUrl;
        if (!compressed) {
          updateItem(fileId, { status: "compressing", error: null });
          if (!item.originalFile) throw new Error("Il file originale non è più disponibile.");
          compressed = await compressPhoto(item.originalFile);

          previewUrl = URL.createObjectURL(compressed);
          objectUrls.current.add(previewUrl);
          updateItem(fileId, {
            originalFile: null,
            compressedBlob: compressed,
            previewUrl,
          });
        }

        item = { ...item, compressedBlob: compressed, originalFile: null };
        updateItem(fileId, { status: "uploading", error: null });

        for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
          try {
            const signingResponse = await fetch("/api/upload-url", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-event-code": item.eventCode,
              },
              body: JSON.stringify({
                fileId: item.fileId,
                guestName: item.guestName,
                contentType: "image/jpeg",
                declaredSize: compressed.size,
              }),
            });

            if (!signingResponse.ok) {
              const retryable = signingResponse.status === 429 || signingResponse.status >= 500;
              throw new SigningError(await readJsonMessage(signingResponse), retryable);
            }

            const signed: unknown = await signingResponse.json();
            if (
              typeof signed !== "object" ||
              signed === null ||
              !("uploadUrl" in signed) ||
              typeof signed.uploadUrl !== "string"
            ) {
              throw new SigningError("Il server non ha fornito un indirizzo di caricamento valido.");
            }

            const uploadResponse = await fetch(signed.uploadUrl, {
              method: "PUT",
              headers: { "Content-Type": "image/jpeg" },
              body: compressed,
            });

            if (!uploadResponse.ok) {
              throw new Error(`Upload fallito (${uploadResponse.status}).`);
            }
            break;
          } catch (error) {
            if (error instanceof SigningError && !error.retryable) throw error;
            if (attempt === RETRY_DELAYS_MS.length) throw error;
            await sleep(RETRY_DELAYS_MS[attempt]);
          }
        }

        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          objectUrls.current.delete(previewUrl);
        }
        updateItem(fileId, {
          status: "done",
          compressedBlob: null,
          previewUrl: null,
          error: null,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Il caricamento non è riuscito.";
        updateItem(fileId, { status: "error", error: message });
      }
    },
    [updateItem],
  );

  useEffect(() => {
    itemsRef.current = items;
    const activeCount = items.filter(
      ({ status }) => status === "compressing" || status === "uploading",
    ).length;
    const availableSlots = Math.max(0, MAX_CONCURRENCY - activeCount);
    const ready = items.filter(
      ({ fileId, status }) => status === "queued" && !processingIds.current.has(fileId),
    );

    for (const item of ready.slice(0, availableSlots)) {
      processingIds.current.add(item.fileId);
      void processItem(item.fileId).finally(() => {
        processingIds.current.delete(item.fileId);
        setSchedulerVersion((version) => version + 1);
      });
    }
  }, [items, processItem, schedulerVersion]);

  const handleCodeChange = (value: string) => {
    setEventCode(value);
    setFormError("");
    try {
      sessionStorage.setItem(SESSION_CODE_KEY, value);
    } catch {
      // Session storage is optional.
    }
  };

  const handleNameChange = (value: string) => {
    setGuestName(value);
    setFormError("");
    try {
      sessionStorage.setItem(SESSION_NAME_KEY, value);
    } catch {
      // Session storage is optional.
    }
  };

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    setWarnings([]);

    const trimmedName = guestName.trim();
    const trimmedCode = eventCode.trim();
    if (!trimmedName) {
      setFormError("Inserisci il tuo nome e il numero del tavolo.");
      return;
    }
    if (!trimmedCode) {
      setFormError("Inserisci il codice evento indicato sull'invito.");
      return;
    }

    setFormError("");
    const newWarnings: string[] = [];
    const accepted: QueueItem[] = [];

    for (const file of selectedFiles) {
      if (!isSupportedPhoto(file)) {
        newWarnings.push(`${file.name}: formato non supportato.`);
        continue;
      }
      if (file.size <= 0 || file.size > MAX_INPUT_SIZE) {
        newWarnings.push(`${file.name}: la dimensione deve essere inferiore a 50 MB.`);
        continue;
      }

      accepted.push({
        fileId: crypto.randomUUID(),
        fileName: file.name,
        originalFile: file,
        compressedBlob: null,
        previewUrl: null,
        guestName: trimmedName,
        eventCode: trimmedCode,
        status: "queued",
        error: null,
      });
    }

    setWarnings(newWarnings);
    if (accepted.length) setItems((current) => [...current, ...accepted]);
  };

  const retryItem = (fileId: string) => {
    updateItem(fileId, {
      status: "queued",
      error: null,
      eventCode: eventCode.trim(),
      guestName: guestName.trim(),
    });
  };

  const completedCount = items.filter(({ status }) => status === "done").length;
  const activeCount = items.filter(
    ({ status }) => status === "queued" || status === "compressing" || status === "uploading",
  ).length;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="border border-[#E8E0D4] bg-[#FFFEFC] p-6 sm:p-10 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="guest-name" className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-[#292724]">
              Nome e tavolo
            </label>
            <input
              id="guest-name"
              value={guestName}
              onChange={(event) => handleNameChange(event.target.value)}
              maxLength={200}
              autoComplete="name"
              placeholder="Mario Rossi - Tavolo 4"
              className="w-full border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm text-[#292724] outline-none transition focus:border-[#C8B79C] focus:ring-1 focus:ring-[#C8B79C]/40"
            />
          </div>
          <div>
            <label htmlFor="event-code" className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-[#292724]">
              Codice evento
            </label>
            <input
              id="event-code"
              value={eventCode}
              onChange={(event) => handleCodeChange(event.target.value)}
              maxLength={100}
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="Codice sull’invito"
              className="w-full border border-[#E8E0D4] bg-[#FAF8F3] px-4 py-3 text-sm text-[#292724] outline-none transition focus:border-[#C8B79C] focus:ring-1 focus:ring-[#C8B79C]/40"
            />
          </div>
        </div>

        {formError && (
          <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {formError}
          </p>
        )}

        <label className="mt-8 flex cursor-pointer flex-col items-center border border-dashed border-[#C8B79C] bg-[#FAF8F3]/70 px-6 py-12 text-center transition hover:border-[#292724] hover:bg-[#FAF8F3]">
          <Camera className="mb-4 h-9 w-9 stroke-[1.25] text-[#C8B79C]" />
          <span className="font-serif text-2xl font-light text-[#292724]">Scegli le foto</span>
          <span className="mt-2 text-sm text-[#8F8578]">JPEG, PNG, WebP, HEIC o HEIF · massimo 50 MB ciascuna</span>
          <span className="mt-5 inline-flex items-center gap-2 bg-[#292724] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF8F3]">
            <Upload className="h-4 w-4" />
            Seleziona dal dispositivo
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
            onChange={handleFiles}
            className="sr-only"
          />
        </label>

        <p className="mt-4 text-center text-xs leading-5 text-[#8F8578]">
          Le foto vengono ridotte sul tuo dispositivo prima dell’invio. Il file originale non passa dal sito.
        </p>

        {warnings.length > 0 && (
          <div role="alert" className="mt-5 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {warnings.map((warning) => <p key={warning}>{warning}</p>)}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <section className="mt-8 border border-[#E8E0D4] bg-[#FFFEFC] p-5 sm:p-7" aria-live="polite">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-light text-[#292724]">Le tue foto</h2>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8F8578]">
              Caricate {completedCount} di {items.length} foto
            </p>
          </div>

          <ul className="divide-y divide-[#E8E0D4]">
            {items.map((item) => (
              <li key={item.fileId} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden bg-[#FAF8F3] text-[#AAB2A1]">
                  {item.previewUrl ? (
                    // The preview exists only while the item is being transferred.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />
                  ) : item.status === "done" ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <ImageIcon className="h-6 w-6 stroke-[1.25]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#292724]">{item.fileName}</p>
                  <div className="mt-1 flex items-center gap-2">
                    {(item.status === "compressing" || item.status === "uploading") && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C8B79C]" />
                    )}
                    <p className={`text-xs ${item.status === "error" ? "text-red-700" : "text-[#8F8578]"}`}>
                      {getStatusLabel(item.status)}
                    </p>
                  </div>
                  {item.error && <p className="mt-1 text-xs leading-5 text-red-700">{item.error}</p>}
                </div>

                {item.status === "error" && (
                  <Button type="button" variant="outline" size="sm" onClick={() => retryItem(item.fileId)}>
                    <RefreshCw className="mr-2 h-3.5 w-3.5" />
                    Riprova
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeCount > 0 && (
        <p className="mt-4 text-center text-xs text-[#8F8578]">
          Mantieni questa pagina aperta fino al termine dei caricamenti.
        </p>
      )}
    </div>
  );
}
