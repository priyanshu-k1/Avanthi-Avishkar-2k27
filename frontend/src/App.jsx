import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import LoadingPage from './components/pages/LoadingPage'
import LandingPage from './components/pages/LandingPage'
import AdminLoginPage from './components/pages/AdminLoginPage'
import AdminPage from './components/pages/AdminPage'
import ResultsPage from './components/pages/ResultsPage.jsx'
import QuizPage from './components/pages/QuizPage'
import ProtectedRoute from './components/UI/ProtectedRoute'

function App() {
  return (
    <LoadingPage>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LoadingPage>
  )
}

export default App