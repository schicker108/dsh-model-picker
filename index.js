/**
 * Host half of @local/model-picker — the composer picker's metadata route.
 *
 * `GET /model-picker/meta` serves everything the dialog shows besides the session's own
 * catalog, all fetched server-side over plain HTTP/disk (memoized, zero LLM tokens):
 *
 *   1. `prices`    — models.dev api.json trimmed to cost + context + knowledge +
 *                    input modalities, overlaid with the fresher costs from the
 *                    clinebot cache (`~/.dsh/clinebot-prices.json`). Same trust rules
 *                    as @local/model-hints: models.dev memoized 6 h, disk 60 s.
 *   2. `openrouter`— free public `https://openrouter.ai/api/v1/models`: description
 *                    (the "best to use for" copy) + context_length for models whose
 *                    session catalog carries no description. Memoized 6 h.
 *   3. `local`     — Ollama `GET /api/tags`: on-disk size + quant + parameter size per
 *                    local model (5 min memo; null when Ollama is down).
 *   4. `bench`     — the newest `local-bench-runs/<run>/summary.json` rows merged per model
 *                    (overall/quality/tok-s + best-for usecase) — our own local benchmark.
 *   5. `cloudBench`— the bundled `benchmarks.json` snapshot (a subagent's free-source
 *                    fetch, refreshed manually by re-running that fetch), served as-is.
 *
 * A missing source degrades to `null`; the client then shows fewer parts, never garbage.
 */
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROUTE = '/model-picker/meta'
const MODELS_DEV_URL = 'https://models.dev/api.json'
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/models'
const OLLAMA_TAGS_URL = 'http://127.0.0.1:11434/api/tags'
const PROJECT_DIR = path.dirname(fileURLToPath(import.meta.url))

const MODELS_DEV_TTL_MS = 6 * 60 * 60 * 1000
const OPENROUTER_TTL_MS = 6 * 60 * 60 * 1000
const OLLAMA_TTL_MS = 5 * 60 * 1000
const BENCH_TTL_MS = 10 * 60 * 1000

const numOrNull = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** Last path segment, lowercased — the join key rule @local/model-hints uses. */
const normalizeKey = (id) => {
  const raw = String(id || '').trim().toLowerCase()
  return raw ? (raw.split('/').filter(Boolean).pop() || '') : ''
}

/** Simple TTL memo: one in-flight value per key, refreshed after `ttl`. */
const memo = (ttlMs) => {
  let at = 0
  let value = null
  return async (produce) => {
    const now = Date.now()
    if (value !== null && now - at < ttlMs) return value
    const next = await produce()
    if (next !== null && next !== undefined) {
      value = next
      at = now
    }
    return value
  }
}

const modelsDevMemo = memo(MODELS_DEV_TTL_MS)
const openrouterMemo = memo(OPENROUTER_TTL_MS)
const ollamaMemo = memo(OLLAMA_TTL_MS)
const benchMemo = memo(BENCH_TTL_MS)
const cloudBenchMemo = memo(BENCH_TTL_MS)

