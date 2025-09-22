import React, { useState, useRef, useEffect } from "react";
import { CanvasImage, CanvasShape, CanvasText, ShapeType, LayerType } from "../../interfaces/canvasInterfaces";

import TextFieldsIcon from "@mui/icons-material/TextFields";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import DeleteIcon from "@mui/icons-material/Delete";
import CropSquareIcon from "@mui/icons-material/CropSquare";
import CircleIcon from "@mui/icons-material/Circle";
import ChangeHistoryIcon from "@mui/icons-material/ChangeHistory";
import StarIcon from "@mui/icons-material/Star";
import HexagonIcon from "@mui/icons-material/Hexagon";
import EditIcon from '@mui/icons-material/Edit';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import CanvasService from "../../services/CanvasService";
import { useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";

import "../../styles/CanvasLeftPanel.css";

type Props = {
  canvasName: string;
  updateCanvasName: (name: string) => void;
  addText: () => void;
  addShape: (type: ShapeType) => void;
  addImage: (image: CanvasImage) => void;
  onDelete: () => void;
  deleteElementById: (id: string) => void;
  updateElementName: (id: string, newName: string) => void;
  setImages: React.Dispatch<React.SetStateAction<CanvasImage[]>>;
  images: CanvasImage[];
  selectedColor: string;
  setSelectedColor: React.Dispatch<React.SetStateAction<string>>;
  shapes: CanvasShape[];
  texts: CanvasText[];
  layers: LayerType[];
  onReorder: (newOrder: LayerType[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

export default function CanvasLeftPanel({
  canvasName,
  updateCanvasName,
  addText,
  addShape,
  addImage,
  onDelete,
  deleteElementById,
  updateElementName,
  setImages,
  images,
  selectedColor,
  setSelectedColor,
  shapes,
  texts,
  layers,
  onReorder,
  undo,
  redo,
  canUndo,
  canRedo
}: Props) {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(canvasName);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [elementInput, setElementInput] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { id } = useParams<{ id: string }>();
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (editingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.selectionStart = inputRef.current.value.length;
      inputRef.current.selectionEnd = inputRef.current.value.length;
    }
  }, [editingName]);

  useEffect(() => setNameInput(canvasName), [canvasName]);

  const handleNameBlur = async () => {
    setEditingName(false);
    const trimmed = nameInput.trim();
    if (trimmed && trimmed !== canvasName) {
      await CanvasService.update(id!, { name: trimmed });
      updateCanvasName(trimmed)
    }
    else setNameInput(canvasName);
  };

  const handleNameKeyPress = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleNameBlur()
    };
  };

  const startEditingElement = (id: string, text?: string) => {
    setEditingElementId(id);
    setElementInput(text || "");
  };

  const saveElementName = (id: string) => {
    if (elementInput.trim() !== "") updateElementName(id, elementInput.trim());
    setEditingElementId(null);
    setElementInput("");
  };

  const handleElementKeyPress = (e: React.KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === "Enter") saveElementName(id);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newOrder = Array.from(layers);
    const [removed] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(dropIndex, 0, removed);
    onReorder(newOrder);
    setDraggedIndex(null);
  };


  return (
    <div className="canvas-sidebar">
      <div className="sidebar-top">
        <div className="header">
            <ArrowBackIcon fontSize="medium" onClick={() => navigate("/canvases")}/>
          {editingName ? (
            <input
              ref={inputRef}
              type="text"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyPress} // use onKeyDown instead of deprecated onKeyPress
              className="canvas-title-input"
              autoFocus
            />
          ) : (
            <h3
              className="canvas-title-display"
              onClick={() => setEditingName(true)}
            >
              {canvasName || "Untitled Canvas"}
            </h3>
          )}
        </div>

        <div className="top-icons">
          <button className="icon-button" onClick={addText} title="Add Text">
            <TextFieldsIcon fontSize="large" />
          </button>

          <label className="icon-button add-image-label" title="Add Image">
            <AddPhotoAlternateIcon fontSize="large" />
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const newImage: CanvasImage = {
                    id: Date.now().toString(),
                    src: reader.result as string,
                    x: 100,
                    y: 100,
                    width: 200,
                    height: 200,
                    type: "image",
                  };
                  addImage(newImage);
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>

          <button className="icon-button" onClick={onDelete} title="Delete Selected">
            <DeleteIcon fontSize="large" />
          </button>

          <button
            className="icon-button"
            onClick={undo}
            title="Undo"
            disabled={!canUndo}
            style={{ opacity: canUndo ? 1 : 0.5 }}
          >
            <UndoIcon fontSize="large" />
          </button>

          <button
            className="icon-button"
            onClick={redo}
            title="Redo"
            disabled={!canRedo}
            style={{ opacity: canRedo ? 1 : 0.5 }}
          >
            <RedoIcon fontSize="large" />
          </button>
        </div>
      </div>

      <div className="sidebar-middle">
        <h4>Color</h4>
        <input type="color" value={selectedColor} onChange={e => setSelectedColor(e.target.value)} />
      </div>

      <div className="sidebar-bottom">
        <h4>Shapes</h4>
        <div className="shapes-container">
          <button className="shape-button" onClick={() => addShape("rect")} title="Rectangle"><CropSquareIcon fontSize="large" /></button>
          <button className="shape-button" onClick={() => addShape("circle")} title="Circle"><CircleIcon fontSize="large" /></button>
          <button className="shape-button" onClick={() => addShape("triangle")} title="Triangle"><ChangeHistoryIcon fontSize="large" /></button>
          <button className="shape-button" onClick={() => addShape("star")} title="Star"><StarIcon fontSize="large" /></button>
          <button className="shape-button" onClick={() => addShape("hexagon")} title="Hexagon"><HexagonIcon fontSize="large" /></button>
        </div>

        <h4>Layers</h4>
        <div className="layers-container">
          {layers.map((layer, index) => (
            <div
              key={layer.id}
              className="layer-item"
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              style={{
                opacity: draggedIndex === index ? 0.5 : 1,
                cursor: 'grab',
                zIndex: draggedIndex === index ? 1000 : 1,
                position: 'relative'
              }}
            >
              <span className="drag-handle" style={{ paddingRight: 8, userSelect: 'none' }} aria-hidden>
                ≡
              </span>

              {editingElementId === layer.id ? (
                <div className="layer-content">
                  <input
                    type="text"
                    value={elementInput}
                    onChange={e => setElementInput(e.target.value)}
                    onBlur={() => saveElementName(layer.id)}
                    onKeyPress={e => handleElementKeyPress(e, layer.id)}
                    autoFocus
                  />
                </div>
              ) : (
                <div className="layer-content">
                  <span className="layer-name">
                    {layer.type === "text" && "T: " + texts.find(t => t.id === layer.id)?.text}
                    {layer.type === "shape" && (() => {
                      const shape = shapes.find(s => s.id === layer.id);
                      const shapeTypeName = shape?.type ? shape.type.charAt(0).toUpperCase() + shape.type.slice(1) : "Shape";
                      return `${shapeTypeName}: ${shape?.text || "Untitled"}`;
                    })()}
                    {layer.type === "image" && "Image: " + layer.name}
                  </span>
                </div>
              )}
              <div className="layer-item-actions">
                <button onClick={(e) => { e.stopPropagation(); startEditingElement(layer.id, layer.name); }}><EditIcon /></button>
                <button onClick={(e) => { e.stopPropagation(); deleteElementById(layer.id); }}><DeleteIcon /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
