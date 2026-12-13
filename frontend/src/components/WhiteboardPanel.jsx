import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Trash2, Save } from 'lucide-react';
import api from '../services/api';

const COLORS = ['#ffffff', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function WhiteboardPanel({ roomCode, socket }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#3b82f6');
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const strokesRef = useRef([]);
  const lastPointRef = useRef(null);

  const drawSegment = (ctx, stroke) => {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(stroke.x0, stroke.y0);
    ctx.lineTo(stroke.x1, stroke.y1);
    ctx.stroke();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#090e21';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const loadStrokes = async () => {
      try {
        const { data } = await api.get(`/whiteboard/${roomCode}`);
        if (Array.isArray(data.strokes)) {
          strokesRef.current = data.strokes;
          data.strokes.forEach((s) => drawSegment(ctx, s));
        }
      } catch (err) {
        console.error('Whiteboard load error', err);
      }
    };
    loadStrokes();
  }, [roomCode]);

  useEffect(() => {
    if (!socket) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const onRemoteDraw = (stroke) => {
      if (!ctx) return;
      strokesRef.current.push(stroke);
      drawSegment(ctx, stroke);
    };

    const onRemoteClear = () => {
      if (!ctx || !canvas) return;
      strokesRef.current = [];
      ctx.fillStyle = '#090e21';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    socket.on('whiteboard-draw', onRemoteDraw);
    socket.on('whiteboard-clear', onRemoteClear);

    return () => {
      socket.off('whiteboard-draw', onRemoteDraw);
      socket.off('whiteboard-clear', onRemoteClear);
    };
  }, [socket]);

  const getCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e) => {
    setIsDrawing(true);
    lastPointRef.current = getCoords(e);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !lastPointRef.current) return;
    const current = getCoords(e);
    const stroke = {
      x0: lastPointRef.current.x,
      y0: lastPointRef.current.y,
      x1: current.x,
      y1: current.y,
      color: isEraser ? '#090e21' : color,
      size: isEraser ? 18 : brushSize,
    };

    const ctx = canvasRef.current.getContext('2d');
    drawSegment(ctx, stroke);
    strokesRef.current.push(stroke);
    socket?.emit('whiteboard-draw', { roomCode, stroke });
    lastPointRef.current = current;
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    lastPointRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    strokesRef.current = [];
    ctx.fillStyle = '#090e21';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    socket?.emit('whiteboard-clear', { roomCode });
  };

  const handleSave = async () => {
    try {
      await api.put(`/whiteboard/${roomCode}`, { strokes: strokesRef.current });
      alert('Whiteboard snapshot saved to database!');
    } catch {
      alert('Failed to save whiteboard');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid var(--border-glass)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setIsEraser(false);
              }}
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: c,
                border: color === c && !isEraser ? '2px solid #fff' : '1px solid #475569',
                cursor: 'pointer',
              }}
            />
          ))}
          <input
            type="range"
            min="1"
            max="12"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            style={{ width: 65, marginLeft: 6 }}
            title="Brush Size"
          />
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => setIsEraser(!isEraser)}
            className={`btn ${isEraser ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '5px 9px' }}
            title="Eraser"
          >
            <Eraser size={14} />
          </button>
          <button onClick={handleSave} className="btn btn-secondary" style={{ padding: '5px 9px' }} title="Save">
            <Save size={14} />
          </button>
          <button onClick={handleClear} className="btn btn-danger" style={{ padding: '5px 9px' }} title="Clear Board">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative', cursor: 'crosshair' }}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
}
