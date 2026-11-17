export type ViewBox = { x: number; y: number; width: number; height: number };
export function screenToBoard(x: number, y: number, width: number, height: number, box: ViewBox) {
  return { x: box.x+x*box.width/Math.max(1,width), y: box.y+y*box.height/Math.max(1,height) };
}
export function maximumZoom(fittedCellSize: number) {
  return Math.max(2,44/Math.max(0.01,fittedCellSize));
}
