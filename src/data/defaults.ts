import { Accommodation, ClassProject, ClassroomObject, SeatingRule, Student, TableShape } from '../types';
import { createId } from '../utils/id';

export const accommodationLabels: Record<Accommodation, string> = {
  front: 'Prefer front',
  back: 'Prefer back',
  side: 'Prefer side',
  nearTeacher: 'Near teacher',
  awayDistractions: 'Away from distractions',
  awayDoor: 'Away from door',
  awayWindows: 'Away from windows',
  easyExit: 'Needs easy exit',
  vision: 'Vision support',
  hearing: 'Hearing support',
  reducedDistractions: 'Reduced distractions',
  behavior: 'Behavior support',
  iep504: 'IEP/504 consideration',
  medical: 'Medical consideration',
};

export const tableColors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#64748b'];

export const objectPresets: Array<{ type: TableShape; label: string; seats: number; width: number; height: number; color: string }> = [
  { type: 'desk', label: 'Desk', seats: 1, width: 88, height: 62, color: '#3b82f6' },
  { type: 'rectangle', label: 'Table', seats: 4, width: 156, height: 96, color: '#22c55e' },
  { type: 'circle', label: 'Circle', seats: 5, width: 132, height: 132, color: '#f59e0b' },
  { type: 'triangle', label: 'Triangle', seats: 3, width: 132, height: 118, color: '#8b5cf6' },
  { type: 'trapezoid', label: 'Trapezoid', seats: 4, width: 150, height: 104, color: '#14b8a6' },
  { type: 'kidney', label: 'Kidney', seats: 6, width: 176, height: 118, color: '#ef4444' },
  { type: 'horseshoe', label: 'U Table', seats: 6, width: 190, height: 128, color: '#64748b' },
  { type: 'teacherDesk', label: 'Teacher', seats: 0, width: 146, height: 70, color: '#0f172a' },
  { type: 'board', label: 'Front Board', seats: 0, width: 420, height: 32, color: '#111827' },
  { type: 'door', label: 'Door', seats: 0, width: 72, height: 104, color: '#f97316' },
  { type: 'rug', label: 'Rug', seats: 0, width: 200, height: 120, color: '#a855f7' },
  { type: 'shelf', label: 'Shelf', seats: 0, width: 150, height: 54, color: '#78716c' },
  { type: 'zone', label: 'Empty Zone', seats: 0, width: 160, height: 96, color: '#94a3b8' },
];

export const createSeats = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: createId('seat'),
    label: `${index + 1}`,
  }));

export const createObject = (preset = objectPresets[1], index = 1): ClassroomObject => ({
  id: createId('obj'),
  type: preset.type,
  label: `${preset.label} ${index}`,
  x: 160 + index * 18,
  y: 130 + index * 16,
  width: preset.width,
  height: preset.height,
  rotation: 0,
  color: preset.color,
  seats: createSeats(preset.seats),
});

export const starterStudents: Student[] = ['Maria Lopez', 'John Smith', 'Aiden Brown', 'Sofia Patel', 'Noah Kim', 'Ella Johnson'].map((name, index) => {
  const [firstName, ...rest] = name.split(' ');
  return {
    id: createId('student'),
    firstName,
    lastName: rest.join(' '),
    displayName: name,
    accommodations: index === 0 ? ['front', 'vision'] : index === 2 ? ['reducedDistractions'] : [],
  };
});

export const createStarterClass = (): ClassProject => {
  const board = createObject(objectPresets.find((p) => p.type === 'board')!, 1);
  board.x = 270;
  board.y = 36;
  const teacher = createObject(objectPresets.find((p) => p.type === 'teacherDesk')!, 1);
  teacher.x = 70;
  teacher.y = 42;
  const tables = [createObject(objectPresets[1], 1), createObject(objectPresets[2], 2), createObject(objectPresets[0], 3), createObject(objectPresets[4], 4)];
  tables[0].x = 145; tables[0].y = 190;
  tables[1].x = 390; tables[1].y = 185;
  tables[2].x = 670; tables[2].y = 210;
  tables[3].x = 290; tables[3].y = 380;

  const rules: SeatingRule[] = [];
  return {
    id: createId('class'),
    name: 'Math 6',
    period: 'Period 1',
    teacherName: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    students: starterStudents,
    objects: [board, teacher, ...tables],
    rules,
    canvas: { zoom: 1, showGrid: true, snapToGrid: true },
    printNotes: false,
  };
};
