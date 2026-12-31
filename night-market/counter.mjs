// The same little tools appear on the tray, the pointer and the takeout slip.
const green = '#15594c'
const ink = '#31291f'
const red = '#c33922'

function shape(ctx, path, fill, width = 3, edge = ink) {
  const p = new Path2D(path)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(p)
  }
  if (width) {
    ctx.strokeStyle = edge
    ctx.lineWidth = width
    ctx.stroke(p)
  }
}

function stick(c) {
  shape(c, 'M7 93 L14 77 L82 7 Q88 1 94 8 Q99 13 93 18 L23 86 Z', '#e5a052')
  shape(c, 'M12 87 L17 78 L85 9 Q90 5 92 10 L22 82 Z', '#ffdf8a', 0)
  shape(c, 'M24 79 L81 21 M28 65 L69 24', null, 1.4, '#aa4f1e')
  shape(c, 'M14 77 L23 86 L7 93 Z', '#653520', 2.5)
  shape(c, 'M77 13 L88 23 L80 31 L70 20 Z', '#c13a25', 2)
  shape(c, 'M69 21 L80 31 L76 35 L65 25 Z', '#628550', 2)
}
function garlic(c) {
  shape(c,'M31 79 L34 91 L40 87 L45 95 L50 89 L57 93 L65 86 L72 88 L72 74 Z','#c39961')
  shape(c,'M40 9 Q51 21 42 29 C20 31 3 45 6 65 Q8 84 34 83 Q48 91 67 81 Q91 82 94 64 C97 42 79 35 64 28 Q54 24 52 8 Z','#f5d7be',3.7)
  shape(c,'M46 30 C13 45 20 84 36 83 Q47 87 50 85 C80 87 88 50 58 32 L52 11 L44 12 Z','#fff9dc',0)
  shape(c,'M42 31 C15 45 21 78 35 83 M57 32 C78 44 82 72 66 81 M49 39 C41 54 40 64 46 78',null,2.3,'#a56545')
  shape(c,'M23 42 Q12 49 12 62 M80 46 Q88 54 87 61',null,3,'#fff6da')
  shape(c,'M41 10 Q46 14 53 9',null,2)
}
function chilli(c) {
  shape(c,'M8 88 C31 71 34 54 41 34 C46 21 66 14 76 26 C89 43 71 68 52 78 Q29 91 8 88Z','#d8311b',3.5)
  shape(c,'M12 86 Q34 79 48 67 Q76 43 69 24 Q85 43 57 69 Q43 84 12 86','#a82313',0)
  shape(c,'M35 67 Q42 60 46 47 M50 39 L53 35',null,5,'#ffbe74')
  shape(c,'M50 25 L63 26 L68 33 L71 30 L79 41 Q86 37 79 23 Q82 13 94 13 L91 5 Q79 4 71 19 Q59 13 50 25 Z','#7b9f41')
}
function basil(c) {
  shape(c,'M40 58 Q19 82 13 92',null,4,green)
  shape(c,'M28 72 Q18 61 13 49 L16 46 L10 40 L12 34 L7 28 Q8 23 6 12 Q17 14 24 17 L30 16 L34 22 L39 22 L41 28 Q57 48 28 72Z','#87b349',3,green)
  shape(c,'M32 63 Q26 39 16 26 M29 50 L36 37 M23 38 L16 34',null,2.4,green)
  shape(c,'M29 73 Q25 51 38 40 L39 34 L46 32 L48 25 L54 25 L60 19 L67 20 L75 15 Q83 14 95 9 Q91 20 90 31 L84 34 L84 41 L77 44 L76 49 L69 51 L65 60 Q54 74 29 73Z','#4e9147',3,green)
  shape(c,'M29 73 L83 22 M44 58 L47 39 M57 46 L76 40 M54 49 L57 34 M38 64 L58 59',null,2.2,'#d3e990')
}
function bag(c) {
  shape(c,'M24 33 L7 22 L12 9 L26 6 L36 14 L35 24 Z M40 30 L41 16 L59 13 L67 29 Z M68 36 L73 17 L89 19 L93 30 L80 47Z','#e99b3e')
  c.save()
  c.translate(50,11)
  c.scale(.47,.47)
  basil(c)
  c.restore()
  shape(c,'M6 32 L17 37 L26 31 L35 36 L44 30 L54 36 L64 30 L74 36 L84 30 L95 34 L83 94 L17 94 Z','#fff2c9')
  shape(c,'M18 40 L27 41 L34 91 L25 91 Z M75 40 L84 39 L76 91 L67 91 Z',red,0)
  shape(c,'M39 62 L39 64 M60 62 L60 64 M44 73 Q51 82 56 73',null,4)
}

