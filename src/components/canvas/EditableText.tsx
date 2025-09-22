import React, { useRef, useEffect, useState } from "react";
import { Text, Transformer } from "react-konva";
import { CanvasText } from "../../interfaces/canvasInterfaces";

type Props = {
  shapeProps: CanvasText;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (newAttrs: CanvasText) => void;
  onDeselect?: () => void;
};

export default function EditableText({ shapeProps, isSelected, onSelect, onChange, onDeselect }: Props) {
  const textRef = useRef<any>();
  const trRef = useRef<any>();
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (isSelected && trRef.current && !isEditing && textRef.current) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, isEditing]);

  const handleDoubleClick = () => {
    if (!textRef.current) return;
    setIsEditing(true);

    const textNode = textRef.current;
    const stage = textNode.getStage();
    const stageBox = stage.container().getBoundingClientRect();
    const scaleX = stage.scaleX();
    const scaleY = stage.scaleY ? stage.scaleY() : stage.scaleX();
    // Use client rect which factors the node's own transforms
    const rect = textNode.getClientRect({ skipShadow: true, skipStroke: true });
    const x = stageBox.left + stage.x() + rect.x * scaleX;
    const y = stageBox.top + stage.y() + rect.y * scaleY;

    const textarea = document.createElement("textarea");
    textarea.value = textNode.text();

    // Position the textarea exactly on top of the text
    textarea.style.position = "fixed";
    textarea.style.top = `${y}px`;
    textarea.style.left = `${x}px`;
    textarea.style.fontSize = `${textNode.fontSize() * scaleX}px`;
    textarea.style.fontFamily = textNode.fontFamily() || 'Arial';
    textarea.style.fontWeight = textNode.fontStyle()?.includes('bold') ? 'bold' : 'normal';
    textarea.style.fontStyle = textNode.fontStyle()?.includes('italic') ? 'italic' : 'normal';
    textarea.style.textAlign = textNode.align() || 'left';
    textarea.style.verticalAlign = textNode.verticalAlign() || 'top';
    textarea.style.background = "rgba(255, 255, 255, 0.95)";
    textarea.style.border = "2px solid #1976d2";
    textarea.style.borderRadius = "4px";
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.overflow = "hidden";
    // Prevent wrapping so width grows with content
    textarea.style.whiteSpace = "pre";
    textarea.style.wordWrap = "normal";
    textarea.style.lineHeight = `${textNode.fontSize() * 1.2 * scaleY}px`;
    textarea.style.color = textNode.fill();
    textarea.style.padding = "4px 6px";
    textarea.style.margin = "0";
    textarea.style.zIndex = "1000";
    textarea.style.minWidth = "50px";
    textarea.style.width = "auto";
    textarea.style.height = "auto";
    textarea.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    // Function to adjust textarea size based on content
    const adjustSize = () => {
      // Create a temporary div to measure text width
      const measureDiv = document.createElement('div');
      measureDiv.style.position = 'absolute';
      measureDiv.style.visibility = 'hidden';
      // Match textarea no-wrap to get true content width
      measureDiv.style.whiteSpace = 'pre';
      measureDiv.style.wordWrap = 'normal';
      measureDiv.style.fontSize = textarea.style.fontSize;
      measureDiv.style.fontFamily = textarea.style.fontFamily;
      measureDiv.style.fontWeight = textarea.style.fontWeight;
      measureDiv.style.fontStyle = textarea.style.fontStyle;
      measureDiv.style.lineHeight = textarea.style.lineHeight;
      measureDiv.style.width = 'auto';
      // No max width: grow to content
      
      document.body.appendChild(measureDiv);
      measureDiv.textContent = textarea.value || textarea.placeholder;
      
      const textWidth = measureDiv.scrollWidth;
      const textHeight = measureDiv.scrollHeight;
      
      document.body.removeChild(measureDiv);
      
      // Set width and height based on content
      textarea.style.width = `${Math.max(textWidth + 10, 50)}px`; // Add padding
      textarea.style.height = `${Math.max(textHeight + 8, textNode.height() * scaleY)}px`;
    };

    // Initial size adjustment
    adjustSize();

    // Debounced resize function to prevent excessive calculations
    let resizeTimeout: number;
    const debouncedAdjustSize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(adjustSize, 10);
    };

    // Adjust size on input with debouncing
    textarea.addEventListener('input', debouncedAdjustSize);

    let removed = false;
    const cleanupListeners = () => {
      textarea.removeEventListener('input', debouncedAdjustSize);
      textarea.removeEventListener('keydown', keydownHandler as any);
      textarea.removeEventListener('blur', blurHandler as any);
      textarea.removeEventListener('click', stopClick as any);
    };
    const stopClick = (e: Event) => e.stopPropagation();
    const removeTextarea = () => {
      if (removed) return;
      removed = true;
      onChange({ ...shapeProps, text: textarea.value });
      cleanupListeners();
      if (textarea.parentNode) {
        textarea.parentNode.removeChild(textarea);
      }
      setIsEditing(false);
      if (onDeselect) onDeselect();
    };

    const keydownHandler = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        removeTextarea();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        removeTextarea();
      }
    };
    const blurHandler = () => removeTextarea();
    textarea.addEventListener("keydown", keydownHandler);
    textarea.addEventListener("blur", blurHandler);
    textarea.addEventListener("click", stopClick);
  };

  return (
    <>
      <Text
        ref={textRef}
        {...shapeProps}
        visible={!isEditing} // hide only while editing
        onClick={onSelect}
        onDblClick={handleDoubleClick}
        draggable={!isEditing}
        onDragEnd={(e) => onChange({ ...shapeProps, x: e.target.x(), y: e.target.y() })}
      />
      {isSelected && !isEditing && textRef.current && (
        <Transformer
          ref={trRef}
          rotateEnabled={false}
          enabledAnchors={["middle-left", "middle-right"]}
        />
      )}
    </>
  );
}
