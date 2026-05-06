import { useState, useEffect } from 'react'

const API = 'http://localhost:8000'

// ── Badge ─────────────────────────────────────────────────────────────────
function Badge({ children, color = '#a78bfa' }) {
  return (
    <span className="badge" style={{
      color,
      background: color + '18',
      borderColor: color + '45',
    }}>{children}</span>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <p className="spinner-text">Scraping page & extracting recipe with AI…</p>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────
function GlassCard({ title, emoji, accentColor = '#a78bfa', full, children }) {
  return (
    <div className={`card${full ? ' card-full' : ''}`}>
      {title && (
        <div className="card-title">
          <div className="card-accent" style={{ background: accentColor }} />
          {emoji} {title}
        </div>
      )}
      {children}
    </div>
  )
}

// ── Recipe Detail ─────────────────────────────────────────────────────────
function RecipeDetail({ r }) {
  const diffColor = { easy: '#34d399', medium: '#fb923c', hard: '#f87171' }

  return (
    <div>
      {/* Header */}
      <div className="recipe-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <h2 className="recipe-title">{r.title}</h2>
          <Badge color="#38bdf8">{r.cuisine}</Badge>
          <Badge color={diffColor[r.difficulty] || '#94a3b8'}>{r.difficulty}</Badge>
        </div>
        <div className="recipe-meta">
          <span>⏱ Prep: <b>{r.prep_time}</b></span>
          <span>🍳 Cook: <b>{r.cook_time}</b></span>
          <span>⏰ Total: <b>{r.total_time}</b></span>
          <span>🍽 Servings: <b>{r.servings}</b></span>
        </div>
      </div>

      <div className="cards-grid">

        {/* Ingredients */}
        <GlassCard title="Ingredients" emoji="🧾" accentColor="#34d399">
          {r.ingredients.map((ing, i) => (
            <div key={i} className="ingredient-row">
              <span className="ing-qty">{ing.quantity}</span>
              <span className="ing-unit">{ing.unit}</span>
              <span>{ing.item}</span>
            </div>
          ))}
        </GlassCard>

        {/* Nutrition */}
        <GlassCard title="Nutrition / Serving" emoji="📊" accentColor="#fb923c">
          {[
            ['🔥 Calories', r.nutrition_estimate?.calories],
            ['💪 Protein',  r.nutrition_estimate?.protein],
            ['🍞 Carbs',    r.nutrition_estimate?.carbs],
            ['🧈 Fat',      r.nutrition_estimate?.fat],
          ].map(([label, val]) => (
            <div key={label} className="nutrition-row">
              <span>{label}</span>
              <span className="nutrition-val">{val}</span>
            </div>
          ))}
        </GlassCard>

        {/* Instructions */}
        <GlassCard title="Instructions" emoji="📋" accentColor="#a78bfa" full>
          <div className="instructions-list">
            {r.instructions.map((step, i) => (
              <div key={i} className="instruction-step">
                <div className="step-num">{i + 1}</div>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Substitutions */}
        <GlassCard title="Substitutions" emoji="🔄" accentColor="#8b5cf6">
          {r.substitutions?.map((s, i) => (
            <div key={i} className="sub-item">{s}</div>
          ))}
        </GlassCard>

        {/* Shopping List */}
        <GlassCard title="Shopping List" emoji="🛒" accentColor="#38bdf8">
          {Object.entries(r.shopping_list || {}).map(([cat, items]) => (
            <div key={cat} className="shop-category">
              <div className="shop-cat-label">{cat}</div>
              <div className="shop-tags">
                {items.map((item, i) => <span key={i} className="shop-tag">{item}</span>)}
              </div>
            </div>
          ))}
        </GlassCard>

      </div>

      {/* Related Recipes */}
      <div style={{ marginTop: 16 }}>
        <GlassCard title="Related Recipes" emoji="✨" accentColor="#fb923c" full>
          <div className="related-tags">
            {r.related_recipes?.map((name, i) => (
              <span key={i} className="related-tag">{name}</span>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────
function Modal({ recipe, onClose }) {
  useEffect(() => {
    const fn = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <RecipeDetail r={recipe} />
      </div>
    </div>
  )
}

// ── Tab 1 – Extract ───────────────────────────────────────────────────────
function ExtractTab() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [recipe, setRecipe] = useState(null)
  const [error, setError] = useState('')

  async function handleExtract() {
    if (!url.trim()) return
    setLoading(true); setError(''); setRecipe(null)
    try {
      const res = await fetch(`${API}/recipes/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Extraction failed')
      }
      setRecipe(await res.json())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Input row — inside a glass card */}
      <div className="card input-row" style={{ marginBottom: 28 }}>
        <input
          className="url-input"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleExtract()}
          placeholder="https://www.allrecipes.com/recipe/..."
        />
        <button className="extract-btn" onClick={handleExtract} disabled={loading}>
          {loading ? 'Extracting…' : '🔍 Extract Recipe'}
        </button>
      </div>

      {loading && <Spinner />}

      {error && <div className="error-box">⚠️ {error}</div>}

      {recipe && <RecipeDetail r={recipe} />}

      {!recipe && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🍴</div>
          <p>Paste any recipe blog URL above and hit Extract.</p>
          <p style={{ fontSize: 13, marginTop: 6, opacity: 0.6 }}>Try allrecipes.com, bbcgoodfood.com, seriouseats.com…</p>
        </div>
      )}
    </div>
  )
}

// ── Tab 2 – History ───────────────────────────────────────────────────────
function HistoryTab() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState([])
  const [mealPlan, setMealPlan] = useState(null)
  const [mpLoading, setMpLoading] = useState(false)

  useEffect(() => {
    fetch(`${API}/recipes/history`)
      .then(r => r.json())
      .then(setHistory)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function openModal(id) {
    const res = await fetch(`${API}/recipes/${id}`)
    setModal(await res.json())
  }

  function toggleSelect(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function generateMealPlan() {
    setMpLoading(true); setMealPlan(null)
    try {
      const res = await fetch(`${API}/recipes/meal-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipe_ids: selected }),
      })
      setMealPlan(await res.json())
    } catch {}
    finally { setMpLoading(false) }
  }

  const diffColor = { easy: '#34d399', medium: '#fb923c', hard: '#f87171' }

  if (loading) return <Spinner />

  return (
    <div>
      {history.length > 0 && (
        <div className="meal-hint">
          <span>✅ Select 3–5 recipes to generate a combined meal plan shopping list.</span>
          {selected.length >= 3 && (
            <button className="meal-plan-btn" onClick={generateMealPlan} disabled={mpLoading}>
              {mpLoading ? 'Generating…' : `🗓 Meal Plan (${selected.length} selected)`}
            </button>
          )}
        </div>
      )}

      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No recipes saved yet. Go to Extract Recipe to get started!</p>
        </div>
      ) : (
        <div className="history-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Select</th>
                <th>Title</th>
                <th>Cuisine</th>
                <th>Difficulty</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(r.id)}
                      onChange={() => toggleSelect(r.id)}
                      style={{ accentColor: '#a78bfa', width: 16, height: 16, cursor: 'pointer' }}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{r.title}</td>
                  <td style={{ color: 'rgba(255,255,255,0.55)' }}>{r.cuisine}</td>
                  <td><Badge color={diffColor[r.difficulty] || '#94a3b8'}>{r.difficulty}</Badge></td>
                  <td style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, fontFamily: 'Space Mono, monospace' }}>
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <button className="details-btn" onClick={() => openModal(r.id)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {mealPlan && (
        <div className="meal-plan-card">
          <div className="card-title" style={{ marginBottom: 14 }}>
            <div className="card-accent" style={{ background: '#34d399' }} />
            🗓 Merged Shopping List — {mealPlan.recipes?.join(', ')}
          </div>
          {Object.entries(mealPlan.merged_shopping_list || {}).map(([cat, items]) => (
            <div key={cat} className="shop-category">
              <div className="shop-cat-label">{cat}</div>
              <div className="shop-tags">
                {items.map((item, i) => <span key={i} className="shop-tag">{item}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <Modal recipe={modal} onClose={() => setModal(null)} />}
    </div>
  )
}

// ── App Root ──────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('extract')

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="header-inner">
          <div className="header-top">
            <div className="logo-icon">🍽</div>
            <div>
              <div className="header-title">Recipe Extractor</div>
              <div className="header-subtitle">AI-powered recipe extraction & meal planning</div>
            </div>
          </div>
          <div className="tabs">
            {[['extract', '🔍 Extract Recipe'], ['history', '📚 Saved Recipes']].map(([key, label]) => (
              <button
                key={key}
                className={`tab-btn${tab === key ? ' active' : ''}`}
                onClick={() => setTab(key)}
              >{label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="app-wrap" style={{ paddingTop: 28 }}>
        {tab === 'extract' ? <ExtractTab /> : <HistoryTab />}
      </div>
    </div>
  )
}
