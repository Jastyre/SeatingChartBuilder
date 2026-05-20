import { ClassProject, GeneratorSummary } from '../../types';

export function PrintHeader({ project, summary }: { project: ClassProject; summary: GeneratorSummary }) {
  return (
    <div className="printHeader">
      <div>
        <h1>{project.name} {project.period ? `- ${project.period}` : ''}</h1>
        <p>{project.teacherName ? `${project.teacherName} - ` : ''}{new Date().toLocaleDateString()}</p>
      </div>
      <div>
        <strong>{summary.seated}</strong> seated
        {summary.unassigned.length > 0 && <span> - {summary.unassigned.length} unassigned</span>}
      </div>
    </div>
  );
}
