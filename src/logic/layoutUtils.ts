import { ClassProject, ClassroomObject, Seat, Student } from '../types';

export const snap = (value: number, enabled: boolean, size = 16) => (enabled ? Math.round(value / size) * size : value);

export const getAssignedStudentIds = (objects: ClassroomObject[]) =>
  new Set(objects.flatMap((object) => object.seats.map((seat) => seat.studentId).filter(Boolean) as string[]));

export const getUnassignedStudents = (students: Student[], objects: ClassroomObject[]) => {
  const assigned = getAssignedStudentIds(objects);
  return students.filter((student) => !assigned.has(student.id));
};

export const findSeat = (project: ClassProject, tableId: string, seatId: string) => {
  const object = project.objects.find((item) => item.id === tableId);
  const seat = object?.seats.find((item) => item.id === seatId);
  return { object, seat };
};

export const studentName = (students: Student[], id?: string) => students.find((student) => student.id === id)?.displayName ?? '';

export const getSeatCenter = (object: ClassroomObject, seat: Seat) => {
  const index = object.seats.findIndex((item) => item.id === seat.id);
  const count = Math.max(object.seats.length, 1);
  const radiusX = object.width / 2 + 18;
  const radiusY = object.height / 2 + 18;
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  return {
    x: object.x + object.width / 2 + Math.cos(angle) * radiusX,
    y: object.y + object.height / 2 + Math.sin(angle) * radiusY,
  };
};

export const areSeatsNear = (a: { object: ClassroomObject; seat: Seat }, b: { object: ClassroomObject; seat: Seat }) => {
  if (a.object.id === b.object.id) return true;
  const ac = getSeatCenter(a.object, a.seat);
  const bc = getSeatCenter(b.object, b.seat);
  return Math.hypot(ac.x - bc.x, ac.y - bc.y) < 190;
};

export const assignmentMap = (objects: ClassroomObject[]) => {
  const map = new Map<string, { object: ClassroomObject; seat: Seat }>();
  objects.forEach((object) => object.seats.forEach((seat) => {
    if (seat.studentId) map.set(seat.studentId, { object, seat });
  }));
  return map;
};

export const seatCapacity = (objects: ClassroomObject[]) => objects.reduce((total, object) => total + object.seats.filter((seat) => !seat.unavailable).length, 0);

export const assignedCount = (objects: ClassroomObject[]) => objects.reduce((total, object) => total + object.seats.filter((seat) => seat.studentId).length, 0);
