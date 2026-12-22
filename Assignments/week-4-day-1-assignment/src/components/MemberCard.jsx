function MemberCard({ name, role, avatar, bio }) {
  return (
    <div className="member-card">
      <img src={avatar} alt={name} className="member-avatar" />
      <h3 className="member-name">{name}</h3>
      <p className="member-role">{role}</p>
      <p className="member-bio">{bio}</p>
    </div>
  );
}

export default MemberCard;
