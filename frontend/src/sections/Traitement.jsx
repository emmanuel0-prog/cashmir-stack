import React, { useEffect, useState } from 'react'
import TopNav from '../components/TopNav'
import api from '../lib/api'

const STATES = ['ACCEPTE','RENVOYE','SANS_BASE','REJETE','SUSPENDU']

function Deadline({ deadline }){
  const [status,setStatus]=useState('normal')
  useEffect(()=>{
    const tick=()=>{
      const diff = new Date(deadline) - new Date()
      const hours = diff/36e5
      if(hours<=0){ setStatus('expired') }
      else if(hours<=6){ setStatus('blink') }
      else if(hours<=12){ setStatus('red') }
      else setStatus('normal')
    }
    tick()
    const id=setInterval(tick, 60000)
    return ()=>clearInterval(id)
  },[deadline])
  return <span className={status==='red'?'text-red-600':status==='blink'?'animate-pulse text-red-700':status==='expired'?'line-through text-gray-500':''}>
    {new Date(deadline).toLocaleString()}
  </span>
}

export default function Traitement(){
  const [items,setItems]=useState([])

  useEffect(()=>{
    api.get('/api/notes/inbox/').then(r=>setItems(r.data || []))
  },[])

  const transition=async(id,state)=>{
    await api.post(`/api/notes/${id}/transition/`,{state})
    setItems(items.filter(n=>n.id!==id))
  }

  return (
    <div>
      <TopNav />
      <div className="max-w-5xl mx-auto p-6">
        <h2 className="text-xl font-semibold mb-4">Traitement</h2>
        <div className="space-y-3">
          {items.map(n=>(
            <div key={n.id} className="bg-white border rounded-lg p-4">
              <div className="font-medium">{n.concerne}</div>
              <div className="text-sm text-gray-600">Délai: <Deadline deadline={n.deadline} /></div>
              <div className="flex flex-wrap gap-2 mt-3">
                {STATES.map(s=>(<button key={s} className="border rounded px-3 py-1" onClick={()=>transition(n.id,s)}>{s.replace('_',' ')}</button>))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}