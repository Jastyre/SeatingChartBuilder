import { ClassProject, GeneratorSummary } from '../../types';
import { SeatingRules } from '../SeatingRules/SeatingRules';

interface Props {
  project: ClassProject;
  summary: GeneratorSummary;
  onUpdateProject: (project: ClassProject) => void;
  onAddRule: Parameters<typeof SeatingRules>[0]['onAddRule'];
  onRemoveRule: (id: string) => void;
}

export function RightSidebar({ project, summary, onUpdateProject, onAddRule, onRemoveRule }: Props) {
  return (
    <aside className="panel rightPanel" aria-label="Class settings and rule summary">
      <div className="panelHeader">
        <div>
          <h2>Class Plan</h2>
          <p>{summary.seated} seated, {summary.openSeats} open seats</p>
        </div>
      </div>
      <div className="editorBlock">
        <h3>Class Details</h3>
        <label className="field"><span>Class name</span><input value={project.name} onChange={(event) => onUpdateProject({ ...project, name: event.target.value })} /></label>
        <label className="field"><span>Period/block</span><input value={project.period ?? ''} onChange={(event) => onUpdateProject({ ...project, period: event.target.value })} /></label>
        <label className="field"><span>Teacher</span><input value={project.teacherName ?? ''} onChange={(event) => onUpdateProject({ ...project, teacherName: event.target.value })} /></label>
        <label className="toggleLine"><input type="checkbox" checked={project.printNotes} onChange={(event) => onUpdateProject({ ...project, printNotes: event.target.checked })} /> Show teacher notes on printout</label>
      </div>
      <SeatingRules rules={project.rules} students={project.students} objects={project.objects} onAddRule={onAddRule} onRemoveRule={onRemoveRule} />
      <section className="editorBlock">
        <h3>Generator Summary</h3>
        <div className="summaryGrid">
          <span>Seated <b>{summary.seated}</b></span>
          <span>Unassigned <b>{summary.unassigned.length}</b></span>
          <span>Locked <b>{summary.lockedPreserved}</b></span>
          <span>Open seats <b>{summary.openSeats}</b></span>
        </div>
        <div className="warningList">
          {[...summary.warnings, ...summary.failed].map((warning) => <div className="warningItem" key={warning}>{warning}</div>)}
          {summary.partial.map((warning) => <div className="noticeItem" key={warning}>{warning}</div>)}
          {summary.warnings.length + summary.failed.length + summary.partial.length === 0 && <div className="successItem">No active seating conflicts detected.</div>}
        </div>
      </section>
    </aside>
  );
}
