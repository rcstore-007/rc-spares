/* RC store front-end. Used by the home/shop page (body data-page="home") and by each part page (data-page="part"). */
(function(){
  document.documentElement.classList.add('js');
  function data(id,fallback){var el=document.getElementById(id);if(!el)return fallback;try{return JSON.parse(el.textContent);}catch(e){return fallback;}}
  var S=data('store-settings',{});
  var P=data('products',[]);
  var PAGE=document.body.getAttribute('data-page')||'home';
  var ROOT=document.body.getAttribute('data-root')||'';
  var CUR=S.currency||'₹';
  var DAYS=S.delivery||'15–21';
  var CIMG=S.categoryImages||{};
  var CBAN=S.categoryBanners||{};
  var CATDESC={'Motors & ESCs':'Brushed and brushless motors, speed controllers and combos.','Tyres & Wheels':'Crawler tyres, beadlock wheels, inserts, hexes and wheel weights.',
    'Shocks':'Oil-filled shocks, springs and shock oil.','Batteries & Chargers':'LiPo packs, balance chargers and leads.','Gears & Drivetrain':'Pinions, spur gears, driveshafts, diffs and axles.',
    'Servos':'Metal-gear steering servos, horns and savers.','Lights':'Light bars, headlights, spotlights and controllers.','Winch':'Scale winches, lines, hooks and controllers.',
    'Radios & Receivers':'Transmitters, receivers and antennas.','Tools & Accessories':'Hex drivers, stands, scale accessories and care products.',
    'RTR Cars':'Complete ready-to-run cars: crawlers, trail trucks and bashers.'};

  var CATS=['RTR Cars','Motors & ESCs','Tyres & Wheels','Shocks','Batteries & Chargers','Gears & Drivetrain','Servos','Lights','Winch','Radios & Receivers','Tools & Accessories'];
  var CARS=data('car-models',[]);
  var SCALES=['1:64','1:43','1:30','1:24','1:18','1:16','1:14','1:12','1:10','1:8','1:7','1:5'];
  var CC={'Motors & ESCs':['#f2d8cf','#b8442f'],'Tyres & Wheels':['#d6e2ec','#3d6a8c'],'Shocks':['#d5e4da','#2e5e4e'],'Batteries & Chargers':['#f6e6bf','#9a6a08'],'Gears & Drivetrain':['#e6dbec','#6b4a7a'],'Servos':['#d2e8ea','#1f6f78'],'Lights':['#f8dcc8','#c4561b'],'Winch':['#e9e0c6','#6b5a2e'],'Axles & Chassis':['#dfe3e8','#4a5563'],'Radios & Receivers':['#f3dde6','#a23b62'],'Tools & Accessories':['#e4e8d5','#55692c'],'RC Cars':['#dce7ee','#24485e'],'RTR Cars':['#dce7ee','#24485e']};
  var SC=['#b8442f','#c4561b','#9a6a08','#2e5e4e','#1f6f78','#3d6a8c','#6b4a7a','#2a2420'];
  P.forEach(function(p){
    if(CATS.indexOf(p.category)<0)CATS.push(p.category);
    (p.scale||[]).forEach(function(s){if(SCALES.indexOf(s)<0)SCALES.push(s);});
  });
  SCALES.sort(function(a,b){return +a.split(':')[1]-+b.split(':')[1];});

  function cv(cat){var c=CC[cat]||['#e7dcc5','#2a2420'];return '--tbg:'+c[0]+';--tfg:'+c[1];}
  function money(n){return CUR+Number(n||0).toLocaleString('en-IN');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function $(id){return document.getElementById(id);}
  function art(cat){
    var g={
      'Motors & ESCs':'<rect x="45" y="45" width="90" height="60" rx="12"/><line x1="135" y1="75" x2="165" y2="75"/><line x1="65" y1="45" x2="65" y2="105"/><line x1="85" y1="45" x2="85" y2="105"/>',
      'Tyres & Wheels':'<circle cx="100" cy="75" r="52"/><circle cx="100" cy="75" r="40" stroke-dasharray="5 7"/><circle cx="100" cy="75" r="20"/><circle cx="100" cy="75" r="4"/>',
      'Shocks':'<rect x="86" y="14" width="28" height="48" rx="6"/><path d="M100 62 l16 8 -32 9 32 9 -32 9 32 9 -16 8"/><line x1="100" y1="114" x2="100" y2="136"/>',
      'Batteries & Chargers':'<rect x="38" y="42" width="120" height="66" rx="10"/><path d="M106 54 l-16 22 h20 l-16 22"/><line x1="158" y1="62" x2="170" y2="62"/><line x1="158" y1="88" x2="170" y2="88"/>',
      'Gears & Drivetrain':'<circle cx="82" cy="80" r="40"/><circle cx="82" cy="80" r="46" stroke-dasharray="6 6" stroke-width="8"/><circle cx="82" cy="80" r="9"/><circle cx="146" cy="52" r="18"/><circle cx="146" cy="52" r="22" stroke-dasharray="5 5" stroke-width="6"/>',
      'Servos':'<rect x="48" y="52" width="104" height="58" rx="8"/><circle cx="78" cy="52" r="12"/><line x1="78" y1="52" x2="128" y2="26"/><line x1="36" y1="72" x2="48" y2="72"/><line x1="152" y1="72" x2="164" y2="72"/>',
      'Lights':'<rect x="30" y="62" width="140" height="32" rx="10"/><circle cx="58" cy="78" r="8"/><circle cx="86" cy="78" r="8"/><circle cx="114" cy="78" r="8"/><circle cx="142" cy="78" r="8"/><path d="M58 52 v-14 M86 52 v-14 M114 52 v-14 M142 52 v-14"/>',
      'Winch':'<rect x="40" y="50" width="80" height="50" rx="10"/><line x1="55" y1="50" x2="55" y2="100"/><line x1="105" y1="50" x2="105" y2="100"/><path d="M120 75 h30 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -20 0"/>',
      'Axles & Chassis':'<line x1="30" y1="75" x2="170" y2="75"/><circle cx="100" cy="75" r="20"/><rect x="16" y="45" width="16" height="60" rx="5"/><rect x="168" y="45" width="16" height="60" rx="5"/><line x1="100" y1="95" x2="100" y2="130"/>',
      'Radios & Receivers':'<path d="M72 125 L86 62 H128 L140 125 Z"/><circle cx="64" cy="72" r="22"/><line x1="124" y1="62" x2="150" y2="18"/><circle cx="108" cy="84" r="6"/>',
      'Tools & Accessories':'<rect x="28" y="60" width="72" height="30" rx="10"/><line x1="100" y1="75" x2="172" y2="75"/><path d="M42 60 v30 M57 60 v30 M72 60 v30"/>',
      'RC Cars':'<path d="M35 95 h130 l-8 -22 -30 -6 -12 -20 h-40 l-14 20 -20 6 z"/><circle cx="65" cy="102" r="15"/><circle cx="138" cy="102" r="15"/>',
      'RTR Cars':'<path d="M35 95 h130 l-8 -22 -30 -6 -12 -20 h-40 l-14 20 -20 6 z"/><circle cx="65" cy="102" r="15"/><circle cx="138" cy="102" r="15"/>'
    };
    return '<svg viewBox="0 0 200 150" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(g[cat]||g['Gears & Drivetrain'])+'</svg>';
  }
  // cards show small copies (thumbs/…webp, made by the build); if one isn't there yet the full photo loads instead
  function th(src){return ROOT+'thumbs/'+esc(String(src).replace(/\.[a-z0-9]+$/i,''))+'.c.webp';}
  function timg(src,attrs){return '<img src="'+th(src)+'" data-full="'+ROOT+esc(src)+'" onerror="if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}" '+attrs+'>';}
  function picHTML(p){ return (p.images&&p.images.length)?timg(p.images[0],'alt="'+esc(p.name)+'" loading="lazy" decoding="async"'):art(p.category); }
  function partURL(p){ return ROOT+'parts/'+p.slug+'.html'; }
  // "All scales" only when a part really fits every scale; up to 3 scales listed; more shown as a range
  function scaleLabel(p){var s=SCALES.slice().sort(function(a,b){return +b.split(':')[1]-+a.split(':')[1];}).filter(function(x){return (p.scale||[]).indexOf(x)>=0;});if(!s.length)return '';
    if(s.length===SCALES.length)return 'All scales';return s.length<=3?s.join(', '):s[0]+' to '+s[s.length-1];}
  var GOALS={'Motors & ESCs':'More speed','Tyres & Wheels':'More grip','Shocks':'Smoother landings','Batteries & Chargers':'Longer runs',
    'Gears & Drivetrain':'Tougher drivetrain','Servos':'Sharper steering','Lights':'Light up the trail','Winch':'Get unstuck',
    'Radios & Receivers':'Better control','Tools & Accessories':'Keep it running','RTR Cars':'Ready to run'};
  function byId(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i];return null;}
  /* Variations (colour, size, CC…): each option may have its own price and photo */
  function opts(p){return p&&p.variants&&p.variants.options&&p.variants.options.length?p.variants.options:null;}
  function oPrice(p,o){return o&&o.price?o.price:p.price;}
  function oImg(p,o){return o&&o.img!=null&&p.images&&p.images[o.img]?p.images[o.img]:((p.images&&p.images[0])||'');}
  function keyOf(p,o){return o?p.id+'::'+o.name:p.id;}
  function priceRange(p){var o=opts(p);if(!o)return [p.price,p.price];var a=o.map(function(x){return oPrice(p,x);});return [Math.min.apply(null,a),Math.max.apply(null,a)];}

  /* ---------- Cart (shared by all pages, kept in this browser) ---------- */
  var cart={};
  try{cart=JSON.parse(localStorage.getItem('rc-cart2')||'{}')||{};}catch(e){cart={};}
  function save(){try{localStorage.setItem('rc-cart2',JSON.stringify(cart));}catch(e){}}
  // On the home page we know every product: refresh prices, drop removed parts
  if(PAGE==='home'){Object.keys(cart).forEach(function(k){
    var bits=k.split('::'),p=byId(bits[0]),o=null;
    if(p&&bits.length>1){o=(opts(p)||[]).filter(function(x){return x.name===bits.slice(1).join('::');})[0];if(!o)p=null;}
    if(!p)delete cart[k];else{cart[k].price=oPrice(p,o);cart[k].name=p.name;cart[k].img=oImg(p,o);}
  });save();}
  function snap(p,o){return{q:0,id:p.id,name:p.name,opt:o?p.variants.label+': '+o.name:'',price:oPrice(p,o),category:p.category,img:oImg(p,o),slug:p.slug};}
  function qty(k){return cart[k]?cart[k].q:0;}
  function add(p,btn,o){
    if(!p)return;
    var k=keyOf(p,o);
    if(!cart[k])cart[k]=snap(p,o);
    cart[k].q=Math.min(cart[k].q+1,99);save();renderCart();
    toast(p,o);
    var cb=$('openCart');cb.classList.remove('bump');void cb.offsetWidth;cb.classList.add('bump');
  }
  /* Small "Added" message at the bottom of the screen */
  var toastT=null;
  function toast(p,o){
    var t=$('toast');
    if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}
    var q=qty(keyOf(p,o));
    t.innerHTML='<span class="tick" aria-hidden="true">✓</span><span class="tt"><b>Added to cart</b><small>'+esc(p.name)+(o?' ('+esc(o.name)+')':'')+' · '+q+(q===1?' piece':' pieces')+' in your cart</small></span><button type="button" data-viewcart>View cart</button>';
    t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show');},3200);
  }
  /* Show how many of each part are already in the cart */
  function syncAdds(){
    document.querySelectorAll('[data-addw]').forEach(function(w){w.innerHTML=addInner(w.getAttribute('data-addw'));});
    document.querySelectorAll('[data-add]').forEach(function(b){
      var q=qty(b.getAttribute('data-add'));
      b.classList.toggle('in',q>0);
      b.innerHTML=q?'<span aria-hidden="true">✓</span> '+q+' in cart':(b.classList.contains('full')?'Add to cart':'Add');
      b.setAttribute('aria-label',q?q+' in cart. Add one more':'Add to cart');
    });
    var pa=$('pAdd'),pc=$('pInCart');
    if(pa&&PAGE==='part'&&P[0]){initPartWa();
      var k=keyOf(P[0],selOpt),q=qty(k);
      // once it's in the cart, the button turns into  −  n in cart  +  so the amount can go down as well as up
      pa.textContent='Add to cart';pa.hidden=!!q;
      pc.hidden=!q;
      if(q)pc.innerHTML='<div class="stepper pstep"><button type="button" data-dec="'+esc(k)+'" aria-label="One less">−</button><span><span aria-hidden="true">✓</span> '+q+' in cart'+(selOpt?' ('+esc(selOpt.name)+')':'')+'</span><button type="button" data-inc="'+esc(k)+'" aria-label="One more">+</button></div>'+
        '<p class="pview"><button type="button" data-viewcart>View cart →</button></p>';
    }
    var da=$('dAdd');
    if(da&&cur){var q2=qty(cur.id);da.textContent=q2?'✓ '+q2+' in cart · add one more':'Add to cart';}
  }
  function lines(){return Object.keys(cart).map(function(k){return{key:k,id:(cart[k]&&cart[k].id)||k.split('::')[0],c:cart[k]};}).filter(function(l){return l.c&&l.c.q>0;});}
  function waNum(){return (S.whatsapp||'').replace(/\D/g,'');}
  function msg(){
    var t=0,o=['Hi '+S.name+', I would like to order:',''];
    var base='';try{base=new URL(ROOT||'./',location.href).href;}catch(e){}
    lines().forEach(function(l,i){var s=l.c.price*l.c.q,p=byId(l.id);t+=s;o.push((i+1)+'. '+l.c.name+(l.c.opt?' ('+l.c.opt+')':'')+' ['+l.id+'] x '+l.c.q+' = '+money(s));
      if(p&&p.slug&&base&&/^https?:/.test(base))o.push('   '+base+'parts/'+p.slug+'.html');});
    var car=($('cartCar')&&$('cartCar').value.trim())||'';
    o.push('','Total: '+money(t));if(car)o.push('Car: '+car);o.push('','Please confirm availability and shipping.');
    return o.join('\n');
  }
  function setWa(btn,hint,text,okMsg,emptyMsg,isEmpty){
    var num=waNum();hint.className='note';
    if(isEmpty){btn.setAttribute('aria-disabled','true');btn.href='#';hint.textContent=emptyMsg;}
    else if(!num){btn.setAttribute('aria-disabled','true');btn.href='#';hint.className='note warn';hint.textContent='The store WhatsApp number is not set yet, so ordering is switched off for now.';}
    else{btn.removeAttribute('aria-disabled');btn.href='https://wa.me/'+num+'?text='+encodeURIComponent(text);btn.target='_blank';btn.rel='noopener';hint.textContent=okMsg;}
  }
  // "Which car are these parts for?" in the cart: remembered on this device, sent with the order
  function initCarFor(){
    var el=$('cartCar');if(!el)return;
    $('cartCarList').innerHTML=CARS.map(function(c){return '<option value="'+esc(c.name.replace(/\s*\(all versions\)$/,''))+'">';}).join('');
    try{el.value=localStorage.getItem('rc-car-for')||'';}catch(e){}
    el.addEventListener('input',function(){try{localStorage.setItem('rc-car-for',el.value);}catch(e){}renderCart();});
  }
  function renderCart(){
    var L=lines(),t=0,c=0;L.forEach(function(l){t+=l.c.price*l.c.q;c+=l.c.q;});
    $('count').textContent=c;$('nItems').textContent=c;if($('nItemsW'))$('nItemsW').textContent=c===1?'item':'items';$('total').textContent=money(t);
    $('mbar').classList.toggle('show',c>0);
    $('mbarL').textContent=c+(c===1?' item · ':' items · ')+money(t);
    $('items').innerHTML=L.length?L.map(function(l){
      var th=l.c.img?'<img src="'+ROOT+esc(l.c.img)+'" alt="">':art(l.c.category);
      return '<div class="it"><div class="th" style="'+cv(l.c.category)+'">'+th+'</div><div><div class="t">'+esc(l.c.name)+'</div>'+(l.c.opt?'<div class="s vo-s">'+esc(l.c.opt)+'</div>':'')+'<div class="s">'+money(l.c.price)+' each</div>'+
        '<div class="qty"><button data-dec="'+esc(l.key)+'" aria-label="One less">−</button><span>'+l.c.q+'</span><button data-inc="'+esc(l.key)+'" aria-label="One more">+</button></div></div>'+
        '<div class="r"><span class="lt">'+money(l.c.price*l.c.q)+'</span><button class="rm" data-rm="'+esc(l.key)+'">Remove</button></div></div>';
    }).join(''):'<div class="empty" style="margin-top:14px">Your cart is empty, like a branch waiting for spring.<br><a class="more" href="'+ROOT+'index.html#shop" data-close>Browse parts →</a></div>';
    setWa($('waBtn'),$('waHint'),msg(),'Opens WhatsApp with your order typed in. Just press send.','Add at least one part to send an order.',!L.length);
    syncAdds();
  }

  /* ---------- Request a part (form on home page) ---------- */
  function renderReq(){
    if(!$('rqPart'))return;
    var part=$('rqPart').value.trim(),car=$('rqCar').value.trim();
    var o=['Hi '+S.name+', can you source a part for me?','','Part: '+(part||'-'),'Car and scale: '+(car||'-')];
    setWa($('rqBtn'),$('rqHint'),o.join('\n'),'','Type the part you need to continue.',!part);
  }

  /* ---------- Overlays ---------- */
  var drawer=$('drawer'),scrim=$('scrim'),dlg=$('dlg'),cur=null;
  function openCart(){if($('cartCar')&&!$('cartCar').value&&typeof state!=='undefined'&&state.car){$('cartCar').value=state.car.replace(/\s*\(all versions\)$/,'');}if(dlg)dlg.classList.remove('open');drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');scrim.classList.add('open');$('closeCart').focus();}
  function closeAll(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');if(dlg)dlg.classList.remove('open');scrim.classList.remove('open');}

  /* ---------- Home + shop ---------- */
  var state={cat:'All',scale:'All',brand:'All',q:'',sort:'pop',car:'',size:'',vis:null},wantReq=false;
  // phones: swipe through all of a part's photos right on the card
  var TOUCH=window.matchMedia&&matchMedia('(hover:none)').matches;
  function swipeHTML(im){
    if(!TOUCH)return '';
    // photos after the second load only once the customer starts swiping
    return '<span class="swipe">'+im.map(function(src,i){return i<2?timg(src,'alt="" loading="lazy" decoding="async" draggable="false"'):
      '<img data-src="'+th(src)+'" data-full="'+ROOT+esc(src)+'" onerror="if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}" alt="" decoding="async" draggable="false">';}).join('')+'</span>'+
      '<span class="sdots">'+im.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>';}).join('')+'</span>';
  }
  document.addEventListener('scroll',function(e){
    var sw=e.target;if(!sw.classList||!sw.classList.contains('swipe'))return;
    if(!sw.dataset.all){sw.dataset.all=1;[].forEach.call(sw.querySelectorAll('img[data-src]'),function(m){m.src=m.dataset.src;m.removeAttribute('data-src');});}
    var i=Math.round(sw.scrollLeft/sw.clientWidth),d=sw.parentNode.querySelectorAll('.sdots i');
    for(var k=0;k<d.length;k++)d[k].className=k===i?'on':'';
  },true);
  // Add-to-cart on a shop card: a full-width button, or − [n in cart] + once it's in the cart
  function addInner(id){
    var q=qty(id);
    if(!q)return '<button class="add full" data-add="'+id+'">Add to cart</button>';
    return '<div class="stepper"><button type="button" data-dec="'+id+'" aria-label="One less">−</button><span><span aria-hidden="true">✓</span> '+q+' in cart</span><button type="button" data-inc="'+id+'" aria-label="One more">+</button></div>';
  }
  function card(p){
    var q=qty(p.id),o=opts(p),r=priceRange(p),im=p.images||[];
    var price='<span class="price">'+(o&&r[0]!==r[1]?'<small>From </small>':'')+money(o?r[0]:p.price)+'</span>';
    var btn=o?'<a class="add full" href="'+partURL(p)+'">Choose '+esc((p.variants.label||'option').toLowerCase())+'</a>':
      '<div class="addw" data-addw="'+p.id+'">'+addInner(p.id)+'</div>';
    return '<article class="card"><a class="pic'+(im.length?' photo':'')+(im.length>1?' two':'')+'" style="'+cv(p.category)+'" href="'+partURL(p)+'" aria-label="'+esc(p.name)+'">'+picHTML(p)+
      (im.length>1?(TOUCH?'':timg(im[1],'class="alt" alt="" loading="lazy" decoding="async"'))+swipeHTML(im):'')+'<span class="scale">'+esc(scaleLabel(p))+'</span></a>'+
      '<div class="cbody"><div class="cbrand">'+esc(p.brand)+(p.kind?'<span class="ckind">'+(p.brand?' · ':'')+esc(p.kind)+'</span>':'')+'</div><a class="cname" href="'+partURL(p)+'">'+esc(p.name)+'</a>'+
      '<div class="cfits">'+(p.fits?'Fits: '+esc(p.fits):'')+'</div>'+
      '<div class="cfoot">'+price+'</div>'+btn+'</div></article>';
  }
  function toTop(){try{var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'});}catch(_){window.scrollTo(0,0);}}
  function catIcon(c,attr,on){
    return '<button type="button" class="cat'+(on?' on':'')+'" '+attr+'="'+esc(c)+'"><span class="ci">'+(c==='All'?'<b>All</b>':(CIMG[c]?timg(CIMG[c],'alt="" loading="lazy" decoding="async"'):art(c)))+'</span><span class="cn">'+(c==='All'?'All parts':esc(c))+'</span>'+(GOALS[c]?'<em class="goal">'+GOALS[c]+'</em>':'')+'</button>';
  }
  function renderHome(){
    if($('partCount'))$('partCount').textContent=P.length+(P.length===1?' part':' parts');
    $('tiles').innerHTML=CATS.map(function(c){return catIcon(c,'data-go-cat');}).join('');
    if($('scaleCards'))$('scaleCards').innerHTML=SCALES.map(function(s,i){
      var n=P.filter(function(p){return (p.scale||[]).indexOf(s)>=0;}).length;
      return '<button class="scale-card" style="--sc:'+SC[i%SC.length]+'" data-go-scale="'+s+'"><b>'+s+'</b><span>'+(n?n+(n===1?' part':' parts'):'Scale')+'</span></button>';
    }).join('');
    var top=P.slice().sort(function(a,b){return (b.pop||0)-(a.pop||0)||String(b.added||'').localeCompare(String(a.added||''));}).slice(0,4);
    if($('popularBlock')){$('popularBlock').hidden=!top.length;$('featured').innerHTML=top.map(card).join('');}
  }
  // "Find parts for my car": parts made for the car, then universal parts of the same scale
  function carScale(){for(var i=0;i<CARS.length;i++)if(CARS[i].name===state.car)return CARS[i].scale;return '';}
  function carInfo(n){for(var i=0;i<CARS.length;i++)if(CARS[i].name===n)return CARS[i];return {};}
  function madeFor(p){
    if(!state.car)return false;
    var m=p.models||[],me=carInfo(state.car);
    if(m.indexOf(state.car)>=0)return true;
    if(me.parent&&m.indexOf(me.parent)>=0)return true;              // "all versions" parts fit each version
    return m.some(function(x){return carInfo(x).parent===state.car;});  // version parts show under "all versions"
  }
  function carOK(p){
    if(!state.car)return true;
    return madeFor(p)||(p.scale||[]).indexOf(carScale())>=0;   // the car's own parts, then anything in its scale
  }
  function setCar(n){state.car=n||'';state.custom=false;state.scale=state.car?(carScale()||'All'):'All';}
  function carOptions(sel,blank){
    var groups={};CARS.forEach(function(c){(groups[c.scale]=groups[c.scale]||[]).push(c);});
    var o='<option value="">'+blank+'</option><option value="__custom"'+(state.custom?' selected':'')+'>Any car / custom build</option>';
    Object.keys(groups).sort(function(a,b){return parseFloat(b.split(':')[1])-parseFloat(a.split(':')[1]);}).forEach(function(s){o+='<optgroup label="'+s+' scale">'+groups[s].map(function(c){return '<option value="'+esc(c.name)+'"'+(state.car===c.name?' selected':'')+'>'+esc(c.name)+'</option>';}).join('')+'</optgroup>';});
    sel.innerHTML=o;
    cpSync(sel);
  }


  // ---- Side-scrolling rows ("Goes well with" groups, home page problems): swipe on phones, arrows on computers
  function hscroll(){
    [].forEach.call(document.querySelectorAll('.gw-list,.fixgrid.fix4'),function(row){
      if(row._hs)return;row._hs=1;
      var w=document.createElement('div');w.className='hsw';row.parentNode.insertBefore(w,row);w.appendChild(row);
      var mk=function(dir){var b=document.createElement('button');b.type='button';b.className='hsb '+(dir<0?'prev':'next');
        b.setAttribute('aria-label',dir<0?'Scroll back':'Scroll forward');
        b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="'+(dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
        b.addEventListener('click',function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;row.scrollBy({left:dir*Math.max(240,row.clientWidth*.8),behavior:rm?'auto':'smooth'});});
        w.appendChild(b);return b;};
      var pv=mk(-1),nx=mk(1);
      var upd=function(){var max=row.scrollWidth-row.clientWidth-2;pv.hidden=row.scrollLeft<=2;nx.hidden=row.scrollLeft>=max;w.classList.toggle('fits',max<=0);};
      row.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
    });
  }
  // ---- Car picker: our own sheet in place of the phone's dropdown.
  // The real <select> stays in the page as the source of truth (and as the fallback);
  // choosing a car in the sheet sets the select and fires its normal 'change' event.
  var cpSheet=null,cpSel=null,cpPushed=false,cpLast=null,cpAfter=null;
  function cpScaleOf(name){for(var i=0;i<CARS.length;i++){if(CARS[i].name===name)return CARS[i].scale||'';}return '';}
  function cpSync(sel){
    var b=sel&&sel._cpBtn;if(!b)return;
    b.hidden=sel.hidden;
    var op=sel.options[sel.selectedIndex]||sel.options[0];
    var v=sel.value,t=op?op.text:'';
    var sc=sel._cp&&sel._cp.car&&v&&v!=='__custom'?cpScaleOf(v):'';
    b.querySelector('.cpv').textContent=sel._cp&&sel._cp.short?sel._cp.short(v,t):t;
    b.querySelector('.cpv').classList.toggle('ph',!!(sel._cp&&sel._cp.car&&!v));
    var tg=b.querySelector('.cpt');tg.textContent=sc;tg.hidden=!sc;
  }
  function cpEnhance(sel,o){
    if(!sel||sel._cpBtn)return;
    sel._cp=o||{};
    var b=document.createElement('button');b.type='button';b.className='cpick';b.id=sel.id+'Btn';
    b.setAttribute('aria-haspopup','dialog');
    b.innerHTML='<span class="cpv"></span><span class="cpt" hidden></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    sel.parentNode.insertBefore(b,sel.nextSibling);
    sel.classList.add('cpnative');sel.setAttribute('tabindex','-1');sel.setAttribute('aria-hidden','true');
    var lb=document.querySelector('label[for="'+sel.id+'"]');if(lb){lb.setAttribute('for',b.id);lb.id=lb.id||sel.id+'Lbl';b.setAttribute('aria-labelledby',lb.id+' '+b.id);}
    sel._cpBtn=b;
    b.addEventListener('click',function(){cpOpen(sel);});
    sel.addEventListener('change',function(){cpSync(sel);});
    try{new MutationObserver(function(){cpSync(sel);}).observe(sel,{childList:true,subtree:true});}catch(_){}
    cpSync(sel);
  }
  function cpSyncAll(){[].forEach.call(document.querySelectorAll('select.cpnative'),cpSync);}
  function cpBuild(){
    cpSheet=document.createElement('div');cpSheet.className='cpwrap';cpSheet.hidden=true;
    cpSheet.innerHTML='<div class="cpback" data-cpclose></div><div class="cpsheet" role="dialog" aria-modal="true" aria-labelledby="cpTitle"><div class="cpgrab" aria-hidden="true"></div><div class="cphead"><h2 id="cpTitle">Choose your car</h2><button type="button" class="cpclr" data-cpclear hidden>Remove filter</button><button type="button" class="cpx" data-cpclose aria-label="Close">'+
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
      '<label class="cpsearch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">Search cars</span><input id="cpQ" type="search" placeholder="Type your car, e.g. SCX24" autocomplete="off" enterkeyhint="search"></label>'+
      '<div class="cplist" id="cpList" role="listbox" aria-label="Cars"></div></div>';
    document.body.appendChild(cpSheet);
    cpSheet.addEventListener('click',function(e){
      if(e.target.closest('[data-cpclose]')){cpClose();return;}
      if(e.target.closest('[data-cpclear]')){cpPick(cpSel.options[0]?cpSel.options[0].value:'');return;}
      var r=e.target.closest('[data-cpv]');if(r)cpPick(r.getAttribute('data-cpv'));
    });
    $('cpQ').addEventListener('input',cpRender);
    cpSheet.addEventListener('keydown',function(e){
      if(e.key==='Escape'){e.preventDefault();cpClose();return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        var rows=[].slice.call(cpSheet.querySelectorAll('.cprow'));if(!rows.length)return;
        var i=rows.indexOf(document.activeElement);
        i=e.key==='ArrowDown'?Math.min(rows.length-1,i+1):(i<=0?-1:i-1);
        e.preventDefault();(i<0?$('cpQ'):rows[i]).focus();
      }
      if(e.key==='Tab'){var f=[].slice.call(cpSheet.querySelectorAll('button,input')).filter(function(x){return x.offsetParent!==null;});
        if(!f.length)return;var a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
    });
    window.addEventListener('popstate',function(){if(cpSheet&&!cpSheet.hidden){cpPushed=false;cpClose(true);}if(cpAfter){var f=cpAfter;cpAfter=null;f();}});
  }
  function cpRender(){
    var q=($('cpQ').value||'').toLowerCase().replace(/\s+/g,' ').trim(),cur=cpSel.value,h='',n=0,car=cpSel._cp.car;
    var row=function(v,name,sc,sub){var on=v===cur;n++;
      return '<button type="button" class="cprow'+(on?' on':'')+'" role="option" aria-selected="'+on+'" data-cpv="'+esc(v)+'"><span class="cpn">'+esc(name)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+(sc?'<span class="cpt">'+esc(sc)+'</span>':'')+'<svg class="cpok" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>';};
    if(!car){
      [].slice.call(cpSel.options).forEach(function(o){if(o.hidden||o.disabled)return;if(q&&o.text.toLowerCase().indexOf(q)<0)return;h+=row(o.value,o.text,'');});
      if(q&&!n)h='<div class="cpnone"><b>Nothing matches “'+esc($('cpQ').value)+'”.</b></div>';
      $('cpList').innerHTML=h;return;
    }
    if(!q){
      if(cur)h+=row('','No car selected','', 'Show parts for every car');
      h+=row('__custom','Any car / custom build','','Pick a scale instead');
    }
    [].slice.call(cpSel.querySelectorAll('optgroup option')).forEach(function(o){
      var sc=cpScaleOf(o.value),hay=(o.text+' '+sc+' '+sc.replace(':','/')).toLowerCase();
      if(q&&q.split(' ').some(function(w){return hay.indexOf(w)<0&&hay.replace(/[\s\-]/g,'').indexOf(w.replace(/[\s\-]/g,''))<0;}))return;
      h+=row(o.value,o.text,sc);
    });
    if(q&&!n)h='<div class="cpnone"><b>No car matches “'+esc($('cpQ').value)+'”.</b><span>Choose <button type="button" class="cplink" data-cpv="__custom">Any car / custom build</button> and pick a scale, or send us a part request.</span></div>';
    $('cpList').innerHTML=h;
  }
  function cpOpen(sel){
    if(!cpSheet)cpBuild();
    cpSel=sel;cpLast=sel._cpBtn;$('cpQ').value='';
    var c=sel._cp,lb=document.querySelector('label[for="'+sel._cpBtn.id+'"]');
    $('cpTitle').textContent=c.title||(lb?lb.textContent.trim():'Choose');
    cpSheet.querySelector('.cpsearch').hidden=!c.search;
    var clr=cpSheet.querySelector('.cpclr'),def=sel.options[0]?sel.options[0].value:'';
    clr.hidden=sel.value===def;clr.textContent=c.clear||'Remove filter';
    $('cpQ').placeholder=c.ph||'Search';
    cpSheet.querySelector('.cpsheet').classList.toggle('cpshort',!c.search);
    cpRender();
    cpSheet.hidden=false;document.documentElement.classList.add('cplock');
    requestAnimationFrame(function(){cpSheet.classList.add('open');});
    try{history.pushState({cp:1},'');cpPushed=true;}catch(_){cpPushed=false;}
    var on=cpSheet.querySelector('.cprow.on');
    if(on)on.scrollIntoView({block:'center'});
    var big=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
    var first=cpSheet.querySelector('.cprow');
    (c.search?(big?$('cpQ'):(on||$('cpQ'))):(on||first||cpSheet.querySelector('.cpx'))).focus({preventScroll:true});
  }
  function cpClose(fromPop){
    if(!cpSheet||cpSheet.hidden)return;
    cpSheet.classList.remove('open');document.documentElement.classList.remove('cplock');
    var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function(){cpSheet.hidden=true;},rm?0:220);
    if(cpPushed&&!fromPop){cpPushed=false;try{history.back();}catch(_){}}
    if(cpLast)cpLast.focus({preventScroll:true});
  }
  function cpPick(v){
    var sel=cpSel;
    var go=function(){if(sel.value!==v){sel.value=v;cpSync(sel);sel.dispatchEvent(new Event('change',{bubbles:true}));}};
    if(cpPushed){cpAfter=go;setTimeout(function(){if(cpAfter===go){cpAfter=null;go();}},450);}
    cpClose();
    if(!cpAfter)go();
  }
  // "Custom build / not in list": no car filter, pick a scale instead, with a short hint under the car bar
  function pickCustom(){state.car='';state.custom=true;state.scale='All';}
  function customHint(){
    var bar=document.querySelector('.carbar');if(!bar)return;
    var h=$('customHint');
    if(!h){h=document.createElement('p');h.id='customHint';h.className='customhint';bar.parentNode.insertBefore(h,bar.nextSibling);}
    h.hidden=!state.custom;
    if(state.custom){var n=waNum();h.innerHTML='Running a custom build or a car we don\'t list? Choose your <b>scale</b> in the filters above to see every part that fits it'+(n?', or <a href="https://wa.me/'+n+'?text='+encodeURIComponent('Hi, I have a custom / unlisted RC car. Can you help me find parts? (photo attached)')+'" target="_blank" rel="noopener">send us a photo on WhatsApp</a> and we\'ll match the parts for you.':'.');}
  }
  function sizeOK(p){
    if(!state.size)return true;
    var k=state.size.split('|');return ((p.sizes||{})[k[0]]||[]).indexOf(k[1])>=0;
  }
  function match(p,ignore){
    if(!carOK(p))return false;
    if(ignore!=='size'&&!sizeOK(p))return false;
    if(ignore!=='cat'&&state.cat!=='All'&&p.category!==state.cat)return false;
    if(ignore!=='scale'&&!state.car&&state.scale!=='All'&&(p.scale||[]).indexOf(state.scale)<0)return false;
    if(state.brand!=='All'&&p.brand!==state.brand)return false;
    var q=state.q.trim().toLowerCase();
    if(q){var h=(p.name+' '+p.brand+' '+p.fits+' '+(p.models||[]).join(' ')+' '+(p.kind||'')+' '+p.category+' '+(p.scale||[]).join(' ')+' '+p.id).toLowerCase();if(!q.split(/\s+/).every(function(w){return h.indexOf(w)>=0;}))return false;}
    return true;
  }
  /* ---------- nothing found: say so, then suggest close matches from other categories ---------- */
  function qWords(){return state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);}
  function hay(p){return (p.name+' '+p.brand+' '+(p.fits||'')+' '+(p.models||[]).join(' ')+' '+(p.kind||'')+' '+p.category).toLowerCase();}
  function qHit(p,words,loose){
    if(!words.length)return true;
    var h=hay(p),st=function(w){return w.length>3?w.replace(/(es|s)$/,''):w;};
    var n=words.filter(function(w){return h.indexOf(st(w))>=0;}).length;
    return loose?n>0:n===words.length;
  }
  /* ---------- search with a photo: a small picture model runs in the browser and compares the photo with every part photo ---------- */
  var VIS={busy:false,sess:null,idx:null};
  function loadScript(src){return new Promise(function(ok,bad){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){bad(new Error('load'));};document.head.appendChild(s);});}
  function visReady(){
    if(VIS.sess&&VIS.idx)return Promise.resolve();
    var base=ROOT+'visual/';
    var idx=fetch(base+'index.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('index');return r.json();}).then(function(d){
      var n=d.dim,items=d.items,vec=new Float32Array(items.length*n);
      items.forEach(function(it,k){var b=atob(it[2]),s=0,o=k*n,i,v;for(i=0;i<n;i++){v=b.charCodeAt(i);if(v>127)v-=256;vec[o+i]=v;s+=v*v;}s=Math.sqrt(s)||1;for(i=0;i<n;i++)vec[o+i]/=s;});
      VIS.idx={n:n,ids:items.map(function(it){return it[0];}),vec:vec};});
    var run=(window.ort?Promise.resolve():loadScript(base+'ort.wasm.min.js')).then(function(){
      ort.env.wasm.wasmPaths=new URL(base,location.href).href;ort.env.wasm.numThreads=1;
      return ort.InferenceSession.create(base+'model.onnx',{executionProviders:['wasm']});}).then(function(s){VIS.sess=s;});
    return Promise.all([idx,run]);
  }
  function photoTensor(img){
    var S=224,c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,S,S);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
    var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=S/Math.max(w,h);
    // shrink big phone photos in steps so the small version stays sharp, like the shop's own photos
    var src=img,cw=w,ch=h;
    while(Math.max(cw,ch)/2>=S){var t=document.createElement('canvas');cw=Math.round(cw/2);ch=Math.round(ch/2);t.width=cw;t.height=ch;var tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(src,0,0,cw,ch);src=t;}
    x.drawImage(src,(S-w*k)/2,(S-h*k)/2,w*k,h*k);
    var d=x.getImageData(0,0,S,S).data,a=new Float32Array(3*S*S),M=[0.485,0.456,0.406],D=[0.229,0.224,0.225],i,ch2;
    for(i=0;i<S*S;i++)for(ch2=0;ch2<3;ch2++)a[ch2*S*S+i]=(d[i*4+ch2]/255-M[ch2])/D[ch2];
    return {t:new ort.Tensor('float32',a,[1,3,S,S]),thumb:c.toDataURL('image/jpeg',.8)};
  }
  function visSearch(file){
    if(!file||VIS.busy)return;VIS.busy=true;
    var cam=$('qCam');if(cam)cam.classList.add('busy');
    if(location.hash!=='#shop'&&PAGE==='home')location.hash='shop';
    $('countLine').textContent='Looking at your photo… (the first search loads the picture tool, about 4 MB)';
    $('grid').innerHTML='<div class="empty visload"><span class="spin" aria-hidden="true"></span>Finding parts that look like your photo…</div>';
    var url=URL.createObjectURL(file),img=new Image();
    var loaded=new Promise(function(ok,bad){img.onload=ok;img.onerror=function(){bad(new Error('image'));};});img.src=url;
    Promise.all([visReady(),loaded]).then(function(){
      var pt=photoTensor(img),feeds={};feeds[VIS.sess.inputNames[0]]=pt.t;
      return VIS.sess.run(feeds).then(function(out){
        var q=out[VIS.sess.outputNames[0]].data,n=VIS.idx.n,s=0,i;for(i=0;i<n;i++)s+=q[i]*q[i];s=Math.sqrt(s)||1;
        var best={},V=VIS.idx.vec;
        VIS.idx.ids.forEach(function(id,k){var d=0,o=k*n;for(i=0;i<n;i++)d+=V[o+i]*q[i];d/=s;if(!(id in best)||d>best[id])best[id]=d;});
        var ranked=Object.keys(best).sort(function(a,b){return best[b]-best[a];});
        var top=best[ranked[0]]||0;
        state.vis=ranked.filter(function(id,k){return k<8||(best[id]>=top-0.25&&best[id]>0.2);}).slice(0,36);
        state.visPic=pt.thumb;state.q='';var qi=$('q');if(qi)qi.value='';
        refresh();var c=$('countLine');if(c){c.scrollIntoView({block:'start'});window.scrollBy(0,-90);}
      });
    }).catch(function(e){
      try{console.warn('photo search',e);}catch(x){}
      $('countLine').textContent='';
      $('grid').innerHTML='<div class="empty nores"><b>Photo search could not start'+(e&&e.message==='image'?': that file isn\'t a photo we can read':'')+'.</b> Check your internet and try again, or send the photo to us on WhatsApp and we\'ll find the part.</div>';
    }).then(function(){VIS.busy=false;if(cam)cam.classList.remove('busy');URL.revokeObjectURL(url);});
  }
  /* part pages: the part's name stays at the top of the screen once its title has scrolled away */
  (function(){
    var bar=document.getElementById('pSticky'),top=document.querySelector('.ptop');
    if(!bar||!top||!('IntersectionObserver' in window))return;
    var nav=document.querySelector('.nav');var place=function(){if(nav)bar.style.top=nav.getBoundingClientRect().height+'px';};place();window.addEventListener('resize',place);
    new IntersectionObserver(function(es){
      var gone=!es[0].isIntersecting&&es[0].boundingClientRect.top<0;
      if(gone){var pp=document.getElementById('pPrice'),ps=document.getElementById('psPrice');if(pp&&ps)ps.innerHTML=pp.innerHTML;}
      bar.classList.toggle('on',gone);
    },{rootMargin:'-64px 0px 0px 0px'}).observe(top);
  })();
  /* searching inside a category: matches from the other categories, grouped, below the category's own results */
  function otherCats(){
    if(state.cat==='All'||!state.q.trim())return '';
    var o=P.filter(function(p){return p.category!==state.cat&&match(p,'cat');});
    if(!o.length)return '';
    var groups={};o.sort(function(a,b){return (b.pop||0)-(a.pop||0);}).forEach(function(p){(groups[p.category]=groups[p.category]||[]).push(p);});
    var order=Object.keys(groups).sort(function(a,b){return groups[b].length-groups[a].length;});
    var out='<div class="othercats"><h3 class="didmean">In other categories <small>('+o.length+')</small></h3>';
    order.forEach(function(c){var g=groups[c];
      out+='<div class="altgrp"><div class="althead"><span>'+esc(c)+' <small>('+g.length+')</small></span><button type="button" class="altall" data-altcat="'+esc(c)+'">See all →</button></div><div class="grid altgrid">'+g.slice(0,4).map(card).join('')+'</div></div>';});
    return out+'</div>';
  }
  function noResults(){
    var w=qWords(),what=[];
    if(state.q.trim())what.push('“'+esc(state.q.trim())+'”');
    var where=[];if(state.cat!=='All')where.push(esc(state.cat));if(state.car)where.push('for '+esc(state.car));else if(state.scale!=='All')where.push('at '+esc(state.scale)+' scale');
    var head='<div class="empty nores"><b>No results'+(what.length?' for '+what[0]:'')+(where.length?' in '+where.join(' ')+'</b>':'</b>')+'.';
    // widen step by step: other categories, then any car/scale, then any word of the search
    var tiers=[
      function(p){return carOK(p)&&(state.car||state.scale==='All'||(p.scale||[]).indexOf(state.scale)>=0)&&qHit(p,w,false);},
      function(p){return (state.cat==='All'||p.category===state.cat)&&qHit(p,w,false);},
      function(p){return qHit(p,w,false);},
      function(p){return w.length&&qHit(p,w,true);}
    ],alt=[];
    // gather the closest matches first, then widen until there are enough to choose from
    var seen={};for(var i=0;i<tiers.length&&alt.length<12;i++)P.filter(tiers[i]).forEach(function(p){if(!seen[p.id]){seen[p.id]=1;p._tier=i;alt.push(p);}});
    if(!alt.length)return head+' We can source parts on request, so <a href="index.html#request" data-go-request>tell us what you need →</a></div>';
    alt.sort(function(a,b){return a._tier-b._tier||(b.pop||0)-(a.pop||0);});
    var groups={};alt.forEach(function(p){(groups[p.category]=groups[p.category]||[]).push(p);});
    var order=Object.keys(groups).sort(function(a,b){return groups[a][0]._tier-groups[b][0]._tier||groups[b].length-groups[a].length;});
    var out=head+' Here are close matches from other categories and cars.</div><h3 class="didmean">Is this what you meant?</h3>';
    order.forEach(function(c){
      var g=groups[c];
      out+='<div class="altgrp"><div class="althead"><span>'+esc(c)+' <small>('+g.length+')</small></span><button type="button" class="altall" data-altcat="'+esc(c)+'">See all →</button></div><div class="grid altgrid">'+g.slice(0,4).map(card).join('')+'</div></div>';
    });
    return out;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-altcat]');if(!b)return;
    state.cat=b.getAttribute('data-altcat');state.car='';state.custom=false;state.scale='All';refresh();
    var c=$('countLine');if(c){c.scrollIntoView({block:'start'});window.scrollBy(0,-100);}
  });
  function renderFilters(){
    customHint();
    if($('shopCats'))$('shopCats').innerHTML=['All'].concat(CATS).map(function(c){return catIcon(c,'data-cat',state.cat===c);}).join('');
    $('catSel').innerHTML=['All'].concat(CATS).map(function(c){
      var n=P.filter(function(p){return match(p,'cat')&&(c==='All'||p.category===c);}).length;
      return '<option value="'+esc(c)+'"'+(state.cat===c?' selected':'')+'>'+(c==='All'?'All categories':esc(c))+'</option>';
    }).join('');
    var SC=SCALES.slice();if(state.scale!=='All'&&SC.indexOf(state.scale)<0)SC.push(state.scale);
    $('scaleSel').innerHTML=['All'].concat(SC).map(function(s){
      var n=P.filter(function(p){return match(p,'scale')&&(s==='All'||(p.scale||[]).indexOf(s)>=0);}).length;
      return '<option value="'+s+'"'+(state.scale===s?' selected':'')+'>'+(s==='All'?'All scales':s+' scale')+'</option>';
    }).join('');
    var b=['All'];P.forEach(function(p){if(p.brand&&b.indexOf(p.brand)<0)b.push(p.brand);});
    b=[b[0]].concat(b.slice(1).sort());
    if($('carSel'))carOptions($('carSel'),'Select your car');
    if($('carSel'))cpEnhance($('carSel'),{car:1,search:1,clear:'Remove car',title:'Choose your car',ph:'Type your car, e.g. SCX24'});
    cpEnhance($('catSel'),{title:'Category',short:function(v,t){return v==='All'?'Category':t;}});
    cpEnhance($('scaleSel'),{title:'Scale',short:function(v,t){return v==='All'?'Scale':t.replace(/ scale$/,'');}});
    if($('sortSel'))cpEnhance($('sortSel'),{title:'Sort by',clear:'Reset',short:function(v,t){return {pop:'Sort',lo:'Price ↑',hi:'Price ↓',az:'A–Z'}[v]||t;}});
    if($('brandSel'))cpEnhance($('brandSel'),{title:'Brand',search:1,ph:'Search brands'});
    if($('sizeSel'))cpEnhance($('sizeSel'),{title:'Size'});
    cpSyncAll();
    if($('carClear'))$('carClear').hidden=!(state.car||state.custom);
    if($('carTiles')){
      var top=CARS.filter(function(c){return !c.parent;});
      $('carTiles').innerHTML=top.map(function(c){
        var on=state.car===c.name||carInfo(state.car).parent===c.name;
        return '<button type="button" class="ctile'+(on?' on':'')+'" data-car="'+esc(c.name)+'">'+(c.photo?'<img src="'+ROOT+esc(c.photo)+'" alt="" loading="lazy">':'<span class="cnoimg"></span>')+
          '<span>'+esc(c.name.replace(/\s*\(.*$/,''))+'</span></button>';}).join('');
    }
    if($('sizeSel')){
      var sz={};P.forEach(function(p){if(!match(p,'size'))return;var s=p.sizes||{};Object.keys(s).forEach(function(k){s[k].forEach(function(v){(sz[k]=sz[k]||{})[v]=1;});});});
      var num=function(a,b){var x=parseFloat(a),y=parseFloat(b);return (isNaN(x)||isNaN(y))?String(a).localeCompare(b):x-y;},o='<option value="">Any size / type</option>',any=false;
      ['Wheel size','Shock length','Wheel hex','Battery cells','Plug'].forEach(function(k){if(!sz[k])return;any=true;
        o+='<optgroup label="'+k+'">'+Object.keys(sz[k]).sort(num).map(function(v){var key=k+'|'+v;return '<option value="'+esc(key)+'"'+(state.size===key?' selected':'')+'>'+esc(k==='Wheel hex'?v+' hex':k==='Battery cells'?v+' battery':k==='Plug'?v+' plug':v)+'</option>';}).join('')+'</optgroup>';});
      if(state.size&&!any)state.size='';
      $('sizeSel').innerHTML=o;$('sizeSel').hidden=!any&&!state.size;
    }
    if($('brandSel'))$('brandSel').innerHTML=b.map(function(x){return '<option value="'+esc(x)+'"'+(x===state.brand?' selected':'')+'>'+(x==='All'?'All brands':esc(x))+'</option>';}).join('');
  }
  /* ---------- search suggestions under the box, like Google ---------- */
  function hideSug(){var b=$('qSug');if(b&&!b.contains(document.activeElement))b.hidden=true;}
  function suggest(){hideSug();return;   // suggestions dropdown switched off: results update in the grid as you type

    var q=$('q');if(!q)return;
    var raw=q.value.trim().toLowerCase(),box=$('qSug');
    if(!box){box=document.createElement('div');box.id='qSug';box.className='qsug';box.setAttribute('role','listbox');q.parentNode.appendChild(box);
      box.addEventListener('keydown',function(e){var it=[].slice.call(box.querySelectorAll('a')),i=it.indexOf(document.activeElement);
        if(e.key==='ArrowDown'&&i<it.length-1){e.preventDefault();it[i+1].focus();}
        else if(e.key==='ArrowUp'){e.preventDefault();if(i>0)it[i-1].focus();else q.focus();}
        else if(e.key==='Escape'){box.hidden=true;q.focus();}});
      box.addEventListener('focusout',function(){setTimeout(function(){if(!box.contains(document.activeElement)&&document.activeElement!==q)box.hidden=true;},120);});}
    if(raw.length<2){box.hidden=true;return;}
    var w=raw.split(/\s+/).filter(Boolean),stem=function(x){return x.length>3?x.replace(/(es|s)$/,''):x;};
    var hits=P.map(function(p){
      var n=p.name.toLowerCase(),hay=(p.name+' '+p.brand+' '+(p.fits||'')+' '+p.category+' '+(p.models||[]).join(' ')).toLowerCase(),sc=0,ok=true;
      w.forEach(function(x){var k=stem(x);if(hay.indexOf(k)<0){ok=false;return;}sc+=n.indexOf(k)===0?5:(new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(n)?4:(n.indexOf(k)>=0?2:1));});
      if(ok&&state.cat!=='All'&&p.category===state.cat)sc+=20;   // the chosen category's parts come first
      return ok?[sc+(p.pop||0)/1000,p]:null;}).filter(Boolean).sort(function(a,b){return b[0]-a[0];});
    var cats=CATS.filter(function(c){var l=c.toLowerCase();return w.every(function(x){return l.indexOf(stem(x))>=0;});});
    var mark=function(t){var s=esc(t),lt=t.toLowerCase();w.forEach(function(x){var k=lt.indexOf(x)>=0?x:stem(x);if(k.length<2)return;s=s.replace(new RegExp('('+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<b>$1</b>');});return s;};
    var h=cats.slice(0,2).map(function(c){return '<a href="#shop" class="qs-cat" data-qcat="'+esc(c)+'" role="option"><span class="qs-ic">⌕</span><span class="qs-n"><span class="qs-t">All <b>'+esc(c)+'</b></span><small>Category</small></span></a>';}).join('');
    h+=hits.slice(0,6).map(function(x){var p=x[1],im=p.images&&p.images[0];
      return '<a href="'+partURL(p)+'" role="option">'+(im?'<img src="'+ROOT+esc(im)+'" alt="" loading="lazy">':'<span class="qs-ic">⌕</span>')+
        '<span class="qs-n"><span class="qs-t">'+mark(p.name)+'</span><small>'+esc(p.category)+' · '+money(priceRange(p)[0])+'</small></span></a>';}).join('');
    if(hits.length>6)h+='<a href="#shop" class="qs-all" data-qall role="option">See all '+hits.length+' results for “'+esc(q.value.trim())+'”</a>';
    if(!h)h='<div class="qs-none">No parts match “'+esc(q.value.trim())+'”. <a href="index.html#request" data-go-request>Ask us to find it →</a></div>';
    box.innerHTML=h;box.hidden=false;
    box.style.top=(q.offsetTop+q.offsetHeight+6)+'px';box.style.left=q.offsetLeft+'px';box.style.width=Math.max(q.offsetWidth,300)+'px';box.style.right='auto';
    box.querySelectorAll('[data-qcat]').forEach(function(a){a.addEventListener('mousedown',function(e){e.preventDefault();});a.addEventListener('click',function(e){e.preventDefault();state.cat=a.getAttribute('data-qcat');state.q='';q.value='';box.hidden=true;refresh();});});
    var all=box.querySelector('[data-qall]');if(all){all.addEventListener('mousedown',function(e){e.preventDefault();});all.addEventListener('click',function(e){e.preventDefault();box.hidden=true;q.blur();var g=$('countLine');if(g)g.scrollIntoView({block:'start'});window.scrollBy(0,-90);});}
  }
  /* cards go in 24 at a time; more are added just before you scroll to them, so long lists stay smooth */
  var gridIO=null,gridTok=0;
  function fillGrid(list,tail,fix){
    var g=$('grid'),tok=++gridTok,i=0;
    if(gridIO)gridIO.disconnect();
    function more(first){
      if(tok!==gridTok)return;
      var chunk=list.slice(i,i+(first?24:36));i+=chunk.length;
      var old=g.querySelector('.gsent');if(old)old.remove();
      var html=chunk.map(card).join('');if(first&&fix)html=fix(html);
      if(first)g.innerHTML=html;else g.insertAdjacentHTML('beforeend',html);
      if(i<list.length){g.insertAdjacentHTML('beforeend','<div class="gsent" aria-hidden="true"></div>');if(gridIO)gridIO.observe(g.querySelector('.gsent'));else more(false);}
      else g.insertAdjacentHTML('beforeend',tail);
      setTimeout(reveal,0);
    }
    if('IntersectionObserver' in window)gridIO=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;}))more(false);},{rootMargin:'1200px 0px'});
    more(true);
  }
  // [what counts as the main part of each category, words that make it an extra instead]
  var CORE={
    'Servos':[/\bservos?\b/,/horn|saver|mount|bracket|\bu?bec\b|tester|arm\b|extension|cable|wire|plate|holder/],
    'Motors & ESCs':[/\bmotors?\b|\besc\b|speed controller|combo|brushless (control )?system|brushless kit/,/fan|heat ?sink|mount|holder|bracket|program|card|pinion|cable|wire|capacitor/],
    'Tyres & Wheels':[/tyres?|tires?|wheels?|beadlock|rims?/,/\bnuts?\b|hex|\bweights?\b|socket|wrench|glue|gluer|cover|bag|mount|holder|insert(?!s? and)/],
    'Shocks':[/shocks?|dampers?|absorbers?/,/shock (absorber )?oil|springs? only|bracket|gasket|tool|pliers|stand|towers?|mount|cap\b|seal/],
    'Batteries & Chargers':[/lipo|batter(y|ies)|mah\b|charger/,/bag|strap|cable|plug|connector|checker|alarm|tester|power supply/],
    'Gears & Drivetrain':[/gear|diff|axle|drive ?shaft|cvd|dogbone|transmission|pinion|spur|portal/,/oil|grease|bumper|skid|plate|tool|bearing set only/],
    'Lights':[/lights?|led|lamp|light ?bar|spotlight|headlight/,/regulator|cable|wire|harness|switch|sound and light controller/],
    'Winch':[/\bwinch(es)?\b/,/controller|\bline\b|rope|hook|cable|mount|shackle/],
    'Radios & Receivers':[/transmitter|radio|receiver|remote/,/gyro|antenna|tube|case|bag|cable|battery|stand/],
    'Tools & Accessories':[/tool|hex|wrench|allen|screwdriver|socket|pliers|puller|remover|tray|gauge|analy[sz]er|gluer|\bglue\b|grease|gear oil|lubricant|repair stand|maintenance stand|jack repair stand|bits?\b|handle/,/luggage|bag|net\b|strap|fuel can|wooden box|antenna|tow hook|hook|scale jack|bottle jack|simulation jack|accessor(y|ies) kit|sound/]
  };
  function isCoreFor(p){var cr=CORE[p.category];if(!cr)return true;var n=p.name.toLowerCase();return cr[0].test(n)&&!(cr[1]&&cr[1].test(n));}
  function starsFirst(l){
    var st=l.filter(function(p){return p.star;});if(!st.length)return l;
    var pr=function(p){return priceRange(p)[0]||0;};
    st.sort(function(a,b){return pr(a)-pr(b)||((b.pop||0)-(a.pop||0));});
    var m=Math.floor((st.length-1)/2),mid=st[m];
    var lower=st.slice(0,m).reverse(),higher=st.slice(m+1);   // nearest to the median price first, on each side
    var ordered=[mid].concat(lower,higher);
    return ordered.concat(l.filter(function(p){return !p.star;}));
  }
  function renderGrid(){
    var f={pop:function(a,b){return(b.pop||0)-(a.pop||0);},lo:function(a,b){return priceRange(a)[0]-priceRange(b)[0];},hi:function(a,b){return priceRange(b)[1]-priceRange(a)[1];},az:function(a,b){return a.name.localeCompare(b.name);},new:function(a,b){return String(b.added||'').localeCompare(String(a.added||''));}}[state.sort];
    var l=state.vis?state.vis.map(byId).filter(function(p){return p&&match(p);}):P.filter(function(p){return match(p);}).sort(f);
    // in a category, the main parts come first (servos in Servos, tyres and wheels in Tyres & Wheels…), extras like horns, mounts and fans after
    // (also on "All parts": each part is judged by the rules of its own category)
    if(!state.vis&&state.sort==='pop'&&!state.q.trim()){
      l=l.filter(isCoreFor).concat(l.filter(function(p){return !isCoreFor(p);}));
    }
    // favourites (★ in the admin) come first in their category: the median-priced one, then the cheaper ones, then the dearer ones
    if(!state.vis&&state.cat!=='All'&&state.sort==='pop'&&!state.q.trim())l=starsFirst(l);
    // searching: parts whose own name has the words come first, category-only matches last
    var qw=state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if(qw.length){
      var stem=function(w){return w.replace(/(es|s)$/,'');};
      var score=function(p){var n=p.name.toLowerCase(),b=(p.brand+' '+p.fits).toLowerCase(),sc=0;
        qw.forEach(function(w){var k=stem(w);sc+=n.indexOf(k)>=0?3:(b.indexOf(k)>=0?1:0);});return sc;};
      l=l.map(function(p,i){return [score(p),i,p];}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1];}).map(function(x){return x[2];});
    }
    var bits=[];if(state.car)bits.push(state.car);if(state.cat!=='All')bits.push(state.cat);if(state.scale!=='All')bits.push(state.scale+' scale');
    var mine=[],uni=[],other=[];
    if(state.car){l.forEach(function(p){if(madeFor(p))mine.push(p);else if(p.models&&p.models.length)other.push(p);else uni.push(p);});l=mine.concat(uni,other);}
    if(state.car){if(mine.length)bits.push(mine.length+' made for this car');if(uni.length)bits.push(uni.length+' universal '+carScale()+(uni.length===1?' part':' parts'));if(other.length)bits.push(other.length+' for other '+carScale()+' cars');}
    $('countLine').textContent=bits.length?bits.join(' · '):'All parts';
    if(state.vis){$('countLine').innerHTML='<span class="visq"><img src="'+state.visPic+'" alt="Your photo">Parts that look like your photo'+(bits.length?' · '+esc(bits.join(' · ')):'')+'</span>';}
    if($('shopTitle'))$('shopTitle').textContent=state.car?state.car.replace(/\s*\(all versions\)$/,'')+(state.cat!=='All'?' · '+state.cat:''):(state.cat!=='All'?state.cat:'All parts');
    $('clearF').hidden=!(state.cat!=='All'||state.scale!=='All'||state.brand!=='All'||state.q||state.car||state.size||state.vis);
    var oc=state.vis?'':otherCats();
    var rc=oc+'<div class="reqcard"><h3>Need a part that isn\'t here?</h3><p>We source parts on request for any brand and scale. Tell us what you need and we\'ll quote before you pay.</p><a href="'+ROOT+'index.html#request">Request a part</a></div>';
    setTimeout(reveal,0);
    if(state.car&&l.length){
      var dv='<div class="cardiv"><b>Universal '+carScale()+' parts</b><span>These suit most '+carScale()+' models. Check the size and mounting, or send us a photo of your car on WhatsApp.</span></div>';
      var dv2='<div class="cardiv"><b>Other '+carScale()+' parts</b><span>Made for other '+carScale()+' cars. Check they fit yours before ordering, or ask us on WhatsApp.</span></div>';
      // one grid: this car's parts first, then universal, then other cars of the scale
      fillGrid(mine.concat(uni,other),rc,function(h){return h.replace(/^<div class="cardiv">/,'<div class="cardiv first">');});
      return;
    }
    if(state.vis&&!l.length){$('grid').innerHTML='<div class="empty nores"><b>No close matches for your photo'+(bits.length?' with these filters':'')+'.</b> Try a clearer photo of just the part, or send it to us on WhatsApp and we\'ll find it.</div>'+rc;return;}
    if(l.length){fillGrid(l,rc);return;}
    $('grid').innerHTML=(P.length?(oc?'<div class="empty nores"><b>No results in '+esc(state.cat)+'.</b> Showing “'+esc(state.q.trim())+'” from other categories.</div>'+rc:noResults()):'<div class="empty">New parts are being added. We can source parts on request, so tell us what you need.</div>')+rc;
  }
  // banner at the top of the shop for the chosen category: the owner's photo, or photos of the category's own parts
  function renderBanner(){
    var el=$('catBan');if(!el)return;
    var c=state.cat,on=false;   // banners switched off: the category name shows as the shop title instead
    el.hidden=!on;document.body.classList.toggle('has-catban',!!on);
    if(!on){el.innerHTML='';el.className='catban';return;}
    var t='<h2>'+esc(c)+'</h2>';
    if(CBAN[c]){el.className='catban photo';el.innerHTML='<img src="'+ROOT+esc(CBAN[c])+'" alt="" fetchpriority="high">'+t;return;}
    // no banner photo yet: the category's most popular part, on the panel colour
    var top=P.filter(function(p){return p.category===c&&p.images&&p.images.length;}).sort(function(a,b){return (b.pop||0)-(a.pop||0)||String(b.added||'').localeCompare(String(a.added||''));})[0];
    var src=top?top.images[0]:CIMG[c];
    el.className='catban set';
    el.innerHTML=t+(src?'<img src="'+ROOT+esc(src)+'" alt="" onerror="this.remove()">':'');
  }
  function refresh(){renderFilters();renderGrid();renderBanner();}
  function openP(id){
    var p=byId(id);if(!p)return;cur=p;
    var dp=$('dPic');dp.setAttribute('style',cv(p.category));dp.className='dpic'+(p.images&&p.images.length?' photo':'');dp.innerHTML=picHTML(p);
    $('dBrand').textContent=(p.brand?p.brand+' · ':'')+p.category;
    $('dTitle').textContent=p.name;
    $('dPrice').textContent=money(p.price);
    $('dDesc').textContent=p.desc||'';
    var r='<tr><td>Scale</td><td>'+esc((p.scale||[]).join(', '))+'</td></tr>'+(p.fits?'<tr><td>Fits</td><td>'+esc(p.fits)+'</td></tr>':'');
    Object.keys(p.specs||{}).forEach(function(k){r+='<tr><td>'+esc(k)+'</td><td>'+esc(p.specs[k])+'</td></tr>';});
    r+='<tr><td>Shipping</td><td>Usually ships within '+DAYS+' days</td></tr>';
    $('dSpecs').innerHTML=r;
    $('dMore').href=partURL(p);
    syncAdds();
    dlg.classList.add('open');scrim.classList.add('open');$('closeDlg').focus();
  }
  function route(){
    var h=(location.hash||'#home').slice(1);
    if(h==='request')wantReq=true;
    var shop=(h==='shop'||h==='cart');
    $('view-home').hidden=shop;$('view-shop').hidden=!shop;
    document.querySelectorAll('[data-nav]').forEach(function(a){
      var on=a.getAttribute('data-nav')===h||(h==='cart'&&a.getAttribute('data-nav')==='shop')||(!shop&&h!=='faq'&&a.getAttribute('data-nav')==='home');
      if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    closeAll();
    if(wantReq&&!shop){wantReq=false;$('rqForm').scrollIntoView({block:'center'});setTimeout(function(){$('rqPart').focus();},50);}
    else if(h==='faq'||h==='about'||h==='stages'||h==='fix'){var f=$(h);if(f)f.scrollIntoView();}
    else window.scrollTo(0,0);
    if(h==='cart')openCart();
  }
  function goShop(){refresh();if(location.hash==='#shop')route();else location.hash='shop';}

  /* ---------- Part page ---------- */
  var selOpt=null;
  function showPhoto(src){
    var main=$('gMain');if(!main||!src)return;
    if(main.getAttribute('src')!==src){main.classList.add('swap');setTimeout(function(){main.src=src;main.classList.remove('swap');applyTint(main,main.parentNode,93,89);},140);}
    document.querySelectorAll('[data-thumb]').forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-thumb')===src));});
  }
  function initPart(){
    var p=P[0];if(!p)return;
    var o=opts(p);selOpt=o?o[0]:null;
    document.querySelectorAll('[data-thumb]').forEach(function(t){
      t.addEventListener('click',function(){showPhoto(t.getAttribute('data-thumb'));});
    });
    document.querySelectorAll('[data-vi]').forEach(function(t){
      t.addEventListener('click',function(){
        selOpt=o[+t.getAttribute('data-vi')];
        document.querySelectorAll('[data-vi]').forEach(function(x){x.setAttribute('aria-pressed',String(x===t));});
        $('pVarName').textContent=selOpt.name;
        $('pPrice').textContent=money(oPrice(p,selOpt));
        if(selOpt.img!=null)showPhoto(ROOT+oImg(p,selOpt));
        syncAdds();
      });
    });
    var b=$('pAdd');if(b)b.addEventListener('click',function(){add(p,b,selOpt);});
    var gm=$('gMain');
    if(gm&&p.images&&p.images.length){
      gm.style.cursor='zoom-in';gm.setAttribute('title','Tap to open and zoom');
      var swiped=false;
      gm.addEventListener('click',function(){if(swiped)return;var all=p.images.map(function(i){return ROOT+i;});lightbox(all,all.indexOf(gm.getAttribute('src')));});
      // Swipe left/right on the photo (phones) to see the next or previous photo
      if(p.images.length>1){
        var sx=null,sy=null,box=gm.parentNode;
        box.addEventListener('touchstart',function(e){if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;swiped=false;}},{passive:true});
        box.addEventListener('touchend',function(e){
          if(sx===null)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;
          if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){
            swiped=true;setTimeout(function(){swiped=false;},400);
            var all=p.images.map(function(i){return ROOT+i;}),i=all.indexOf(gm.getAttribute('src'));
            showPhoto(all[(i+(dx<0?1:-1)+all.length)%all.length]);
          }
        },{passive:true});
      }
    }
    initPartWa();
  }
  function initPartWa(){
    var p=P[0],now=$('pNow');
    if(now&&p){
      var q=Math.max(1,qty(keyOf(p,selOpt))),pr=oPrice(p,selOpt);
      var text='Hi '+S.name+', I would like to order:\n\n1. '+p.name+(selOpt?' ('+p.variants.label+': '+selOpt.name+')':'')+' ['+p.id+'] x '+q+' = '+money(pr*q)+'\n\nPlease confirm availability and shipping.';
      setWa(now,$('pHint'),text,'','',false);
      if(waNum())$('pHint').textContent='';
    }
  }

  /* ---------- Gentle motion: fade things in as they scroll into view, settle the header ---------- */
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
  },{rootMargin:'0px 0px -6% 0px',threshold:.08}):null;
  function reveal(){
    if(!io){return;}
    var n=0;
    document.querySelectorAll('.cat,.fixc,.card,.step,.stg,.source,.qs details,.head,.promise,.faq-side,.strip,.pinfo>*,.gallery').forEach(function(el){
      if(el.classList.contains('rv'))return;
      el.classList.add('rv');
      var r=el.getBoundingClientRect();
      if(r.top<innerHeight&&r.bottom>0){el.style.transitionDelay=Math.min(n++,8)*40+'ms';}
      io.observe(el);
    });
  }
  var lastS=false;
  var trail=document.querySelector('.hero.photo .hbg img'),rmo=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onScroll(){if(trail&&!rmo&&window.scrollY<900)trail.parentNode.parentNode.style.setProperty('--drift',Math.round(window.scrollY*0.25));var s=window.scrollY>8;if(s!==lastS){document.body.classList.toggle('scrolled',s);lastS=s;}}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* ---------- "Shop" in the menu opens the shop with the search box ready for typing ---------- */
  // jump past the page title and category circles straight to the search box and filters
  function focusSearch(){var q=$('q');if(!q)return;setTimeout(function(){
    var bar=$('filterBar')||q,nav=document.querySelector('.nav,header');
    var y=bar.getBoundingClientRect().top+window.scrollY-((nav?nav.offsetHeight:0)+8);
    window.scrollTo(0,Math.max(0,y));
    try{q.focus({preventScroll:true});}catch(e){q.focus();}
  },80);}
  document.querySelectorAll('[data-shopsearch]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(PAGE==='home'){e.preventDefault();if(location.hash!=='#shop'){location.hash='shop';}else{window.scrollTo(0,0);}focusSearch();}
      else{try{sessionStorage.setItem('rc-focus','1');}catch(x){}}
    });
  });

  /* ---------- Soft backgrounds picked from each photo's own colour ----------
     Looks at a tiny copy of the photo, finds its main colour (ignoring white/black backgrounds)
     and sets a very light tint of it behind the photo, so product shots blend into their tile. */
  var TINTS={};try{TINTS=JSON.parse(sessionStorage.getItem('rc-tints')||'{}');}catch(e){}
  var tcv=document.createElement('canvas');tcv.width=tcv.height=36;var tcx=null;try{tcx=tcv.getContext('2d',{willReadFrequently:true});}catch(e){}
  function hueOf(img){
    var key=img.currentSrc||img.src;if(key in TINTS)return TINTS[key];
    var res=null;
    try{
      tcx.clearRect(0,0,36,36);tcx.drawImage(img,0,0,36,36);var d=tcx.getImageData(0,0,36,36).data,x=0,y=0,w=0,lsum=0,n=0;
      for(var i=0;i<d.length;i+=4){
        var r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,c=mx-mn;
        if(d[i+3]<128)continue;n++;lsum+=l;
        if(c<0.12||l>0.93||l<0.08)continue;
        var h=mx===r?((g-b)/c)%6:mx===g?(b-r)/c+2:(r-g)/c+4;h*=Math.PI/3;
        var wt=c*c;x+=Math.cos(h)*wt;y+=Math.sin(h)*wt;w+=wt;
      }
      if(w>n*0.004){var hue=Math.round((Math.atan2(y,x)*180/Math.PI+360)%360),str=Math.min(1,Math.sqrt(x*x+y*y)/w);res=[hue,Math.round(str*100)];}
      else res=[0,0];
    }catch(e){res=null;}
    if(res){TINTS[key]=res;try{sessionStorage.setItem('rc-tints',JSON.stringify(TINTS));}catch(e){}}
    return res;
  }
  function applyTint(img,el,light,light2){
    if(!tcx||!el)return;
    function go(){var t=hueOf(img);if(!t)return;var neutral=t[1]<15,h=neutral?38:t[0],s=neutral?14:Math.min(58,22+t[1]*0.45);
      el.style.setProperty('--tint','hsl('+h+','+s+'%,'+(light||89)+'%)');el.style.setProperty('--tint2','hsl('+h+','+s+'%,'+(light2||84)+'%)');
      el.style.setProperty('--tintdark','hsl('+h+','+Math.min(30,s)+'%,13%)');el.style.setProperty('--tintmid','hsl('+h+','+Math.min(26,s)+'%,20%)');}
    if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true});
  }
  function tintAll(){
    document.querySelectorAll('.vo.has-img img').forEach(function(img){
      var el=img;if(el.dataset.tinted===(img.getAttribute('src')||''))return;el.dataset.tinted=img.getAttribute('src')||'';applyTint(img,el);
    });
    document.querySelectorAll('.thumbs button img').forEach(function(img){applyTint(img,img.parentNode,93,89);});
    var st=document.querySelector('.stpic img');if(st)applyTint(st,document.querySelector('.stages'),90,86);
    var hi=document.querySelector('.hero.photo .hbg img');
    var gm=$('gMain');if(gm)applyTint(gm,gm.parentNode,93,89);
  }
  if(window.MutationObserver){var tq=null;new MutationObserver(function(){clearTimeout(tq);tq=setTimeout(tintAll,60);}).observe(document.body,{childList:true,subtree:true});}
  window.addEventListener('load',tintAll);

  /* ---------- Side menu (three lines, top left) ---------- */
  var sm=$('sideMenu'),msc=$('menuScrim'),mb=$('openMenu');
  function openMenu(){sm.hidden=false;msc.hidden=false;requestAnimationFrame(function(){sm.classList.add('open');msc.classList.add('open');});mb.setAttribute('aria-expanded','true');document.documentElement.style.overflow='hidden';$('closeMenu').focus();}
  function closeMenu(){sm.classList.remove('open');msc.classList.remove('open');mb.setAttribute('aria-expanded','false');document.documentElement.style.overflow='';setTimeout(function(){if(!sm.classList.contains('open')){sm.hidden=true;msc.hidden=true;}},300);}
  if(mb){
    mb.addEventListener('click',openMenu);$('closeMenu').addEventListener('click',closeMenu);msc.addEventListener('click',closeMenu);
    sm.addEventListener('click',function(e){
      var tg=e.target.closest('.smtoggle');
      if(tg){var open=tg.getAttribute('aria-expanded')!=='true';tg.setAttribute('aria-expanded',String(open));$(tg.getAttribute('aria-controls')).hidden=!open;return;}
      var a=e.target.closest('a');if(!a)return;
      if(a.hasAttribute('data-mcat')&&PAGE==='home'){e.preventDefault();state.cat=a.getAttribute('data-mcat');state.scale='All';goShop();}
      closeMenu();
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sm.hidden)closeMenu();});
  }

  /* ---------- Photo viewer: tap a part photo to see it full screen and zoom in ---------- */
  var LB=null;
  function lightbox(list,start){
    if(!LB){
      LB=document.createElement('div');LB.className='lb';LB.setAttribute('role','dialog');LB.setAttribute('aria-modal','true');LB.setAttribute('aria-label','Photo viewer');
      LB.innerHTML='<button class="lbx" aria-label="Close">✕</button><button class="lbp" aria-label="Previous photo">‹</button><div class="lbst"><img alt=""></div><button class="lbn" aria-label="Next photo">›</button><div class="lbc"></div><div class="lbh">Tap the photo to zoom</div>';
      document.body.appendChild(LB);
      var img=LB.querySelector('img'),st=LB.querySelector('.lbst'),zoom=false,drag=null;
      function setOrigin(x,y){var r=img.getBoundingClientRect();img.style.transformOrigin=Math.max(0,Math.min(100,(x-r.left)/r.width*100))+'% '+Math.max(0,Math.min(100,(y-r.top)/r.height*100))+'%';}
      LB.setZoom=function(z,x,y){zoom=z;if(z&&x!=null)setOrigin(x,y);LB.classList.toggle('zoomed',z);};
      img.addEventListener('click',function(e){if(drag&&drag.moved)return;LB.setZoom(!zoom,e.clientX,e.clientY);});
      st.addEventListener('mousemove',function(e){if(zoom&&e.pointerType!=='touch')setOrigin(e.clientX,e.clientY);});
      st.addEventListener('touchstart',function(e){if(e.touches.length===1)drag={x:e.touches[0].clientX,y:e.touches[0].clientY,moved:false};},{passive:true});
      st.addEventListener('touchmove',function(e){
        if(!drag||e.touches.length!==1)return;var t=e.touches[0],dx=t.clientX-drag.x,dy=t.clientY-drag.y;
        if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;
        if(zoom){e.preventDefault();var r=img.getBoundingClientRect();var o=(img.style.transformOrigin||'50% 50%').split(' ').map(parseFloat);
          img.style.transformOrigin=Math.max(0,Math.min(100,o[0]-dx/r.width*60))+'% '+Math.max(0,Math.min(100,o[1]-dy/r.height*60))+'%';drag.x=t.clientX;drag.y=t.clientY;}
      },{passive:false});
      st.addEventListener('touchend',function(e){
        if(drag&&!zoom&&drag.moved){var dx=(e.changedTouches[0].clientX-drag.x);if(Math.abs(dx)>50)LB.go(dx<0?1:-1);}
        setTimeout(function(){drag=null;},50);
      });
      LB.querySelector('.lbx').addEventListener('click',function(){LB.close();});
      LB.querySelector('.lbp').addEventListener('click',function(){LB.go(-1);});
      LB.querySelector('.lbn').addEventListener('click',function(){LB.go(1);});
      LB.addEventListener('click',function(e){if(e.target===LB||e.target===st)LB.close();});
      document.addEventListener('keydown',function(e){if(!LB.classList.contains('open'))return;if(e.key==='Escape')LB.close();if(e.key==='ArrowRight')LB.go(1);if(e.key==='ArrowLeft')LB.go(-1);});
      LB.show=function(i){LB.i=(i+LB.list.length)%LB.list.length;LB.setZoom(false);img.style.transformOrigin='50% 50%';img.src=LB.list[LB.i];applyTint(img,LB,93,89);
        LB.querySelector('.lbc').textContent=LB.list.length>1?(LB.i+1)+' / '+LB.list.length:'';
        LB.classList.toggle('single',LB.list.length<2);};
      LB.go=function(d){LB.show(LB.i+d);};
      LB.close=function(){LB.classList.remove('open');document.documentElement.style.overflow='';setTimeout(function(){if(!LB.classList.contains('open'))LB.hidden=true;},250);};
    }
    LB.list=list;LB.hidden=false;LB.show(Math.max(0,start));document.documentElement.style.overflow='hidden';
    requestAnimationFrame(function(){LB.classList.add('open');});LB.querySelector('.lbx').focus();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-cat],[data-scale],[data-add],[data-open],[data-inc],[data-dec],[data-rm],[data-go-cat],[data-go-scale],[data-close],[data-go-request],[data-viewcart]');
    if(!t||t.disabled)return;
    var d=t.dataset;
    if(d.goCat){state.cat=d.goCat;state.scale='All';goShop();}
    else if(d.goScale){state.scale=d.goScale;state.cat='All';goShop();}
    else if(d.cat){state.cat=d.cat;refresh();toTop();}
    else if(d.scale){state.scale=d.scale;refresh();toTop();}
    else if(d.add){add(byId(d.add),t);}
    else if(d.open){openP(d.open);}
    else if(d.inc){var c=cart[d.inc];if(c){c.q=Math.min(c.q+1,99);save();renderCart();}}
    else if(d.dec){var c2=cart[d.dec];if(c2){c2.q--;if(c2.q<=0)delete cart[d.dec];save();renderCart();}}
    else if(d.rm){delete cart[d.rm];save();renderCart();}
    else if(t.hasAttribute('data-go-request')){if(PAGE!=='home')return;if(location.hash==='#request'){e.preventDefault();route();}}
    else if(t.hasAttribute('data-close')){closeAll();}
    else if(t.hasAttribute('data-viewcart')){var ts=$('toast');if(ts)ts.classList.remove('show');openCart();}
  });
  $('openCart').addEventListener('click',openCart);
  $('mbar').addEventListener('click',openCart);
  $('closeCart').addEventListener('click',closeAll);
  scrim.addEventListener('click',closeAll);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll();});
  document.querySelectorAll('.wa').forEach(function(a){a.addEventListener('click',function(e){if(a.getAttribute('aria-disabled')==='true')e.preventDefault();});});

  if(PAGE==='home'){
    // a new search (first typing after tapping into the box, or starting from empty) looks across every category
    var freshSearch=true;
    $('q').addEventListener('input',function(e){
      freshSearch=false;state.q=e.target.value;if(state.q.trim())state.vis=null;refresh();suggest();});
    $('q').addEventListener('focus',function(){freshSearch=true;suggest();});
    // big search in the hero: searches every part and opens the shop
    if($('hSearch')){
      $('hSearch').addEventListener('submit',function(e){e.preventDefault();
        var v=$('hq').value.trim();state.q=v;state.vis=null;state.cat='All';$('q').value=v;freshSearch=false;goShop();});
      if($('hCam'))$('hCam').addEventListener('click',function(){$('qFile').value='';$('qFile').click();});
    }
    if($('helpWa')&&waNum()){var hw=$('helpWa');hw.removeAttribute('data-go-request');
      hw.href='https://wa.me/'+waNum()+'?text='+encodeURIComponent('Hi, I need help with my setup. My car is: ');hw.target='_blank';hw.rel='noopener';}
    if($('qCam')){$('qCam').addEventListener('click',function(){$('qFile').value='';$('qFile').click();});
      $('qFile').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)visSearch(f);});
      $('q').addEventListener('paste',function(e){var it=[].slice.call((e.clipboardData||{}).items||[]).filter(function(x){return x.type&&x.type.indexOf('image/')===0;})[0];if(it){e.preventDefault();visSearch(it.getAsFile());}});}
    $('q').addEventListener('blur',function(){setTimeout(hideSug,180);});
    $('q').addEventListener('keydown',function(e){
      var box=$('qSug'),items=box?[].slice.call(box.querySelectorAll('a')):[],i=items.indexOf(document.activeElement);
      if(e.key==='Escape'){hideSug();}
      else if(e.key==='Enter'){hideSug();e.target.blur();}
      else if(e.key==='ArrowDown'&&items.length){e.preventDefault();items[0].focus();}
    });
    if($('brandSel'))$('brandSel').addEventListener('change',function(e){state.brand=e.target.value;refresh();});
    $('catSel').addEventListener('change',function(e){state.cat=e.target.value;refresh();toTop();});
    $('scaleSel').addEventListener('change',function(e){state.scale=e.target.value;if(state.car&&state.scale!==carScale())state.car='';refresh();toTop();});
    if($('sizeSel'))$('sizeSel').addEventListener('change',function(e){state.size=e.target.value;refresh();});
    function showTiles(on){if(!$('carTiles'))return;$('carTiles').hidden=!on;$('carMore').setAttribute('aria-expanded',on);$('carMore').textContent=on?'Hide cars':'See all cars';}
    if($('carMore'))$('carMore').addEventListener('click',function(){showTiles($('carTiles').hidden);});
    if($('carTiles'))$('carTiles').addEventListener('click',function(e){var b=e.target.closest('[data-car]');if(!b)return;var n=b.getAttribute('data-car');setCar(state.car===n?'':n);showTiles(false);refresh();});
    if($('carClear'))$('carClear').addEventListener('click',function(){setCar('');refresh();});
    if($('carSel'))$('carSel').addEventListener('change',function(e){if(e.target.value==='__custom'){pickCustom();refresh();var sc=$('scaleSelBtn')||$('scaleSel');if(sc)sc.focus();}else{state.custom=false;setCar(e.target.value);refresh();}});
    if($('hCarSel')){carOptions($('hCarSel'),'Choose your car');cpEnhance($('hCarSel'),{car:1,search:1,clear:'Remove car',title:'Choose your car',ph:'Type your car, e.g. SCX24'});$('hCarSel').addEventListener('change',function(e){if(!e.target.value)return;if(e.target.value==='__custom'){pickCustom();}else{state.custom=false;setCar(e.target.value);}state.cat='All';goShop();e.target.value='';});}
    $('sortSel').addEventListener('change',function(e){state.sort=e.target.value;renderGrid();});
    $('clearF').addEventListener('click',function(){state={cat:'All',scale:'All',brand:'All',q:'',sort:state.sort,car:'',size:''};$('q').value='';refresh();});
    ['rqPart','rqCar'].forEach(function(id){$(id).addEventListener('input',renderReq);});
    $('rqForm').addEventListener('submit',function(e){e.preventDefault();});
    $('closeDlg').addEventListener('click',closeAll);
    $('dAdd').addEventListener('click',function(e){if(cur)add(cur,e.currentTarget);});
    dlg.addEventListener('click',function(e){if(e.target===dlg)closeAll();});
    window.addEventListener('hashchange',route);
    try{var qcar=new URLSearchParams(location.search).get('car');if(qcar&&CARS.some(function(c){return c.name===qcar;})){setCar(qcar);history.replaceState(null,'',location.pathname+location.hash);}}catch(e){}
    try{var qc=new URLSearchParams(location.search).get('cat');if(qc&&CATS.indexOf(qc)>=0){state.cat=qc;state.scale='All';history.replaceState(null,'',location.pathname+location.hash);}}catch(e){}
    renderHome();refresh();renderReq();initCarFor();renderCart();route();reveal();tintAll();
    // keep the filters pinned just under the top bar while scrolling the shop
    (function(){
      var nav=document.querySelector('.nav'),fb=$('filterBar');if(!fb)return;
      function sizes(){document.documentElement.style.setProperty('--navh',(nav?nav.offsetHeight:0)+'px');stuck();}
      function stuck(){var t=nav?nav.offsetHeight:0;fb.classList.toggle('stuck',fb.getBoundingClientRect().top<=t+1&&window.scrollY>0);}
      sizes();addEventListener('resize',sizes);addEventListener('scroll',stuck,{passive:true});
    })();
    try{if(sessionStorage.getItem('rc-focus')){sessionStorage.removeItem('rc-focus');focusSearch();}}catch(e){}
  } else {
    initPart();initCarFor();renderCart();reveal();tintAll();
    if(location.hash==='#cart')openCart();
  }
  hscroll();
})();
