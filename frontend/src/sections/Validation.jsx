import React from 'react'
import TopNav from '../components/TopNav'

export default function Validation(){
  return (
    <div>
      <TopNav />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Validation</h2>
        <p className="text-sm text-gray-600">Définir le schéma et valider les notes.</p>
      </div>
    </div>
  )
}