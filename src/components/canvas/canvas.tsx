import { useState, useRef, useEffect } from "react";
import { Stage, Layer, Rect } from "react-konva";
import EditableShape from "./EditableShape";
import CanvasImageComponent from "./CanvasImageComponent";
import EditableText from "./EditableText";
import { CanvasImage, CanvasShape, CanvasText, LayerType, ShapeType } from "../../interfaces/canvasInterfaces";
import CanvasService from "../../services/CanvasService";
import "../../styles/Canvas.css";
import CanvasLeftPanel from "./CanvasLeftPanel";
import CanvasRightPanel from "./CanvasRightPanel";
import { useToast } from "../common/Toaster";

import { useParams } from "react-router-dom";

type Props = {
  canvasId?: string | null;
};

export default function CanvasEditor({ canvasId }: Props) {
  const [texts, setTexts] = useState<CanvasText[]>([]);
  const [shapes, setShapes] = useState<CanvasShape[]>([]);
  const [images, setImages] = useState<CanvasImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [canvasName, setCanvasName] = useState("Untitled");
  const [layers, setLayers] = useState<LayerType[]>([]);
  
  // History management for undo/redo
  const [history, setHistory] = useState<CanvasState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const maxHistorySize = 10;

  const stageRef = useRef<any>();
  const { id } = useParams<{ id: string }>();
  const { showSuccess, showError, showWarning } = useToast();

  // Define canvas state type
  type CanvasState = {
    texts: CanvasText[];
    shapes: CanvasShape[];
    images: CanvasImage[];
    layers: LayerType[];
  };

  // Save current state to history
  const saveToHistory = () => {
    const currentState: CanvasState = {
      texts: [...texts],
      shapes: [...shapes],
      images: [...images],
      layers: [...layers]
    };

    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(currentState);
      
      // Limit history size
      if (newHistory.length > maxHistorySize) {
        newHistory.shift();
        return newHistory;
      }
      
      return newHistory;
    });
    
    setHistoryIndex(prev => Math.min(prev + 1, maxHistorySize - 1));
  };

  // Undo function
  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const state = history[newIndex];
      
      setTexts([...state.texts]);
      setShapes([...state.shapes]);
      setImages([...state.images]);
      setLayers([...state.layers]);
      setHistoryIndex(newIndex);
    }
  };

  // Redo function
  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const state = history[newIndex];
      
      setTexts([...state.texts]);
      setShapes([...state.shapes]);
      setImages([...state.images]);
      setLayers([...state.layers]);
      setHistoryIndex(newIndex);
    }
  };

  // Load canvas if canvasId provided
  useEffect(() => {
    if (!canvasId) return;
    let mounted = true;
    (async () => {
      try {
        const data = await CanvasService.getById(canvasId);
        if (!mounted || !data) return;
        // Expect data to have: name, width, height, elements (array) and image
        setCanvasName(data.name || 'Untitled');
        const elements: any[] = data.elements || [];
        const loadedTexts = elements.filter(e => e.type === 'text');
        const loadedShapes = elements.filter(e => e.type !== 'text' && e.type !== 'image');
        const loadedImages = elements.filter(e => e.type === 'image');
        setTexts(loadedTexts.map(t => ({ ...t })));
        setShapes(loadedShapes.map(s => ({ ...s })));
        setImages(loadedImages.map(i => ({ ...i })));
        // Rebuild layers order from elements
        setLayers(elements.map(e => ({ id: e.id, type: e.type === 'text' ? 'text' : (e.type === 'image' ? 'image' : 'shape'), name: e.text || e.name || 'Layer' })));
      } catch (err) {
        console.error('[CanvasEditor] failed to load canvas', err);
      }
    })();
    return () => { mounted = false; };
  }, [canvasId]);

  // Apply color to selected element
  useEffect(() => {
    if (!selectedId) return;
    setShapes(shapes.map(s => s.id === selectedId ? { ...s, fill: selectedColor } : s));
    setTexts(texts.map(t => t.id === selectedId ? { ...t, fill: selectedColor } : t));
  }, [selectedColor]);

  // Add text
  const addText = () => {
    saveToHistory();
    const newText: CanvasText = {
      id: `text-${Date.now()}`,
      text: "Text",
      x: 100,
      y: 100,
      fill: selectedColor,
      fontSize: 24
    };
    setTexts(prev => [...prev, newText]);
    setLayers(prev => [{ id: newText.id, type: "text", name: newText.text }, ...prev]);
  };

  // Add shape
  const addShape = (type: ShapeType) => {
    saveToHistory();
    const shapeTypeName = type.charAt(0).toUpperCase() + type.slice(1);
    const newShape: CanvasShape = {
      id: `shape-${Date.now()}`,
      type,
      x: 200,
      y: 200,
      width: 100,
      height: 100,
      radius: 50,
      fill: selectedColor,
      text: shapeTypeName
    };
    setShapes(prev => [...prev, newShape]);
    setLayers(prev => [{ id: newShape.id, type: "shape", name: newShape.text || shapeTypeName }, ...prev]);
  };

  // Delete selected element
  const deleteSelected = () => {
    if (!selectedId) return;
    saveToHistory();
    setShapes(prev => prev.filter(s => s.id !== selectedId));
    setTexts(prev => prev.filter(t => t.id !== selectedId));
    setImages(prev => prev.filter(i => i.id !== selectedId));
    setLayers(prev => prev.filter(l => l.id !== selectedId));
    setSelectedId(null);
  };

  // Delete element by ID
  const deleteElementById = (id: string) => {
    saveToHistory();
    setShapes(prev => prev.filter(s => s.id !== id));
    setTexts(prev => prev.filter(t => t.id !== id));
    setImages(prev => prev.filter(i => i.id !== id));
    setLayers(prev => prev.filter(l => l.id !== id));
  };

  // Update element name
  const updateElementName = (id: string, newName: string) => {
    saveToHistory();
    setTexts(prev => prev.map(t => t.id === id ? { ...t, text: newName } : t));
    setShapes(prev => prev.map(s => s.id === id ? { ...s, text: newName } : s));
    setLayers(prev => prev.map(l => l.id === id ? { ...l, name: newName } : l));
    // Note: Images don't have a text property, only layer name is updated
  };

  // Save canvas
  const onSave = async () => {
    if (!id) {
      showError("Canvas ID not found in URL");
      return;
    }
    const canvasState = {
      name: canvasName,
      width: 1080,
      height: 1080,
      elements: [
        ...texts.map(t => ({ ...t, type: "text" })),
        ...shapes,
        ...images,
      ],
    };
  
    if (!stageRef.current) {
      showWarning("Canvas not ready");
      return;
    }
  
    try {
      const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
      await CanvasService.update(id,{ ...canvasState, image: dataURL })
      showSuccess("Canvas saved successfully");
    } catch (err) {
      console.error(err);
      showError("Failed to save canvas");
    }
  };

  // Export canvas as PNG
  const onExportPNG = () => {
    if (!stageRef.current) {
      showWarning("Canvas not ready");
      return;
    }

    try {
      const dataURL = stageRef.current.toDataURL({ 
        pixelRatio: 2,
        mimeType: 'image/png'
      });
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${canvasName || 'canvas'}.png`;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showSuccess("PNG exported successfully");
    } catch (err) {
      console.error(err);
      showError("Failed to export PNG");
    }
  };

  // Zoom on wheel
  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.05;
    const direction = e.evt.deltaY > 0 ? 1 : -1;
    const newScale = direction > 0 ? oldScale / scaleBy : oldScale * scaleBy;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    setScale(newScale);
    setStagePos(newPos);
  };

  const updateCanvasName = async (name: string) => {
    setCanvasName(name);
    try {
      // await CanvasService.updateName(name);
    } catch (err) {
      console.error(err);
      alert("Failed to update canvas name");
    }
  };

  // Add image with history
  const addImage = (newImage: CanvasImage) => {
    saveToHistory();
    setImages(prev => [...prev, newImage]);
    setLayers(prev => [{ id: newImage.id, type: "image", name: "Untitled Image" }, ...prev]);
  };

  // Reorder layers based on drag-and-drop
  const handleReorder = (newOrder: LayerType[]) => {
    saveToHistory();
    setLayers(newOrder);
    // The rendering order is already handled by the layers.map() in the JSX
    // which renders elements in the order they appear in the layers array
  };

  return (
    <div className="canvas-editor">
      <CanvasLeftPanel
        canvasName={canvasName}
        updateCanvasName={updateCanvasName}
        addText={addText}
        addShape={addShape}
        addImage={addImage}
        onDelete={deleteSelected}
        deleteElementById={deleteElementById}
        updateElementName={updateElementName}
        setImages={setImages}
        images={images}
        selectedColor={selectedColor}
        setSelectedColor={setSelectedColor}
        shapes={shapes}
        texts={texts}
        layers={layers}
        onReorder={handleReorder}
        undo={undo}
        redo={redo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
      />

      <div className="canvas-stage-container" style={{ backgroundColor: "#e0e0e0" }}>
        <Stage
          ref={stageRef}
          width={1080}
          height={1080}
          scaleX={scale}
          scaleY={scale}
          x={stagePos.x}
          y={stagePos.y}
          draggable
          onWheel={handleWheel}
          onMouseDown={e => {
            if (e.target === e.target.getStage()) setSelectedId(null);
          }}
        >
          <Layer>
            <Rect x={0} y={0} width={1080} height={1080} fill="#ffffff" />
            {layers.map((layer, index) => {
              const reverseIndex = layers.length - 1 - index;
              layer = layers[reverseIndex];
              if (layer.type === "text") {
                const txt = texts.find(t => t.id === layer.id);
                if (!txt) return null;
                return (
                  <EditableText
                    key={txt.id}
                    shapeProps={txt}
                    isSelected={txt.id === selectedId}
                    onSelect={() => setSelectedId(txt.id)}
                    onDeselect={() => setSelectedId(null)}
                    onChange={newAttrs => setTexts(prev => prev.map(t => t.id === txt.id ? newAttrs : t))}
                  />
                );
              } else if (layer.type === "shape") {
                const shp = shapes.find(s => s.id === layer.id);
                if (!shp) return null;
                return (
                  <EditableShape
                    key={shp.id}
                    shape={shp}
                    isSelected={shp.id === selectedId}
                    onSelect={() => setSelectedId(shp.id)}
                    onChange={newAttrs => setShapes(prev => prev.map(s => s.id === shp.id ? newAttrs : s))}
                  />
                );
              } else if (layer.type === "image") {
                const img = images.find(i => i.id === layer.id);
                if (!img) return null;
                return (
                  <CanvasImageComponent
                    key={img.id}
                    image={img}
                    isSelected={img.id === selectedId}
                    onSelect={setSelectedId}
                    onChange={(newImg: any) => setImages(prev => prev.map(i => i.id === img.id ? newImg : i))}
                  />
                );
              }
            })}
          </Layer>
        </Stage>
      </div>

      <CanvasRightPanel onSave={onSave} onExportPNG={onExportPNG} canvasId={id} />
    </div>
  );
}
