{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// live content from the admin dashboard (photos, FAQs, latest articles)
const contentP=fetch('/api/content').then(r=>r.ok?r.json():null).catch(()=>null);
window.__mediaReady=Promise.race([contentP,new Promise(r=>setTimeout(r,1500))]);
const fmtD=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
contentP.then(c=>{if(!c)return;
 if(c.media)document.querySelectorAll('[data-slot]').forEach(el=>{const u=c.media[el.dataset.slot];if(u)el.src=u});
 if(Array.isArray(c.faq)&&c.faq.length)renderFAQ(c.faq,true);
 const bl=document.getElementById('blog-latest');
 if(bl&&Array.isArray(c.posts)&&c.posts.length){const e=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  bl.innerHTML=c.posts.map(p=>`<article class="bcard in rv up"><a href="/blog/${p.slug}" class="bc-img"><img src="${e(p.cover||'/img/office.jpg')}" alt="${e(p.title)}" loading="lazy"></a><div class="bc-bd"><span class="bc-meta">${fmtD(p.date)} · ${p.mins} min read</span><h3><a href="/blog/${p.slug}">${e(p.title)}</a></h3><p>${e(p.excerpt)}</p><a class="bc-more" href="/blog/${p.slug}">Read article <span aria-hidden="true">→</span></a></div></article>`).join('')}
});

const IC={home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
work:'<svg viewBox="0 0 24 24"><path d="M3 21V9l5 3V9l5 3V9l5 3v9z"/><path d="M7 17h2M12 17h2M17 17h1"/></svg>',
wash:'<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
lead:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M15 3.5l1.5-1.5M9 3.5L7.5 2"/></svg>',
sup:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11l2 2 4-4"/></svg>',
crew:'<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/></svg>',
care:'<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>'};
// To add or change photos: put the file in /img and set its name below.
const SERVICES=[
 ["Office cleaning","office","Desks, floors, kitchens and meeting rooms cleaned so your team starts every day in a tidy, healthy office.",["Desks, surfaces and floors","Kitchens and break rooms","Bins emptied and lined"]],
 ["Buildings &amp; lobbies","lobby","Reception, corridors, stairs and lifts kept presentable for staff and visitors.",["Entrances and reception","Corridors, stairs and lifts","Glass doors and partitions"]],
 ["Home cleaning","home","Regular or one-time cleaning for houses and flats, done with care and respect for your home.",["Living areas and bedrooms","Kitchens and bathrooms","Floors mopped and polished"]],
 ["Workshop cleaning","","Practical cleaning for workshops and work floors, planned around your operating hours.",["Work floors swept and mopped","Staff areas and change rooms","Waste areas tidied"],"work"],
 ["Washrooms &amp; hygiene","","Toilets and washrooms cleaned and restocked so they stay fresh between visits.",["Toilets, basins and mirrors","Floors disinfected","Consumables checked"],"wash"],
 ["Once-off &amp; deep cleaning","window","A one-time, top-to-bottom clean for moves, events, renovations or a fresh start.",["Booked as a single job","Windows, frames and detail","No contract needed"]]];
const GALLERY=[["office","Office cleaning"],["lobby","Building lobbies"],["home","Home cleaning"],["desk","Desks &amp; surfaces"],["window","Windows &amp; detail"]];
const TEAM=[["lead","Operations Manager","Management","Plans every contract and is your main point of contact."],["sup","Site Supervisors","Quality control","Check every clean against the agreed checklist."],["crew","Cleaning Crews","On site","Trained, uniformed teams who do the work, day or night."],["care","Client Care","Support","Takes your calls for changes, extras and once-off jobs."]];
const FAQ=[["Can you clean high-security premises?","Yes. We are trusted to clean high-security areas, and our teams work within your site's access and security procedures."],
 ["Do you clean homes as well as offices?","Yes. We clean offices, buildings, workshops and private homes, on a regular schedule or as a one-time job."],
 ["How do you price a cleaning job?","Every space is different, so we price after a free site visit. The quote depends on the size of the space, what needs cleaning and how often."],
 ["How often can you clean?","Daily, a few times a week, weekly or monthly. We can also work before or after your business hours."],
 ["Can you do a once-off clean?","Yes. We do one-time cleans for moves, events, renovations or a fresh start, with no contract needed."],
 ["Do you bring your own cleaning supplies?","We agree this in your quote. We can supply products and equipment, or work with what you already have."],
 ["What areas do you cover?","We're based on Selous Avenue in Harare and take on work across Harare. Call us to check your location."],
 ["Are your cleaners vetted and supervised?","Yes. Our teams are trained and uniformed, and site supervisors check each clean against the checklist agreed with you."],
 ["Can you clean outside business hours?","Yes. We can clean early in the morning, in the evening, at night or on weekends so we don't disturb your staff or customers."],
 ["Do I have to sign a long contract?","No. We offer regular contract cleaning for ongoing work, and once-off cleans with no contract at all. Contract terms are agreed with you after the site visit."],
 ["What happens if I'm not happy with a clean?","Tell us. We'll come back and put it right, and your supervisor will adjust the checklist so it doesn't happen again."],
 ["Do you clean windows and glass?","Yes. We clean interior glass, glass doors, partitions and windows that can be reached safely, as part of a regular plan or a deep clean."],
 ["Can you clean after renovations or before moving in?","Yes. Post-renovation and move-in or move-out cleans are booked as once-off deep cleans."],
 ["How do I get started?","Call 0771 441 590 or 0772 802 141, or use the site visit form on our Contact page."]];
const svc=$('#svc');
if(svc)svc.innerHTML=SERVICES.map(([t,img,d,l,ic],i)=>`<article class="scard rv up"><div class="ph">${img?`<img data-slot="svc${i+1}" src="/img/${img}.jpg" alt="${t.replace(/&amp;/g,'and')}" loading="lazy">`:`<div class="ic">${IC[ic]}</div>`}<span class="num">0${i+1}</span></div><div class="bd"><h3>${t}</h3><p>${d}</p><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div></article>`).join('');
const gal=$('#gal');if(gal)gal.innerHTML=GALLERY.map(([f,c],i)=>`<figure class="rv zoom"><img data-slot="gal${i+1}" src="/img/${f}.jpg" alt="${c.replace(/&amp;/g,'and')}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join('');
const tm=$('#team');if(tm)tm.innerHTML=TEAM.map(([ic,n,r,d])=>`<article class="tm rv up"><div class="av">${IC[ic]}</div><div class="bd"><span>${r}</span><b>${n}</b><p>${d}</p></div></article>`).join('');
const qa=$('#qa');const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const renderFAQ=(list,live)=>{if(!qa)return;const n=+qa.dataset.n||list.length;qa.innerHTML=list.slice(0,n).map(([q,a],i)=>`<details class="rv up${live?' in':''}"${i?'':' open'}><summary>${live?escH(q):q}</summary><p>${live?escH(a):a}</p></details>`).join('')};
renderFAQ(FAQ);

// loader
const LD=$('#ld');let ldStart=performance.now();
window.__ldReady=Promise.resolve();
if(LD){const quick=LD.classList.contains('quick');const ty=$('#ld-type');const txt='Spotless spaces. Trusted hands.';
 if(ty&&!quick){let k=0;const t=setInterval(()=>{ty.textContent=txt.slice(0,++k);if(k>=txt.length)clearInterval(t)},38)}
 const minT=still?200:(quick?550:2300);
 const finish=()=>{const wait=Math.max(0,minT-(performance.now()-ldStart));setTimeout(()=>{LD.classList.add('done');document.documentElement.classList.add('ld-off');setTimeout(()=>LD.classList.add('gone'),1000)},wait)};
 const loaded=new Promise(r=>{if(document.readyState==='complete')r();else addEventListener('load',r,{once:true});setTimeout(r,4000)});
 Promise.all([loaded,window.__mediaReady||Promise.resolve()]).then(finish);}

// fit hero + strip in first screen
const tbar=$('.topbar');const setTb=()=>{if(tbar)document.documentElement.style.setProperty('--tb',tbar.offsetHeight+'px')};setTb();addEventListener('resize',setTb);

// WhatsApp prompt
const wt=$('#watip');if(wt){let shut=false;try{shut=sessionStorage.getItem('watip')==='x'}catch(e){}
 if(!shut)setTimeout(()=>{wt.hidden=false;requestAnimationFrame(()=>wt.classList.add('show'))},2500);
 wt.querySelector('button').onclick=()=>{wt.classList.remove('show');setTimeout(()=>wt.hidden=true,300);try{sessionStorage.setItem('watip','x')}catch(e){}}}

// hero slideshow
const figs=$$('#slides figure'),dots=$('#dots'),cap=$('#cap');const ht=$('#hc-t');if(ht)ht.textContent=figs.length;
if(figs.length&&dots){let cur=0,tm2=null;
 figs.forEach((f,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Show photo '+(i+1));b.onclick=()=>{go(i);start()};dots.appendChild(b)});
 const bs=[...dots.querySelectorAll('button')];
 const rot=$('#rot'),hd=$('#hc-d'),hi=$('#hc-i'),hb=$('#hc-bar'),card=$('#hcard');let first=true;
 const go=i=>{figs[cur].classList.remove('on');cur=i;figs[cur].classList.add('on');bs.forEach((b,j)=>b.classList.toggle('on',j===cur));
  const fd=figs[cur].dataset;
  if(card&&!first){card.classList.remove('swap');void card.offsetWidth;card.classList.add('swap')}
  if(cap)cap.innerHTML=fd.cap;if(hd)hd.textContent=fd.d||'';if(hi)hi.textContent='0'+(cur+1);
  if(hb){hb.style.animation='none';void hb.offsetWidth;hb.style.animation=still?'none':''}
  if(rot&&!first){const o=rot.querySelector('i');const n=document.createElement('i');n.textContent=fd.w;n.className='nw';rot.appendChild(n);o.classList.add('out');setTimeout(()=>o.remove(),700)}
  first=false};
 const start=()=>{clearInterval(tm2);if(!still)tm2=setInterval(()=>{if(!document.hidden)go((cur+1)%figs.length)},5500)};
 go(0);start();}

// header behaviour
const top=$('#top'),bar=$('#progress'),tt=$('#totop'),hs=$('#slides'),hc=$('.hero > .wrap');
const onScroll=()=>{const y=scrollY;if(top&&top.classList.contains('over'))top.classList.toggle('solid',y>120);
 const h=document.documentElement.scrollHeight-innerHeight;if(bar)bar.style.width=(h>0?y/h*100:0)+'%';if(tt)tt.classList.toggle('show',y>700);
 if(!still){$$('[data-par]').forEach(el=>{const k=parseFloat(el.dataset.par)||.12;const r=el.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){el.style.transform=`translateY(${(r.top+r.height/2-innerHeight/2)*-k}px)`}});
  if(hs&&y<innerHeight*1.2){hs.style.transform=`translateY(${y*.4}px)`;if(hc){hc.style.transform=`translateY(${y*.18}px)`;hc.style.opacity=Math.max(0,1-y/(innerHeight*.75))}}}};
addEventListener('scroll',onScroll,{passive:true});onScroll();
if(tt)tt.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:'smooth'})});

// menu
const mb=$('#menu'),ln=$('#links');
if(mb)mb.addEventListener('click',()=>{const o=ln.classList.toggle('open');mb.setAttribute('aria-expanded',o)});

// quote form -> WhatsApp
const f=$('#qform');if(f)f.addEventListener('submit',e=>{e.preventDefault();const v=id=>document.getElementById(id).value.trim();const err=$('#q-err');
 if(!v('q-name')){err.hidden=false;$('#q-name').focus();return}err.hidden=true;
 const msg=`Hi Contship, I'd like a cleaning quote and site visit.\nName: ${v('q-name')}\nCompany: ${v('q-org')||'-'}\nPremises: ${v('q-type')}\nHow often: ${v('q-freq')}\nPreferred visit date: ${v('q-date')||'-'}\nDetails: ${v('q-msg')||'-'}`;
 location.href='https://wa.me/263771441590?text='+encodeURIComponent(msg)});

// reveal on scroll, staggered
if('IntersectionObserver' in window){document.documentElement.classList.add('js');
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -10% 0px',threshold:.08});
 $$('.rv').forEach(el=>{const sib=[...el.parentElement.children].filter(c=>c.classList.contains('rv'));el.style.transitionDelay=Math.min(sib.indexOf(el),5)*110+'ms';io.observe(el)});
 $$('.hero .rv').forEach(el=>requestAnimationFrame(()=>el.classList.add('in')));}
}
