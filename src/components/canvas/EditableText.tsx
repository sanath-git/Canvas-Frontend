import React, { useRef, useEffect, useState } from "react";
import { Text, Transformer } from "react-konva";
import { CanvasText } from "../../interfaces/canvasInterfaces";

type Props = {
  shapeProps: CanvasText;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (newAttrs: CanvasText) => void;
};

export default function EditableText({ shapeProps, isSelected, onSelect, onChange }: Props) {
  const textRef = useRef<any>();
  const trRef = useRef<any>();
  const [isEditing, setIsEditing] = useState(false);
  const [textValue, setTextValue] = useState(shapeProps.text);

  useEffect(() => {
    if (isSelected && trRef.current) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    const stage = textRef.current.getStage();
    const textPosition = textRef.current.absolutePosition();

    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);

    textarea.value = textValue;
    textarea.style.position = "absolute";
    textarea.style.top = `${textPosition.y}px`;
    textarea.style.left = `${textPosition.x}px`;
    textarea.style.width = `${textRef.current.width()}px`;
    textarea.style.height = `${textRef.current.height()}px`;
    textarea.style.fontSize = `${shapeProps?.fontSize || 20}px`;
    textarea.style.border = "1px solid #ddd";
    textarea.style.padding = "4px";
    textarea.style.margin = "0";
    textarea.style.overflow = "hidden";
    textarea.style.background = "white";
    textarea.style.outline = "none";
    textarea.style.resize = "none";

    textarea.focus();

    const removeTextarea = () => {
      onChange({ ...shapeProps, text: textarea.value });
      setTextValue(textarea.value);
      document.body.removeChild(textarea);
      setIsEditing(false);
    };

    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        removeTextarea();
      }
    });

    textarea.addEventListener("blur", () => {
      removeTextarea();
    });
  };

  return (
    <>
      <Text
        onClick={onSelect}
        ref={textRef}
        {...shapeProps}
        text={textValue}
        fill={shapeProps.fill}
        onDblClick={handleDoubleClick}
        draggable
        onDragEnd={(e) => {
          onChange({ ...shapeProps, x: e.target.x(), y: e.target.y() });
        }}
      />
      {isSelected && !isEditing && (
        <Transformer
          ref={trRef}
          rotateEnabled={false}
          enabledAnchors={["middle-left", "middle-right"]}
        />
      )}
    </>
  );
}
