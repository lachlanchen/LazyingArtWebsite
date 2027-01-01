const node = id => document.getElementById(id)
const offline = location.protocol === 'file:' && self === top
const state = node('state')
const sample = node('sample')
const copy = node('download-copy')
const clear = node('clear')
let generation = 0
let current = null
let fileControl
let link
function discard() {
  if (link) URL.revokeObjectURL(link)
  link = null
  copy.hidden = true
  copy.removeAttribute('href')
  copy.removeAttribute('download')
  state.textContent = ''
}
function forget() {
  generation++
  discard()
  current = null
  if (fileControl) fileControl.value = ''
  clear.hidden = true
  sample.hidden = false
  node('where').textContent = labels.sample
  node('txt').disabled = node('md').disabled = false
}
function reportError(error) {
  discard()
  state.textContent = error.message === 'limit' ? labels.limit
    : error.message === 'empty' ? labels.empty : labels.invalid
}
if (offline) {
  node('public').remove()
  node('guide').remove()
  node('langs').remove()
  node('online').remove()
  node('private').hidden = false
  fileControl = document.createElement('input')
  fileControl.type = 'file'
  fileControl.id = 'json'
  fileControl.accept = '.json,application/json'
  fileControl.autocomplete = 'off'
  node('choose').append(fileControl)
  fileControl.addEventListener('change', async () => {
    const file = fileControl.files[0]
    forget()
    if (!file) return
    const id = generation
    clear.hidden = false
    sample.hidden = true
    node('txt').disabled = node('md').disabled = true
    node('where').textContent = labels.loading
    try {
      requireValue(file.size <= MAX_SOURCE, 'limit')
      const bytes = new Uint8Array(await file.arrayBuffer())
      if (id !== generation) return
      current = readMemos(bytes)
      node('where').textContent = labels.count.replace('{n}', current.length)
      node('txt').disabled = node('md').disabled = false
    } catch (error) {
      if (id !== generation) return
      node('where').textContent = labels.failed
      reportError(error)
    }
  })
} else {
  node('private').remove()
}
function prepare(format) {
  discard()
  try {
    const notes = current || readMemos(utf8.encode(JSON.stringify(example)))
    const blob = format === 'txt'
      ? new Blob([textBytes(notes)], { type: 'text/plain;charset=utf-8' })
      : markdownZip(notes)
    link = URL.createObjectURL(blob)
    copy.href = link
    copy.download = (current ? 'AiMemo' : 'AiMemo-demo') + (format === 'txt' ? '.txt' : '.zip')
    copy.textContent = (format === 'txt' ? labels.txt : labels.zip) + ' ↓'
    copy.hidden = false
    state.textContent = labels.prepared.replace('{n}', notes.length)
    copy.focus()
  } catch (error) {
    reportError(error)
  }
}
node('txt').addEventListener('click', () => prepare('txt'))
node('md').addEventListener('click', () => prepare('md'))
clear.addEventListener('click', () => {
  forget()
  fileControl.focus()
})
window.addEventListener('pagehide', forget)
forget()