/** Fetch JSON with a hard timeout; null on any failure. */
const fetchJson = async (url, timeoutMs = 10000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * models.dev api.json -> { bareId: {input, output, cacheRead, ctx, knowledge, modalities, description} }.
 * First writer wins on bare-id collisions, same as the model-hints flattener.
 */
const fromModelsDev = (doc) => {
  const out = {}
  for (const provider of Object.values(doc && typeof doc === 'object' ? doc : {})) {
    const models = provider && typeof provider === 'object' ? provider.models : null
    if (!models || typeof models !== 'object') continue
    for (const [id, model] of Object.entries(models)) {
      const key = normalizeKey(id)
      if (!key || out[key]) continue
      if (!model || typeof model !== 'object') continue
      const cost = model.cost
      const limit = model.limit
      const input = model?.modalities?.input
      out[key] = {
        input: numOrNull(cost?.input),
        output: numOrNull(cost?.output),
        cacheRead: numOrNull(cost?.cache_read),
        ctx: numOrNull(limit?.context),
        knowledge: typeof model?.knowledge === 'string' ? model.knowledge : null,
        modalities: Array.isArray(input) ? input.join(',') : null,
        // The "best to use for" one-liner models.dev carries per model.
        description: typeof model.description === 'string'
          ? model.description.replace(/\s+/g, ' ').trim().slice(0, 700)
          : null,
        // Strength signals for the hover card.
        reasoning: model.reasoning === true,
        toolCall: model.tool_call === true,
        openWeights: model.open_weights === true,
        status: typeof model.status === 'string' ? model.status : null,
      }
    }
  }
  return Object.keys(out).length ? out : null
}

/** `~/.dsh/clinebot-prices.json` -> { bareId: {input, output, cacheRead} } (fresh costs). */
const fromClinebotCache = async () => {
  const dshHome = process.env.DSH_HOME
  const userHome = process.env.USERPROFILE || process.env.HOME || ''
  const file = dshHome
    ? path.join(dshHome, 'clinebot-prices.json')
    : path.join(userHome, '.dsh', 'clinebot-prices.json')
  try {
    const doc = JSON.parse(await fs.readFile(file, 'utf8'))
    const models = doc && doc.models && typeof doc.models === 'object' ? doc.models : {}
    const out = {}
    for (const [key, entry] of Object.entries(models)) {
      const norm = normalizeKey(key)
      if (!norm) continue
      out[norm] = {
        input: numOrNull(entry?.input),
        output: numOrNull(entry?.output),
        cacheRead: numOrNull(entry?.cacheRead),
      }
    }
    return Object.keys(out).length ? out : null
  } catch {
    return null
  }
}

/** Prices = models.dev context/modalities + the freshest known costs on top. */
const readPrices = () => modelsDevMemo(async () => {
  const doc = await fetchJson(MODELS_DEV_URL)
  const base = doc ? fromModelsDev(doc) : null
  const fresh = await fromClinebotCache()
  if (!base && !fresh) return null
  const out = base || {}
  for (const [key, cost] of Object.entries(fresh || {})) {
    // Overlay only real numbers — a null from the cache must not blank out a
    // models.dev value (numOrNull yields null for missing fields).
    const overlay = {}
    for (const field of ['input', 'output', 'cacheRead']) {
      if (cost[field] != null) overlay[field] = cost[field]
    }
    out[key] = { ...(out[key] || {}), ...overlay }
  }
  return out
})

/** OpenRouter quotes USD per token as a string; convert to USD per 1M. */
const perMillion = (value) => {
  const n = typeof value === 'string' ? Number.parseFloat(value) : typeof value === 'number' ? value : NaN
  return Number.isFinite(n) ? n * 1e6 : null
}

/** openrouter /api/v1/models -> { id: {description, ctx, modality, pricing} } (trimmed). */
const readOpenRouter = () => openrouterMemo(async () => {
  const doc = await fetchJson(OPENROUTER_URL)
  const rows = Array.isArray(doc?.data) ? doc.data : null
  if (!rows) return null
  const out = {}
  for (const row of rows) {
    const id = typeof row?.id === 'string' ? row.id : null
    if (!id) continue
    const description = typeof row.description === 'string'
      ? row.description.replace(/\s+/g, ' ').trim().slice(0, 700)
      : null
    out[id] = {
      description: description || null,
      ctx: numOrNull(row.context_length),
      modality: typeof row?.architecture?.modality === 'string' ? row.architecture.modality : null,
      // USD per 1M tokens (OpenRouter quotes per token as a string).
      pricing: {
        input: perMillion(row?.pricing?.prompt),
        output: perMillion(row?.pricing?.completion),
      },
    }
  }
  return Object.keys(out).length ? out : null
})

/** Ollama /api/tags -> { name: {size, quant, params} }; null while Ollama is down. */
const readLocal = () => ollamaMemo(async () => {
  const doc = await fetchJson(OLLAMA_TAGS_URL, 3000)
  const rows = Array.isArray(doc?.models) ? doc.models : null
  if (!rows) return null
  const out = {}
  for (const row of rows) {
    const name = typeof row?.name === 'string' ? row.name : null
    if (!name) continue
    out[name] = {
      size: numOrNull(row.size),
      quant: typeof row.details?.quantization_level === 'string' ? row.details.quantization_level : null,
      params: typeof row.details?.parameter_size === 'string' ? row.details.parameter_size : null,
    }
    // Also index by the tag-less name so `llama3:8b` matches a catalog id `llama3`.
    const base = name.split(':')[0]
    if (base && !out[base]) out[base] = out[name]
  }
  return Object.keys(out).length ? out : null
})

/**
 * Newest local-bench summaries merged per model:
 * { model: { overall, quality, tokPerSec, bestFor, suite, at } } — newest run wins.
 */
const readBench = () => benchMemo(async () => {
  const root = path.join(PROJECT_DIR, '..', 'local-bench-runs')
  let entries
  try {
    entries = (await fs.readdir(root, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort()
      .reverse()
      .slice(0, 8)
  } catch {
    return null
  }
  const out = {}
  for (const dir of entries) {
    try {
      const doc = JSON.parse(await fs.readFile(path.join(root, dir, 'summary.json'), 'utf8'))
      const scores = doc && typeof doc.scores === 'object' ? doc.scores : {}
      for (const [model, row] of Object.entries(scores)) {
        if (out[model]) continue
        const usecases = row && typeof row.usecases === 'object' ? row.usecases : {}
        let bestFor = null
        let bestScore = 0
        for (const [name, score] of Object.entries(usecases)) {
          if (typeof score === 'number' && score > bestScore) {
            bestScore = score
            bestFor = name
          }
        }
        out[model] = {
          overall: numOrNull(row?.overall),
          quality: numOrNull(row?.quality),
          tokPerSec: numOrNull(row?.tokPerSec),
          bestFor: bestScore > 0 ? bestFor : null,
          suite: typeof doc.suite === 'string' ? doc.suite : null,
          at: typeof doc.timestamp === 'string' ? doc.timestamp : null,
        }
      }
    } catch {
      /* unreadable run — keep the ones we have */
    }
  }
  return Object.keys(out).length ? out : null
})

/** The bundled cloud benchmark snapshot ({source, metric, models: {...}}), as-is. */
const readCloudBench = () => cloudBenchMemo(async () => {
  try {
    const doc = JSON.parse(await fs.readFile(path.join(PROJECT_DIR, 'benchmarks.json'), 'utf8'))
    return doc && typeof doc === 'object' && doc.models && typeof doc.models === 'object' ? doc : null
  } catch {
    return null
  }
})

const writeJson = (res, code, body) => {
  try {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  } catch {
    /* socket already closed */
  }
}

const header = (req, name) => {
  const value = req?.headers?.[name]
  return Array.isArray(value) ? value[0] : value
}

const isLoopback = (address) => {
  const value = String(address || '').toLowerCase().replace(/^\[|\]$/g, '')
  return value === '' || value === 'localhost' || value === '::1'
    || value.startsWith('127.') || value.startsWith('::ffff:127.')
}

/** Same trust gate @local/model-hints applies to its local route. */
const isTrusted = (ctx) => (req) => {
  const connection = (() => {
    try {
      return typeof ctx?.get === 'function' ? ctx.get('connection') : ctx?.connection
    } catch {
      return undefined
    }
  })()
  if (connection && typeof connection.requestRejection === 'function') {
    try {
      const rejection = connection.requestRejection(req)
      if (rejection === undefined) return null
      return { status: rejection, error: rejection === 401 ? 'Authentication required' : 'Forbidden' }
    } catch {
      return { status: 403, error: 'Forbidden' }
    }
  }
  if (header(req, 'sec-fetch-site') === 'cross-site') return { status: 403, error: 'Forbidden' }
  if (!isLoopback(req?.socket?.remoteAddress)) return { status: 403, error: 'Forbidden' }
  return null
}

const handler = (ctx) => async (req, res) => {
  if (String(req?.method || 'GET').toUpperCase() !== 'GET') {
    return writeJson(res, 405, { ok: false, error: 'GET only' })
  }
  const denied = isTrusted(ctx)(req)
  if (denied) return writeJson(res, denied.status, { ok: false, error: denied.error })

  try {
    const [prices, openrouter, local, bench, cloudBench] = await Promise.all([
      readPrices(),
      readOpenRouter(),
      readLocal(),
      readBench(),
      readCloudBench(),
    ])
    writeJson(res, 200, {
      ok: true,
      generatedAt: new Date().toISOString(),
      prices,
      openrouter,
      local,
      bench,
      cloudBench,
    })
  } catch (err) {
    // One broken source must degrade to a 500 the client can retry, never a hung socket.
    writeJson(res, 500, { ok: false, error: String(err?.message || err) })
  }
}

export function apply(ctx) {
  ctx.inject(['webServer'], (webCtx) => {
    const webServer = webCtx?.webServer || (typeof webCtx?.get === 'function' ? webCtx.get('webServer') : undefined)
    if (!webServer || typeof webServer.register !== 'function') return
    webCtx.effect(
      () => webServer.register({ kind: 'exact', path: ROUTE, handler: handler(webCtx) }),
      'model-picker: meta route',
    )
  })
}