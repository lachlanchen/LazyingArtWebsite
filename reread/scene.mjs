// A small English village folded into the pages of an open book.
export function landscape(g) {
  const ink='#103a3b',pine='#285853', teal='#548777', ochre='#f1ae44';
  const paper='#fff1cf', salmon='#ed8154', haze='#fad6a2';
  const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const fir=(x,y,s,c)=>{
    g.save();g.translate(x,y);g.scale(s,s);
    path('M0 0 Q-30 -18 -11 -76 L0 -105 Q32 -15 0 0',c);
    rect(-2,-38,4,45,ink);g.restore();
  };
  const house=(x,y,w,h,color,n=3)=>{
    const by=y-h;
    rect(x,by,w,h,color);
    rect(x+w*.09,by-h*.34,w*.073,h*.34,ink);
    path('M'+(x-7)+' '+by+'l'+(w*.16)+' '+(-h*.27)+'h'+(w*.68+14)+'l'+(w*.16)+' '+(h*.27)+'z',ink);
    const dx=w/(n+1);
    for(let j=0;j<n;j++){
      const mid=x+(j+1)*dx;
      rect(mid-5,by+h*.14,10,h*.22,ink);
      rect(mid-4,by+h*.15,3,h*.19,ochre);
      rect(mid-5,by+h*.58,10,j===(n-1)/2?h*.42:h*.22,ink);
    }
  };
  g.save();
  g.beginPath();g.rect(0,0,1080,407);g.clip();
  rect(0,0,1080,407,haze);
  disk(716,184,132,salmon);
  path('M-10 197Q101 111 229 170Q354 225 543 208Q788 167 851 179Q1022 110 1090 125V410H-10Z','#efb177');
  path('M0 168 Q159 180 325 243Q437 281 599 258Q730 226 850 217Q963 202 1080 161V410H0Z',teal);
  path('M0 219Q144 151 370 240Q574 333 1080 225V410H0Z',pine);
  path('M0 67H245Q238 53 207 57Q195 20 164 48Q144 41 132 51Q37 49 0 67M795 92H1080V76H968Q940 55 916 77Q888 72 880 84Z',paper);
  for (const [x,y,s] of [[540,99,.8],[484,128,.5],[589,72,.54]]) {
    g.save();g.translate(x,y);g.scale(s,s);
    path('M-30 -9Q-9 -10 0 2 Q13 -15 33 -12Q10 -5 0 11Q-11 -4 -30 -9',ink);
    g.restore();
  }
  for(const [x,y,s] of [[29,256,1.1],[68,240,1.7],[126,269,1.28],[218,254,.7],[280,277,1.08],[474,308,.68],[914,252,.95],[984,267,1.42],[1032,235,1.2]])fir(x,y,s,pine);
  house(139,278,83,48,haze);
  house(298,300,105,71,paper);
  house(651,292,99,73,haze);house(806,259,82,56,paper);
  house(714,275,128,97,paper,5);
  path('M0 213Q292 306 450 307L623 323Q816 249 1080 215V410H0Z',ink);
  // The foreground book has a dark binding and a red ribbon.
  path('M46 272Q382 272 540 347Q712 263 1034 269L1056 334Q718 309 575 395L502 395Q283 313 24 334Z','#ce5638');
  path('M76 257Q270 228 540 335Q784 219 1004 257L1039 320Q729 298 540 381Q330 304 40 320Z',paper);
  path('M540 335Q745 245 1004 257L1039 320Q726 310 540 381Z','#efc890');
  path('M76 247 Q262 177 540 328 Q815 175 1004 247 Q716 251 540 361 Q318 266 76 247Z',paper);
  path('M73 267Q308 264 527 361Q322 284 73 267M65 295Q317 278 522 378Q343 298 65 295M558 364Q779 256 1001 265Q789 280 558 364M572 375Q760 286 1020 291Q768 298 572 375',teal);
  path('M740 270Q761 261 798 259L835 365L803 350L784 379Z','#cd4b33');
  g.restore();
}
