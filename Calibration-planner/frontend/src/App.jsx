import { useState } from 'react'
import { Routes,Route, useLocation } from "react-router-dom"
import './App.css'
import Navbar from './components/NavBar'
import Dash from './components/Dashboard'
import Inst from './components/Inst'
import Cal from './components/Cal'
import Not from './components/Notify'
import Login from './components/Login'
import SignUp from './components/Sign'
import Add from './components/Addcomp'
import Addt from './components/Addtech'
import PrivateRoute from './components/PrivateRoute'
function App() {
  const location=useLocation()
  const hideNavbarpaths=['/login','/signup']
  const hideNavbar = hideNavbarpaths.includes(location.pathname)
  return (
    <>
      {!hideNavbar && <Navbar/>}
     <Routes>
  <Route path='/' element={<PrivateRoute><Dash /></PrivateRoute>} />
  <Route path='/instruments' element={<PrivateRoute><Inst /></PrivateRoute>} >
  <Route path='addinstruments' element={<PrivateRoute><Add /></PrivateRoute>} />
   <Route path='editinstrument/:id' element={<PrivateRoute><Add /></PrivateRoute>} />
  <Route path='addtech' element={<PrivateRoute><Addt /></PrivateRoute>} />
  </Route>
  <Route path='/calendar' element={<PrivateRoute><Cal /></PrivateRoute>} />
  <Route path='/notify' element={<PrivateRoute><Not /></PrivateRoute>} />
  
  {/* Public Routes */}
  <Route path='/login' element={<Login />} />
  <Route path='/signup' element={<SignUp />} />
</Routes>
     
    </>
  )
}

export default App
