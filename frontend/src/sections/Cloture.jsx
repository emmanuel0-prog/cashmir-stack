import React from 'react'
import TopNav from '../components/TopNav'

export default function Cloture(){
  return (
    <div>
      <TopNav />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Clôture</h2>
        <p className="text-sm text-gray-600">Clôture de notes et dossiers.</p>
      </div>
    </div>
  )
}