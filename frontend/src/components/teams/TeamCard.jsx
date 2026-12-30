const TeamCard = ({ team, youRoll }) => (
  <article className="team-card">
    <div className="team-head">
      <span className="team-number">
        <span className="sr-only">Team </span>
        {String(team.team_number).padStart(2, '0')}
      </span>
      <span className="data">
        {team.members.length} {team.members.length === 1 ? 'member' : 'members'}
      </span>
    </div>
    <ul>
      {team.members.map((member) => {
        const you = member.roll_number === youRoll
        return (
          <li
            key={member.roll_number}
            className={you ? 'team-member team-member-you' : 'team-member'}
          >
            <span className="min-w-0">
              {member.name}
              {you && <span className="text-label"> (You)</span>}
              <span className="team-roll">{member.roll_number}</span>
            </span>
            <span
              className={member.batch === 'Junior' ? 'batch batch-junior' : 'batch batch-senior'}
            >
              {member.batch}
            </span>
          </li>
        )
      })}
    </ul>
  </article>
)

export default TeamCard