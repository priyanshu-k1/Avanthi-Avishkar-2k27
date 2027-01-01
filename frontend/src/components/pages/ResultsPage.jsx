import { useState } from 'react'
import { Link } from 'react-router-dom'
import EventTeams from '../teams/EventTeams'
import RollSearch from '../teams/RollSearch'

const ResultsPage = () => {
  const [youRoll, setYouRoll] = useState()

  return (
    <main className="page page-public flex flex-col gap-8">
      <div className="mx-auto flex w-full max-w-form flex-col gap-8">
        <Link to="/" className="nav-link self-start">
          Back to registration
        </Link>
        <h1 className="text-h1">Find my team</h1>
        <RollSearch onFound={setYouRoll} />
      </div>
      <EventTeams youRoll={youRoll} />
    </main>
  )
}

export default ResultsPage