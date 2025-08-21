import React, { useEffect, useRef, useState } from 'react'
import TopNav from '../components/TopNav'
import api from '../lib/api'

export default function Dashboard(){
  const [unlocked,setUnlocked]=useState(false)
  const [counts,setCounts]=useState({toRead:0})
  const videoRef = useRef(null)

  useEffect(()=>{
    api.get('/api/dashboard/').then(r=>{
      setCounts({toRead: r.data.to_read || 0})
      const el = document.getElementById('server-date')
      if(el) el.textContent = r.data.server_time || ''
    })
  },[])

  async function captureAndSend(){
    try{
      const stream = await navigator.mediaDevices.getUserMedia({video:true, audio:false})
      if(videoRef.current){
        videoRef.current.srcObject = stream
        await new Promise(res=>videoRef.current.onloadedmetadata=()=>res())
        const canvas = document.createElement('canvas')
        canvas.width = videoRef.current.videoWidth
        canvas.height = videoRef.current.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(videoRef.current,0,0)
        const dataUrl = canvas.toDataURL('image/jpeg',0.7)
        await api.post('/api/audit/unlock-photo/', {image_base64:dataUrl})
        stream.getTracks().forEach(t=>t.stop())
      }
    }catch(e){ /* silencieux */ }
  }

  const handleUnlock = async () => {
    await captureAndSend()
    // Un vrai flux exige biometric/OTP; ici placeholder (OTP déjà validé à la connexion)
    setUnlocked(true)
  }

  const disabledClass = unlocked? 'opacity-100':'opacity-50 pointer-events-none'

  return (
    <div>
      <TopNav />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-xl font-semibold mb-4">Dashboard</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button className={`bg-black text-white p-4 rounded-xl ${disabledClass}`}>Écrire</button>
          <button className={`bg-black text-white p-4 rounded-xl ${disabledClass}`}>Modifier</button>
          <button className={`bg-black text-white p-4 rounded-xl ${disabledClass}`}>Lire ({counts.toRead})</button>
          <button className={`bg-black text-white p-4 rounded-xl ${disabledClass}`}>Upload</button>
          <button className="bg-white border p-4 rounded-xl" onClick={handleUnlock}>Déverrouiller</button>
          <a className="bg-white border p-4 rounded-xl text-center" href="/login">Déconnexion</a>
        </div>
        <video ref={videoRef} className="hidden" autoPlay playsInline></video>
      </div>
    </div>
  )
}