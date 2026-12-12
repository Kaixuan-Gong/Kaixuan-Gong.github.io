'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const ink='#142042'
const palette={k:'#111c3a',n:'#233662',b:'#46558a',w:'#fffff5',l:'#bfdaff',g:'#84eac6',y:'#ffdb40',a:'#ffac22',t:'#ac4b2a',r:'#ff4254',d:'#b4204b',p:'#ff967c',s:'#ffcd91',o:'#eb792e',h:'#633d4a',v:'#937bff',m:'#f794ce',u:'#5faafe',i:'#262239'}
const sprites={
letter:['kkkkkkkkkkkkkk','kwwwwwwwwwwwwk','kkkwwwwwwwwkkk','klkkwwwwwwkklk','kllkkwwwwkkllk','klllkkwwkklllk','kllllkkkkllllk','kllkkllllkkllk','klkllllllllklk','kkkkkkkkkkkkkk'],
kai:[
'.......kk..kk......',
'.....kkiikkik.k....',
'...kkiiiniiiikkk...',
'..kiiiibnnniiiik...',
'.kiibnninnniiiiik..',
'.kinniiiiiiiiniik..',
'kiiiiiiiisiiiiiikk.',
'.kiiikisssikssiiik.',
'.kiiksspsssspksik..',
'.kkissskssssskssk..',
'kspisskksssskksskpk',
'kssisskksssskkssssk',
'.kkssppsssssppsskk.',
'...ksssstttsssssk..',
'....kksssssssskk...',
'...knwkkppppkkwk...',
'..klknwwkkkkwwwlk..',
'..kwlkknwwwwwwlwk..',
'..kkkllkkwwwwlkkk..'],
heart:['..kkk...kkk..','.krrrk.krrrk.','krwwrrkrrrrrk','krwrrrrrrrrrk','krrrrrrrrrrdk','krrrrrrrrrddk','.krrrrrrrddk.','..krrrrrddk..','...krrrddk...','....krddk....','.....kdk.....','......k......'],
play:['kk.......','kkkk.....','kkkkkk...','kkkkkkkk.','kkkkkkkkk','kkkkkkkk.','kkkkkk...','kkkk.....','kk.......'],
file:['kkkkkkkkk...','kkkkkkkkkk..','kkwwwwwkkkk.','kkwwwwwkwkkk','kkwwwwwkkkkk','kkwwwwwwwwkk','kkwkkkkkkwkk','kkwwwwwwwwkk','kkwkkkkkkwkk','kkwwwwwwwwkk','kkwkkkkwwwkk','kkwwwwwwwwkk','kkkkkkkkkkkk','kkkkkkkkkkkk'],
mute:['.....kk.......','....kkk.......','...kkkk.......','..kkkkk.kk..kk','kkkkkkk.kk..kk','kkkkkkk..kkkk.','kkkkkkk...kk..','kkkkkkk..kkkk.','kkkkkkk.kk..kk','..kkkkk.kk..kk','...kkkk.......','....kkk.......','.....kk.......'],
sound:['.....kk....kk..','....kkk.....kk.','...kkkk..kk..k.','..kkkkk...kk.kk','kkkkkkk....k..k','kkkkkkk....k..k','kkkkkkk....k..k','kkkkkkk....k..k','kkkkkkk...kk.kk','..kkkkk..kk..k.','...kkkk.....kk.','....kkk....kk..','.....kk........'],
moon:['....kkkkk.....','...kkkkkk...k.','..kkkkkk...kkk','.kkkkkk.....k.','.kkkkkk.......','kkkkkk........','kkkkkk........','kkkkkkk.......','kkkkkkkk.....k','.kkkkkkkkkkkkk','.kkkkkkkkkkkk.','..kkkkkkkkkk..','...kkkkkkkk...','.....kkkk.....'],
sun:['......kk......','.k....kk....k.','..k........k..','.....kkkk.....','....kaaaak....','...kayyyaak...','kk.kayyyykk.kk','kk.kayyyyak.kk','...kaayyayk...','....kaaaak....','.....kkkk.....','..k........k..','.k....kk....k.','......kk......'],
close:['kk.......kk','kkk.....kkk','.kkk...kkk.','..kkk.kkk..','...kkkkk...','....kkk....','...kkkkk...','..kkk.kkk..','.kkk...kkk.','kkk.....kkk','kk.......kk'],
menu:['kkkkkkkkkkkk','kkkkkkkkkkkk','............','............','kkkkkkkkkkkk','kkkkkkkkkkkk','............','............','kkkkkkkkkkkk','kkkkkkkkkkkk'],
pin:['...kkkkk...','..kyyyyyk..','.kyyyyyyyk.','kyyyyayyyyk','kyyykkkyyyk','kyyakkkayyk','kyyykkkyyyk','kyyyyyyyyyk','.kyyyyyyak.','.kyyyyyyak.','..kyyyyak..','...kyyak...','....kak....','.....k.....'],
wave:['.........kk....','.....kk.kyak...','..kk.kykkyyk...','.kyykkyykyyk...','.kayykyykyykkk.','..kayykykyykyyk','kk.kayykyyykyyk','kykkkayykyyyyak','kyykkayyyyyyyak','.kyyakyyaaaayak','.kayyaaaayyyaak','..kayyayyyyyaak','...kayyayyyyak.','....kayyyyyaak.','.....kkaaaakk..','.......kkkk....'],
pad:['...kkkkkk......kkkkkk...','..kwwwwwwkkkkkkwwwwwwk..','.kwwwwwlwwwwwwwwwwwwwwk.','.kwwkkwwwwwwwwwwwwrrwwk.','kwwwkkwwwwwwwwwwwwrrwwwk','kwkkkkkkwwwwwwwuuwwwwwwk','kwkkkkkkwwkkwwuuuwwwwwwk','kwwwkkwwwwwwwwwwwwwwwwwk','klwwkkwwlllllllllllllllk','kllllllkkkkkkkkkkllllllk','klllllk..........klllllk','.klllk............klllk.','..kkk..............kkk..'],
cart:['.kkkkkkkkkkk.','kykkkkkkkkyyk','kykllllllkyyk','kykwwwwwwkyyk','kykkkkkkkkyyk','kyyyyyyyyyyyk','kyyyyyyyyyyyk','kyykkkkkkkyyk','kyknnnnbbnkyk','kyknnnnbbnkyk','kkkkkkkkkkkkk'],
star:['......kk......','.....kyyk.....','.....kyyk.....','....kywwyk....','.kkkkywyykkkk.','kyyyyyyyyyyyyk','.kyyyyyyyyyyk.','..kyyyyyyyyk..','...kyyyyyyk...','..kyyyyyyyyk..','..kyyykkyaak..','..kyyk..kaak..','..kkk....kkk..'],
shiba:['..kk..........kk..','.koak........kaok.','.kpsokkkkkkkkosppk','.kssooooooooosssk.','.kooaaaoooaaaoook.','.koowwoooowwoooak.','koaaooooaooooooaak','kooookkoooookkoook','ksoookkoooookkoosk','kwwsoooowwooooswwk','kwwwwwkkkkkkwwwwwk','kwwwwwwkkkkwwwwwwk','.kwwwwwwkkwwwwwwk.','..kwwwkkwwkkwwwk..','...kkwwrrrrwwkk...','.....kkkrrkkk.....','........kk........'],
talk:['..kkkkkkkkkkk...','.kwwwwwwwwwwwk..','kwwwwwwwwwwwwwk.','kwwwwwwwwwwwwwk.','kwwwkkwwkkwwwwk.','kwwwkkwwkkwwwwk.','kwwwwwwwwwwwwwk.','kwwwwkkkkwwwwwk.','.kwwwwwwwwwwwk..','..kkkwwwkkkkk...','....kwwk........','....kwk.........','....kk..........'],
glass:['...kkkkkk....','..kwwllluk...','.kwwllllluk..','kwllwllllluk.','kwlwlllllluk.','kllwlllllluk.','klllllllluuk.','.kullllluuk..','..kuuuuukkak.','...kkkkkkkyak','.........kkyak','..........kkyk','...........kk.']}
function icon(name){
 const rows=sprites[name],size=Math.max(...rows.map(s=>s.length)),paths={}
 rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(palette[p]) paths[p]=(paths[p]||'')+'M'+x+' '+y+'h1v1h-1z'}))
 return '<svg aria-hidden="true" viewBox="0 0 '+size+' '+rows.length+'" shape-rendering="crispEdges">'+Object.entries(paths).map(([p,d])=>'<path fill="'+palette[p]+'" d="'+d+'"/>').join('')+'</svg>'
}
function setIcon(el,name){el.dataset.sprite=name;el.innerHTML=icon(name)}
function paintIcons(root=document){$$('[data-sprite]',root).forEach(el=>setIcon(el,el.dataset.sprite))}
const letters={
 K:'M0 0H2V3H3V2H4V1H5V0H7V2H6V3H5V4H4V5H5V6H6V7H7V9H5V8H4V7H3V6H2V9H0Z',
 A:'M0 9V2H1V1H2V0H5V1H6V2H7V9H5V6H2V9ZM2 4H5V2H2Z',
 I:'M0 0H4V1.5H3V7.5H4V9H0V7.5H1V1.5H0Z',
 X:'M0 0H2V1.8H3V3.3H4V1.8H5V0H7V3H6V4H5V5H6V6H7V9H5V7.2H4V5.7H3V7.2H2V9H0V6H1V5H2V4H1V3H0Z',
 U:'M0 0H2V7H5V0H7V8H6V9H1V8H0Z',
 N:'M0 0H2V1.5H3V3H4V4.5H5V0H7V9H5V7.5H4V6H3V4.5H2V9H0Z'
}
function logo(){
 $('#wordmark').innerHTML=[...'KAIXUAN'].map((l,n)=>{
 const id='glyph'+n
 return '<svg viewBox="0 0 '+(l==='I'?4:7)+' 9.75" preserveAspectRatio="none" style="--n:'+n+'"><defs><path id="'+id+'" fill-rule="evenodd" d="'+letters[l]+'"/></defs><g stroke="#142650" stroke-width=".58" stroke-linejoin="miter" fill="#142650"><use href="#'+id+'" y=".71"/><use href="#'+id+'"/></g><use href="#'+id+'" y=".71" fill="#6ea9dd"/><use href="#'+id+'" y=".32" fill="#c1e5ff"/><use href="#'+id+'" fill="#fffef1"/></svg>'
 }).join('')
}
function pixelDraw(ctx,key,x,y,scale){
 const rows=sprites[key],ox=Math.round(x-rows[0].length*scale/2),oy=Math.round(y-rows.length*scale/2)
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){if(palette[row[i]]){ctx.fillStyle=palette[row[i]];ctx.fillRect(ox+i*scale,oy+j*scale,scale,scale)}}})
}
