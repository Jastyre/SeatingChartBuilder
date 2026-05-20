export type Accommodation =
  | 'front'
  | 'back'
  | 'side'
  | 'nearTeacher'
  | 'awayDistractions'
  | 'awayDoor'
  | 'awayWindows'
  | 'easyExit'
  | 'vision'
  | 'hearing'
  | 'reducedDistractions'
  | 'behavior'
  | 'iep504'
  | 'medical';

export type TableShape =
  | 'desk'
  | 'rectangle'
  | 'circle'
  | 'triangle'
  | 'trapezoid'
  | 'kidney'
  | 'horseshoe'
  | 'group'
  | 'teacherDesk'
  | 'board'
  | 'door'
  | 'rug'
  | 'shelf'
  | 'zone';

export type RuleType = 'doNotNear' | 'preferNear' | 'keepApart' | 'supportPair' | 'excludeSeat';

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  nickname?: string;
  notes?: string;
  accommodations: Accommodation[];
}

export interface Seat {
  id: string;
  label: string;
  studentId?: string;
  locked?: boolean;
  unavailable?: boolean;
}

export interface ClassroomObject {
  id: string;
  type: TableShape;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  color: string;
  seats: Seat[];
  locked?: boolean;
}

export interface SeatingRule {
  id: string;
  type: RuleType;
  studentIds: string[];
  tableId?: string;
  seatId?: string;
  note?: string;
}

export interface CanvasSettings {
  zoom: number;
  showGrid: boolean;
  snapToGrid: boolean;
}

export interface ClassProject {
  id: string;
  name: string;
  period?: string;
  teacherName?: string;
  createdAt: string;
  updatedAt: string;
  students: Student[];
  objects: ClassroomObject[];
  rules: SeatingRule[];
  canvas: CanvasSettings;
  printNotes: boolean;
}

export interface GeneratorSummary {
  seated: number;
  unassigned: string[];
  openSeats: number;
  lockedPreserved: number;
  satisfied: string[];
  partial: string[];
  failed: string[];
  warnings: string[];
}
