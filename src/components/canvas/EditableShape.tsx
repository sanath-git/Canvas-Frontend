import { Rect, Circle, RegularPolygon, Star, Text, Transformer } from "react-konva";
import { useEffect, useRef } from "react";
import { CanvasShape } from "../../interfaces/canvasInterfaces";

const EditableShape = ({
  shape,
  isSelected,
  onSelect,
  onChange,
}: {
  shape: CanvasShape;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (newAttrs: CanvasShape) => void;
}) => {
  const shapeRef = useRef<any>();
  const trRef = useRef<any>();

  useEffect(() => {
    if (isSelected && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const commonProps = {
    ref: shapeRef,
    x: shape.x,
    y: shape.y,
    draggable: true,
    onClick: (e: any) => {
      e.cancelBubble = true;
      onSelect();
    },
    onDragEnd: (e: any) => {
      onChange({ ...shape, x: e.target.x(), y: e.target.y() });
    },
    onTransformEnd: (e: any) => {
      const node = shapeRef.current;
      if (shape.type === "rect") {
        onChange({
          ...shape,
          x: node.x(),
          y: node.y(),
          width: node.width() * node.scaleX(),
          height: node.height() * node.scaleY(),
        });
        node.scaleX(1);
        node.scaleY(1);
      } else if (shape.type === "circle") {
        onChange({
          ...shape,
          x: node.x(),
          y: node.y(),
          radius: node.radius() * node.scaleX(),
        });
        node.scaleX(1);
        node.scaleY(1);
      } else if (shape.type === "triangle" || shape.type === "hexagon") {
        onChange({
          ...shape,
          x: node.x(),
          y: node.y(),
          radius: node.radius() * node.scaleX(),
        });
        node.scaleX(1);
        node.scaleY(1);
      } else if (shape.type === "star") {
        onChange({
          ...shape,
          x: node.x(),
          y: node.y(),
          numPoints: node.numPoints(),
          innerRadius: node.innerRadius(),
          outerRadius: node.outerRadius() * node.scaleX(),
        });
        node.scaleX(1);
        node.scaleY(1);
      }
    },
  };

  switch (shape.type) {
    case "rect":
      return (
        <>
          <Rect {...commonProps} width={shape.width || 100} height={shape.height || 100} fill={shape.fill || "blue"} />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    case "circle":
      return (
        <>
          <Circle {...commonProps} radius={shape.radius || 50} fill={shape.fill || "green"} />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    case "triangle":
      return (
        <>
          <RegularPolygon {...commonProps} sides={3} radius={shape.radius || 50} fill={shape.fill || "orange"} />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    case "hexagon":
      return (
        <>
          <RegularPolygon {...commonProps} sides={6} radius={shape.radius || 50} fill={shape.fill || "purple"} />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    case "star":
      return (
        <>
          <Star
            {...commonProps}
            numPoints={5}
            innerRadius={shape.radius ? shape.radius / 2 : 25}
            outerRadius={shape.radius || 50}
            fill={shape.fill || "yellow"}
          />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    case "text":
      return (
        <>
          <Text
            {...commonProps}
            text={shape.text || "New Text"}
            fontSize={24}
          />
          {isSelected && <Transformer ref={trRef} />}
        </>
      );
    default:
      return null;
  }
};

export default EditableShape;
