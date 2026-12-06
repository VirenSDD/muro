export interface SessionLifetimes {
  readerSessionInDays: number;
  authorSessionInDays: number;
}

const millisecondsInADay = 86_400_000;

export const expirationAfterDays = (now: Date, days: number): Date =>
  new Date(now.getTime() + days * millisecondsInADay);
