import React from 'react'
import { Link } from 'react-router-dom'

export default function TopNav(){
  return (
    <div className="bg-white border-b sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="font-bold">CASHMIR1.0</div>
        <nav className="flex gap-3 text-sm">
          <Link to="/notes" className="hover:underline">Notes</Link>
          <Link to="/traitement" className="hover:underline">Traitement</Link>
          <Link to="/validation" className="hover:underline">Validation</Link>
          <Link to="/cloture" className="hover:underline">Clôture</Link>
          <Link to="/profil" className="hover:underline">Profil</Link>
        </nav>
        <div className="ml-auto text-xs text-gray-600">Date serveur: <span id="server-date">--</span></div>
      </div>
    </div>
  )
}