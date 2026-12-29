(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = document.querySelector('.top');
  var toTop = document.querySelector('.to-top');
  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    if(top) top.classList.toggle('scrolled', y > 40);
    if(toTop) toTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if(toTop) toTop.addEventListener('click', function(){ window.scrollTo({top:0, behavior: reduce?'auto':'smooth'}); });

  // mobile menu
  var btn = document.querySelector('.menu-btn'), menu = document.querySelector('.mobile-nav');
  if(btn && menu){
    btn.addEventListener('click', function(){
      var o = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      document.body.classList.toggle('menu-open', o);
      if(top) top.classList.toggle('scrolled', o || window.scrollY > 40);
    });
    menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){
      menu.classList.remove('open'); document.body.classList.remove('menu-open'); btn.setAttribute('aria-expanded','false'); }); });
  }

  // hero slider
  var slides = [].slice.call(document.querySelectorAll('.slide'));
  var dots = [].slice.call(document.querySelectorAll('.hero-dots button'));
  if(slides.length > 1){
    var cur = 0, timer;
    var go = function(n){
      slides[cur].classList.remove('on'); if(dots[cur]) dots[cur].classList.remove('on');
      cur = (n + slides.length) % slides.length;
      var img = slides[cur].querySelector('img'); if(img && img.dataset.src){ img.src = img.dataset.src; if(img.dataset.srcset) img.srcset = img.dataset.srcset; delete img.dataset.src; }
      slides[cur].classList.add('on'); if(dots[cur]) dots[cur].classList.add('on');
    };
    var start = function(){ if(!reduce){ clearInterval(timer); timer = setInterval(function(){ go(cur+1); }, 6000); } };
    dots.forEach(function(d,i){ d.addEventListener('click', function(){ go(i); start(); }); });
    // preload next slides after load
    window.addEventListener('load', function(){ slides.forEach(function(s){ var im=s.querySelector('img'); if(im && im.dataset.src){ var p=new Image(); p.src=im.dataset.src; } }); });
    start();
  }

  // reveal
  var els = document.querySelectorAll('.rv, .stg');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  // counters
  var nums = document.querySelectorAll('[data-count]');
  function run(el){
    var target = parseFloat(el.getAttribute('data-count')), dur = 1600, t0 = null;
    if(reduce){ el.textContent = target; return; }
    function step(t){ if(!t0) t0 = t; var p = Math.min((t - t0)/dur, 1); var e = 1 - Math.pow(1-p, 3);
      el.textContent = Math.round(target * e); if(p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var co = new IntersectionObserver(function(en){ en.forEach(function(e){ if(e.isIntersecting){ run(e.target); co.unobserve(e.target); } }); }, {threshold:.5});
    nums.forEach(function(n){ co.observe(n); });
  } else nums.forEach(run);

  // active nav link
  var secs = [].slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = [].slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if('IntersectionObserver' in window && secs.length){
    var so = new IntersectionObserver(function(en){
      en.forEach(function(e){ if(e.isIntersecting){ navLinks.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#'+e.target.id); }); } });
    }, {rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){ so.observe(s); });
  }

  // gallery filters
  var fbtns = document.querySelectorAll('.filters button');
  fbtns.forEach(function(b){ b.addEventListener('click', function(){
    fbtns.forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on');
    var f = b.getAttribute('data-filter');
    document.querySelectorAll('.masonry a').forEach(function(a){
      var show = f === 'all' || (a.getAttribute('data-cat')||'').split(' ').indexOf(f) > -1;
      a.classList.toggle('hide', !show);
    });
  }); });

  // lightbox
  var lb = document.querySelector('.lb');
  if(lb){
    var limg = lb.querySelector('img'), cnt = lb.querySelector('.cnt'), cap = lb.querySelector('.cap'), idx = 0;
    function items(){ return [].slice.call(document.querySelectorAll('.masonry a')).filter(function(a){ return !a.classList.contains('hide'); }); }
    function showAt(i){
      var it = items(); if(!it.length) return;
      idx = (i + it.length) % it.length;
      var a = it[idx]; limg.src = a.getAttribute('href');
      var im = a.querySelector('img'); limg.alt = im ? im.alt : '';
      if(cap) cap.textContent = im ? im.alt : '';
      if(cnt) cnt.textContent = (idx+1) + ' / ' + it.length;
    }
    document.querySelectorAll('.masonry a').forEach(function(a){
      a.addEventListener('click', function(e){ e.preventDefault(); showAt(items().indexOf(a)); lb.classList.add('open'); document.body.style.overflow='hidden'; });
    });
    function close(){ lb.classList.remove('open'); document.body.style.overflow=''; }
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.prev').addEventListener('click', function(e){ e.stopPropagation(); showAt(idx-1); });
    lb.querySelector('.next').addEventListener('click', function(e){ e.stopPropagation(); showAt(idx+1); });
    lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
    document.addEventListener('keydown', function(e){ if(!lb.classList.contains('open')) return; if(e.key==='Escape') close(); if(e.key==='ArrowLeft') showAt(idx-1); if(e.key==='ArrowRight') showAt(idx+1); });
    var sx = null;
    lb.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    lb.addEventListener('touchend', function(e){ if(sx===null) return; var dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 50) showAt(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  // faq: close others (accordion)
  var faqs = document.querySelectorAll('.faq details');
  faqs.forEach(function(d){ d.addEventListener('toggle', function(){ if(d.open) faqs.forEach(function(o){ if(o!==d) o.open = false; }); }); });
})();
