import {art, paper, paint, printStroke} from './counter.mjs'

const $ = sel => document.querySelector(sel)
const ticket = $('#ticket')
const say = text => $('#message').textContent = text
const surface = $('#hit')
const tip = $('#tip')
const typed = $('#add')
const take = $('#take')
const commands = []
const redo = []
const WIDTH = 1080
const HEIGHT = 1008
const maxHistory = 80

function layer(height) {
  const c = document.createElement('canvas')
  c.width = WIDTH
  c.height = height
  return c.getContext('2d')
}

function start() {
  const composite = ticket.getContext('2d', {alpha:false})
  const pad = layer(1350)
  const dry = layer(HEIGHT)
  const marks = layer(HEIGHT)
  const cursor = tip.getContext('2d')
  if(!composite || !pad || !marks || !dry || !cursor) return
  const now = new Date()
  const two = n => String(n).padStart(2,'0')
  const date = [now.getFullYear(),two(now.getMonth()+1),two(now.getDate())].join('.')
  paper(pad, date)

  let active = null
  let tool = 'stick'
  let frozenHasInk = false
  let frame = 0
  let nextRow = 0
  function hasInk() {
    const last = commands.at(-1)
    return last ? last.tool !== 'clear' : frozenHasInk
  }
  function redraw() {
    frame = 0
    composite.drawImage(pad.canvas,0,0)
    composite.drawImage(marks.canvas,0,189)
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(redraw)
  }
  function replay() {
    marks.clearRect(0,0,WIDTH,HEIGHT)
    marks.drawImage(dry.canvas,0,0)
    for (const a of commands) paint(marks,a)
    if(active) paint(marks,active.action)
    refresh()
    $('#undo').disabled = !commands.length
    $('#redo').disabled = !redo.length
    $('#clear').disabled = $('#pack').disabled = !hasInk()
    $('#hint').hidden = hasInk() || !!active
  }
  function add(a) {
    redo.length = 0
    if (commands.length >= maxHistory) {
      const first = commands.shift()
      paint(dry, first)
      frozenHasInk = first.tool !== 'clear'
    }
    commands.push(a)
    say('')
    replay()
  }

  function select(t) {
    if (active) return
    tool = t
    tip.dataset.own = t
    for (const b of document.querySelectorAll('[data-tool]')) {
      b.setAttribute('aria-pressed',String(t === b.dataset.tool))
    }
    cursor.clearRect(0,0,240,240)
    art(cursor,t,0,0,240)
    say({
      stick:'竹籤上場，直接在單子上寫。',
      garlic:'用蒜頭在要擦掉的地方抹一抹。',
      chilli:'紅筆上桌。畫重點，記得加辣。',
      basil:'點一下，送你一把九層塔。'
    }[t])
  }
  function point(e) {
    const box = surface.getBoundingClientRect()
    return [Math.round(WIDTH*(e.clientX-box.left)/box.width), Math.round(HEIGHT*(e.clientY-box.top)/box.height)]
  }
  function showTip(e) {
    const [x,y] = point(e)
    tip.hidden = false
    surface.dataset.over = 'true'
    tip.style.left = x*100/WIDTH+'%'
    tip.style.top = y*100/HEIGHT+'%'
  }
  function hideTip() {
    tip.hidden = true
    delete surface.dataset.over
  }

  function extend(e) {
    if(!active || active.id !== e.pointerId || active.action.tool === 'basil') return
    const {points} = active.action
    const p = point(e)
    const prev = points.at(-1)
    if (p[0] === prev[0] && p[1] === prev[1]) return
    if(points.length >= 4096) {
      const a = active.action
      active.action = {tool,points:[prev]}
      add(a)
    }
    active.action.points.push(p)
    printStroke(marks,tool,[prev,p])
    refresh()
  }
  function finish(e) {
    if(!active || (e && e.pointerId !== active.id)) return
    if(e?.type==='pointerup') extend(e)
    const {id,action} = active
    active = null
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id)
    hideTip()
    add(action)
  }
  surface.addEventListener('pointerdown', e => {
    if(active || e.button!==0 || !e.isPrimary || (tool==='garlic' && !hasInk())) return
    e.preventDefault()
    const [x,y] = point(e)
    surface.setPointerCapture(e.pointerId)
    active={id:e.pointerId,action:tool==='basil'?{tool,x,y}:{tool,points:[[x,y]]}}
    $('#hint').hidden = true
    paint(marks,active.action)
    if(tool!=='basil') showTip(e)
    refresh()
  })
  surface.addEventListener('pointermove', e => {
    if(!e.isPrimary || (active && active.id!==e.pointerId)) return
    if(active || e.pointerType!=='touch') showTip(e)
    if(!active) return
    for(const ev of e.getCoalescedEvents?.()||[]) extend(ev)
    extend(e)
  })
  surface.addEventListener('pointerleave', hideTip)
  for(const event of ['pointerup','pointercancel','lostpointercapture']) {
    surface.addEventListener(event,finish)
  }
  window.addEventListener('blur',()=>{finish();hideTip()})
  for (const button of document.querySelectorAll('[data-tool]')) {
    const key=button.dataset.tool
    art(button.querySelector('canvas').getContext('2d'),key,0,0,180)
    button.onclick=()=>select(key)
  }
  function step(source,target) {
    if(active || !source.length) return
    target.push(source.pop())
    replay()
    say('')
  }
  $('#undo').onclick=()=>step(commands,redo)
  $('#redo').onclick=()=>step(redo,commands)
  $('#clear').onclick=()=>{
    if(active || !hasInk()) return
    add({tool:'clear'})
    nextRow=0
    select('stick')
    say('單子清空了。想拿回來就按「復原」。')
  }
  $('#type').onclick=()=>{
    if(active) return
    $('#row').selectedIndex=nextRow
    typed.showModal()
    $('#words').focus()
  }
  for (const b of document.querySelectorAll('[data-close]')) b.onclick=()=>b.closest('dialog').close()
  typed.addEventListener('close',()=>{$('#words').value=''})
  $('#type-form').onsubmit=e=>{
    e.preventDefault()
    const text=$('#words').value.trim()
    if (!text) return $('#words').focus()
    const row=$('#row').selectedIndex
    nextRow=(row+1)%6
    add({tool:'words',row,text})
    typed.close()
  }
  $('#pack').onclick=()=>{
    if(active || !hasInk()) return
    if(frame) cancelAnimationFrame(frame)
    redraw()
    const data=ticket.toDataURL('image/png')
    if (!data.startsWith('data:image/png;base64,')) return say('這個瀏覽器無法匯出，請先截圖。')
    $('#pic').src=$('#save').href=data
    take.showModal()
  }
  take.addEventListener('close',()=>{
    $('#pic').removeAttribute('src')
    $('#save').removeAttribute('href')
  })
  select('stick')
  say('')
  replay()
  for (const el of document.querySelectorAll('.tray, .slip, .controls')) el.hidden=false
  $('#fallback').hidden=true
}

if (window.PointerEvent && window.Path2D && typeof typed.showModal==='function' &&
    typeof HTMLCanvasElement.prototype.toDataURL==='function') start()
