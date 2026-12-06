import "server-only";
import { DomainError } from "@/modules/shared/domain/DomainError";
import type { ActionState } from "./ActionState";

const messagesByCode: Record<string, string> = {
  invalid_credentials: "Esa pieza no encaja. Revisa los datos.",
  reader_access_not_configured: "Todavía no hay contraseña de lectores. La autora debe configurarla.",
  author_already_registered: "Este blog ya tiene autora.",
  weak_password: "La contraseña necesita al menos 10 caracteres.",
  invalid_email_address: "Ese correo no parece válido.",
  invalid_post_title: "El título debe tener entre 1 y 140 caracteres.",
  post_not_found: "No encontramos esa entrada.",
  piece_not_found: "No encontramos esa pieza.",
  post_not_ready_to_publish: "Para publicar, la entrada necesita al menos una pieza y todas completas.",
  invalid_cover: "Solo una foto ya subida puede ser la portada.",
  incompatible_media: "Ese archivo no encaja con este tipo de pieza.",
  unsupported_content_type: "Ese formato de archivo no está soportado.",
  media_too_large: "El archivo es demasiado grande.",
  storage_allowance_exceeded: "No queda espacio para este archivo. Revisa el consumo en el taller.",
  media_not_uploaded: "El archivo no terminó de subirse. Inténtalo de nuevo.",
  media_not_available: "El archivo todavía no está listo.",
  invalid_audio_duration: "No pudimos medir la duración del audio.",
  unknown_piece_type: "Ese tipo de pieza no existe.",
  unknown_piece_width: "Ese ancho de pieza no existe.",
  piece_type_mismatch: "Esa pieza es de otro tipo.",
  piece_position_out_of_range: "No se puede mover la pieza ahí.",
  invalid_media_size: "El tamaño del archivo no es válido.",
  invalid_identifier: "Referencia no válida.",
  access_denied: "No tienes permiso para hacer esto.",
  invalid_setup_token: "El código de configuración no es correcto.",
};

export const failureMessageFor = (error: unknown): string => {
  if (DomainError.isDomainError(error) && messagesByCode[error.code]) {
    return messagesByCode[error.code];
  }
  if (!DomainError.isDomainError(error)) {
    console.error(error);
  }
  return "Algo se ha desmontado. Inténtalo otra vez.";
};

export const attempt = async (operation: () => Promise<unknown>): Promise<ActionState> => {
  try {
    await operation();
    return { error: null };
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
};
