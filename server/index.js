import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const databasePath = path.join(projectDirectory, 'database', 'psychoanalysis.db')
const port = Number(process.env.API_PORT || 3001)
const host = process.env.HOST || '127.0.0.1'
const database = new Database(databasePath, { readonly: true })

database.pragma('foreign_keys = ON')

const getDirections = database.prepare(`
  SELECT d.id, d.code, d.name_cn, d.name_en, d.principle, d.principle_en,
         d.description, d.detail, d.tension,
         d.slogan, d.role, d.symbol, d.traits,
         c.id AS concept_id, c.title AS concept_title, c.description AS concept_description
  FROM psychic_directions d
  LEFT JOIN concepts c
    ON c.direction_id = d.id AND c.status = 'published'
  WHERE d.status = 'published'
  ORDER BY d.sort_order, c.sort_order
`)

const getThinkers = database.prepare(`
  SELECT a.id, a.name, a.name_en, p.era, p.school
  FROM thinker_profiles p
  JOIN authors a ON a.id = p.author_id
  WHERE a.status = 'published'
  ORDER BY p.sort_order
`)

const getThinker = database.prepare(`
  SELECT a.id, a.name, a.name_en, p.era, p.school, p.core_theory, p.intro, p.quote,
         p.reference_note AS reference,
         m.file_url AS portrait_url,
         m.alt_text AS portrait_alt
  FROM thinker_profiles p
  JOIN authors a ON a.id = p.author_id
  LEFT JOIN media_assets m
    ON m.entity_type = 'author'
   AND m.entity_id = a.id
   AND m.file_type = 'portrait'
   AND m.status = 'published'
  WHERE a.status = 'published' AND a.id = ?
  ORDER BY m.sort_order, m.id
  LIMIT 1
`)

const getDreamSymbols = database.prepare(`
  SELECT s.id, s.title, s.manifest, s.latent,
         COALESCE(ma.file_url, s.image) AS image,
         ma.alt_text AS image_alt,
         m.name AS mechanism, m.code AS mechanism_code
  FROM dream_symbols s
  JOIN dream_mechanisms m ON m.id = s.mechanism_id
  LEFT JOIN media_assets ma
    ON ma.entity_type = 'dream_symbol'
   AND ma.entity_id = s.id
   AND ma.file_type = 'illustration'
   AND ma.status = 'published'
  WHERE s.status = 'published' AND m.status = 'published'
  ORDER BY s.sort_order, s.id
`)

const getDreamMechanisms = database.prepare(`
  SELECT dm.id, dm.code, dm.name, dm.description AS desc, dm.category, dm.proposer,
         COALESCE(ma.file_url, dm.image) AS image,
         ma.alt_text AS image_alt
  FROM dream_mechanisms dm
  LEFT JOIN media_assets ma
    ON ma.entity_type = 'dream_mechanism'
   AND ma.entity_id = dm.id
   AND ma.file_type = 'illustration'
   AND ma.status = 'published'
  WHERE dm.status = 'published'
  ORDER BY dm.sort_order, dm.id
`)

const getReferenceYears = database.prepare(`
  SELECT DISTINCT publication_year AS year
  FROM books
  WHERE status = 'published' AND publication_year IS NOT NULL
  ORDER BY year
`)

const getDirectionByCode = database.prepare(`
  SELECT 1 FROM psychic_directions WHERE code = ? AND status = 'published'
`)

const getReferenceById = database.prepare(`
  SELECT id, title, original_title, subtitle, publication_year AS year, publisher, language,
         isbn, description, source_url
  FROM books
  WHERE status = 'published' AND id = ?
`)

const getReferenceAuthors = database.prepare(`
  SELECT a.name, a.name_en, ba.role
  FROM book_authors ba
  JOIN authors a ON a.id = ba.author_id
  WHERE ba.book_id = ?
  ORDER BY ba.author_order, CASE ba.role WHEN 'author' THEN 0 ELSE 1 END
`)

const getReferenceChapters = database.prepare(`
  SELECT id, parent_id, title, chapter_number, section_number, page_start, page_end, summary
  FROM chapters
  WHERE book_id = ?
  ORDER BY sort_order, id
`)

const getReportThinkers = database.prepare(`
  SELECT a.id, a.name, a.name_en, p.era, p.school, p.core_theory, p.intro, p.quote,
         p.reference_note AS reference,
         (
           SELECT m.file_url FROM media_assets m
           WHERE m.entity_type = 'author'
             AND m.entity_id = a.id
             AND m.file_type = 'portrait'
             AND m.status = 'published'
           ORDER BY m.sort_order, m.id
           LIMIT 1
         ) AS portrait_url,
         (
           SELECT m.alt_text FROM media_assets m
           WHERE m.entity_type = 'author'
             AND m.entity_id = a.id
             AND m.file_type = 'portrait'
             AND m.status = 'published'
           ORDER BY m.sort_order, m.id
           LIMIT 1
         ) AS portrait_alt
  FROM thinker_profiles p
  JOIN authors a ON a.id = p.author_id
  WHERE a.status = 'published'
  ORDER BY p.sort_order, a.id
`)

