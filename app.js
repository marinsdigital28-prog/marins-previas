(function(){
  var b=document.querySelector('.menu-btn'), m=document.querySelector('.mobile-nav');
  if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){m.classList.remove('open');});});}
  var lb=document.querySelector('.lb');
  if(lb){var img=lb.querySelector('img');
    document.querySelectorAll('.gallery a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();img.src=a.getAttribute('href');img.alt=a.querySelector('img').alt;lb.classList.add('open');});});
    function close(){lb.classList.remove('open');img.src='';}
    lb.addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});}
})();
