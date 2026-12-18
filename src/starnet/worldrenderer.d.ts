export type Entity = { y: number; draw(ctx: CanvasRenderingContext2D): void };
declare const WorldRenderer: {
  create(): {
    begin(frame: { now: number; cache: { baseCv: HTMLCanvasElement } }): void;
    drawBase(ctx: CanvasRenderingContext2D): void;
    drawEntities(ctx: CanvasRenderingContext2D, items: Entity[]): void;
    finish(): void;
    dispose(): void;
  };
};
export default WorldRenderer;
