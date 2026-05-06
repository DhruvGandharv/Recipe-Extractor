import { useState, useEffect } from 'react'

// Replace with your actual key
const SPOONACULAR_KEY = 'cc55b46721e24574a388fba9b61b5aa0';

// ── Components ────────────────────────────────────────────────────────────
function Badge({ children, color = '#a78bfa' }) {
  return (
    <span className="badge" style={{
      color,
      background: color + '18',
      borderColor: color + '45',
    }}>{children}</span>
  )
}

function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <p className="spinner-text">AI is reading the recipe page...</p>
    </div>
  )
}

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
      <div className="recipe-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <h2 className="recipe-title">{r.title}</h2>
          <Badge color="#38bdf8">{r.cuisine}</Badge>
          <Badge color={diffColor[r.difficulty] || '#94a3b8'}>{r.difficulty}</Badge>
        </div>
        <div className="recipe-meta">
          <span>⏰ Total: <b>{r.total_time}</b></span>
          <span>🍽 Servings: <b>{r.servings}</b></span>
        </div>
      </div>

      <div className="cards-grid">
        <GlassCard title="Ingredients" emoji="🧾" accentColor="#34d399">
          {r.ingredients.map((ing, i) => (
            <div key={i} className="ingredient-row">
              <span className="ing-qty">{ing.quantity}</span>
              <span className="ing-unit">{ing.unit}</span>
              <span>{ing.item}</span>
            </div>
          ))}
        </GlassCard>

        <GlassCard title="Instructions" emoji="📋" accentColor="#a78bfa" full>
          <div className="instructions-list">
            {r.instructions.length > 0 ? r.instructions.map((step, i) => (
              <div key={i} className="instruction-step">
                <div className="step-num">{i + 1}</div>
                <span>{step}</span>
              </div>
            )) : <p>No specific instructions found. Check the original link!</p>}
          </div>
        </GlassCard>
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
      const res = await fetch(
        `https://api.spoonacular.com/recipes/extract?url=${encodeURIComponent(url.trim())}&apiKey=${SPOONACULAR_KEY}`
      )
      
      if (!res.ok) throw new Error('Could not extract recipe. Ensure the link is valid.')
      
      const data = await res.json()

      // Mapping Spoonacular data to your UI format
      const formattedRecipe = {
        title: data.title,
        cuisine: data.cuisines?.[0] || 'General',
        difficulty: data.readyInMinutes < 30 ? 'easy' : 'medium',
        total_time: `${data.readyInMinutes} mins`,
        servings: data.servings,
        ingredients: data.extendedIngredients?.map(ing => ({
          item: ing.name,
          quantity: ing.amount,
          unit: ing.unit
        })) || [],
        instructions: data.analyzedInstructions?.[0]?.steps.map(s => s.step) || [],
      }

      setRecipe(formattedRecipe)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card input-row" style={{ marginBottom: 28 }}>
        <input
          className="url-input"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleExtract()}
          placeholder="Paste recipe link here (e.g., AllRecipes, FoodNetwork)..."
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
          <p>Paste any recipe link above and let the AI do the work.</p>
        </div>
      )}
    </div>
  )
}

// ── App Root ──────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('extract')

  return (
    <div>
      <div className="header">
        <div className="header-inner">
          <div className="header-top">
            <div className="logo-icon">🍽</div>
            <div>
              <div className="header-title">Recipe Extractor</div>
              <div className="header-subtitle">Powered by Spoonacular AI</div>
            </div>
          </div>
          <div className="tabs">
            <button className={`tab-btn${tab === 'extract' ? ' active' : ''}`} onClick={() => setTab('extract')}>
              🔍 Extract Recipe
            </button>
          </div>
        </div>
      </div>

      <div className="app-wrap" style={{ paddingTop: 28 }}>
        <ExtractTab />
      </div>
    </div>
  )
}