const getReportBooks = database.prepare(`
  SELECT b.id, b.title, b.original_title, b.subtitle,
         b.publication_year AS publication_year, b.publisher, b.language,
         b.description, b.source_url
  FROM books b
  WHERE b.status = 'published'
  ORDER BY b.publication_year IS NULL, b.publication_year, b.id
`)

const getReportBookAuthors = database.prepare(`
  SELECT ba.book_id, a.id, a.name, a.name_en, ba.role, ba.author_order
  FROM book_authors ba
  JOIN authors a ON a.id = ba.author_id
  ORDER BY ba.book_id, ba.author_order, CASE ba.role WHEN 'author' THEN 0 ELSE 1 END
`)

const getReportBookChapters = database.prepare(`
  SELECT c.book_id, c.id, c.parent_id, c.title, c.chapter_number,
         c.section_number, c.page_start, c.page_end, c.summary
  FROM chapters c
  ORDER BY c.book_id, c.sort_order, c.id
`)

const getReportBookDirections = database.prepare(`
  SELECT bdr.book_id, d.id, d.code, d.name_cn AS name
  FROM book_direction_relations bdr
  JOIN psychic_directions d ON d.id = bdr.direction_id
  WHERE d.status = 'published'
  ORDER BY bdr.book_id, d.sort_order, d.id
`)

function referenceSearch(q, year, direction) {
  const conditions = ["b.status = 'published'"]
  const params = []

  if (q) {
    conditions.push(`(
      b.title LIKE ? ESCAPE '!'
      OR COALESCE(b.original_title, '') LIKE ? ESCAPE '!'
      OR EXISTS (
        SELECT 1 FROM book_authors ba
        JOIN authors a ON a.id = ba.author_id
        WHERE ba.book_id = b.id AND (a.name LIKE ? ESCAPE '!' OR a.name_en LIKE ? ESCAPE '!')
      )
      OR EXISTS (
        SELECT 1 FROM chapters c
        WHERE c.book_id = b.id AND c.title LIKE ? ESCAPE '!'
      )
    )`)
    const escapedQuery = `%${q.replace(/[!%_]/g, '!$&')}%`
    params.push(escapedQuery, escapedQuery, escapedQuery, escapedQuery, escapedQuery)
  }

  if (year !== null) {
    conditions.push('b.publication_year = ?')
    params.push(year)
  }

  if (direction) {
    conditions.push(`EXISTS (
      SELECT 1 FROM book_direction_relations bdr
      JOIN psychic_directions d ON d.id = bdr.direction_id
      WHERE bdr.book_id = b.id AND d.code = ?
    )`)
    params.push(direction)
  }

  return {
    sql: `WHERE ${conditions.join(' AND ')}`,
    params
  }
}

function getReferencePage(url) {
  const page = Math.max(1, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1)
  const requestedPageSize = Number.parseInt(url.searchParams.get('pageSize') || '6', 10) || 6
  const pageSize = Math.min(20, Math.max(1, requestedPageSize))
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100)
  const yearValue = url.searchParams.get('year')
  const year = yearValue && /^\d{4}$/.test(yearValue) ? Number(yearValue) : null
  const direction = url.searchParams.get('direction') || ''
  const { sql, params } = referenceSearch(q, year, direction)
  const total = database.prepare(`SELECT count(*) AS total FROM books b ${sql}`).get(...params).total
  const items = database.prepare(`
  SELECT b.id, b.title, b.publication_year AS year,
         (
           SELECT group_concat(
             CASE
               WHEN a.nationality = '日本' THEN '[日] ' || a.name
               ELSE a.name
             END || CASE WHEN ba.role = 'editor' THEN ' 主编' ELSE '' END,
             ' & '
           )
           FROM book_authors ba
           JOIN authors a ON a.id = ba.author_id
           WHERE ba.book_id = b.id
           ORDER BY ba.author_order, CASE ba.role WHEN 'author' THEN 0 ELSE 1 END
         ) AS author,
         (
           SELECT group_concat(
             c.title || CASE
               WHEN c.page_start IS NOT NULL AND c.page_end IS NOT NULL
                 THEN '（P' || c.page_start || '–P' || c.page_end || '）'
               WHEN c.page_start IS NOT NULL
                 THEN '（P' || c.page_start || '）'
               ELSE ''
             END,
             '；'
           )
           FROM chapters c
           WHERE c.book_id = b.id
         ) AS note
  FROM books b
  ${sql}
  ORDER BY b.publication_year IS NULL, b.publication_year, b.id
  LIMIT ? OFFSET ?
  `).all(...params, pageSize, (page - 1) * pageSize)

  return {
    items,
    total,
    page,
    pageSize,
    direction,
    years: getReferenceYears.all().map((row) => row.year)
  }
}

