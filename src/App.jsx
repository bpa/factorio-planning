import { useEffect, useState } from 'react';

const DATA_URL = `${import.meta.env.BASE_URL}data/`;
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function parseFormula(formula, level) {
  const tokens = formula.match(/\s*(?:\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|L|[()+\-*/^])/gy)?.map((token) => token.trim());
  if (!tokens || tokens.join('') !== formula.replace(/\s/g, '')) throw new Error('Unsupported count formula');
  let position = 0;
  function primary() {
    const token = tokens[position++];
    if (token === '(') {
      const value = expression();
      if (tokens[position++] !== ')') throw new Error('Unclosed formula');
      return value;
    }
    if (token === 'L') return level;
    if (token && /^\d/.test(token)) return Number(token);
    throw new Error('Unsupported count formula');
  }
  function power() {
    const value = primary();
    return tokens[position] === '^' ? (position++, value ** unary()) : value;
  }
  function unary() {
    if (tokens[position] === '+') { position++; return unary(); }
    if (tokens[position] === '-') { position++; return -unary(); }
    return power();
  }
  function product() {
    let value = unary();
    while (tokens[position] === '*' || tokens[position] === '/') {
      const operator = tokens[position++];
      const right = unary();
      value = operator === '*' ? value * right : value / right;
    }
    return value;
  }
  function expression() {
    let value = product();
    while (tokens[position] === '+' || tokens[position] === '-') {
      const operator = tokens[position++];
      const right = product();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }
  const value = expression();
  if (position !== tokens.length || !Number.isFinite(value) || value < 0) throw new Error('Invalid formula');
  return value;
}

function isInfinite(technology) {
  return technology.maxLevel === 'infinite' || technology.countFormula !== null;
}

function technologyCount(technology, levels) {
  if (technology.countFormula) {
    let total = 0;
    for (let level = technology.initialLevel; level < technology.initialLevel + levels; level++) {
      total += parseFormula(technology.countFormula, level);
    }
    return total;
  }
  if (technology.count === null) return 0;
  return typeof technology.maxLevel === 'number' ? technology.count * technology.maxLevel : technology.count;
}

function Summary({ value, label }) {
  return <div className="summary-card"><strong>{value}</strong><span>{label}</span></div>;
}

export default function App() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [mod, setMod] = useState('base');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [levels, setLevels] = useState(1);

  useEffect(() => {
    fetch(`${DATA_URL}technologies.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load technology data.');
        return response.json();
      })
      .then(setData)
      .catch((error) => setLoadError(error.message));
  }, []);

  function changeMod(next) {
    setMod(next);
    setSelected((current) => current.filter((name) => data?.[next]?.[name]));
    setSearch('');
  }

  if (loadError) return <main className="app-shell"><p className="error">{loadError} Run the Python data generator and rebuild the app.</p></main>;
  if (!data) return <main className="app-shell"><p className="empty">Loading technology data…</p></main>;

  const technologies = data[mod] || {};
  const query = search.trim().toLocaleLowerCase();
  const matches = Object.values(technologies)
    .filter((technology) => !selected.includes(technology.name)
      && (!query || technology.label.toLocaleLowerCase().includes(query) || technology.name.toLowerCase().includes(query)))
    .sort((left, right) => left.label.localeCompare(right.label))
    .slice(0, 40);

  const names = new Set();
  function visit(name) {
    if (names.has(name)) return;
    names.add(name);
    technologies[name]?.prerequisites.forEach(visit);
  }
  selected.forEach(visit);
  const included = [...names].filter((name) => technologies[name])
    .sort((left, right) => technologies[left].label.localeCompare(technologies[right].label));
  const infinite = included.some((name) => isInfinite(technologies[name]));
  const science = new Map();
  let seconds = 0;
  for (const name of included) {
    const technology = technologies[name];
    const count = technologyCount(technology, isInfinite(technology) ? levels : 1);
    for (const ingredient of technology.ingredients) {
      science.set(ingredient.name, (science.get(ingredient.name) || 0) + ingredient.amount * count);
    }
    if (technology.time !== null) seconds += technology.time * count;
  }

  return <main className="app-shell">
    <header className="app-header">
      <div><p className="eyebrow">FACTORIO PLANNING TOOL</p><h1>Technology costs</h1></div>
      <div className="segmented dataset-switch" role="group" aria-label="Factorio data set">
        <button aria-pressed={mod === 'base'} onClick={() => changeMod('base')}>Base</button>
        <button aria-pressed={mod === 'space-age'} onClick={() => changeMod('space-age')}>Space Age</button>
      </div>
    </header>
    <p className="intro">Build a research plan and total the science and time for its prerequisites.</p>
    <div className="planner-grid">
      <section className="pane">
        <h2>Find a technology</h2>
        <label htmlFor="tech-search">Technology name</label>
        <input id="tech-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} autoComplete="off" />
        <div className="results" aria-live="polite">
          {matches.length ? matches.map((technology) => <button className="result" key={technology.name} onClick={() => { setSelected([...selected, technology.name]); setSearch(''); }}>
            <span>{technology.label}</span><small>{technology.name}</small>
          </button>) : <p className="empty">{query ? 'No matching technologies.' : 'Type to search available technologies.'}</p>}
        </div>
      </section>
      <section className="pane">
        <h2>Your plan</h2>
        <div className="selected-list">{selected.map((name) => <span className="chip" key={name}>{technologies[name]?.label || name}<button type="button" aria-label={`Remove ${technologies[name]?.label || name}`} onClick={() => setSelected(selected.filter((item) => item !== name))}>×</button></span>)}</div>
        {infinite && <label className="level-field">Levels for each infinite technology<input type="number" min="1" max="1000" value={levels} onChange={(event) => setLevels(Math.max(1, Math.min(1000, Number(event.target.value) || 1)))} /></label>}
        {!selected.length ? <p className="empty">Add one or more technologies to see their total cost.</p> : <>
          <div className="summary-grid">
            <Summary value={numberFormat.format([...science.values()].reduce((sum, amount) => sum + amount, 0))} label="Total science packs" />
            <Summary value={`${numberFormat.format(seconds)} s`} label="Research time" />
            <Summary value={included.length} label="Technologies including prerequisites" />
          </div>
          {!!science.size && <table><thead><tr><th>Science pack</th><th>Quantity</th></tr></thead><tbody>
            {[...science].sort(([left], [right]) => left.localeCompare(right)).map(([name, amount]) => <tr key={name}><td>{technologies[name]?.label || name}</td><td>{numberFormat.format(amount)}</td></tr>)}
          </tbody></table>}
          <h3>Included technologies</h3><ul className="included">{included.map((name) => <li key={name}>{technologies[name].label}</li>)}</ul>
        </>}
      </section>
    </div>
  </main>;
}
