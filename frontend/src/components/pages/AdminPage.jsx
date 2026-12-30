import { supabase } from '../../utils/supabase'

const AdminPage = () => {
  const signOut = () => supabase.auth.signOut({ scope: 'local' })

  return (
    <main className="page page-admin flex flex-col items-start gap-6">
      <h1 className="text-h1">Admin</h1>
      <button type="button" className="btn btn-secondary btn-admin" onClick={signOut}>
        Sign out
      </button>
    </main>
  )
}

export default AdminPage
