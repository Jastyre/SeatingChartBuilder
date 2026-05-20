import { SeatingRule, Student, ClassroomObject, RuleType } from '../../types';

interface Props {
  rules: SeatingRule[];
  students: Student[];
  objects: ClassroomObject[];
  onAddRule: (rule: Omit<SeatingRule, 'id'>) => void;
  onRemoveRule: (id: string) => void;
}

const ruleLabels: Record<RuleType, string> = {
  doNotNear: 'Do not sit near',
  preferNear: 'Prefer near',
  keepApart: 'Keep apart group',
  supportPair: 'Support pair',
  excludeSeat: 'Exclude from table',
};

export function SeatingRules({ rules, students, objects, onAddRule, onRemoveRule }: Props) {
  const seatedObjects = objects.filter((object) => object.seats.length > 0);

  const addFromForm = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const type = data.get('type') as RuleType;
    const studentIds = data.getAll('studentIds').map(String).filter(Boolean);
    const tableId = data.get('tableId')?.toString() || undefined;
    if (studentIds.length < (type === 'excludeSeat' ? 1 : 2)) return;
    onAddRule({ type, studentIds, tableId });
    form.reset();
  };

  return (
    <section className="editorBlock">
      <h3>Seating Rules</h3>
      <form className="ruleForm" onSubmit={(event) => {
        event.preventDefault();
        addFromForm(event.currentTarget);
      }}>
        <label className="field">
          <span>Rule type</span>
          <select name="type">
            {Object.entries(ruleLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Students</span>
          <select name="studentIds" multiple size={5}>
            {students.map((student) => <option key={student.id} value={student.id}>{student.displayName}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Table for exclude rule</span>
          <select name="tableId">
            <option value="">Any table</option>
            {seatedObjects.map((object) => <option key={object.id} value={object.id}>{object.label}</option>)}
          </select>
        </label>
        <button className="primaryButton" type="submit">Add Rule</button>
      </form>
      <div className="ruleList">
        {rules.map((rule) => (
          <div className="ruleItem" key={rule.id}>
            <strong>{ruleLabels[rule.type]}</strong>
            <span>{rule.studentIds.map((id) => students.find((student) => student.id === id)?.displayName).filter(Boolean).join(', ')}</span>
            {rule.tableId && <small>{objects.find((object) => object.id === rule.tableId)?.label}</small>}
            <button onClick={() => onRemoveRule(rule.id)}>Remove</button>
          </div>
        ))}
        {rules.length === 0 && <div className="emptyState">Add relationship rules from the imported roster.</div>}
      </div>
    </section>
  );
}