export function art(c, tool, x, y, size) {
  c.save()
  c.translate(x, y)
  c.scale(size / 100, size / 100)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  ;({garlic, stick, chilli, basil, bag})[tool](c)
  c.restore()
}

const type = '"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'
const mono = 'ui-monospace, "Courier New", monospace'
export function paper(c, date) {
  c.save()
  c.fillStyle = '#fff9e8'
  c.fillRect(0,0,1080,1350)
  art(c, 'bag', 52, 33, 121)
  c.textBaseline = 'middle'
  c.fillStyle = green
  c.font = '900 74px "Noto Serif CJK TC","Songti TC",serif'
  c.fillText('夜市速記',200,81)
  c.font = 'bold 25px '+mono
  c.fillText('N I G H T   M A R K E T',202,138)
  c.font = 'bold 38px '+mono
  c.textAlign = 'right'
  c.fillText(date,1024,106)
  c.setLineDash([13,9])
  c.strokeStyle = '#387266'
  c.lineWidth = 3
  for (const y of [179,1208]) {
    c.beginPath()
    c.moveTo(43, y)
    c.lineTo(1037, y)
    c.stroke()
  }
  c.setLineDash([])
  c.fillStyle = '#eda992'
  c.fillRect(99,189,2,1008)
  c.fillRect(108,189,2,1008)
  c.fillStyle = '#b2cbc1'
  for (let row=0; row<6; row++) c.fillRect(43,339+168*row,994,2)
  c.fillStyle = green
  c.font = 'bold 35px '+type
  c.textAlign = 'left'
  c.fillText('攤　址',60,1275)
  c.font = 'bold 29px '+mono
  c.fillText('lazying.art/night-market',260,1277)
  c.translate(924,1278)
  c.rotate(-.088)
  c.lineWidth = 5
  c.strokeStyle = red
  c.strokeRect(-89,-41,178,82)
  c.lineWidth = 1
  c.strokeRect(-80,-32,160,64)
  c.fillStyle = red
  c.font = '900 45px '+type
  c.textAlign = 'center'
  c.fillText('可外帶',0,-2)
  c.restore()
}

export function printStroke(c, tool, points) {
  c.save()
  c.globalCompositeOperation = tool === 'garlic' ? 'destination-out' : 'source-over'
  c.lineWidth = tool === 'garlic' ? 90 : tool === 'chilli' ? 14 : 10
  c.lineCap = c.lineJoin = 'round'
  c.fillStyle = c.strokeStyle = tool === 'chilli' ? red : '#143f51'
  c.beginPath()
  if (points.length === 1) {
    const [x,y] = points[0]
    c.arc(x,y,c.lineWidth/2,0,Math.PI*2)
    c.fill()
  } else {
    c.moveTo(...points[0])
    for (let i=1; i<points.length; i++) c.lineTo(...points[i])
    c.stroke()
  }
  c.restore()
}

export function paint(c, action) {
  if (action.tool === 'basil') {
    art(c,'basil',action.x-89,action.y-89,178)
  } else if (action.tool === 'words') {
    c.save()
    c.fillStyle = '#143f51'
    c.font = 'bold 91px '+type
    c.textBaseline = 'middle'
    const width = c.measureText(action.text).width
    if(width > 875) c.font = 'bold '+Math.floor(91*875/width)+'px '+type
    c.fillText(action.text,136,85+168*action.row,875)
    c.restore()
  } else if (action.tool === 'clear') {
    c.clearRect(0,0,1080,1008)
  } else printStroke(c,action.tool,action.points)
}
