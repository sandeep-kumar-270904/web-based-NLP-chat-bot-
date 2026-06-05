import './DepartmentCard.css';

export default function DepartmentCard({ dept }) {
  return (
    <div className="dept-card">
      <div className="dept-icon">{dept.icon}</div>
      <div className="dept-code">{dept.code}</div>
      <h3 className="dept-name">{dept.name}</h3>
      <p className="dept-desc">{dept.description}</p>
      <div className="dept-meta">
        <div className="meta-item">
          <span className="meta-num">{dept.students}</span>
          <span className="meta-label">students</span>
        </div>
        <div className="meta-item">
          <span className="meta-num">{dept.faculty}</span>
          <span className="meta-label">faculty</span>
        </div>
        <div className="meta-item">
          <span className="meta-num">{dept.labs}</span>
          <span className="meta-label">labs</span>
        </div>
      </div>
      <div className="dept-hod">
        <span className="dept-hod-label">HOD</span>
        <span className="dept-hod-name">{dept.hod}</span>
      </div>
    </div>
  );
}
