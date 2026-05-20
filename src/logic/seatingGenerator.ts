import { ClassProject, ClassroomObject, GeneratorSummary, Seat, Student } from '../types';
import { evaluateRules } from './ruleEngine';
import { assignmentMap, getSeatCenter } from './layoutUtils';

const hasAccommodation = (student: Student, keys: string[]) => student.accommodations.some((item) => keys.includes(item));

const shuffled = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

const baseSeatScore = (student: Student, object: ClassroomObject, seat: Seat) => {
  const center = getSeatCenter(object, seat);
  let score = Math.random() * 8;
  if (hasAccommodation(student, ['front', 'vision', 'hearing', 'nearTeacher'])) score += Math.max(0, 520 - center.y) / 8;
  if (hasAccommodation(student, ['back'])) score += center.y / 10;
  if (hasAccommodation(student, ['side', 'easyExit', 'awayDistractions'])) score += Math.abs(center.x - 480) / 18;
  if (hasAccommodation(student, ['reducedDistractions', 'behavior', 'iep504'])) score += object.seats.length <= 2 ? 16 : -object.seats.length;
  if (seat.unavailable) score -= 9999;
  return score;
};

const violatesHardRule = (project: ClassProject, student: Student, object: ClassroomObject, seat: Seat, working: ClassroomObject[]) => {
  const map = assignmentMap(working);
  return project.rules.some((rule) => {
    if (!rule.studentIds.includes(student.id)) return false;
    if (rule.type === 'excludeSeat' && rule.studentIds[0] === student.id) {
      return rule.tableId === object.id && (!rule.seatId || rule.seatId === seat.id);
    }
    if (rule.type !== 'doNotNear' && rule.type !== 'keepApart') return false;
    const others = rule.studentIds.filter((id) => id !== student.id).map((id) => map.get(id)).filter(Boolean);
    if (others.length === 0) return false;
    return others.some((other) => other!.object.id === object.id);
  });
};

export const generateSeating = (project: ClassProject): { project: ClassProject; summary: GeneratorSummary } => {
  const objects = project.objects.map((object) => ({
    ...object,
    seats: object.seats.map((seat) => (seat.locked ? { ...seat } : { ...seat, studentId: undefined })),
  }));

  const lockedIds = new Set(objects.flatMap((object) => object.seats.filter((seat) => seat.locked && seat.studentId).map((seat) => seat.studentId!)));
  const students = shuffled(project.students.filter((student) => !lockedIds.has(student.id))).sort((a, b) => b.accommodations.length - a.accommodations.length);

  students.forEach((student) => {
    const seats = objects.flatMap((object) => object.seats.map((seat) => ({ object, seat }))).filter(({ seat }) => !seat.studentId && !seat.unavailable);
    const scored = seats
      .map((candidate) => ({
        ...candidate,
        score: baseSeatScore(student, candidate.object, candidate.seat) - (violatesHardRule(project, student, candidate.object, candidate.seat, objects) ? 500 : 0),
      }))
      .sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (best && best.score > -400) {
      best.seat.studentId = student.id;
    }
  });

  const nextProject = { ...project, objects, updatedAt: new Date().toISOString() };
  return { project: nextProject, summary: evaluateRules(nextProject) };
};
