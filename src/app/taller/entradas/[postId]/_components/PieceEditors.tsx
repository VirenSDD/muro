"use client";

import type {
  AudioPieceView,
  ImagePieceView,
  PieceView,
  TextPieceView,
  VideoPieceView,
} from "@/modules/publishing/application/views/PieceView";
import type { ReactNode } from "react";
import { editorStyles } from "@/ui/editor/EditorShell";
import { UploadProgress } from "@/ui/editor/UploadProgress";
import { formatDuration } from "@/ui/format";
import type { PieceType } from "@/ui/pieces/pieceAppearance";
import { Button } from "@/ui/primitives/Button";
import { FilePicker } from "@/ui/primitives/FilePicker";
import { TextAreaField, TextField } from "@/ui/primitives/Field";
import { describeImagePiece, captionVideoPiece, retitleAudioPiece, rewriteTextPiece } from "../actions";
import { useEditorActions } from "../_behaviour/EditorActions";
import { measureDuration } from "../_behaviour/measureDuration";
import { useMediaUpload } from "../_behaviour/useMediaUpload";
import { useVoiceRecorder } from "../_behaviour/useVoiceRecorder";

function TextPieceEditor({ piece }: { piece: TextPieceView }) {
  const { postId, run } = useEditorActions();
  return (
    <TextAreaField
      label="Texto"
      hint="Deja una línea en blanco entre párrafos."
      defaultValue={piece.body}
      rows={6}
      onBlur={(event) => {
        if (event.target.value !== piece.body) {
          run(() => rewriteTextPiece(postId, piece.id, event.target.value));
        }
      }}
    />
  );
}

function ImagePieceEditor({ piece }: { piece: ImagePieceView }) {
  const { postId, run } = useEditorActions();
  const { upload, cancel, phase, compressedFraction, isUploading } = useMediaUpload(piece.id);
  const saveDescription = (altText: string, caption: string) => {
    if (altText !== piece.altText || caption !== piece.caption) {
      run(() => describeImagePiece(postId, piece.id, altText, caption));
    }
  };
  return (
    <>
      {piece.imageUrl && (
        <div className={editorStyles.mediaPreview}>
          <img src={piece.imageUrl} alt={piece.altText} />
        </div>
      )}
      <FilePicker
        label={piece.imageUrl ? "Cambiar foto" : "Elegir foto"}
        accept="image/*"
        disabled={isUploading}
        onFile={(file) => upload(file)}
      />
      <UploadProgress phase={phase} compressedFraction={compressedFraction} onCancel={cancel} />
      <TextField
        label="Descripción para lectores de pantalla"
        defaultValue={piece.altText}
        onBlur={(event) => saveDescription(event.target.value.trim(), piece.caption)}
      />
      <TextField
        label="Pie de foto"
        defaultValue={piece.caption}
        onBlur={(event) => saveDescription(piece.altText, event.target.value.trim())}
      />
    </>
  );
}

function VideoPieceEditor({ piece }: { piece: VideoPieceView }) {
  const { postId, run } = useEditorActions();
  const { upload, cancel, phase, compressedFraction, isUploading } = useMediaUpload(piece.id);
  return (
    <>
      {piece.videoUrl && (
        <div className={editorStyles.mediaPreview}>
          <video src={piece.videoUrl} controls playsInline preload="metadata" />
        </div>
      )}
      <FilePicker
        label={piece.videoUrl ? "Cambiar vídeo" : "Elegir vídeo"}
        accept="video/mp4,video/quicktime,video/webm"
        disabled={isUploading}
        onFile={(file) => upload(file)}
      />
      <UploadProgress phase={phase} compressedFraction={compressedFraction} onCancel={cancel} />
      <TextField
        label="Pie del vídeo"
        defaultValue={piece.caption}
        onBlur={(event) => {
          if (event.target.value.trim() !== piece.caption) {
            run(() => captionVideoPiece(postId, piece.id, event.target.value));
          }
        }}
      />
    </>
  );
}

function AudioPieceEditor({ piece }: { piece: AudioPieceView }) {
  const { postId, run } = useEditorActions();
  const { upload, cancel, phase, compressedFraction, isUploading } = useMediaUpload(piece.id);
  const recorder = useVoiceRecorder();
  const finishRecording = async () => {
    const recording = await recorder.stop();
    await upload(recording.blob, recording.durationInSeconds);
  };
  return (
    <>
      {piece.audioUrl && <audio src={piece.audioUrl} controls preload="metadata" />}
      <div className={editorStyles.row}>
        {recorder.isSupported &&
          (recorder.isRecording ? (
            <Button variant="primary" size="small" onClick={finishRecording}>
              Parar · {formatDuration(recorder.elapsedSeconds)}
            </Button>
          ) : (
            <Button variant="secondary" size="small" disabled={isUploading} onClick={recorder.start}>
              Grabar nota de voz
            </Button>
          ))}
        <FilePicker
          label="Subir audio"
          accept="audio/*"
          disabled={isUploading || recorder.isRecording}
          onFile={async (file) => upload(file, await measureDuration(file))}
        />
      </div>
      <UploadProgress phase={phase} compressedFraction={compressedFraction} onCancel={cancel} />
      <TextField
        label="Título de la nota"
        defaultValue={piece.title}
        onBlur={(event) => {
          if (event.target.value.trim() !== piece.title) {
            run(() => retitleAudioPiece(postId, piece.id, event.target.value));
          }
        }}
      />
    </>
  );
}

type PieceEditors = { [Type in PieceType]: (piece: Extract<PieceView, { type: Type }>) => ReactNode };

const pieceEditors: PieceEditors = {
  text: (piece) => <TextPieceEditor piece={piece} />,
  image: (piece) => <ImagePieceEditor piece={piece} />,
  video: (piece) => <VideoPieceEditor piece={piece} />,
  audio: (piece) => <AudioPieceEditor piece={piece} />,
};

export function PieceEditor({ piece }: { piece: PieceView }) {
  const render = pieceEditors[piece.type] as (piece: PieceView) => ReactNode;
  return render(piece);
}
