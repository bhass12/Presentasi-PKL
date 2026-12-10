/* Elemen animasi PKL IndoApps. Hanya aktif untuk elemen yang ada di halaman. */
(function(){
'use strict';
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* 1. Maskot menyapa dan maskot terima kasih */
var OLD="<svg viewBox=\"0 0 130 140\"><polygon points=\"20,20 50,40 24,54\" fill=\"#E8590C\"/><polygon points=\"110,20 80,40 106,54\" fill=\"#E8590C\"/><circle cx=\"65\" cy=\"82\" r=\"44\" fill=\"#FF7A3D\"/><circle cx=\"17\" cy=\"88\" r=\"10\" fill=\"#FF7A3D\"/><circle class=\"el-arm\" cx=\"113\" cy=\"88\" r=\"10\" fill=\"#FF7A3D\"/><g class=\"el-eyes\"><circle cx=\"49\" cy=\"74\" r=\"12\" fill=\"#fff\"/><circle cx=\"81\" cy=\"74\" r=\"12\" fill=\"#fff\"/><circle cx=\"50\" cy=\"75\" r=\"5.500\" fill=\"#1B2540\"/><circle cx=\"82\" cy=\"75\" r=\"5.500\" fill=\"#1B2540\"/></g><path d=\"M53 98 Q65 107 77 98\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/><rect x=\"46\" y=\"122\" width=\"15\" height=\"10\" rx=\"5\" fill=\"#E8590C\"/><rect x=\"69\" y=\"122\" width=\"15\" height=\"10\" rx=\"5\" fill=\"#E8590C\"/></svg>";
$('[data-el-maskot]').forEach(function(e){e.innerHTML=OLD});

/* 2. Terima kasih: huruf bergelombang dan gelembung */
var tk=document.getElementById('el-tk'),th=document.getElementById('el-th');
if(tk){'TERIMA KASIH'.split('').forEach(function(c,i){var s=document.createElement('span');s.textContent=c===' '?'\u00A0':c;s.style.animationDelay=(i*0.12)+'s';tk.appendChild(s)})}
if(th){var cl=['#4263EB','#FF7A3D','#E7ECFA'];for(var i=0;i<16;i++){var b=document.createElement('i');b.className='el-bb';var sz=8+(i*7)%16;b.style.cssText='--el-l:'+((i*6.4+3)%96)+'%;--el-s:'+sz+'px;--el-c:'+cl[i%3]+';--el-r:'+(i%2?'50%':'4px')+';--el-d:-'+((i*0.9)%6)+'s';th.appendChild(b)}}

/* 3. Angka menghitung naik: ubah angka lewat atribut data-el-n */
var ns=$('[data-el-n]');
if(ns.length){
  if(still){ns.forEach(function(e){e.textContent=e.getAttribute('data-el-n')})}
  else{var t0=performance.now();(function f(t){var p=Math.min(1,((t-t0)%6000)/1600),e=1-Math.pow(1-p,3);ns.forEach(function(n){n.textContent=Math.round(n.getAttribute('data-el-n')*e)});requestAnimationFrame(f)})(t0)}
}

/* 4. Kode diketik otomatis. GANTI isi array L dengan potongan kode asli proyekmu.
   Format tiap baris: [warna, teks]. Warna: 'k' biru, 'f' biasa, 's' oranye, '' tanpa warna. */
var cd=document.getElementById('el-code');
if(cd){
  var L=[['k',"Route::post('/destinasi', [DestinasiController::class, 'store']);"],['',''],['k','public function store(Request $r)'],['f','{'],['f','    $data = $r->validate($rules);'],['f',"    $data['status'] = 'pending';"],['f','    Destinasi::create($data);'],['s',"    return back()->with('ok', 'Menunggu persetujuan');"],['f','}']];
  var z=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var line=function(c,t){var d=document.createElement('div');d.className=c?'el-'+c:'';d.textContent=t;return d};
  if(still){L.forEach(function(l){cd.appendChild(line(l[0],l[1]))})}
  else{(async function(){for(;;){cd.textContent='';for(var i=0;i<L.length;i++){var d=line(L[i][0],'');cd.appendChild(d);for(var j=0;j<L[i][1].length;j++){d.textContent+=L[i][1][j];await z(26)}await z(160)}await z(3000)}})()}
}

/* 5. Tiga maskot baru: Oyen, Biru, Kopi. Ganti kalimat di balon lewat objek Q. */
var SVG={oyen:"<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Oyen\"><g class=\"el-mk-bd\">\n<polygon points=\"30,36 62,52 34,72\" fill=\"#E8590C\"/><polygon points=\"130,36 98,52 126,72\" fill=\"#E8590C\"/>\n<circle cx=\"80\" cy=\"96\" r=\"52\" fill=\"#FF7A3D\"/>\n<circle cx=\"44\" cy=\"108\" r=\"8\" fill=\"#FFB08A\"/><circle cx=\"116\" cy=\"108\" r=\"8\" fill=\"#FFB08A\"/>\n<g class=\"el-mk-eyesb\"><circle cx=\"62\" cy=\"88\" r=\"14\" fill=\"#fff\"/><circle cx=\"98\" cy=\"88\" r=\"14\" fill=\"#fff\"/>\n<g class=\"el-mk-dart\"><circle cx=\"69\" cy=\"89\" r=\"6.500\" fill=\"#1B2540\"/><circle cx=\"91\" cy=\"89\" r=\"6.500\" fill=\"#1B2540\"/></g></g>\n<ellipse cx=\"82\" cy=\"120\" rx=\"6\" ry=\"8\" fill=\"#FF5C7A\"/>\n<path d=\"M69 111 Q80 119 91 111\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"/>\n<circle class=\"el-mk-a1\" cx=\"40\" cy=\"130\" r=\"9\" fill=\"#FF7A3D\"/><circle class=\"el-mk-a2\" cx=\"120\" cy=\"130\" r=\"9\" fill=\"#FF7A3D\"/>\n<rect x=\"44\" y=\"130\" width=\"72\" height=\"36\" rx=\"6\" fill=\"#1B2540\"/><circle cx=\"80\" cy=\"148\" r=\"6\" fill=\"#4263EB\"/>\n<rect x=\"38\" y=\"164\" width=\"84\" height=\"5\" rx=\"2.500\" fill=\"#5B6785\"/></g></svg>",biru:"<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Biru\"><g class=\"el-mk-bd\">\n<line x1=\"80\" y1=\"60\" x2=\"80\" y2=\"36\" stroke=\"#1B2540\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<circle class=\"el-mk-gl\" cx=\"80\" cy=\"26\" r=\"14\" fill=\"#FFD166\"/><circle class=\"el-mk-bu\" cx=\"80\" cy=\"26\" r=\"8\" fill=\"#FFD166\"/>\n<rect x=\"28\" y=\"58\" width=\"104\" height=\"92\" rx=\"40\" fill=\"#4263EB\"/>\n<circle cx=\"24\" cy=\"110\" r=\"9\" fill=\"#4263EB\"/><circle class=\"el-mk-arm\" cx=\"136\" cy=\"110\" r=\"9\" fill=\"#4263EB\"/>\n<circle cx=\"42\" cy=\"122\" r=\"7\" fill=\"#FF7A3D\"/><circle cx=\"122\" cy=\"124\" r=\"6\" fill=\"#FF7A3D\"/>\n<circle cx=\"60\" cy=\"96\" r=\"17\" fill=\"#fff\"/><circle cx=\"104\" cy=\"100\" r=\"10\" fill=\"#fff\"/>\n<g class=\"el-mk-look\"><circle cx=\"62\" cy=\"97\" r=\"8\" fill=\"#1B2540\"/><circle cx=\"104\" cy=\"101\" r=\"5\" fill=\"#1B2540\"/></g>\n<ellipse cx=\"82\" cy=\"128\" rx=\"11\" ry=\"9\" fill=\"#1B2540\"/><rect x=\"77\" y=\"119\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#fff\"/>\n<rect x=\"46\" y=\"148\" width=\"20\" height=\"10\" rx=\"5\" fill=\"#1B2540\"/><rect x=\"94\" y=\"148\" width=\"20\" height=\"10\" rx=\"5\" fill=\"#1B2540\"/></g></svg>",kopi:"<svg viewBox=\"0 0 160 172\" role=\"img\" aria-label=\"Kopi\"><g class=\"el-mk-bd\">\n<path d=\"M34 150 L34 86 Q34 40 80 40 Q126 40 126 86 L126 150 Q113 140 103 150 Q92 160 80 150 Q68 140 57 150 Q46 160 34 150 Z\" fill=\"#1B2540\"/>\n<circle cx=\"46\" cy=\"102\" r=\"7\" fill=\"#FF7A3D\"/><circle cx=\"114\" cy=\"102\" r=\"7\" fill=\"#FF7A3D\"/>\n<circle cx=\"62\" cy=\"84\" r=\"13\" fill=\"#fff\"/><circle cx=\"98\" cy=\"84\" r=\"13\" fill=\"#fff\"/>\n<circle cx=\"63\" cy=\"86\" r=\"5.500\" fill=\"#1B2540\"/><circle cx=\"99\" cy=\"86\" r=\"5.500\" fill=\"#1B2540\"/>\n<rect class=\"el-mk-lid\" x=\"48\" y=\"70\" width=\"28\" height=\"14\" fill=\"#1B2540\"/><rect class=\"el-mk-lid\" x=\"84\" y=\"70\" width=\"28\" height=\"14\" fill=\"#1B2540\"/>\n<ellipse class=\"el-mk-yw\" cx=\"80\" cy=\"112\" rx=\"6\" ry=\"4\" fill=\"#FF7A3D\"/>\n<g class=\"el-mk-mug\"><rect x=\"112\" y=\"108\" width=\"26\" height=\"26\" rx=\"6\" fill=\"#FF7A3D\"/><path d=\"M138 115 q11 0 11 8 q0 8 -11 8\" stroke=\"#FF7A3D\" stroke-width=\"4\" fill=\"none\"/>\n<g class=\"el-mk-stm\" fill=\"none\" stroke=\"#B7C2E6\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M120 100 q-4 -6 0 -12\"/><path d=\"M130 100 q-4 -6 0 -12\"/></g>\n<circle cx=\"110\" cy=\"124\" r=\"8\" fill=\"#3A4A78\"/></g>\n<circle cx=\"32\" cy=\"124\" r=\"8\" fill=\"#3A4A78\"/></g></svg>"};
var Q={oyen:["Bug lagi? Santai.", "Ctrl+S dulu!", "Kode jalan, dunia aman."],biru:["Ide muncul!", "Ini fitur, bukan bug.", "Beep boop, siap presentasi."],kopi:["Kopi dulu, baru deploy.", "Zzz... sudah giliran saya?", "Semangat, tinggal sedikit!"]};
var idx={};
function say(w,t){var b=w.querySelector('.el-mk-bub');b.textContent=t;w.classList.remove('el-mk-hop');void w.offsetWidth;w.classList.add('el-mk-hop','el-mk-on');clearTimeout(w._t);w._t=setTimeout(function(){w.classList.remove('el-mk-on','el-mk-hop')},2300)}
function next(w){var k=w.getAttribute('data-el-mk'),q=Q[k],i=(idx[k]||0)%q.length;idx[k]=i+1;say(w,q[i])}
$('[data-el-mk]').forEach(function(w){var k=w.getAttribute('data-el-mk');w.innerHTML='<div class="el-mk-bub"></div>'+SVG[k];w.addEventListener('click',function(){next(w)})});
var auto=document.querySelector('[data-el-mk-auto]');
if(auto&&!still){var ms=$('[data-el-mk]',auto),n=0;setInterval(function(){next(ms[n%ms.length]);n++},2600)}
})();
