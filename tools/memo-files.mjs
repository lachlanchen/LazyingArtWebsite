// A portable reading copy of data.memos. Ignore all other account sections.
const MAX_SOURCE = 16 * 1024 * 1024
const MAX_COPY = 32 * 1024 * 1024
const utf8 = new TextEncoder()
const requireValue = (condition, code = 'shape') => {
  if (!condition) throw new Error(code)
}
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x)
const readable = value => {
  requireValue(typeof value === 'string' && !/[\u0000\uD800-\uDFFF]/u.test(value))
  return value
}
function stamp(value) {
  const iso = readable(value)
  requireValue(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)?$/.test(iso))
  requireValue(Number.isFinite(Date.parse(iso)))
  return iso
}
function readingCopy(memo) {
  requireValue(record(memo) && Array.isArray(memo.tags) && memo.tags.length <= 12)
  requireValue(memo.items === undefined || (Array.isArray(memo.items) && memo.items.length <= 200))
  const created = stamp(memo.created_at)
  const lines = [
    readable(memo.title), '',
    'Created   ' + created,
    'Updated   ' + stamp(memo.updated_at),
    'Type      ' + readable(memo.kind),
    'Status    ' + readable(memo.status)
  ]
  if (memo.due_at != null) lines.push('Due       ' + stamp(memo.due_at))
  if (memo.tags.length) lines.push('Tags      ' + memo.tags.map(readable).join(' · '))
  lines.push('', readable(memo.content))
  if (memo.items?.length) {
    lines.push('')
    for (const item of memo.items) {
      requireValue(record(item) && typeof item.completed === 'boolean')
      lines.push((item.completed ? '- [x] ' : '- [ ] ') + readable(item.text))
    }
  }
  return { created, text: lines.join('\n') }
}
export function readMemos(bytes) {
  requireValue(bytes instanceof Uint8Array && bytes.byteLength <= MAX_SOURCE, 'limit')
  let data
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw new Error('shape')
  }
  const memos = data?.data?.memos
  requireValue(Array.isArray(memos))
  requireValue(memos.length, 'empty')
  requireValue(memos.length <= 5000, 'limit')
  return memos.map(readingCopy).sort((a,b) => Date.parse(a.created) - Date.parse(b.created))
}
function keyed(memo, index) {
  const name = memo.created.slice(0,10) + '-' + String(index + 1).padStart(4,'0')
  return { name, text: memo.text }
}
export function textBytes(memos) {
  const lines = memos.map(keyed).map(({ name, text }) => '—— ' + name + ' ——\n\n' + text + '\n')
  const bytes = utf8.encode(lines.join('\n\n'))
  requireValue(bytes.length <= MAX_COPY, 'limit')
  return bytes
}
// Keep links, inline images and HTML in note text inert in ordinary Markdown readers.
function documentBytes({ name, text }) {
  let longest = 2
  let run = 0
  for (const ch of text) {
    run = ch === '`' ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  requireValue(longest <= 2048, 'limit')
  const fence = '`'.repeat(longest + 1)
  return utf8.encode('# ' + name + '\n\n' + fence + '\n' + text + '\n' + fence + '\n')
}
// ZIP, stored entries only. No input filenames, paths, IDs, permissions or comments.
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
function crc32(bytes) {
  let crc = 0xffffffff
  for (const b of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ b) & 255]
  return (crc ^ 0xffffffff) >>> 0
}
function header(size) {
  const bytes = new Uint8Array(size)
  const view = new DataView(bytes.buffer)
  return {
    bytes,
    word: (offset, n) => view.setUint16(offset, n, true),
    dword: (offset, n) => view.setUint32(offset, n, true)
  }
}
export function markdownZip(memos) {
  const payload = []
  const directory = []
  let offset = 0
  let tableSize = 0
  for (const [i, memo] of memos.entries()) {
    const file = keyed(memo, i)
    const name = utf8.encode(file.name + '.md')
    const data = documentBytes(file)
    const fileHeader = header(30)
    fileHeader.dword(0, 0x04034b50)
    fileHeader.word(4, 20)
    fileHeader.word(6, 0x800)
    fileHeader.word(12, 33) // 1980-01-01. Original timestamps are in the note.
    fileHeader.dword(14, crc32(data))
    fileHeader.dword(18, data.length)
    fileHeader.dword(22, data.length)
    fileHeader.word(26, name.length)
    const entry = header(46)
    entry.dword(0, 0x02014b50)
    entry.word(4, 20)
    entry.bytes.set(fileHeader.bytes.subarray(4), 6)
    entry.dword(42, offset)
    payload.push(fileHeader.bytes, name, data)
    directory.push(entry.bytes, name)
    offset += 30 + name.length + data.length
    tableSize += 46 + name.length
    requireValue(offset + tableSize + 22 <= MAX_COPY, 'limit')
  }
  const end = header(22)
  end.dword(0, 0x06054b50)
  end.word(8, memos.length)
  end.word(10, memos.length)
  end.dword(12, tableSize)
  end.dword(16, offset)
  return new Blob([...payload, ...directory, end.bytes], { type: 'application/zip' })
}
