import React from "react";
import SaveIcon from '@mui/icons-material/Save';
import ImageIcon from '@mui/icons-material/Image';
import { Button, Tooltip } from '@mui/material';
import Comment from '../common/Comment';
import '../../styles/CanvasRightPanel.css';

type Props = {
  onSave?: () => void;
  onExportPNG?: () => void;
  canvasId?: string;
};

export default function CanvasRightPanel({ onSave, onExportPNG, canvasId }: Props) {

  return (
    <div className="canvas-right-panel">
      <div className="panel-header">
        <div className="action-buttons">
          <Tooltip title="Save canvas">
            <Button variant="contained" color="success" startIcon={<SaveIcon />} onClick={onSave}>
              Save Canvas
            </Button>
          </Tooltip>
          
          <Tooltip title="Export as PNG">
            <Button variant="contained" color="primary" startIcon={<ImageIcon />} onClick={onExportPNG}>
              Export PNG
            </Button>
          </Tooltip>
        </div>
      </div>

      {canvasId && <Comment canvasId={canvasId} />}
    </div>
  );
}
