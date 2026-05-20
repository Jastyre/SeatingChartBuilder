import { ClassProject, GeneratorSummary, SeatingRule } from '../types';
import { areSeatsNear, assignmentMap, seatCapacity, studentName } from './layoutUtils';

const namesFor = (project: ClassProject, rule: SeatingRule) => rule.studentIds.map((id) => studentName(project.students, id)).filter(Boolean).join(', ');

export const evaluateRules = (project: ClassProject): GeneratorSummary => {
  const assignments = assignmentMap(project.objects);
  const satisfied: string[] = [];
  const partial: string[] = [];
  const failed: string[] = [];
  const warnings: string[] = [];
  const lockedPreserved = project.objects.flatMap((object) => object.seats).filter((seat) => seat.locked && seat.studentId).length;
  const capacity = seatCapacity(project.objects);
  const seated = assignments.size;

  if (project.students.length > capacity) {
    warnings.push(`Not enough available seats: ${project.students.length} students for ${capacity} seats.`);
  }

  project.rules.forEach((rule) => {
    const label = namesFor(project, rule);
    const placed = rule.studentIds.map((id) => assignments.get(id));
    if (placed.some((seat) => !seat)) {
      partial.push(`${label}: not all students are seated yet.`);
      return;
    }

    if (rule.type === 'doNotNear') {
      const near = placed.some((a, index) => placed.slice(index + 1).some((b) => a && b && areSeatsNear(a, b)));
      (near ? failed : satisfied).push(`${label}: do not sit near`);
    }

    if (rule.type === 'preferNear' || rule.type === 'supportPair') {
      const near = placed.some((a, index) => placed.slice(index + 1).some((b) => a && b && areSeatsNear(a, b)));
      (near ? satisfied : partial).push(`${label}: prefer near`);
    }

    if (rule.type === 'keepApart') {
      const near = placed.some((a, index) => placed.slice(index + 1).some((b) => a && b && areSeatsNear(a, b)));
      (near ? failed : satisfied).push(`${label}: keep apart group`);
    }

    if (rule.type === 'excludeSeat') {
      const target = assignments.get(rule.studentIds[0]);
      const blocked = Boolean(target && target.object.id === rule.tableId && (!rule.seatId || target.seat.id === rule.seatId));
      (blocked ? failed : satisfied).push(`${label}: excluded seat/table`);
    }
  });

  const frontNeeds = project.students.filter((student) => student.accommodations.includes('front') || student.accommodations.includes('vision') || student.accommodations.includes('hearing')).length;
  const frontSeats = project.objects.flatMap((object) => object.seats.map((seat) => ({ object, seat }))).filter(({ object, seat }) => !seat.unavailable && object.y < 260).length;
  if (frontNeeds > frontSeats) warnings.push(`${frontNeeds} students need front-priority seats, but only ${frontSeats} are in the front zone.`);

  return {
    seated,
    unassigned: project.students.filter((student) => !assignments.has(student.id)).map((student) => student.displayName),
    openSeats: Math.max(0, capacity - seated),
    lockedPreserved,
    satisfied,
    partial,
    failed,
    warnings,
  };
};
