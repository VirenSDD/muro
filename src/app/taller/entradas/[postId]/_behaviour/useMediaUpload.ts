"use client";

import { useRef, useState } from "react";
import type { ActionState } from "../../../../_server/ActionState";
import { attachUploadedMedia, requestMediaUpload } from "../actions";
import { CompressionCancelledError } from "./compression/MediaCompressor";
import { MediaCompressors } from "./compression/MediaCompressors";
import { useEditorActions } from "./EditorActions";

export type UploadPhase = "idle" | "compressing" | "uploading";

const uploadFailedMessage = "La subida del archivo ha fallado. Revisa tu conexión e inténtalo de nuevo.";
const compressors = MediaCompressors.inBrowser();
const nothingToReport: ActionState = { error: null };

const uploadToStorage = async (file: Blob, signal: AbortSignal): Promise<ActionState & { mediaId?: string }> => {
  const { ticket, error } = await requestMediaUpload(file.type || "application/octet-stream", file.size);
  if (!ticket) {
    return { error };
  }
  try {
    const response = await fetch(ticket.upload.url, {
      method: ticket.upload.method,
      headers: ticket.upload.headers,
      body: file,
      signal,
    });
    return response.ok ? { error: null, mediaId: ticket.mediaId } : { error: uploadFailedMessage };
  } catch {
    return signal.aborted ? nothingToReport : { error: uploadFailedMessage };
  }
};

export function useMediaUpload(pieceId: string) {
  const { postId, run } = useEditorActions();
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [compressedFraction, setCompressedFraction] = useState<number | null>(null);
  const cancellation = useRef<AbortController | null>(null);

  const compress = async (file: Blob, signal: AbortSignal): Promise<Blob | null> => {
    try {
      return await compressors.compressorFor(file).compress(file, { signal, reportProgress: setCompressedFraction });
    } catch (error) {
      if (error instanceof CompressionCancelledError) {
        return null;
      }
      throw error;
    }
  };

  const upload = async (file: Blob, durationInSeconds?: number) => {
    const controller = new AbortController();
    cancellation.current = controller;
    setCompressedFraction(null);
    setPhase("compressing");
    try {
      const prepared = await compress(file, controller.signal);
      if (!prepared || controller.signal.aborted) {
        return;
      }
      setPhase("uploading");
      await run(async () => {
        const uploaded = await uploadToStorage(prepared, controller.signal);
        if (!uploaded.mediaId) {
          return uploaded;
        }
        return attachUploadedMedia(postId, pieceId, uploaded.mediaId, durationInSeconds);
      });
    } finally {
      cancellation.current = null;
      setPhase("idle");
    }
  };

  const cancel = () => cancellation.current?.abort();

  return { upload, cancel, phase, compressedFraction, isUploading: phase !== "idle" };
}
