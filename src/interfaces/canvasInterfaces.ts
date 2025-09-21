type ShapeType = "text" | "rect" | "circle" | "triangle" | "star" | "hexagon";

interface CanvasShape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number; // for circles
  text?: string;   // for text
  fill?: string;
}


interface CanvasText {
  id: string;
  text: string;
  x: number;
  y: number;
  fill: string;
  fontSize: number;
}

interface CanvasImage {
  id: string;
  src: string; // image URL or base64
  x: number;
  y: number;
  width: number;
  height: number;
  type: "image";
}

    type LayerType = {
  id: string;
  type: "text" | "shape" | "image";
  name: string; // name to show in layer panel
};
export type { CanvasShape, ShapeType, CanvasText, CanvasImage, LayerType };