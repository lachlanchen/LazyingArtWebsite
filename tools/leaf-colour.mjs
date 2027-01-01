// To reproduce all the colour samples, point this script at a directory with
// the three original CSVs linked from try/leaf.html. The site serves only the
// calculated colours, the diagram and our two synthetic reflectances.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

export const inputs=[
  ['CIE_xyz_1931_2deg.csv','fa663e3535a7e0763a745993a1f0a192eb0275ac46ad2d1befd7626841e713c1','10.25039/CIE.DS.xvudnb9b','CIE 1931 colour-matching functions, 2° observer (2019)'],
  ['CIE_std_illum_D65.csv','e76f210bffff3d552ef7113025da5f325d5dfec200dd4b878b1a2f3a507032cb','10.25039/CIE.DS.hjfjmt59','CIE standard illuminant D65 (2019)'],
  ['CIE_std_illum_A_1nm.csv','61ef23fe146b8b665c74706717ab28cec7db6c9022993490bdc71991f43cb59b','10.25039/CIE.DS.8jsxjrsn','CIE standard illuminant A, 1 nm (2018)']
];
const file=name=>new URL('../try/'+name,import.meta.url);
export function rows(source,columns) {
  const lines=source.trim().split(/\r?\n/).map(line=>line.split(',').map(x=>x.trim().length ? Number(x) : NaN))
    .filter(r=>r[0]>=360 && r[0]<=830);
  assert.equal(lines.length,471);
  lines.forEach((r,i)=>{
    assert.equal(r.length,columns);
    assert.equal(r[0],360+i);
    assert.ok(r.every(x=>Number.isFinite(x)&&x>=0));
  });
  return lines;
}
export function curves() {
  const lines=readFileSync(file('leaf-reflectance.csv'),'utf8').trimEnd().split('\n');
  assert.equal(lines.shift(),'nm,left,right');
  assert.equal(lines.length,471);
  const result=rows(lines.join('\n'),3);
  for (const [,a,b] of result) assert.ok(a<=1&&b<=1);
  return result;
}

function mul(m,v) {
  return m.map(row=>row.reduce((a,x,i)=>a+x*v[i],0));
}
function inverse(m) {
  const [[a,b,c],[d,e,f],[g,h,i]]=m;
  const det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
  assert.ok(Math.abs(det)>1e-8);
  return [[e*i-f*h,c*h-b*i,b*f-c*e],[f*g-d*i,a*i-c*g,c*d-a*f],[d*h-e*g,b*g-a*h,a*e-b*d]]
    .map(row=>row.map(n=>n/det));
}
const bradford=[[.8951,.2664,-.1614],[-.7502,1.7135,.0367],[.0389,-.0685,1.0296]];
const rgbToXYZ=[[506752/1228815,87881/245763,12673/70218],[87098/409605,175762/245763,12673/175545],[7918/409605,87881/737289,1001167/1053270]];
const display=mul(bradford,mul(rgbToXYZ,[1,1,1]));
export function render(xyz,white) {
  const ref=mul(bradford,white);
  const adapted=mul(inverse(bradford),mul(bradford,xyz).map((n,j)=>n*display[j]/ref[j]));
  const linear=mul(inverse(rgbToXYZ),adapted);
  // Refuse to publish any simulated colour that needs clipping.
  return '#'+linear.map(n=>{
    assert.ok(n>=-1e-12 && n<=1+1e-12);
    const value=n<=.0031308?12.92*n:1.055*Math.pow(n,1/2.4)-.055;
    return Math.round(255*value).toString(16).padStart(2,'0');
  }).join('');
}
export function makePalette(dir) {
  const [cmf,D,A]=inputs.map(([name,expected],i)=>{
    const raw=readFileSync(join(dir,name));
    assert.equal(createHash('sha256').update(raw).digest('hex'),expected);
    return rows(raw.toString(),i===0?4:2);
  });
  const surfaces=curves();
  function norm(power) {
    const y=power.reduce((v,row,i)=>v+row[1]*cmf[i][2],0);
    return power.map(row=>row[1]/y);
  }
  const sky=norm(D),bulb=norm(A);
  return Array.from({length:101},(_,percent)=>{
    const u=percent/100;
    const mixed=sky.map((x,i)=>(1-u)*x+u*bulb[i]);
    function sums(surface) {
      return [1,2,3].map(j=>mixed.reduce((total,x,i)=>
        total+x*cmf[i][j]*(surface===0?1:surfaces[i][surface]),0));
    }
    const white=sums(0),lhs=sums(1),rhs=sums(2);
    assert.ok(Math.abs(white[1]-1)<1e-12);
    assert.equal(render(white,white),'#ffffff');
    if (!percent) for (let j=0;j<3;j++) assert.ok(Math.abs(lhs[j]-rhs[j])<1e-8);
    return [render(lhs,white),render(rhs,white)];
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Specify a local directory with the original CIE CSV files.');
  const output=makePalette(process.argv[2]);
  const data='// Derived from CIE data under CC BY-SA 4.0. See leaf.html#sources and tools/leaf-colour.mjs.\nexport const colours='+JSON.stringify(output)+';\n';
  const target=file('leaf-colours.mjs');
  if (process.argv.includes('--check')) assert.equal(readFileSync(target,'utf8'),data);
  else writeFileSync(target,data);
}
