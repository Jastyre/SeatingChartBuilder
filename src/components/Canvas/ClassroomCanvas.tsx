import { objectPresets, tableColors } from '../../data/defaults';
import { ClassroomObject, Student, TableShape } from '../../types';
import { snap, studentName } from '../../logic/layoutUtils';
import type React from 'react';

interface Props {
  objects: ClassroomObject[];
  students: Student[];
  selectedObjectId?: string;
  showGrid: boolean;
  snapToGrid: boolean;
  zoom: number;
  onSelectObject: (id?: string) => void;
  onUpdateObject: (object: ClassroomObject) => void;
  onAddObject: (type: TableShape) => void;
  onAssignSeat: (tableId: string, seatId: string, studentId?: string) => void;
  onToggleSeat: (tableId: string, seatId: string, key: 'locked' | 'unavailable') => void;
  onDuplicateObject: (id: string) => void;
  onDeleteObject: (id: string) => void;
}

const seatPosition = (index: number, count: number, object: ClassroomObject) => {
  if (count === 1) return { left: '50%', top: '50%' };
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  const x = 50 + Math.cos(angle) * 58;
  const y = 50 + Math.sin(angle) * 58;
  return { left: `${x}%`, top: `${y}%` };
};

const shapeClass = (type: TableShape) => `shape-${type}`;

export function ClassroomCanvas({
  objects,
  students,
  selectedObjectId,
  showGrid,
  snapToGrid,
  zoom,
  onSelectObject,
  onUpdateObject,
  onAddObject,
  onAssignSeat,
  onToggleSeat,
  onDuplicateObject,
  onDeleteObject,
}: Props) {
  const selected = objects.find((object) => object.id === selectedObjectId);

  const startDrag = (event: React.PointerEvent, object: ClassroomObject) => {
    if (object.locked) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const original = { x: object.x, y: object.y };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const move = (moveEvent: PointerEvent) => {
      onUpdateObject({
        ...object,
        x: snap(original.x + (moveEvent.clientX - startX) / zoom, snapToGrid),
        y: snap(original.y + (moveEvent.clientY - startY) / zoom, snapToGrid),
      });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <main className="canvasShell">
      <div className="canvasToolbar" aria-label="Canvas object tools">
        {objectPresets.map((preset) => (
          <button key={preset.type} onClick={() => onAddObject(preset.type)}>{preset.label}</button>
        ))}
      </div>
      <div className={`classroomCanvas ${showGrid ? 'gridOn' : ''}`} onClick={() => onSelectObject(undefined)}>
        <div className="roomZones" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
          <span>Front</span><span>Middle</span><span>Back</span>
        </div>
        <div className="canvasStage" id="printable-chart" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
          {objects.map((object) => (
            <div
              key={object.id}
              className={`classObject ${shapeClass(object.type)} ${selectedObjectId === object.id ? 'selected' : ''} ${object.locked ? 'locked' : ''}`}
              style={{ left: object.x, top: object.y, width: object.width, height: object.height, '--objectColor': object.color } as React.CSSProperties}
              onClick={(event) => {
                event.stopPropagation();
                onSelectObject(object.id);
              }}
            >
              <div
                className="objectBody"
                style={{ transform: `rotate(${object.rotation}deg)` }}
                onPointerDown={(event) => startDrag(event, object)}
              >
                <div className="objectLabel" style={{ transform: `rotate(${-object.rotation}deg)` }}>{object.label}</div>
              </div>
              {object.seats.map((seat, index) => (
                <button
                  key={seat.id}
                  className={`seat ${seat.locked ? 'seatLocked' : ''} ${seat.unavailable ? 'seatUnavailable' : ''}`}
                  style={seatPosition(index, object.seats.length, object)}
                  draggable={Boolean(seat.studentId)}
                  title={seat.locked ? 'Locked placement' : seat.unavailable ? 'Unavailable seat' : 'Drop a student here'}
                  onDragStart={(event) => seat.studentId && event.dataTransfer.setData('studentId', seat.studentId)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => onAssignSeat(object.id, seat.id, event.dataTransfer.getData('studentId'))}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (event.altKey) onToggleSeat(object.id, seat.id, 'unavailable');
                    if (event.shiftKey) onToggleSeat(object.id, seat.id, 'locked');
                  }}
                >
                  <span>{seat.unavailable ? 'Blocked' : studentName(students, seat.studentId) || seat.label}</span>
                </button>
              ))}
              {object.seats.length > 0 && <div className="capacityPill">{object.seats.filter((seat) => seat.studentId).length}/{object.seats.length}</div>}
            </div>
          ))}
        </div>
      </div>
      {selected && (
        <aside className="floatingInspector" aria-label="Selected object">
          <label className="field">
            <span>Label</span>
            <input value={selected.label} onChange={(event) => onUpdateObject({ ...selected, label: event.target.value })} />
          </label>
          <label className="field">
            <span>Seats</span>
            <input
              type="number"
              min="0"
              max="12"
              value={selected.seats.length}
              onChange={(event) => {
                const count = Number(event.target.value);
                const nextSeats = Array.from({ length: count }, (_, index) => selected.seats[index] ?? { id: `seat_${selected.id}_${index}`, label: `${index + 1}` });
                onUpdateObject({ ...selected, seats: nextSeats });
              }}
            />
          </label>
          <label className="field">
            <span>Rotation</span>
            <input type="range" min="-180" max="180" value={selected.rotation} onChange={(event) => onUpdateObject({ ...selected, rotation: Number(event.target.value) })} />
          </label>
          <div className="colorRow">
            {tableColors.map((color) => (
              <button key={color} aria-label={`Use ${color}`} style={{ background: color }} onClick={() => onUpdateObject({ ...selected, color })} />
            ))}
          </div>
          <div className="buttonRow">
            <button onClick={() => onUpdateObject({ ...selected, locked: !selected.locked })}>{selected.locked ? 'Unlock' : 'Lock'}</button>
            <button onClick={() => onDuplicateObject(selected.id)}>Duplicate</button>
            <button className="dangerButton" onClick={() => onDeleteObject(selected.id)}>Delete</button>
          </div>
        </aside>
      )}
    </main>
  );
}
