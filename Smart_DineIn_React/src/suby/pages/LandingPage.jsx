import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaHeart, FaRegHeart, FaSearch } from 'react-icons/fa'
import TopBar from '../components/TopBar'
import { API_URL } from '../api'
import { itemData } from '../data'
import { restaurants, selectRestaurants } from '../discovery'
import './Discovery.css'

const storageKey = 'smart-dine.saved'
function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(saved) ? saved : []
  } catch { return [] }
}

export default function LandingPage() {
  const [list, setList] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, retry] = useState(0)
  const [saved, setSaved] = useState(readSaved)
  const [savedOnly, setSavedOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [cuisine, setCuisine] = useState('')
  const [temporary, setTemporary] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => controller.abort(), 30000)
    async function load() {
      setStatus('loading')
      try {
        const response = await fetch(API_URL + '/vendor/all-vendors?order=desc', {
          signal: controller.signal
        })
        if (!response.ok) throw new Error('Restaurants unavailable')
        const results = restaurants(await response.json())
        if (active) {
          setList(results)
          setStatus('ready')
        }
      } catch {
        if (active) setStatus('error')
      } finally { clearTimeout(timer) }
    }
    load()
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [attempt])

  function toggle(id) {
    const next = saved.includes(id) ? saved.filter(key => key !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setTemporary(false)
    } catch { setTemporary(true) }
  }

  function reset() {
    setQuery('')
    setSavedOnly(false)
    setCuisine('')
  }

  const cuisines = useMemo(() => [...new Set(list.flatMap(item => item.cuisines))].sort(), [list])
  const matches = selectRestaurants(list, query, cuisine, savedOnly, saved)

  return <div className="discover">
    <TopBar />
    <main>
      <header>
        <strong>HYDERABAD</strong>
        <h1>What are you craving?</h1>
        <label><FaSearch aria-hidden="true" />
          <input type="search" aria-label="Find a restaurant, area or cuisine"
            placeholder="Restaurant, area or cuisine" value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
      </header>
      <nav aria-label="Browse by dish">
        {itemData.map(item => <Link key={item.item_id}
          to={'/restaurants-by-item/' + item.item_id + '/' + encodeURIComponent(item.item_name)}>
          <img src={item.item_img} width="84" height="84" alt="" decoding="async" />
          {item.item_name}
        </Link>)}
      </nav>
      <h2>Restaurants</h2>
      {status === 'loading' && <p role="status">Finding restaurants in Hyderabad…</p>}
      {status === 'error' && <div role="alert">We couldn’t load restaurants. <button onClick={() => retry(n => n + 1)}>Try again</button></div>}
      {status === 'ready' && <>
        <div className="choices">
          <button onClick={reset} aria-pressed={!cuisine && !savedOnly && !query}>All</button>
          <button aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>♡ Saved</button>
          {cuisines.map(name => <button key={name} aria-pressed={cuisine === name}
            onClick={() => setCuisine(cuisine === name ? '' : name)}>{name.replaceAll('-', ' ')}</button>)}
        </div>
        {temporary && <p role="status">Your favourites are available only until you leave this page.</p>}
        <p role="status">{matches.length === 1 ? '1 restaurant' : matches.length + ' restaurants'}</p>
        {!matches.length && (list.length ?
          <p>{savedOnly && !saved.length ? 'Tap a heart to save a restaurant.' : 'No restaurants match your filters.'} <button onClick={reset}>Clear filters</button></p> :
          <p>No restaurants are listed yet.</p>)}
        <div className="places">
          {matches.map((item, i) => <article key={item._id}>
            <Link to={'/products/' + item._id + '/' + encodeURIComponent(item.firmName)}>
              <div className="cover">
                {item.image && <img src={API_URL + '/uploads/' + item.image} alt=""
                  loading={i < 3 ? 'eager' : 'lazy'} decoding="async"
                  onError={e => { e.currentTarget.hidden = true }} />}
                {item.offer && <b>{item.offer}</b>}
              </div>
              <h3>{item.firmName}</h3>
              <span>{item.cuisines.join(', ').replaceAll('-', ' ')}</span>
              <div>{item.area}</div>
            </Link>
            <button aria-label={'Save ' + item.firmName} aria-pressed={saved.includes(item._id)}
              onClick={() => toggle(item._id)}>{saved.includes(item._id) ? <FaHeart /> : <FaRegHeart />}</button>
          </article>)}
        </div>
      </>}
    </main>
  </div>
}
