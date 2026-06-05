import DepartmentCard from '../components/DepartmentCard';
import DEPARTMENTS from '../data/departments';

export default function DepartmentsPage() {
  return (
    <div className="section">
      <h2 className="section-title">Academic Departments</h2>
      <p className="section-sub">6 undergraduate and 2 postgraduate programmes — all JNTUK affiliated</p>
      <div className="grid-3">
        {DEPARTMENTS.map(d => (
          <DepartmentCard key={d.code} dept={d} />
        ))}
      </div>
    </div>
  );
}
