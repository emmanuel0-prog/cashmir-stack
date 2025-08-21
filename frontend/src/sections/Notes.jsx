import React, { useEffect, useState } from 'react'
import TopNav from '../components/TopNav'
import api from '../lib/api'

const MAXS = {
  CONCERNE: 2, // lignes
  FAITS: 1, // pages
  OBSERVATIONS: 1,
  EVALUATION: 0.5,
  SUGGESTIONS: 0.5,
}

function Counter({label, value, maxChars}){
  return <div className="text-xs text-gray-600">{label} — {value.length}/{maxChars}</div>
}

function textareaMaxForPages(pages){ // approx 1800 chars/page @ Arial Narrow 13
  return Math.floor(1800 * pages)
}

export default function Notes(){
  const [draft,setDraft]=useState({ concerne:'', faits:'', observations:'', evaluation:'', suggestions:'' })
  const [annexes,setAnnexes]=useState([])
  const [links,setLinks]=useState([])
  const [saved, setSaved]=useState(false)

  useEffect(()=>{
    const id = setInterval(()=>setSaved(false), 5000)
    return ()=>clearInterval(id)
  },[])

  const saveDraft=async()=>{
    await api.post('/api/drafts/', draft)
    setSaved(true)
  }

  const handleSend=async()=>{
    const r = await api.post('/api/notes/', draft) // création
    for (const f of annexes){
      const form = new FormData()
      form.append('file', f)
      await api.post(`/api/notes/${r.data.id}/annexes/`, form)
    }
    for (const url of links){
      await api.post(`/api/notes/${r.data.id}/annexes/`, {link:url})
    }
    await api.post(`/api/notes/${r.data.id}/submit/`, {})
    setDraft({ concerne:'', faits:'', observations:'', evaluation:'', suggestions:'' })
    setAnnexes([]); setLinks([])
    alert('Note envoyée')
  }

  return (
    <div>
      <TopNav />
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <h2 className="text-xl font-semibold">Rédaction</h2>

        <div className="space-y-2">
          <label className="text-sm font-medium">CONCERNE (2 lignes)</label>
          <textarea className="w-full border rounded p-2" rows={2}
            value={draft.concerne} onChange={e=>setDraft({...draft, concerne:e.target.value.slice(0, 220)})} />
          <Counter label="CONCERNE" value={draft.concerne} maxChars={220} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">FAITS (1 page)</label>
          <textarea className="w-full border rounded p-2" rows={10}
            value={draft.faits} onChange={e=>setDraft({...draft, faits:e.target.value.slice(0, textareaMaxForPages(1))})} />
          <Counter label="FAITS" value={draft.faits} maxChars={textareaMaxForPages(1)} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">OBSERVATIONS (1 page)</label>
          <textarea className="w-full border rounded p-2" rows={10}
            value={draft.observations} onChange={e=>setDraft({...draft, observations:e.target.value.slice(0, textareaMaxForPages(1))})} />
          <Counter label="OBSERVATIONS" value={draft.observations} maxChars={textareaMaxForPages(1)} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">ÉVALUATION (1/2 page)</label>
          <textarea className="w-full border rounded p-2" rows={6}
            value={draft.evaluation} onChange={e=>setDraft({...draft, evaluation:e.target.value.slice(0, textareaMaxForPages(0.5))})} />
          <Counter label="ÉVALUATION" value={draft.evaluation} maxChars={textareaMaxForPages(0.5)} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">SUGGESTIONS (1/2 page)</label>
          <textarea className="w-full border rounded p-2" rows={6}
            value={draft.suggestions} onChange={e=>setDraft({...draft, suggestions:e.target.value.slice(0, textareaMaxForPages(0.5))})} />
          <Counter label="SUGGESTIONS" value={draft.suggestions} maxChars={textareaMaxForPages(0.5)} />
        </div>

        <div className="flex items-center gap-2">
          <button className="bg-white border rounded px-3 py-2" onClick={saveDraft}>Enregistrer le brouillon</button>
          {saved && <span className="text-xs text-green-600">✓ Sauvegardé</span>}
        </div>

        <div className="pt-4">
          <h3 className="font-medium">Annexes</h3>
          <input type="file" multiple onChange={(e)=>setAnnexes(Array.from(e.target.files))} />
          <div className="mt-2 flex gap-2">
            <input className="border rounded p-2 flex-1" placeholder="Lien URL" onKeyDown={(e)=>{
              if(e.key==='Enter' && e.currentTarget.value){
                setLinks([...links, e.currentTarget.value]); e.currentTarget.value=''
              }
            }} />
          </div>
          {links.length>0 && <ul className="list-disc pl-5 text-sm">{links.map((l,i)=><li key={i}>{l}</li>)}</ul>}
        </div>

        <div className="pt-2">
          <button className="bg-black text-white rounded px-4 py-2" onClick={handleSend}>Envoyer</button>
        </div>
      </div>
    </div>
  )
}