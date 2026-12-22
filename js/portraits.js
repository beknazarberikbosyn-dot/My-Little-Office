'use strict';
// Портреты 96×112. Контуры заполняются целыми пикселями, в том числе при наклоне головы.
const Portraits = (() => {
  function mix(a,b,f) {
    const channel = i => Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f);
    return '#' + [1,3,5].map(i=>channel(i).toString(16).padStart(2,'0')).join('');
  }
  function draw(cv,L,mood='normal',mouth=0,blink=false,phone=false) {
    const g=cv.getContext('2d');
    g.clearRect(0,0,96,112);
    const ink='#251b32', white='#fff6de', skin=L.skin, hair=L.hair, shirt=L.shirt, coat=L.jacket||shirt;
    const shade=mix(skin,'#9b3442',.39), deep=mix(skin,'#501e39',.6), light=mix(skin,'#fff3ca',.4);
    const dark=mix(hair,ink,.6), glint=mix(hair,'#ffcb94',.33), edge=mix(hair,'#fbdaab',.57);
    const fold=mix(coat,'#332744',.42), seam=mix(coat,ink,.72), shine=mix(coat,'#fff1c6',.35);
    const happy=mood==='happy', mad=mood==='mad', wild=mood==='crazy', sad=mood==='stress', sly=mood==='sly', think=mood==='think';
    const style=L.hairStyle, long=style==='long', bob=style==='bob', bald=style==='bald', fem=L.female;
    let tilt=0, dx=0, dy=0;
    function r(c,x,y,w,h=1){
      g.fillStyle=c;
      for(let j=y;j<y+h;j++)g.fillRect(x+dx+Math.round((j-49)*tilt),j+dy,w,1);
    }
    function p(c,...v){
      let top=120, bottom=-1;
      for(let i=1;i<v.length;i+=2){top=Math.min(top,v[i]);bottom=Math.max(bottom,v[i]);}
      for(let y=top;y<bottom;y++){
        const xs=[];
        for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
          const a=v[i+1], b=v[j+1];
          if((a>y)!==(b>y))xs.push(Math.round(v[i]+(y+.5-a)*(v[j]-v[i])/(b-a)));
        }
        xs.sort((a,b)=>a-b);
        for(let k=0;k<xs.length;k+=2)r(c,xs[k],y,xs[k+1]-xs[k]);
      }
    }
    function oval(c,x,y,w,h){
      for(let i=-h;i<=h;i++){
        const d=Math.round(w*Math.sqrt(1-i*i/((h+.25)**2)));
        r(c,x-d,y+i,2*d+1);
      }
    }
    // Силуэт, отвороты, воротник и шея.
    if(long||bob){
      const end=long?96:70;
      p(ink,18,32,66,25,74,end-7,78,end,60,end+3,33,end,11,end,15,end-9);
      p(dark,20,34,65,29,72,end-6,75,end-2,15,end-2);
      p(hair,21,41,25,46,20,end-8,17,end-5);
    }
    const up=mad||wild?4:sad?-2:0;
    p(ink,4,112,9,86-up,15,79-up,34,71,36,60,57,60,60,71,81,81,87,89,93,112);
    p(coat,6,112,11,86-up,16,81-up,35,72,58,72,80,82,85,90,91,112);
    p(fold,6,112,12,85-up,18,82-up,25,85,33,112);
    p(seam,17,112,26,96,22,86,29,96,30,112);
    p(shine,12,86-up,17,81-up,34,74,27,80,18,83-up,10,98);
    p(fold,74,112,76,90,80,85,78,102,85,112);
    p(shine,60,74,80,83,85,94,77,86);
    p(shirt,30,76,40,69,58,70,66,79,61,112,47,112);
    p(deep,35,58,57,56,58,74,52,86,36,74);
    p(shade,37,66,55,68,56,76,52,83,40,75);
    p(skin,48,74,56,71,56,77,52,83);
    if(L.jacket){
      p(seam,22,84,34,73,52,112,47,112,29,90,34,87);
      p(coat,24,83,34,74,49,110,31,91,36,87);
      p(shine,24,83,34,74,33,77);
      p(seam,59,73,72,83,66,86,71,91,60,112,58,112,64,89);
      r('#f6bc54',37,91,3,3);r(white,37,91,2);
    }
    const collar=mix(shirt,ink,.34);
    p(collar,31,75,35,70,52,85,43,95);
    p(shirt,33,74,35,71,51,84,43,91);
    p(collar,52,85,58,70,64,76,62,93);
    p(shirt,53,84,58,72,63,76,61,90);
    if(L.tie){
      p(mix(L.tie,ink,.55),47,86,53,83,59,87,56,94,61,112,50,112,51,94);
      p(L.tie,48,86,53,84,57,87,54,92,51,91);
      p(L.tie,53,94,55,94,59,112,52,112);
      r(mix(L.tie,white,.42),50,86,4);
    } else {
      p(collar,51,85,53,87,55,112,53,112);
      for(const y of [95,106]){r(collar,55,y,3,3);r(white,55,y,2,2);}
    }
    tilt=happy?-.105:sad?.115:mad?-.065:think?.08:sly?-.085:0;
    dy=sad?3:wild?-3:happy?-1:0; dx=mad?4:think?2:sad?-2:0;
    if(style==='bun'){
      oval(ink,28,17,15,14);oval(hair,28,17,13,12);oval(dark,26,19,11,9);
      p(glint,18,15,23,7,32,6,25,9);r(edge,21,10,4,2);
    }
    const jaw=fem?57:61;
    oval(ink,46,37,25,26);
    p(ink,22,42,69,34,70,53,66,63,jaw,72,49,73,30,63);
    oval(shade,46,37,23,24);
    p(shade,24,42,68,34,68,53,64,62,jaw,70,49,71,31,62);
    p(skin,32,24,55,18,66,30,68,51,64,61,jaw,69,49,68,38,60,34,52);
    p(light,47,26,60,25,65,31,66,38,56,35,44,36);
    p(light,39,50,49,48,53,52,47,55,40,54);
    oval(ink,25,49,6,8);oval(shade,25,49,5,7);oval(skin,26,48,4,5);
    p(deep,23,48,24,45,28,47,26,53,25,49);
    if(fem){oval('#cf822a',26,56,2,2);r(white,25,55,2,2);}
    if(L.beard)p(dark,31,48,40,58,54,56,65,56,68,52,65,65,56,75,43,71,33,62);
    if(bald){
      p(dark,22,33,30,36,35,34,32,50,28,45,23,42);
      p(hair,23,32,32,36,30,43,25,40);
      oval(light,51,23,9,5);r(white,53,20,5,2);r(white,59,23,2);
      r(shade,43,30,14);r(shade,50,32,10);
    } else {
      const spikes=style==='spiky', slick=style==='slick';
      const crown=spikes?[15,34,11,23,21,25,19,12,30,17,36,4,44,13,58,5,57,13,73,11,67,20,76,23,68,33]:
        slick?[17,34,12,17,21,20,18,10,32,13,50,6,64,10,72,19,69,31]:
        [16,36,18,21,26,14,37,9,51,8,63,12,72,21,74,35];
      const fringe=long||bob?[72,51,67,33,57,23,53,35,50,27,42,32,35,40,32,56,35,67,27,62,25,43,19,46]:
        slick?[65,26,56,25,50,28,35,25,31,49,27,44,20,43]:
        [67,29,58,25,59,31,48,28,40,35,41,30,34,36,31,49,27,44,19,44];
      p(ink,...crown,...fringe);
      p(dark,18,34,24,21,40,13,55,13,69,22,69,28,57,23,57,28,48,26,42,31,43,27,32,32,30,44,26,40,20,42);
      p(hair,...crown.map((v,i)=>i%2?v+2:v+(v<46?2:-2)),63,23,52,20,42,25,32,26,22,38);
      p(glint,21,28,29,17,43,12,55,12,42,15,32,22,33,19);
      p(glint,40,21,52,13,61,15,67,21,57,17,59,20,52,17);
      p(glint,23,25,19,34,22,32,26,25);
      p(glint,46,22,43,26,50,22,54,19);
      r(edge,32,16,5,2);r(edge,38,14,4);r(edge,59,15,3,2);
      if(long||bob){
        p(hair,19,32,34,24,29,43,30,58,33,64,25,59,20,50);
        p(glint,22,34,28,28,24,42,25,54,22,47);
        p(hair,47,19,58,19,53,31,52,24,39,30);
        p(hair,59,21,69,23,73,43,71,57,68,33);
      }
    }
    if(L.cap){
      p(ink,18,35,21,20,33,12,53,11,66,17,70,26,80,30,76,35);
      p(L.cap,20,32,23,21,34,14,51,13,63,18,67,26,35,29);
      p(mix(L.cap,ink,.32),33,32,52,26,68,27,78,31,74,33);
      r(white,49,19,7,4);
    }
    const iris=['#24736c','#84502f','#3b6387','#6f5148'][parseInt(hair.slice(1,3),16)%4];
    for(const [x,w,side] of [[44,7,-1],[63,5,1]]){
      const y=wild?42:44, h=wild?6:happy||sly||mad?3:4;
      const b=wild?30:sad?34:sly&&side===1?32:36;
      const slope=(mad?4:sad?-4:think?-2:1)*side;
      p(ink,x-w,b+slope,x-w+4,b-1,x+w,b-slope,x+w,b+2-slope,x-w+4,b+1,x-w,b+3+slope);
      if(blink){
        r(ink,x-w,y,w*2,2);r(ink,x-w+2,y+2,w*2-4);
      }else{
        oval(white,x,y,w,h);
        const pupil=x+(sly?-1:1);
        oval(ink,pupil,y,wild?3:4,h);
        oval(iris,pupil,y+1,wild?2:3,h-1);
        oval(ink,pupil,y-1,2,2);
        r('#ffffff',pupil-2,y-2,2,2);r('#c6ede3',pupil+1,y+2,1);
        r(ink,x-w+2,y-h-1,2*w-3,2);r(ink,x-w,y-h+1,3,2);
        if(fem)r(ink,x+(side<0?-w-2:w-2),y-h-1,4,2);
      }
      if(L.glasses){
        const a=x-w-2, width=w*2+5;
        r(ink,a,38,width,2);r(ink,a,40,2,9);r(ink,a+width-2,40,2,9);
        r(ink,a+2,49,width-4,2);r('#94b7c4',a+2,40,3);r('#daffff',a+2,41,1,3);
      }
    }
    if(L.glasses){r(ink,28,40,8,2);r(ink,53,41,4,2);}
    p(shade,55,43,58,49,61,51,56,55,53,53);
    r(deep,55,53,4);r(light,56,49,3,2);
    if(happy||mad||sad)for(const x of [37,40,43,62,65])r(mix(skin,'#d53140',.48),x,52,2,2);
    if(bald){r(deep,39,50,5);r(shade,62,51,4);r(deep,44,59,2,3);}
    const lip='#632538', y=59, curve=happy||wild?-3:mad||sad?2:0;
    const opening=mouth*2+(wild?3:0);
    p(lip,46,y+curve,51,y-1,59,y-1,64,y+(sly?-3:curve),60,y+1+opening,51,y+1+opening);
    if(opening>=2){r(white,50,59,11,mad?2:1);if(opening>=4)r('#e97a78',52,opening+58,7,2);}
    if(!L.beard)r(shade,52,63+Math.min(opening,2),6);
    if(sad||wild){p('#427398',32,36,35,42,34,46,30,46,29,43);r('#adf2ff',31,41,2,3);}
    tilt=dx=dy=0;
    // Рука у подбородка, кулак, жест приветствия или телефонная трубка.
    if(phone||think||sad||sly||mad||wild||happy){
      const x=phone?18:think||sly?45:mad||wild?19:happy?80:34;
      const y=phone?54:think||sly?72:mad||wild?70:happy?77:81;
      if(phone){
        p(ink,16,35,27,36,31,45,26,49,23,49,30,65,37,64,41,72,34,78,26,75,12,46);
        r('#525574',16,38,10,3);r('#767e93',29,67,7,2);
      }
      p(ink,x-8,y+1,x+6,y-4,x+10,y+4,x+5,y+18,x-2,112,x-24,112,x-9,y+12);
      p(coat,x-8,y+13,x+3,y+17,x-4,112,x-21,112);
      p(fold,x-1,y+17,x+3,y+17,x-4,112,x-13,112);
      p(shirt,x-8,y+11,x+5,y+14,x+3,y+20,x-10,y+16);
      p(shade,x-7,y,x+5,y-3,x+9,y+4,x+4,y+15,x-7,y+12);
      for(let i=0;i<4;i++){
        const a=x-6+i*3, top=y-(happy?9+(i%3)*2:1)-Math.min(i,2);
        r(deep,a,top,4,y+7-top);r(skin,a,top+1,3,y+6-top);r(light,a,top+1,2,2);
        if(i)r(shade,a,top+1,1,Math.min(7,y+6-top));
      }
      if(think||sly){
        p(deep,x+1,y,x+13,y-6,x+16,y-5,x+15,y-2,x+3,y+4);
        p(skin,x+1,y+1,x+13,y-5,x+15,y-4,x+3,y+3);
      }
      p(skin,x-5,y+6,x+4,y+6,x+8,y+1,x+8,y+6,x+3,y+12,x-5,y+10);
    }
  }
  return {draw};
})();
