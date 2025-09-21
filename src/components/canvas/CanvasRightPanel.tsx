import React from "react";
import SaveIcon from '@mui/icons-material/Save';
import ImageIcon from '@mui/icons-material/Image';
import { Button, Tooltip } from '@mui/material';
import '../../styles/CanvasRightPanel.css';

type Props = {
  onSave?: () => void;
  onExportPNG?: () => void;
};

export default function CanvasRightPanel({ onSave, onExportPNG }: Props) {
  return (
    <div className="canvas-right-panel">
      <Tooltip title="Save canvas">
        <Button variant="contained" color="success" startIcon={<SaveIcon />} onClick={onSave}>
          Save
        </Button>
      </Tooltip>
      
      <Tooltip title="Export as PNG">
        <Button variant="contained" color="primary" startIcon={<ImageIcon />} onClick={onExportPNG}>
          Export PNG
        </Button>
      </Tooltip>
    </div>
  );
}
