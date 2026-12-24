import LoginSignup from './pages/Auth/LoginSignup'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Dashboard/Home'
import Expense from './pages/Dashboard/Expense.jsx'
import Income from './pages/Dashboard/Income.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import PublicRoute from './routes/PublicRoute.jsx'
import ForgotPassword from './pages/Auth/ForgotPassword.jsx'
import { ToastContainer } from 'react-toastify'
const App = () => {
  return (
    <>
      <ToastContainer
                position="top-right"
                autoClose={2000}
                closeOnClick
                pauseOnHover={false}
                hideProgressBar
      />

      <Routes>
        <Route element={<PublicRoute />}>
          <Route path='/' element={<div><LoginSignup /></div>}></Route>
          <Route path='/forgot-password' element = {<ForgotPassword/>}/>
        </Route>
        {/* ProtectedRoute */}
        <Route element={<ProtectedRoute />}>
          <Route path='/home' element={<div><Home /></div>}></Route>
          <Route path='/income' element={<div><Income /></div>}></Route>
          <Route path='/expense' element={<div><Expense /></div>}></Route>
        </Route>
        <Route path='*' element={<div>ERROR -404 - page not found</div>}></Route>
      </Routes>
    </>
  )
}

export default App