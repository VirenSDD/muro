const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export const formatDate = (isoDate: string | null): string => (isoDate ? dateFormatter.format(new Date(isoDate)) : "");

export const formatDuration = (totalSeconds: number | null): string => {
  if (totalSeconds === null) {
    return "";
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const fileSizeUnits = ["B", "kB", "MB", "GB", "TB"];
const fileSizeFormatter = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 1,
});

export const formatFileSize = (sizeInBytes: number): string => {
  const unitIndex = Math.min(fileSizeUnits.length - 1, Math.floor(Math.log10(Math.max(sizeInBytes, 1)) / 3));
  return `${fileSizeFormatter.format(sizeInBytes / 1000 ** unitIndex)} ${fileSizeUnits[unitIndex]}`;
};

export const formatPercentage = (fraction: number): string =>
  new Intl.NumberFormat("es-ES", {
    style: "percent",
    maximumFractionDigits: fraction < 0.1 ? 1 : 0,
  }).format(fraction);
