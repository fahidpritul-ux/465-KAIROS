import React, { useEffect, useState } from 'react'

export function Frame({ kicker, title, description, children }) {
  return <section className="shell page"><div className="page-head"><div className="eyebrow">{kicker}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</section>
}

export function Filter({ label, value, onChange, options, any }) {
  return <label>{label}<select value={value} onChange={event=>onChange(event.target.value)}>{any && <option value="">{any}</option>}{options.map(option=><option key={option}>{option}</option>)}</select></label>
}

export function useLocal(key, fallback) {
  const [value,setValue]=useState(()=>{
    try { const stored=localStorage.getItem('kairos-'+key);return stored===null?fallback:JSON.parse(stored) } catch { return fallback }
  })
  useEffect(()=>{try{localStorage.setItem('kairos-'+key,JSON.stringify(value))}catch{}},[key,value])
  return [value,setValue]
}

