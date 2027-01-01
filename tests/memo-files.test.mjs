import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { readMemos, textBytes, markdownZip } from '../tools/memo-files.mjs'

const site = fileURLToPath(new URL('../', import.meta.url))
const read = name => readFileSync(site + name, 'utf8')
const encode = x => new TextEncoder().encode(JSON.stringify(x))
const decode = x => new TextDecoder().decode(x)
const note = {
  id:'PRIVATE-ID', title:'../../週三.txt', content:'改过了 ✨\n\n`````\n![image](https://example.invalid/a)',
  kind:'note', status:'open', created_at:'2027-01-01T01:30:00.999999+08:00',
  updated_at:'2027-01-01T02:30:00+08:00', due_at:'2027-01-12T02:30:00+08:00',
  items:[{text:'ferry',completed:true,id:'PRIVATE-ID'},{text:'写真',completed:false}],
  tags:['a','旅行']
}
const from = memos => readMemos(encode({
  billing:'PRIVATE-BILL', user:'PRIVATE-PERSON', subscription:'PRIVATE-PLAN',
  data:{conversations:['PRIVATE-CHAT'], memos, attachments:['PRIVATE-FILE'], life:['PRIVATE-LIFE']}
}))

test('AiMemo text preserves Unicode, edits and checkboxes without account sections', () => {
  const memos = from([note, {...note, created_at:'2026-12-29T01:00:00Z', title:'First'}])
  assert.equal(memos.length, 2)
  const all = decode(textBytes(memos))
  assert.ok(all.indexOf('First') < all.indexOf(note.title))
  for (const s of [note.content, note.updated_at, note.created_at, note.due_at, 'a · 旅行', '- [x] ferry\n- [ ] 写真']) assert.ok(all.includes(s))
  assert.doesNotMatch(all, /PRIVATE-/)
})
test('ZIP uses only generated dates and serials for names, with literal content', async () => {
  const arr = new Uint8Array(await markdownZip(from([note, note])).arrayBuffer())
  const zip = new DataView(arr.buffer)
  assert.equal(zip.getUint32(0,true), 0x04034b50)
  assert.equal(zip.getUint16(8,true), 0)
  const index = arr.length - 22
  assert.equal(zip.getUint32(index,true), 0x06054b50)
  assert.equal(zip.getUint16(index+10,true), 2)
  let ptr = zip.getUint32(index+16,true)
  for (let i=1; i<3; i++) {
    assert.equal(zip.getUint32(ptr,true), 0x02014b50)
    const local = zip.getUint32(ptr+42,true)
    const len = zip.getUint16(ptr+28,true)
    const content = local+30+len
    const name = '2027-01-01-000'+i+'.md'
    assert.equal(decode(arr.slice(ptr+46,ptr+46+len)),name)
    assert.equal(decode(arr.slice(local+30,content)),name)
    const body = decode(arr.slice(content,content+zip.getUint32(local+18,true)))
    assert.ok(body.includes(note.content))
    assert.ok(body.startsWith('# '+name.slice(0,-3)+'\n\n``````\n'))
    assert.ok(body.endsWith('\n``````\n'))
    ptr += 46+len
  }
  assert.equal(ptr,index)
  assert.doesNotMatch(decode(arr), /PRIVATE-/)
})
test('Never drop broken entries or convert unrecognized JSON silently', () => {
  for (const bad of [null, {}, {...note,items:[{completed:'false',text:'Hi'}]},
    {...note,created_at:'../unsafe'}, {...note,content:42}, {...note,content:'\uD800'},
    {...note,tags:null}, {...note,items:null}]) {
    assert.throws(() => from([note, bad]), /shape/)
  }
  assert.throws(() => readMemos(new Uint8Array([255])), /shape/)
  assert.throws(() => readMemos(encode({data:{life:[note]}})), /shape/)
  assert.throws(() => from([]), /empty/)
  assert.throws(() => from(new Array(5001).fill(note)), /limit/)
  assert.throws(() => readMemos(new Uint8Array(16*1024*1024+1)), /limit/)
  assert.throws(() => markdownZip(from([{...note,content:'`'.repeat(2050)}])), /limit/)
})
test('AiMemo portable editions build byte-for-byte', () => {
  execFileSync(process.execPath, ['tools/build-memo-copies.mjs','--check'], {cwd:site})
})
for (const name of ['index.html','zh.html','hans.html']) {
  test('The '+name+' hosted example has no chooser and the downloaded tool has no data channel', () => {
    const html = read('aimemo-export/'+name)
    assert.match(html, /default-src 'none'; base-uri 'none'; connect-src 'none'; form-action 'none'/)
    assert.doesNotMatch(html, /<input|<form|localStorage|sessionStorage|iframe|document\.cookie|sendBeacon|fetch\(|XMLHttpRequest|innerHTML|<script src/i)
    assert.match(html, /location\.protocol === 'file:' && self === top/)
    for (const tag of ['script','style']) {
      const raw=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0]
      assert.ok(html.includes(tag+"-src 'sha256-"+createHash('sha256').update(raw).digest('base64')+"'"))
    }
    const chooser=html.split('if (offline) {')[1].split('} else {')[0]
    assert.ok(chooser.includes("document.createElement('input')"))
    for (const id of ['public','guide','langs','online']) assert.ok(chooser.includes("node('"+id+"').remove()"))
    assert.ok(html.includes('href="'+name+'" download="AiMemo-notes-'))
    const url='/aimemo-export/'+(name==='index.html'?'':name)
    assert.ok(read('try/'+name).includes('href="'+url+'"'))
    assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art'+url+'</loc>'))
  })
}
