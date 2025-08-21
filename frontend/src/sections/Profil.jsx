import React, { useEffect, useState } from 'react'
import TopNav from '../components/TopNav'
import api from '../lib/api'

export default function Profil(){
  const [me,setMe]=useState({username:'', roles:[]})
  useEffect(()=>{ api.get('/api/me/').then(r=>setMe(r.data)) },[])
  return (
    <div>
      <TopNav />
      <div className="max-w-3xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Profil</h2>
        <div className="bg-white border rounded p-4 mt-3">
          <div><b>Utilisateur:</b> {me.username}</div>
          <div><b>Rôles:</b> {(me.roles||[]).join(', ')}</div>
        </div>
      </div>
    </div>
  )
}