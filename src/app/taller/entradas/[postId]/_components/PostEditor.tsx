"use client";

import Link from "next/link";
import type { PostDetailsView } from "@/modules/publishing/application/views/PostViews";
import { EditablePiece } from "@/ui/editor/EditablePiece";
import { EditorPanel, EditorShell, editorStyles } from "@/ui/editor/EditorShell";
import { PiecePalette } from "@/ui/editor/PiecePalette";
import { PieceGrid } from "@/ui/pieces/PieceGrid";
import { Button, LinkButton } from "@/ui/primitives/Button";
import { SelectField, TextAreaField } from "@/ui/primitives/Field";
import {
  addPiece,
  chooseCover,
  deletePost,
  movePiece,
  publishPost,
  removePiece,
  renamePost,
  resizePiece,
  rewritePostExcerpt,
  unpublishPost,
} from "../actions";
import { EditorActionsProvider, useEditorActions } from "../_behaviour/EditorActions";
import { PieceEditor } from "./PieceEditors";

function EditorWorkspace({ post }: { post: PostDetailsView }) {
  const { postId, run, isSaving, lastError } = useEditorActions();
  const isPublished = post.status === "published";
  const coverOptions = post.pieces
    .filter((piece) => piece.type === "image" && piece.mediaId)
    .map((piece) => ({ value: piece.id, label: `Pieza ${post.pieces.indexOf(piece) + 1} · Foto` }));

  return (
    <EditorShell
      title={<Link href="/taller">Taller</Link>}
      status={isSaving ? "Guardando…" : isPublished ? "Publicada" : "Borrador guardado"}
      actions={
        <>
          {isPublished && (
            <LinkButton href={`/entradas/${post.slug}`} variant="inverted" size="small">
              Ver entrada
            </LinkButton>
          )}
          {isPublished ? (
            <Button variant="secondary" size="small" onClick={() => run(() => unpublishPost(postId))}>
              Despublicar
            </Button>
          ) : (
            <Button variant="accent" size="small" disabled={!post.isReadyToPublish} onClick={() => run(() => publishPost(postId))}>
              Publicar entrada
            </Button>
          )}
        </>
      }
      palette={<PiecePalette disabled={isSaving} onAdd={(type) => run(() => addPiece(postId, type))} />}
      sidebar={
        <>
          <EditorPanel title="Entrada" hint={post.isReadyToPublish ? "Lista para publicar." : "Completa todas las piezas para poder publicar."}>
            <TextAreaField
              label="Extracto para el muro"
              defaultValue={post.excerpt}
              rows={3}
              onBlur={(event) => {
                if (event.target.value.trim() !== post.excerpt) {
                  run(() => rewritePostExcerpt(postId, event.target.value));
                }
              }}
            />
            {coverOptions.length > 0 && (
              <SelectField
                label="Portada"
                value={post.coverPieceId ?? ""}
                options={[{ value: "", label: "Sin portada" }, ...coverOptions]}
                onChange={(event) => event.target.value && run(() => chooseCover(postId, event.target.value))}
              />
            )}
          </EditorPanel>
          <EditorPanel title="Zona peligrosa">
            <form action={deletePost.bind(null, postId)}>
              <Button type="submit" variant="secondary" size="small">
                Borrar entrada
              </Button>
            </form>
          </EditorPanel>
        </>
      }
    >
      <input
        aria-label="Título de la entrada"
        className={editorStyles.titleInput}
        defaultValue={post.title}
        maxLength={140}
        onBlur={(event) => {
          if (event.target.value.trim() && event.target.value.trim() !== post.title) {
            run(() => renamePost(postId, event.target.value));
          }
        }}
      />
      {lastError && (
        <p role="alert" className={editorStyles.notice}>
          {lastError}
        </p>
      )}
      <PieceGrid>
        {post.pieces.map((piece, index) => (
          <EditablePiece
            key={piece.id}
            type={piece.type}
            width={piece.width}
            position={index + 1}
            isFirst={index === 0}
            isLast={index === post.pieces.length - 1}
            isReady={piece.isReadyToPublish}
            onMoveEarlier={() => run(() => movePiece(postId, piece.id, index - 1))}
            onMoveLater={() => run(() => movePiece(postId, piece.id, index + 1))}
            onResize={(width) => run(() => resizePiece(postId, piece.id, width))}
            onRemove={() => run(() => removePiece(postId, piece.id))}
          >
            <PieceEditor piece={piece} />
          </EditablePiece>
        ))}
        <div className={editorStyles.dropHint}>Añade la siguiente pieza desde la caja</div>
      </PieceGrid>
    </EditorShell>
  );
}

export function PostEditor({ post }: { post: PostDetailsView }) {
  return (
    <EditorActionsProvider postId={post.id}>
      <EditorWorkspace post={post} />
    </EditorActionsProvider>
  );
}
