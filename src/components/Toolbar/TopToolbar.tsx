import { ClassProject } from '../../types';

interface Props {
  classes: ClassProject[];
  activeClassId: string;
  autosaveLabel: string;
  onSwitchClass: (id: string) => void;
  onCreateClass: () => void;
  onDuplicateClass: () => void;
  onGenerate: () => void;
  onPrint: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearSeats: () => void;
}

export function TopToolbar({
  classes,
  activeClassId,
  autosaveLabel,
  onSwitchClass,
  onCreateClass,
  onDuplicateClass,
  onGenerate,
  onPrint,
  onExportJson,
  onImportJson,
  onClearSeats,
}: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brandMark" aria-hidden="true">SC</div>
        <div>
          <h1>SeatCraft Studio</h1>
          <span>{autosaveLabel}</span>
        </div>
      </div>
      <div className="toolbarGroup">
        <label className="field compact">
          <span>Class</span>
          <select value={activeClassId} onChange={(event) => onSwitchClass(event.target.value)}>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} {item.period ? `- ${item.period}` : ''}
              </option>
            ))}
          </select>
        </label>
        <button onClick={onCreateClass}>New Class</button>
        <button onClick={onDuplicateClass}>Duplicate Layout</button>
      </div>
      <div className="toolbarGroup primaryActions">
        <button className="ghostButton" onClick={onClearSeats}>Clear Seats</button>
        <button className="primaryButton" onClick={onGenerate}>Generate</button>
        <button onClick={onPrint}>Print</button>
        <button onClick={onExportJson}>Export JSON</button>
        <label className="buttonLike">
          Import JSON
          <input type="file" accept="application/json" onChange={(event) => event.target.files?.[0] && onImportJson(event.target.files[0])} />
        </label>
      </div>
    </header>
  );
}
