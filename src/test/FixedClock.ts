import type { Clock } from "@/modules/shared/domain/Clock";

export class FixedClock implements Clock {
  constructor(private current: Date = new Date("2026-12-06T10:00:00Z")) {}

  now(): Date {
    return this.current;
  }

  advanceByDays(days: number): void {
    this.current = new Date(this.current.getTime() + days * 86_400_000);
  }
}
