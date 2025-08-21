import React, { useState } from 'react'
import api from '../lib/api'

export default function Login(){
  const [username,setUsername]=useState('')
  const [password,setPassword]=useState('')
  const [otp,setOtp]=useState('')
  const [step,setStep]=useState(1)
  const [error,setError]=useState('')

  const handleLogin=async(e)=>{
    e.preventDefault()
    try{
      const r=await api.post('/api/auth/login/',{username,password})
      if(r.data && r.data.need_2fa){ setStep(2); } else {
        localStorage.setItem('token', r.data.token)
        window.location.href='/'
      }
    }catch(err){ setError('Identifiants invalides') }
  }

  const handleVerify=async(e)=>{
    e.preventDefault()
    try{
      const r=await api.post('/api/auth/2fa/verify/',{otp_token:otp})
      localStorage.setItem('token', r.data.token)
      window.location.href='/'
    }catch(err){ setError('OTP invalide') }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow">
        <h1 className="text-xl font-semibold mb-4 text-center">Connexion</h1>
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
        {step===1 && (
          <form onSubmit={handleLogin} className="space-y-3">
            <input className="w-full border rounded p-2" placeholder="Utilisateur" value={username} onChange={e=>setUsername(e.target.value)} />
            <input className="w-full border rounded p-2" type="password" placeholder="Mot de passe" value={password} onChange={e=>setPassword(e.target.value)} />
            <button className="w-full bg-black text-white rounded p-2">Se connecter</button>
          </form>
        )}
        {step===2 && (
          <form onSubmit={handleVerify} className="space-y-3">
            <input className="w-full border rounded p-2" placeholder="Code OTP" value={otp} onChange={e=>setOtp(e.target.value)} />
            <button className="w-full bg-black text-white rounded p-2">Vérifier OTP</button>
          </form>
        )}
      </div>
    </div>
  )
}
