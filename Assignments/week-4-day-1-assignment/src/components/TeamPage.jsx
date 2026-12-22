import MemberCard from "./MemberCard";

function TeamPage({ members = [] }) {
  return (
    <section className="team-section">
      <h2>
        Our Team <span className="team-count">({members.length} team members)</span>
      </h2>
      <div className="team-grid">
        {members.map((member, index) => (
          <MemberCard key={index} {...member} />
        ))}
      </div>
    </section>
  );
}

export default TeamPage;
