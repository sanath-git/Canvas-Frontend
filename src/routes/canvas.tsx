import CanvasEditor from "../components/canvas/canvas";
import { useParams } from "react-router-dom";

export default function CanvasRoute() {
  const { id } = useParams();
  return <CanvasEditor canvasId={id} />;
}
