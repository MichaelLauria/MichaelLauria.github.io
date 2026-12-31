(()=>{
 const root=document.querySelector('.bjj-player');
 if(!root)return;
 const first=root.dataset.clip;
 function choose(scroll){
   const m=location.hash.match(/^#([a-z]+)(?:-(\d+))?$/),name=m?.[1];
   const key=[...document.querySelectorAll('[data-for]')].some(el=>el.dataset.for===name)?name:first;
   const step=Number(m?.[2])||1;
   if (root.dataset.clip!==key)root.dataset.clip=key;
   if(root.dataset.step!==String(step))root.dataset.step=String(step);
   document.querySelectorAll('[data-for]').forEach(el=>el.hidden=el.dataset.for!==key);
   document.querySelectorAll('[data-select]').forEach(el=>{
     el.setAttribute('aria-current',String(el.dataset.select===key));
     if(el.dataset.select===key)document.querySelector('.intro').textContent=el.dataset.intro;
   });
   if(scroll)(document.querySelector('.quick:not([hidden])')||root).scrollIntoView({block:'start',behavior:'instant'});
 }
 choose(false);
 window.addEventListener('hashchange',()=>choose(true));
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a||a.hash!==location.hash||!a.hash||a.pathname!==location.pathname)return;
   if(!document.querySelector('[data-for="'+a.hash.slice(1).split('-')[0]+'"]'))return;
   e.preventDefault();root.setAttribute('data-step',root.dataset.step||'1');choose(true);
 });
})();
