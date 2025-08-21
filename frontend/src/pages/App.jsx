import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from '../sections/Dashboard'
import Notes from '../sections/Notes'
import Traitement from '../sections/Traitement'
import Validation from '../sections/Validation'
import Cloture from '../sections/Cloture'
import Profil from '../sections/Profil'

export default function App() {
  return (
    <div className="min-h-screen">
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="/notes/*" element={<Notes />} />
        <Route path="/traitement" element={<Traitement />} />
        <Route path="/validation" element={<Validation />} />
        <Route path="/cloture" element={<Cloture />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}