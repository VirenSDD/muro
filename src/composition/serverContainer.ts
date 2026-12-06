import "server-only";
import { Container } from "./Container";
import { readSettings } from "./Settings";

const globalForContainer = globalThis as typeof globalThis & { muroContainer?: Container };

export const container = (): Container => {
  globalForContainer.muroContainer ??= new Container(readSettings());
  return globalForContainer.muroContainer;
};
