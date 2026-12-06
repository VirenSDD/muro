"use client";

import { useEffect, useRef, useState } from "react";

export interface VoiceRecording {
  blob: Blob;
  durationInSeconds: number;
}

const preferredContentTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];

const supportedContentType = () =>
  preferredContentTypes.find((contentType) => MediaRecorder.isTypeSupported(contentType)) ?? "";

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const startedAtRef = useRef(0);

  useEffect(() => {
    if (!isRecording) {
      return;
    }
    const ticker = setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000)), 250);
    return () => clearInterval(ticker);
  }, [isRecording]);

  const isSupported = typeof window !== "undefined" && "MediaRecorder" in window;

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, { mimeType: supportedContentType() });
    recorderRef.current = recorder;
    startedAtRef.current = Date.now();
    setElapsedSeconds(0);
    recorder.start();
    setIsRecording(true);
  };

  const stop = () =>
    new Promise<VoiceRecording>((resolve) => {
      const recorder = recorderRef.current;
      if (!recorder) {
        return;
      }
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((track) => track.stop());
        const contentType = recorder.mimeType.split(";")[0] || "audio/webm";
        resolve({
          blob: new Blob(chunks, { type: contentType }),
          durationInSeconds: Math.max(1, (Date.now() - startedAtRef.current) / 1000),
        });
      };
      recorder.stop();
      setIsRecording(false);
    });

  return { isSupported, isRecording, elapsedSeconds, start, stop };
}
