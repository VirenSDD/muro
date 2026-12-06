const dateFormatter = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" });

export const formatDate = (isoDate: string | null): string => (isoDate ? dateFormatter.format(new Date(isoDate)) : "");

export const formatDuration = (totalSeconds: number | null): string => {
  if (totalSeconds === null) {
    return "";
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};
