import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const read = name => readFileSync(new URL('../' + name, import.meta.url))
const html = name => read(name).toString('utf8')
const sha = data => createHash('sha256').update(data).digest('hex')
const languages = [['en', '', 'index'], ['zh-Hant','-zh','zh'], ['zh-Hans','-hans','hans']]
// Hash the first two Japanese sentences in each Bunko c0001p01 edition.
// Kokoro's sentence boundaries span units, so compare after joining them.
const originals = [
  ['kokoro','3354fb6317f617bec04c0a770daf40854ada0608fad1fb90da743ae24463dee3'],
  ['botchan','7928053d158786541ac6f73f3e367ca0153eba738f432e66b74a553157469669'],
  ['i-am-a-cat','c3c32be6a6711792642071ba7730b71b2c496c0a6e47b270db0132244d2ff48d']
]
for(const [lang,ext,hub] of languages) {
  const file='blind'+ext+'.html'
  const doc=html('try/'+file)
  const club=html('try/'+hub+'.html')
  test(lang+' first lines hide the next sentence, title and exact free reading link', ()=>{
    const books=[...doc.matchAll(/<details class="book" id="book-([ABC])">([^]*?)<\/details>/g)]
    assert.equal(books.length, 3)
    for (const [k, [,letter,content]] of books.entries()) {
      const [id,hash]=originals[k]
      assert.equal(letter,'ABC'[k])
      const [cover,inside]=content.split('</summary>')
      assert.doesNotMatch(cover, /<h2|<a |夏目|Sōseki|book=/)
      assert.match(inside,/<h2>.+<small lang="ja">/)
      assert.ok(inside.includes('href="https://lachlan.lazying.art/Bunko/?book='+id+'"'))
      assert.ok(inside.includes('href="#offline"'))
      const lines=[cover,inside].map(s=>{
        const matches=[...s.matchAll(/class="jp">([^]*?)<\/span>/g)]
        assert.equal(matches.length,1)
        const ja=matches[0][1].replaceAll(/<rt>[^<]+<\/rt>|<\/?ruby>/g,'')
        assert.match(ja,/^[^。]+。$/)
        return ja
      })
      assert.equal(sha(lines.join('')), hash)
    }
    assert.match(doc,/type="checkbox" id="original"><label for="original">/)
    assert.match(doc,/type="checkbox" id="ruby" checked><label for="ruby">/)
  })
  test(lang+' offers paid apps separately from the web edition', ()=>{
    const prices=s=>Array.from(s.matchAll(/(?:apps\.apple\.com\/app\/id6815137919|play\.google\.com\/store\/apps\/details\?id=art\.lazying\.bunko)">.*?<(?:small|strong)>([^<]+)/g),x=>x[1])
    assert.equal(prices(doc).length,2)
    assert.deepEqual(prices(doc),prices(club))
    assert.match(doc,/free web reader|免費網頁版|免费网页版/)
    assert.match(doc,/iPhone[^\n]*Apple Watch/)
    assert.match(doc,/AI/)
    assert.equal((doc.match(/aozora\.gr\.jp\/cards\/000148\/files\//g)||[]).length,3)
    assert.doesNotMatch(doc, /<(?:script|form|iframe)\b|src="https?:|on(click|input|load|toggle)=/i)
  })
  test(lang+' book club, social card and alternates agree',()=>{
    assert.ok(club.includes('href="'+file+'"'))
    assert.ok(doc.includes('<html lang="'+lang+'">'))
    for (const [,other] of languages) assert.ok(doc.includes('href="https://lazying.art/try/blind'+other+'.html"'))
    assert.ok(html('discovery-sitemap.xml').includes('/try/'+file+'</loc>'))
    const card=read('try/blind'+ext+'.png')
    assert.equal(card.readUInt32BE(16),1200)
    assert.ok(card.readUInt32BE(20)>600)
  })
}
test('new book and snow games have localized direct links on the profile destination', () => {
  const profile = html('index.html')
  const puzzles = profile.split('<div class="quick-trials">')[1].split('</div>')[0]
  for (const [shortcut, path] of [['snow','listen/printshop'],['blind','try/blind']]) {
    assert.ok(puzzles.includes('class="'+shortcut+'-shortcut" href="'+path+'.html" target="_blank" rel="noopener noreferrer"'))
    assert.ok(puzzles.includes('data-i18n="'+shortcut+'_shortcut"'))
    assert.equal((profile.match(new RegExp(shortcut + "_shortcut: '[^']+',", 'g')) || []).length,13)
    assert.ok(profile.includes("querySelector('."+shortcut+"-shortcut')?.setAttribute('href', '"+path+"' + quizSuffix)"))
    for(const [lang,suffix] of languages) assert.ok(html(path+suffix+'.html').includes('<html lang="'+lang+'">'))
  }
})