function getReferenceDetail(id) {
  const book = getReferenceById.get(id)
  if (!book) return null

  return {
    ...book,
    authors: getReferenceAuthors.all(id),
    chapters: getReferenceChapters.all(id)
  }
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  response.end(JSON.stringify(payload))
}

function groupByBookId(rows) {
  const grouped = new Map()
  for (const row of rows) {
    if (!grouped.has(row.book_id)) grouped.set(row.book_id, [])
    grouped.get(row.book_id).push(row)
  }
  return grouped
}

function getAssistantContext() {
  const authorsByBook = groupByBookId(getReportBookAuthors.all())
  const chaptersByBook = groupByBookId(getReportBookChapters.all())
  const directionsByBook = groupByBookId(getReportBookDirections.all())

  const references = getReportBooks.all().map((book) => ({
    ...book,
    authors: (authorsByBook.get(book.id) || []).map(({ book_id: _bookId, ...author }) => author),
    chapters: (chaptersByBook.get(book.id) || []).map(({ book_id: _bookId, ...chapter }) => chapter),
    directions: (directionsByBook.get(book.id) || []).map(({ book_id: _bookId, ...direction }) => direction)
  }))

  return {
    directions: groupDirections(getDirections.all()),
    thinkers: getReportThinkers.all(),
    symbols: getDreamSymbols.all(),
    mechanisms: getDreamMechanisms.all(),
    references
  }
}

function parseTraits(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function groupDirections(rows) {
  const directions = new Map()

  for (const row of rows) {
    let direction = directions.get(row.id)
    if (!direction) {
      direction = {
        id: row.id,
        code: row.code,
        name: row.name_cn,
        name_en: row.name_en,
        principle: row.principle,
        principle_en: row.principle_en,
        description: row.description,
        detail: row.detail,
        tension: row.tension,
        slogan: row.slogan,
        role: row.role,
        symbol: row.symbol,
        traits: parseTraits(row.traits),
        concepts: []
      }
      directions.set(row.id, direction)
    }

    if (row.concept_id !== null) {
      direction.concepts.push({
        id: row.concept_id,
        title: row.concept_title,
        description: row.concept_description
      })
    }
  }

  return [...directions.values()]
}

const server = createServer((request, response) => {
  if (request.method !== 'GET') {
    sendJson(response, 405, { error: 'Method not allowed' })
    return
  }

  try {
    const url = new URL(request.url, 'http://localhost')
    const { pathname } = url

    if (pathname === '/api/health') {
      sendJson(response, 200, { status: 'ok' })
    } else if (pathname === '/api/directions') {
      sendJson(response, 200, groupDirections(getDirections.all()))
    } else if (pathname === '/api/thinkers') {
      sendJson(response, 200, getThinkers.all())
    } else if (/^\/api\/thinkers\/\d+$/.test(pathname)) {
      const thinker = getThinker.get(Number(pathname.split('/').at(-1)))
      sendJson(response, thinker ? 200 : 404, thinker || { error: 'Thinker not found' })
    } else if (pathname === '/api/dreams') {
      sendJson(response, 200, {
        symbols: getDreamSymbols.all(),
        mechanisms: getDreamMechanisms.all()
      })
    } else if (pathname === '/api/references') {
      const year = url.searchParams.get('year')
      if (year && !/^\d{4}$/.test(year)) {
        sendJson(response, 400, { error: 'Year must be a four-digit year' })
        return
      }
      const direction = url.searchParams.get('direction')
      if (direction && !getDirectionByCode.get(direction)) {
        sendJson(response, 400, { error: 'Unknown direction' })
        return
      }
      sendJson(response, 200, getReferencePage(url))
    } else if (/^\/api\/references\/\d+$/.test(pathname)) {
      const reference = getReferenceDetail(Number(pathname.split('/').at(-1)))
      sendJson(response, reference ? 200 : 404, reference || { error: 'Reference not found' })
    } else if (pathname === '/api/assistant/context') {
      sendJson(response, 200, getAssistantContext())
    } else {
      sendJson(response, 404, { error: 'Not found' })
    }
  } catch (error) {
    console.error('SQLite API request failed:', error)
    sendJson(response, 500, { error: 'Unable to load database content' })
  }
})

server.listen(port, host, () => {
  console.log(`SQLite API listening on http://${host}:${port}`)
})

function closeServer() {
  server.close(() => {
    database.close()
    process.exit(0)
  })
}

process.once('SIGINT', closeServer)
process.once('SIGTERM', closeServer)
