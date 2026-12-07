export class FrameSize {
  private constructor(
    readonly width: number,
    readonly height: number,
  ) {}

  static of(width: number, height: number): FrameSize {
    return new FrameSize(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
  }

  longestSide(): number {
    return Math.max(this.width, this.height);
  }

  fitsWithin(longestSideAllowed: number): boolean {
    return this.longestSide() <= longestSideAllowed;
  }

  fittingWithin(longestSideAllowed: number): FrameSize {
    if (this.fitsWithin(longestSideAllowed)) {
      return this;
    }
    const scale = longestSideAllowed / this.longestSide();
    return FrameSize.of(this.width * scale, this.height * scale);
  }

  withEvenSides(): FrameSize {
    const evenSide = (side: number) => Math.max(2, side - (side % 2));
    return new FrameSize(evenSide(this.width), evenSide(this.height));
  }
}
