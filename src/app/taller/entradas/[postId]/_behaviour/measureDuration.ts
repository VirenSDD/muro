export const measureDuration = (file: Blob): Promise<number | undefined> =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (duration?: number) => {
      URL.revokeObjectURL(url);
      resolve(duration !== undefined && Number.isFinite(duration) && duration > 0 ? duration : undefined);
    };
    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(audio.duration);
    audio.onerror = () => finish();
    audio.src = url;
  });
