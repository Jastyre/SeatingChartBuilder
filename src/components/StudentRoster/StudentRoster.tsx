import { accommodationLabels } from '../../data/defaults';
import { Accommodation, Student } from '../../types';

interface Props {
  students: Student[];
  selectedStudentId?: string;
  unassignedIds: Set<string>;
  onImport: (text: string) => void;
  onAddStudent: () => void;
  onSelectStudent: (id: string) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

export function StudentRoster({ students, selectedStudentId, unassignedIds, onImport, onAddStudent, onSelectStudent, onUpdateStudent, onDeleteStudent }: Props) {
  const selected = students.find((student) => student.id === selectedStudentId) ?? students[0];

  const toggleAccommodation = (key: Accommodation) => {
    if (!selected) return;
    const accommodations = selected.accommodations.includes(key)
      ? selected.accommodations.filter((item) => item !== key)
      : [...selected.accommodations, key];
    onUpdateStudent({ ...selected, accommodations });
  };

  return (
    <section className="panel rosterPanel" aria-label="Student roster">
      <div className="panelHeader">
        <div>
          <h2>Roster</h2>
          <p>{students.length} students, {unassignedIds.size} unassigned</p>
        </div>
        <button onClick={onAddStudent}>Add</button>
      </div>
      <textarea
        className="importBox"
        placeholder="Paste names from a list or spreadsheet..."
        onBlur={(event) => {
          if (event.currentTarget.value.trim()) {
            onImport(event.currentTarget.value);
            event.currentTarget.value = '';
          }
        }}
      />
      <div className="studentList">
        {students.map((student) => (
          <button
            className={`studentChip ${student.id === selectedStudentId ? 'selected' : ''}`}
            key={student.id}
            draggable
            onDragStart={(event) => event.dataTransfer.setData('studentId', student.id)}
            onClick={() => onSelectStudent(student.id)}
          >
            <span>{student.displayName}</span>
            {student.accommodations.length > 0 && <small>{student.accommodations.length}</small>}
            {unassignedIds.has(student.id) && <b>Open</b>}
          </button>
        ))}
        {students.length === 0 && <div className="emptyState">Import a roster to begin placing students.</div>}
      </div>
      {selected && (
        <div className="editorBlock">
          <h3>Student Details</h3>
          <label className="field">
            <span>Display name</span>
            <input value={selected.displayName} onChange={(event) => onUpdateStudent({ ...selected, displayName: event.target.value })} />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea value={selected.notes ?? ''} onChange={(event) => onUpdateStudent({ ...selected, notes: event.target.value })} />
          </label>
          <div className="chipGrid">
            {(Object.keys(accommodationLabels) as Accommodation[]).map((key) => (
              <button
                key={key}
                className={`miniChip ${selected.accommodations.includes(key) ? 'active' : ''}`}
                onClick={() => toggleAccommodation(key)}
              >
                {accommodationLabels[key]}
              </button>
            ))}
          </div>
          <button className="dangerLink" onClick={() => onDeleteStudent(selected.id)}>Delete student</button>
        </div>
      )}
    </section>
  );
}
