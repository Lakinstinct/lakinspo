(function(){
  var grid=document.getElementById('pr-grid');
  if(!grid) return;
  var cards=[].slice.call(grid.querySelectorAll('.pr-card'));
  var chips=[].slice.call(document.querySelectorAll('.pr-chip'));
  var count=document.getElementById('pr-count');
  var empty=document.getElementById('pr-empty');
  var target=cards.length, shown=cards.length, raf=null;
  function animate(to){
    target=to;
    if(raf) cancelAnimationFrame(raf);
    var from=shown, start=performance.now(), dur=380;
    function step(t){
      var p=Math.min(1,(t-start)/dur), k=1-Math.pow(1-p,3);
      shown=Math.round(from+(target-from)*k);
      count.textContent=shown;
      if(p<1) raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }
  function apply(filter, push){
    var n=0;
    cards.forEach(function(c){
      var on = filter==='all' || c.dataset.style===filter;
      c.hidden = !on; if(on) n++;
    });
    chips.forEach(function(c){ c.setAttribute('aria-pressed', String(c.dataset.filter===filter)); });
    empty.hidden = n!==0;
    animate(n);
    if(push){
      var u=new URL(location.href);
      if(filter==='all') u.searchParams.delete('style'); else u.searchParams.set('style', filter.toLowerCase());
      history.replaceState(null,'',u);
    }
  }
  chips.forEach(function(c){ c.addEventListener('click', function(){ apply(c.dataset.filter, true); }); });
  var initial=new URLSearchParams(location.search).get('style');
  if(initial){
    var match=chips.filter(function(c){ return c.dataset.filter.toLowerCase()===initial.toLowerCase(); })[0];
    if(match) apply(match.dataset.filter, false);
  }
})();
