import { useEffect, useMemo, useState } from 'react';
import { ClassroomCanvas } from './components/Canvas/ClassroomCanvas';
import { PrintHeader } from './components/ExportPanel/ExportPanel';
import { RightSidebar } from './components/Sidebar/RightSidebar';
import { StudentRoster } from './components/StudentRoster/StudentRoster';
import { TopToolbar } from './components/Toolbar/TopToolbar';
import { createObject, createStarterClass, objectPresets } from './data/defaults';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getAssignedStudentIds, getUnassignedStudents } from './logic/layoutUtils';
import { evaluateRules } from './logic/ruleEngine';
import { generateSeating } from './logic/seatingGenerator';
import { ClassProject, SeatingRule, Student, TableShape } from './types';
import { createId } from './utils/id';

const parseStudents = (text: string): Student[] => {
  const names = text
    .split(/\n|,|\t/)
    .map((item) => item.trim())
    .filter(Boolean);
  return Array.from(new Set(names)).map((name) => {
    const [firstName, ...rest] = name.split(/\s+/);
    return {
      id: createId('student'),
      firstName,
      lastName: rest.join(' '),
      displayName: name,
      accommodations: [],
    };
  });
};

function App() {
  const [classes, setClasses] = useLocalStorage<ClassProject[]>('seatcraft.classes.v1', [createStarterClass()]);
  const [activeClassId, setActiveClassId] = useLocalStorage<string>('seatcraft.activeClass.v1', classes[0]?.id ?? '');
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>();
  const [selectedObjectId, setSelectedObjectId] = useState<string | undefined>();
  const [lastAction, setLastAction] = useState('Auto-saved');
  const fallbackProject = useMemo(() => createStarterClass(), []);
  const visibleClasses = classes.length > 0 ? classes : [fallbackProject];

  useEffect(() => {
    if (classes.length === 0) {
      setClasses([fallbackProject]);
      setActiveClassId(fallbackProject.id);
    }
  }, [classes.length, fallbackProject, setActiveClassId, setClasses]);

  const activeProject = visibleClasses.find((item) => item.id === activeClassId) ?? visibleClasses[0];
  const summary = useMemo(() => evaluateRules(activeProject), [activeProject]);
  const unassigned = useMemo(() => new Set(getUnassignedStudents(activeProject.students, activeProject.objects).map((student) => student.id)), [activeProject]);
  const assigned = useMemo(() => getAssignedStudentIds(activeProject.objects), [activeProject.objects]);

  const updateProject = (project: ClassProject) => {
    const updated = { ...project, updatedAt: new Date().toISOString() };
    const hasProject = visibleClasses.some((item) => item.id === updated.id);
    setClasses(hasProject ? visibleClasses.map((item) => (item.id === updated.id ? updated : item)) : [...visibleClasses, updated]);
    setLastAction(`Auto-saved ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
  };

  const createClass = () => {
    const project = { ...createStarterClass(), name: `New Class ${visibleClasses.length + 1}`, students: [] };
    setClasses([...visibleClasses, project]);
    setActiveClassId(project.id);
    setSelectedObjectId(undefined);
    setSelectedStudentId(undefined);
  };

  const duplicateClass = () => {
    const next = {
      ...activeProject,
      id: createId('class'),
      name: `${activeProject.name} Copy`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      objects: activeProject.objects.map((object) => ({ ...object, id: createId('obj'), seats: object.seats.map((seat) => ({ ...seat, id: createId('seat'), studentId: undefined, locked: false })) })),
      rules: [],
    };
    setClasses([...visibleClasses, next]);
    setActiveClassId(next.id);
  };

  const updateStudent = (student: Student) => {
    updateProject({ ...activeProject, students: activeProject.students.map((item) => (item.id === student.id ? student : item)) });
  };

  const importStudents = (text: string) => {
    const imported = parseStudents(text);
    const existing = new Set(activeProject.students.map((student) => student.displayName.toLowerCase()));
    updateProject({ ...activeProject, students: [...activeProject.students, ...imported.filter((student) => !existing.has(student.displayName.toLowerCase()))] });
  };

  const assignSeat = (tableId: string, seatId: string, studentId?: string) => {
    if (!studentId) return;
    const objects = activeProject.objects.map((object) => ({
      ...object,
      seats: object.seats.map((seat) => {
        if (seat.locked && seat.studentId && seat.studentId !== studentId) return seat;
        if (object.id === tableId && seat.id === seatId && !seat.unavailable) return { ...seat, studentId };
        if (seat.studentId === studentId) return { ...seat, studentId: undefined };
        return seat;
      }),
    }));
    updateProject({ ...activeProject, objects });
  };

  const updateObject = (nextObject: typeof activeProject.objects[number]) => {
    updateProject({ ...activeProject, objects: activeProject.objects.map((object) => (object.id === nextObject.id ? nextObject : object)) });
  };

  const addObject = (type: TableShape) => {
    const preset = objectPresets.find((item) => item.type === type) ?? objectPresets[1];
    const object = createObject(preset, activeProject.objects.length + 1);
    updateProject({ ...activeProject, objects: [...activeProject.objects, object] });
    setSelectedObjectId(object.id);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ version: 1, classes: visibleClasses, activeClassId: activeProject.id }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seatcraft-studio-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    const data = JSON.parse(await file.text()) as { classes?: ClassProject[]; activeClassId?: string };
    if (data.classes?.length) {
      setClasses(data.classes);
      setActiveClassId(data.activeClassId ?? data.classes[0].id);
      setLastAction('Imported saved data');
    }
  };

  const printChart = () => window.print();

  const generatedSummary = () => {
    const result = generateSeating(activeProject);
    updateProject(result.project);
    setLastAction(`Generated ${result.summary.seated} placements`);
  };

  return (
    <div className="appShell">
      <TopToolbar
        classes={visibleClasses}
        activeClassId={activeProject.id}
        autosaveLabel={lastAction}
        onSwitchClass={setActiveClassId}
        onCreateClass={createClass}
        onDuplicateClass={duplicateClass}
        onGenerate={generatedSummary}
        onPrint={printChart}
        onExportJson={exportJson}
        onImportJson={importJson}
        onClearSeats={() => updateProject({ ...activeProject, objects: activeProject.objects.map((object) => ({ ...object, seats: object.seats.map((seat) => (seat.locked ? seat : { ...seat, studentId: undefined })) })) })}
      />
      <PrintHeader project={activeProject} summary={summary} />
      <div className="workspace">
        <StudentRoster
          students={activeProject.students}
          selectedStudentId={selectedStudentId}
          unassignedIds={unassigned}
          onImport={importStudents}
          onAddStudent={() => {
            const student = { id: createId('student'), firstName: 'New', lastName: 'Student', displayName: 'New Student', accommodations: [] };
            updateProject({ ...activeProject, students: [...activeProject.students, student] });
            setSelectedStudentId(student.id);
          }}
          onSelectStudent={setSelectedStudentId}
          onUpdateStudent={updateStudent}
          onDeleteStudent={(id) => updateProject({
            ...activeProject,
            students: activeProject.students.filter((student) => student.id !== id),
            objects: activeProject.objects.map((object) => ({ ...object, seats: object.seats.map((seat) => (seat.studentId === id ? { ...seat, studentId: undefined, locked: false } : seat)) })),
            rules: activeProject.rules.filter((rule) => !rule.studentIds.includes(id)),
          })}
        />
        <ClassroomCanvas
          objects={activeProject.objects}
          students={activeProject.students}
          selectedObjectId={selectedObjectId}
          showGrid={activeProject.canvas.showGrid}
          snapToGrid={activeProject.canvas.snapToGrid}
          zoom={activeProject.canvas.zoom}
          onSelectObject={setSelectedObjectId}
          onUpdateObject={updateObject}
          onAddObject={addObject}
          onAssignSeat={assignSeat}
          onToggleSeat={(tableId, seatId, key) => updateProject({
            ...activeProject,
            objects: activeProject.objects.map((object) => object.id === tableId ? { ...object, seats: object.seats.map((seat) => seat.id === seatId ? { ...seat, [key]: !seat[key] } : seat) } : object),
          })}
          onDuplicateObject={(id) => {
            const original = activeProject.objects.find((object) => object.id === id);
            if (!original) return;
            const copy = { ...original, id: createId('obj'), label: `${original.label} Copy`, x: original.x + 24, y: original.y + 24, seats: original.seats.map((seat, index) => ({ ...seat, id: createId('seat'), label: `${index + 1}`, studentId: undefined, locked: false })) };
            updateProject({ ...activeProject, objects: [...activeProject.objects, copy] });
            setSelectedObjectId(copy.id);
          }}
          onDeleteObject={(id) => updateProject({ ...activeProject, objects: activeProject.objects.filter((object) => object.id !== id), rules: activeProject.rules.filter((rule) => rule.tableId !== id) })}
        />
        <RightSidebar
          project={activeProject}
          summary={summary}
          onUpdateProject={updateProject}
          onAddRule={(rule: Omit<SeatingRule, 'id'>) => updateProject({ ...activeProject, rules: [...activeProject.rules, { ...rule, id: createId('rule') }] })}
          onRemoveRule={(id) => updateProject({ ...activeProject, rules: activeProject.rules.filter((rule) => rule.id !== id) })}
        />
      </div>
      <footer className="statusRail">
        <span>{assigned.size} assigned</span>
        <span>{unassigned.size} unassigned</span>
        <span>{summary.failed.length + summary.warnings.length} warnings</span>
        <label><input type="checkbox" checked={activeProject.canvas.showGrid} onChange={(event) => updateProject({ ...activeProject, canvas: { ...activeProject.canvas, showGrid: event.target.checked } })} /> Grid</label>
        <label><input type="checkbox" checked={activeProject.canvas.snapToGrid} onChange={(event) => updateProject({ ...activeProject, canvas: { ...activeProject.canvas, snapToGrid: event.target.checked } })} /> Snap</label>
        <input aria-label="Zoom" type="range" min="0.7" max="1.25" step="0.05" value={activeProject.canvas.zoom} onChange={(event) => updateProject({ ...activeProject, canvas: { ...activeProject.canvas, zoom: Number(event.target.value) } })} />
        <span>{Math.round(activeProject.canvas.zoom * 100)}%</span>
      </footer>
      <div className="printOnly">
        <h2>Unassigned Students</h2>
        <p>{summary.unassigned.join(', ') || 'None'}</p>
        {activeProject.printNotes && activeProject.students.some((student) => student.notes) && (
          <>
            <h2>Teacher Notes</h2>
            <p>{activeProject.students.filter((student) => student.notes).map((student) => `${student.displayName}: ${student.notes}`).join(' | ')}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
