{
const ICON={office:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/></svg>',
building:'<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 10h.01M15 10h.01"/></svg>',
workshop:'<svg viewBox="0 0 24 24"><path d="M3 21V9l5 3V9l5 3V9l5 3v9z"/><path d="M7 17h2M12 17h2M17 17h1"/></svg>',
deep:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
wash:'<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/></svg>'};
const S=[["office","Office cleaning","Clean desks, floors and kitchens so your team starts every day in a tidy, healthy office.",["Desks, surfaces and floors","Kitchens and break rooms","Bins emptied and lined"],1],
["building","Building &amp; common areas","Reception, corridors, stairs and lifts kept presentable for staff and visitors.",["Entrances and reception","Corridors, stairs and lifts","Glass doors and partitions"],1],
["workshop","Workshop cleaning","Practical cleaning for workshops and work floors, planned around your operating hours.",["Work floors swept and mopped","Staff areas and change rooms","Waste areas tidied"],1],
["wash","Washrooms &amp; hygiene","Toilets and washrooms cleaned and restocked so they stay fresh between visits.",["Toilets, basins and mirrors","Floors disinfected","Consumables checked"],0],
["deep","Once-off &amp; deep cleaning","A one-time, top-to-bottom clean for moves, events, renovations or a fresh start.",["Booked as a single job","High-touch and hard-to-reach areas","No contract needed"],1],
["cal","Flexible contract plans","Choose the schedule that fits your premises and budget. Changes are one call away.",["Daily, weekly or monthly","Before or after hours","One point of contact"],0]];
const svcEl=document.getElementById('svc');if(svcEl)svcEl.innerHTML=(svcEl.dataset.mode==='core'?S.filter(s=>s[4]):S).map(([i,t,d,l,m])=>`<article class="card${m?' main':''}">${m?'<span class="tag">Core service</span>':''}<div class="ic">${ICON[i]}</div><h3>${t}</h3><p>${d}</p><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('');
const Q=[["Can you clean high-security premises?","Yes. We are trusted to clean high-security areas, and our teams work within your site's access and security procedures."],["Do you work with small businesses?","Yes. We clean for organisations of every size, from large institutions to small offices and shops."],["What areas do you cover?","We're based on Selous Avenue in Harare and take on contracts across Harare. Call us to check your location."],
["How do you price a cleaning contract?","Every building is different, so we price after a free site visit. The quote depends on the size of the space, what needs cleaning and how often."],
["How often can you clean?","Daily, a few times a week, weekly or monthly. We can also work before or after your business hours so we don't get in the way."],
["Do you bring your own cleaning supplies?","We agree this in your quote. We can supply the products and equipment, or work with what you already have on site."],
["Can you do a once-off clean?","Yes. We do one-time cleans for moves, events, renovations or a fresh start, with no contract needed."],
["How do I get started?","Call 0771 441 590 or 0772 802 141, or use the site visit form above. We'll arrange a time to see your premises."]];
const qaEl=document.getElementById('qa');if(qaEl)qaEl.innerHTML=Q.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

const NS='http://www.w3.org/2000/svg',dirty=document.getElementById('winsDirty'),clean=document.getElementById('winsClean');
if(dirty){for(let r=0;r<6;r++)for(let c=0;c<4;c++){const x=166+c*50,y=78+r*48;const a=document.createElementNS(NS,'rect');a.setAttribute('x',x);a.setAttribute('y',y);a.setAttribute('width',38);a.setAttribute('height',34);a.setAttribute('rx',3);a.setAttribute('fill','url(#glassd)');dirty.appendChild(a);
 const b=a.cloneNode();b.setAttribute('fill','url(#glass)');clean.appendChild(b);const s=document.createElementNS(NS,'rect');s.setAttribute('x',x+6);s.setAttribute('y',y+4);s.setAttribute('width',6);s.setAttribute('height',26);s.setAttribute('fill','#fff');s.setAttribute('opacity','.55');s.setAttribute('transform',`skewX(-18)`);s.setAttribute('transform-origin',`${x} ${y}`);clean.appendChild(s)}
 const wipe=document.getElementById('wipe'),cr=document.getElementById('cradle');const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(still){wipe.setAttribute('width',220)}else{let t0=null;const dur=7000;const step=ts=>{if(t0===null)t0=ts;const p=((ts-t0)%dur)/dur;const w=Math.min(1,p/0.75)*220;wipe.setAttribute('width',w);const cy=Math.sin(p*Math.PI*2)*60;cr.setAttribute('transform',`translate(${w-150} ${cy})`);requestAnimationFrame(step)};requestAnimationFrame(step)}}
// menu
const mb=document.getElementById('menu'),ln=document.getElementById('links');
mb.addEventListener('click',()=>{const o=ln.classList.toggle('open');mb.setAttribute('aria-expanded',o)});ln.addEventListener('click',e=>{if(e.target.tagName==='A'){ln.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
// quote form -> WhatsApp
const f=document.getElementById('qform');if(f)f.addEventListener('submit',e=>{e.preventDefault();const v=id=>document.getElementById(id).value.trim();const err=document.getElementById('q-err');
 if(!v('q-name')){err.hidden=false;document.getElementById('q-name').focus();return}err.hidden=true;
 const msg=`Hi Contship, I'd like a cleaning quote and site visit.\nName: ${v('q-name')}\nCompany: ${v('q-org')||'-'}\nPremises: ${v('q-type')}\nHow often: ${v('q-freq')}\nPreferred visit date: ${v('q-date')||'-'}\nDetails: ${v('q-msg')||'-'}`;
 location.href='https://wa.me/263771441590?text='+encodeURIComponent(msg)});
// reveal
if('IntersectionObserver' in window){document.documentElement.classList.add('js');const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('section:not(.hero) h2,.card,.steps li,.vals div,.qform,.qa details,.info,.strip-in div').forEach((el,i)=>{el.classList.add('rv');el.style.transitionDelay=(i%3)*80+'ms';io.observe(el)})}
}
