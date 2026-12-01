/*
 * NRC design kit runtime, generated from the NRC HTML prototype by the NRC converter.
 * Loaded at the bottom of every page that uses the NRC master pages (globalJS client extension, bound on the master).
 * Do not edit by hand: change the source and regenerate.
 */
(function () {
'use strict';

var D = document;

/* Never run inside the page, master or display page template editors: the kit rearranges the DOM */

if (D.body.classList.contains('has-edit-mode-menu')) {
	return;
}

/* ---- Liferay adapter: runs before the kit ---- */

var B = D.body;
var header = D.querySelector('#wrapper .nrc-header');

/* 1. Full page loads. The kit initialises once per document, so Liferay's SPA navigation (Senna) is kept out of
      links and forms; the attribute is set in the capture phase, before Senna's delegated handler looks at it. */

D.addEventListener('click', function (e) {
	var a = e.target.closest && e.target.closest('a[href]');

	if (a && !a.hasAttribute('data-senna-off')) {
		a.setAttribute('data-senna-off', 'true');
	}
}, true);

D.addEventListener('submit', function (e) {
	if (e.target && e.target.setAttribute) {
		e.target.setAttribute('data-senna-off', 'true');
	}
}, true);

/* 2. The navigation menu widgets render inside a drop zone; move their output to the slots the kit expects
      (the main nav inside the header bar, the phone menu after the header, the footer columns and legal links). */

D.querySelectorAll('#wrapper [data-nrc-slot]').forEach(function (slot) {
	var name = slot.getAttribute('data-nrc-slot');
	var scope = slot.closest('[data-nrc-scope]') || D;

	scope.querySelectorAll('[data-nrc-to="' + name + '"]').forEach(function (el) {
		slot.parentNode.insertBefore(el, slot);
	});

	slot.parentNode.removeChild(slot);
});

D.querySelectorAll('#wrapper .nrc-dz').forEach(function (dz) {
	dz.parentNode.removeChild(dz);
});

/* 3. What the prototype set on <html>, <body> and <main>. The master's drop zone renders Liferay's own
      <div id="main-content" role="main">; the page content goes into a <main id="main"> inside it, which is what
      the kit's CSS and the skip link expect. */

D.documentElement.classList.add('no-js');

var home = D.querySelector('#wrapper .hero--home');
var main = D.querySelector('#wrapper main');
var region = D.querySelector('#wrapper #main-content');

if (!main && region) {
	main = D.createElement('main');

	while (region.firstChild) {
		main.appendChild(region.firstChild);
	}

	region.appendChild(main);
	region.removeAttribute('role');
}

if (main) {
	if (!main.id) {
		main.id = 'main';
	}

	if (!home) {
		main.classList.add('page-tint');
	}

	/* The feedback strip lives in the master, after the drop zone; the prototype has it as the last part of <main> */

	var fb = D.querySelector('#wrapper section.fb-sec');

	if (fb && !main.contains(fb)) {
		main.appendChild(fb);
	}
}

/* 3b. The kit mounts its dock, panels, toasts and dialogs on <body>. They are moved into #wrapper, where the kit's
       CSS applies; only elements with the kit's own mount classes are moved, so Liferay's own overlays stay put. */

var MOUNTS = ['asst', 'ax', 'dock-edge', 'm-tab', 'mx', 'notch', 'pop', 'sdrop', 'sel', 'toast'];
var host = D.createElement('div');

host.className = 'nrc-mounts';
(D.getElementById('wrapper') || B).appendChild(host);

var isKitMount = function (n) {
	return n && n.nodeType === 1 && n.classList && MOUNTS.indexOf(n.classList[0]) > -1;
};

var appendChild = B.appendChild;
var append = B.append;

B.appendChild = function (n) {
	return isKitMount(n) ? host.appendChild(n) : appendChild.call(B, n);
};

B.append = function () {
	var args = [].slice.call(arguments);

	args.forEach(function (n) {
		if (isKitMount(n)) {
			host.appendChild(n);
		}
		else {
			append.call(B, n);
		}
	});
};

B.setAttribute('data-page', home ? 'home' : location.pathname.replace(/\/+$/, '').split('/').pop());

/* 4. FAQ items come from a Collection: their topic chip gives the data-cat the prototype's filter buttons read,
      and the element that holds them all gets the id the filter bar points at. */

var slug = function (s) {
	return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
};

var catItems = [].slice.call(D.querySelectorAll('#wrapper [data-nrc-cat]'));

catItems.forEach(function (it) {
	var t = it.querySelector('[data-nrc-cat-label]');

	if (t && t.textContent.trim()) {
		it.setAttribute('data-cat', slug(t.textContent));
	}
});

/* 4b. A Collection that follows a marker from its listing section: keep only the cards with a tag, and list the newest
       first (on 2026.Q1 a CMS structure's collection provider lists the oldest entry first, with no sort setting) */

var nextCollection = function (el) {
	return [].slice.call(D.querySelectorAll('#wrapper .lfr-layout-structure-item-collection')).filter(function (c) {
		return el.compareDocumentPosition(c) & 4;
	})[0];
};

D.querySelectorAll('#wrapper [data-nrc-collection]').forEach(function (m) {
	var coll = nextCollection(m);
	var row = coll && coll.querySelector('.row');

	if (!row) {
		return;
	}

	var only = m.getAttribute('data-only-tag');

	if (only) {
		[].slice.call(row.children).forEach(function (cell) {
			var tag = cell.querySelector('.ptag, .chip');

			if (!tag || tag.textContent.trim() !== only) {
				row.removeChild(cell);
			}
		});
	}

	if (m.getAttribute('data-order') === 'newest-first') {
		[].slice.call(row.children).reverse().forEach(function (cell) {
			row.appendChild(cell);
		});
	}
});

/* 4c. A filter bar (data-filters="fq", "tm") names the element that holds the items: the Collection that follows it */

D.querySelectorAll('#wrapper [data-filters]').forEach(function (f) {
	var id = f.getAttribute('data-filters');
	var coll = !D.getElementById(id) && nextCollection(f);

	if (coll) {
		coll.id = id;
	}
});

/* 5. Buttons whose label is an editable link get the kit's arrow disc */

D.querySelectorAll('#wrapper [data-nrc-disc]').forEach(function (b) {
	if (!b.querySelector('.disc')) {
		b.insertAdjacentHTML('beforeend', '<span class="disc"><svg class="arr" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><g transform="translate(-0.5 0)"><path d="M0.75 12H23.25M12 23.25L23.25 12L12 0.75"></path></g></svg></span>');
	}
});

/* 6. People cards: initials, unless the profile has a photo */

D.querySelectorAll('#wrapper .nrc-person').forEach(function (p) {
	var ph = p.querySelector('.person__ph');
	var img = ph && ph.querySelector('img');
	var ini = ph && ph.querySelector('span');
	var name = ((p.querySelector('h3') || {}).textContent || '').replace(/^\s*(Dr|Prof|Mr|Mrs|Ms)\.?\s+/i, '').trim();
	var words = name.split(/\s+/).filter(Boolean);
	var tx = p.querySelector('.person__tx');
	var role = p.querySelector('.person__role span');

	/* The designation filters on Treatment team match data-role, a slug of the role */

	if (tx && role) {
		tx.setAttribute('data-role', slug(role.textContent));
	}

	if (img && img.getAttribute('src')) {
		ph.classList.remove('person__ph--init');

		if (ini) {
			ini.hidden = true;
		}
	}
	else {
		if (img) {
			img.parentNode.removeChild(img);
		}

		if (ini && words.length) {
			ini.textContent = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
		}
	}
});

/* 7. Breadcrumbs on display pages end with the item's own title */

D.querySelectorAll('#wrapper [data-nrc-crumb-current]').forEach(function (c) {
	if (!c.textContent.trim()) {
		var h = c.closest('section') && c.closest('section').querySelector('h1');

		if (h) {
			c.textContent = h.textContent.trim();
		}
	}
});

/* 8. Arabic: once enabled on the header fragment, the language buttons switch Liferay's locale (/ar/...) instead
      of showing the prototype's "comes next" message. */

if (header && header.getAttribute('data-nrc-arabic') === 'true') {
	D.addEventListener('click', function (e) {
		var b = e.target.closest && e.target.closest('[data-lang]');

		if (!b) {
			return;
		}

		e.preventDefault();
		e.stopImmediatePropagation();

		var ar = (D.documentElement.lang || '').indexOf('ar') === 0;
		var p = location.pathname.replace(/^\/[a-z]{2}(-[A-Za-z]{2})?(?=\/)/, '');

		location.href = (ar ? '/en' : '/ar') + p + location.search + location.hash;
	}, true);
}


})();

(function () {

if (document.body.classList.contains('has-edit-mode-menu')) {
	return;
}

/* ---- inline script 1 from the prototype pages ---- */
try {
(()=>{const fit=()=>document.querySelectorAll('.nav .dd').forEach(d=>{const p=d.querySelector('.dd-panel');if(!p)return;p.style.marginLeft='0px';
const r=p.getBoundingClientRect(),pad=24;let dx=0;if(r.left<pad)dx=pad-r.left;else if(r.right>innerWidth-pad)dx=innerWidth-pad-r.right;p.style.marginLeft=dx+'px'});
document.querySelectorAll('.nav .dd').forEach(d=>{d.addEventListener('mouseenter',fit);d.addEventListener('focusin',fit)});addEventListener('resize',fit);fit()})();
} catch (e) { console.warn('NRC inline script 1', e); }

/* ---- inline script 2 from the prototype pages ---- */
try {
(()=>{document.querySelectorAll('[data-track]').forEach(t=>{if(t.dataset.on)return;t.dataset.on=1;const nav=t.nextElementSibling,cs=[...t.children],n=nav.querySelector('[data-tcount]');
const card=()=>cs[1]?cs[1].offsetLeft-cs[0].offsetLeft:t.clientWidth,per=()=>Math.max(1,Math.round(t.clientWidth/card())),pages=()=>Math.ceil(cs.length/per());
const page=()=>per()*card();   /* review: one click moves a whole page of cards, and the counter counts pages, not cards */
const upd=()=>{n.textContent=(Math.min(pages(),Math.round(t.scrollLeft/page())+1))+' / '+pages()};
nav.querySelectorAll('[data-tdir]').forEach(b=>b.addEventListener('click',()=>t.scrollBy({left:page()*+b.dataset.tdir})));
t.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
t.addEventListener('keydown',ev=>{if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();t.scrollBy({left:page()*(ev.key==='ArrowRight'?1:-1)})}})})})();
} catch (e) { console.warn('NRC inline script 2', e); }

/* ---- inline script 3 from the prototype pages ---- */
try {
(()=>{const h=document.querySelector('.head--ihx');if(!h)return;const m=h.querySelector('.head__media');requestAnimationFrame(()=>m&&m.classList.add('is-in'));
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const f=()=>{const k=Math.min(1,Math.max(0,scrollY/(h.offsetHeight*.7)));h.style.setProperty('--ihx',k.toFixed(3));const t=h.querySelector('.wrap>div');if(t){t.style.transform='translateY('+(-k*60)+'px)';t.style.opacity=1-k*.9}};addEventListener('scroll',f,{passive:true});f()})();
} catch (e) { console.warn('NRC inline script 3', e); }

/* ---- inline script 4 from the prototype pages ---- */
try {
(()=>{document.querySelectorAll('[data-flipin]').forEach(g=>{if(g.dataset.on)return;g.dataset.on=1;[...g.children].forEach((x,i)=>x.style.setProperty('--i',i));
if(matchMedia('(prefers-reduced-motion:reduce)').matches){g.classList.add('is-in');return}
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){g.classList.add('is-in');io.disconnect();setTimeout(()=>g.classList.add('is-done'),1400)}}),{threshold:.15});io.observe(g)})})();
} catch (e) { console.warn('NRC inline script 4', e); }

/* ---- inline script 5 from the prototype pages ---- */
try {
(()=>{const b=document.querySelector('[data-bento]');if(!b)return;const io=new IntersectionObserver(es=>{es.forEach(x=>{if(x.isIntersecting){b.classList.add('is-in');io.disconnect()}})},{threshold:.2});io.observe(b)})();
} catch (e) { console.warn('NRC inline script 5', e); }

/* ---- inline script 6 from the prototype pages ---- */
try {
/* AWQAF Option 2 kit.js, the photo fan ([data-fan]), run for every fan on the page */
document.querySelectorAll('[data-fan]').forEach(st=>{const D=document;const sec=st.closest('.cf'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cs=[...st.querySelectorAll('.cf__card')],N=cs.length,ds=[...sec.querySelectorAll('.cf__data li')].map(x=>x.textContent),pb=sec.querySelector('[data-cf-pause]');
  const PLAY='<svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><g transform="translate(0 -0.5)"><path d="M3.25125 1.37378L20.7488 12.6238L3.25125 23.8738V1.37378Z"/></g></svg>',PAUSE='<svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M19.0312 0.75H16.2188C15.4425 0.75 14.8125 1.38 14.8125 2.15625V21.8438C14.8125 22.62 15.4425 23.25 16.2188 23.25H19.0312C19.8075 23.25 20.4375 22.62 20.4375 21.8438V2.15625C20.4375 1.38 19.8075 0.75 19.0312 0.75Z"/><path d="M7.78125 0.75H4.96875C4.1925 0.75 3.5625 1.38 3.5625 2.15625V21.8438C3.5625 22.62 4.1925 23.25 4.96875 23.25H7.78125C8.5575 23.25 9.1875 22.62 9.1875 21.8438V2.15625C9.1875 1.38 8.5575 0.75 7.78125 0.75Z"/></svg>';
  let c=0,t=0,user=false,hold=false,off=true;
  const place=()=>{cs.forEach((el,k)=>{let d=k-c;if(d>N/2)d-=N;if(d<-N/2)d+=N;const a=Math.abs(d);
      el.style.setProperty('--d',d);el.style.setProperty('--a',a);el.style.zIndex=String(10-a);el.classList.toggle('is-on',d===0);
      el.setAttribute('aria-current',d===0?'true':'false');el.tabIndex=d===0?0:-1});
    sec.querySelector('.cf__desc b').textContent=cs[c].querySelector('.cf__k').textContent+' · '+cs[c].querySelector('.cf__t').textContent;
    sec.querySelector('.cf__desc span').textContent=ds[c]};
  const go=i=>{c=(i%N+N)%N;place();arm()};
  /* on scroll: the cards come in as one stacked deck and spread into the fan as the section rises into view (--s from 0 to 1);
     it starts turning on its own only once the fan is open */
  let sp=still?1:0,raf=0;const spread=()=>{raf=0;const r=st.getBoundingClientRect(),vh=innerHeight;
    sp=still?1:Math.min(1,Math.max(0,(vh-r.top)/(vh*.75)));st.style.setProperty('--s',sp.toFixed(3));if(sp>=.98)arm()};
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(spread)},{passive:true});addEventListener('resize',spread);
  const arm=()=>{clearTimeout(t);if(still||user||hold||off||sp<.98)return;t=setTimeout(()=>go(c+1),4000)};
  cs.forEach((el,k)=>el.addEventListener('click',e=>{if(moved){e.preventDefault();return}if(k!==c){e.preventDefault();go(k)}}));
  sec.querySelectorAll('[data-cf-step]').forEach(b=>b.addEventListener('click',()=>go(c+(+b.dataset.cfStep))));
  st.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(c+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(c-1)}});
  pb.addEventListener('click',()=>{user=!user;pb.setAttribute('aria-pressed',String(user));pb.setAttribute('aria-label',(user?'Play':'Pause')+' the cards');pb.innerHTML=user?PLAY:PAUSE;arm()});
  st.addEventListener('pointerenter',()=>{hold=true;arm()});st.addEventListener('pointerleave',()=>{hold=false;arm()});
  sec.addEventListener('focusin',()=>{hold=true;arm()});sec.addEventListener('focusout',e=>{if(!sec.contains(e.relatedTarget)){hold=false;arm()}});
  /* drag or swipe: 50 px turns it one card */
  let x0=null,moved=false;st.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  st.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;if(Math.abs(dx)>50){moved=true;go(c+(dx<0?1:-1));x0=e.clientX}});
  addEventListener('pointerup',()=>{x0=null;setTimeout(()=>{moved=false},0)});
  if(still)pb.hidden=true;
  new IntersectionObserver(es=>es.forEach(en=>{off=!en.isIntersecting;if(en.isIntersecting&&!sec.classList.contains('is-in')){sec.classList.add('is-in');setTimeout(()=>sec.classList.add('is-settled'),1500)}arm()}),{threshold:.3}).observe(st);
  place();spread()});
} catch (e) { console.warn('NRC inline script 6', e); }

/* ---- inline script 7 from the prototype pages ---- */
try {
/* NRC: DGE Option 2's card wheel (About DGE "Who we are"), run on every [data-cw] section of the page. */
/* ---------- About DGE "Who we are": scrolling turns the branded figure cards on a drum (abb's card reel reference). The
   section pins for 140svh; across it each card comes to the front in turn and rests there for a moment before the next one
   rolls up from below. The pager bars jump to a card, and tabbing to a card scrolls it to the front. Reduced motion, the
   accessibility panel's still mode and screens up to 1100px keep the plain row of cards. ---------- */
(function () {
  if (window.__cw) return; window.__cw = 1;
  const boot = () => document.querySelectorAll('[data-cw]').forEach(wheel);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function wheel(root) {
  const H = document.documentElement;
  const cards = [...root.querySelectorAll('.cw__card')], dots = [...root.querySelectorAll('.cw__dot')], N = cards.length;
  const mqW = matchMedia('(min-width:1101px)'), mqR = matchMedia('(prefers-reduced-motion: reduce)');
  const ok = () => mqW.matches && !mqR.matches && !H.classList.contains('ax-still');
  let on = false, raf = 0, cur = -1;
  /* each card rests on its whole number for the first and last 18% of its stretch, then eases across */
  const dwell = t => { const i = Math.min(N - 1, Math.floor(t)), f = t - i, g = Math.min(1, Math.max(0, (f - .18) / .64)); return i + g * g * (3 - 2 * g); };
  const span = () => Math.max(1, root.offsetHeight - innerHeight);
  const update = () => {
    raf = 0; if (!on) return;
    const p = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / span())), pos = dwell(p * (N - 1));
    cards.forEach((c, i) => {
      const d = i - pos, a = Math.abs(d);
      c.style.setProperty('--d', d.toFixed(4));
      c.style.setProperty('--near', Math.max(0, 1 - a).toFixed(4));
      c.style.setProperty('--shade', Math.min(.72, a * .5).toFixed(3));
      c.style.opacity = Math.min(1, Math.max(0, 2.1 - a)).toFixed(3);
      c.style.zIndex = String(10 - Math.round(a * 3));
      c.style.pointerEvents = a < 1.5 ? 'auto' : 'none'; /* abb 27 Oct: every clearly visible card is a link, not only the front one */
    });
    const k = Math.round(pos);
    if (k !== cur) { cur = k; dots.forEach((b, i) => b.setAttribute('aria-current', i === k ? 'true' : 'false')); }
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  const topFor = i => root.getBoundingClientRect().top + scrollY + span() * (i / (N - 1));
  const set = () => {
    const want = ok();
    if (want !== on) {
      on = want; root.classList.toggle('cw--on', on);
      if (!on) cards.forEach(c => { ['--d', '--near', '--shade', 'opacity', 'z-index', 'pointer-events'].forEach(k => c.style.removeProperty(k)); });
    }
    req();
  };
  dots.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: topFor(i), behavior: 'smooth' })));
  cards.forEach((c, i) => c.addEventListener('focus', () => { if (on) scrollTo({ top: topFor(i), behavior: 'auto' }); }));
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', set);
  mqW.addEventListener('change', set); mqR.addEventListener('change', set);
  new MutationObserver(set).observe(H, { attributes: true, attributeFilter: ['class'] });
  set();
}
})();
} catch (e) { console.warn('NRC inline script 7', e); }

/* ---- inline script 8 from the prototype pages ---- */
try {
(()=>{const w=document.querySelector('[data-hrs]');if(!w)return;const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
      const g=t=>p.find(x=>x.type===t).value,day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),h=+g('hour')+(+g('minute'))/60;
      let open=false,close='';w.querySelectorAll('.hrs__r').forEach(r=>{if(r.dataset.days.split(' ').includes(String(day))){r.classList.add('is-today');r.querySelector('.hrs__today').hidden=false;
      if(r.dataset.o&&h>=+r.dataset.o&&h<+r.dataset.c){open=true;close=r.dataset.c==='18'?'6:00 pm':'12:00 pm'}}});
      w.classList.toggle('is-open',open);w.querySelector('[data-hrs-now]').textContent=open?'Open now · closes at '+close:'Closed now · call 800 2252, toll-free'})();
} catch (e) { console.warn('NRC inline script 8', e); }

/* ---- inline script 9 from the prototype pages ---- */
try {
(()=>{document.querySelectorAll('[data-ptabs]').forEach(w=>{if(w.dataset.on)return;w.dataset.on=1;const b=[...w.querySelectorAll('[role=tab]')],p=[...w.querySelectorAll('[role=tabpanel]')];
const go=i=>{b.forEach((x,k)=>{x.setAttribute('aria-selected',k===i);x.setAttribute('aria-pressed',k===i);x.tabIndex=k===i?0:-1});p.forEach((x,k)=>x.hidden=k!==i)};
b.forEach((x,i)=>{x.addEventListener('click',()=>go(i));x.addEventListener('keydown',ev=>{const d=ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0;if(d){const k=(i+d+b.length)%b.length;go(k);b[k].focus()}})});
w.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();go(+a.dataset.go)}))})})();
} catch (e) { console.warn('NRC inline script 9', e); }

/* ---- inline script 10 from the prototype pages ---- */
try {
(()=>{const b=document.querySelector("[data-more-btn]");if(!b)return;b.addEventListener("click",()=>{document.querySelectorAll("[data-more]").forEach(x=>x.hidden=false);b.parentElement.remove()})})();
} catch (e) { console.warn('NRC inline script 10', e); }

/* ---- inline script 11 from the prototype pages ---- */
try {
(()=>{const q=document.getElementById('tm-q'),cs=[...document.querySelectorAll('#tm .person')];let f='all';
const run=()=>{const v=q.value.trim().toLowerCase();cs.forEach(c=>{const r=c.querySelector('[data-role]').dataset.role;c.style.display=((f==='all'||r===f)&&(!v||c.textContent.toLowerCase().includes(v)))?'':'none'})};
document.querySelectorAll('[data-filters="tm"] .filter').forEach(b=>b.addEventListener('click',()=>{f=b.dataset.f;document.querySelectorAll('[data-filters="tm"] .filter').forEach(x=>x.setAttribute('aria-pressed',x===b));run()}));
q.addEventListener('input',run)})();
} catch (e) { console.warn('NRC inline script 11', e); }

/* ---- assets/js/site.js ---- */
;/* generated by tools/build.py: this site's settings for kit.js */
window.SITE={"key": "nrc", "org": "NRC", "short": "NRC", "phone": "800 2252", "tel": "8002252", "stop": "nrc", "sugg": ["How do I book an assessment?", "Is my treatment confidential?", "What are the signs of addiction?", "Can a relative book for me?"], "orb": {"blobs": ["47,120,126", "92,162,168", "36,67,69", "191,218,220"], "base": ["#F8FCFC", "#E0EEEF", "#B6D1D3"], "rim": "24,36,37"}, "variant": "o2", "o2": {"place": "Abu Dhabi", "lat": 24.45, "lon": 54.38}, "empty_line": "Check the spelling or try another word, or go on with one of these.", "sos": null};


/* ---- assets/js/index.js ---- */
;/* generated by tools/build.py: the search and assistant index */
window.SITE_INDEX=[{"title": "Who we are", "url": "/web/nrc-website/about", "type": "Page", "text": "The National Rehabilitation Center (NRC) was established in 2002 on the directives of the late Sheikh Zayed bin Sultan Al Nahyan, to give hope to people living with addiction. Headquarters in Shakhbout City since May 2017: 169 inpatient beds for men and women, 7 buildings, 108,000 square metres.", "answer": "The National Rehabilitation Center (NRC) was established in 2002 on the directives of the late Sheikh Zayed bin Sultan Al Nahyan, to give hope to people living with addiction. Headquarters in Shakhbout City since May 2017: 169 inpatient beds for men and women, 7 buildings, 108,000 square metres.", "keys": "about who we are nrc established 2002 sheikh zayed shakhbout city priorities"}, {"title": "Our mandate", "url": "/web/nrc-website/mandate", "type": "Page", "text": "Vision: a leading centre providing addiction prevention, treatment, and rehabilitation services. Mission: reduce the burden of addiction through evidence-based specialised programmes and by building capacity. Values: confidentiality, respect, quality, empathy, community service.", "answer": "Vision: a leading centre providing addiction prevention, treatment, and rehabilitation services. Mission: reduce the burden of addiction through evidence-based specialised programmes and by building capacity. Values: confidentiality, respect, quality, empathy, community service.", "keys": "mandate vision mission values confidentiality respect quality empathy"}, {"title": "Our history", "url": "/web/nrc-website/history", "type": "Page", "text": "NRC was founded in 2002, held its first international conference in 2007, ran the national survey on drug use with UNODC from 2013 to 2015, hosted a global youth forum in 2014, moved to Shakhbout City in 2017 and earned CARF accreditation in 2025.", "answer": "NRC was founded in 2002, held its first international conference in 2007, ran the national survey on drug use with UNODC from 2013 to 2015, hosted a global youth forum in 2014, moved to Shakhbout City in 2017 and earned CARF accreditation in 2025.", "keys": "history milestones timeline 2002 2007 2014 2017 carf"}, {"title": "Strategic plan", "url": "/web/nrc-website/strategic-plan", "type": "Page", "text": "NRC’s strategic plan has seven objectives, from optimising patient care and outcomes to enhancing people care and organisational effectiveness.", "answer": "NRC’s strategic plan has seven objectives, from optimising patient care and outcomes to enhancing people care and organisational effectiveness.", "keys": "strategic plan objectives strategy vision mission"}, {"title": "Organisational structure", "url": "/web/nrc-website/organisational-structure", "type": "Page", "text": "The Centre’s structure was approved in 2018 to mirror its vision. NRC has four departments: Treatment and rehabilitation, Nursing, Public health and research, and Operations.", "answer": "The Centre’s structure was approved in 2018 to mirror its vision. NRC has four departments: Treatment and rehabilitation, Nursing, Public health and research, and Operations.", "keys": "organisational structure departments organization chart units"}, {"title": "Treatment and rehabilitation department", "url": "/web/nrc-website/treatment-and-rehabilitation-department", "type": "Page", "text": "Sets NRC’s treatment and rehabilitation strategy and develops treatment approaches from research-backed practice, in line with the Department of Health, Abu Dhabi. It runs treatment programmes for every patient group at all NRC facilities, and manages the pharmacies, laboratories and medical records.", "answer": "Sets NRC’s treatment and rehabilitation strategy and develops treatment approaches from research-backed practice, in line with the Department of Health, Abu Dhabi. It runs treatment programmes for every patient group at all NRC facilities, and manages the pharmacies, laboratories and medical records.", "keys": "treatment and rehabilitation department psychiatry   clinical psychology   social services   pharmacy   laboratory   medical information management"}, {"title": "Nursing department", "url": "/web/nrc-website/nursing-department", "type": "Page", "text": "Sets nursing policy around patients’ needs and NRC’s care model, and provides nursing care to every patient group at all NRC sites, in line with the Department of Health, Abu Dhabi.", "answer": "Sets nursing policy around patients’ needs and NRC’s care model, and provides nursing care to every patient group at all NRC sites, in line with the Department of Health, Abu Dhabi.", "keys": "nursing department voluntary resident patients   involuntary resident patients   non-resident patients   mental health technicians"}, {"title": "Public health and research department", "url": "/web/nrc-website/public-health-and-research-department", "type": "Page", "text": "Sets the strategy for prevention, health education and awareness of addiction risks. It plans each year’s prevention programmes for every part of society in Abu Dhabi, develops early-warning tools, and runs research to understand addiction and propose solutions.", "answer": "Sets the strategy for prevention, health education and awareness of addiction risks. It plans each year’s prevention programmes for every part of society in Abu Dhabi, develops early-warning tools, and runs research to understand addiction and propose solutions.", "keys": "public health and research department health education   research and studies   surveillance and policy"}, {"title": "Operations department", "url": "/web/nrc-website/operations-department", "type": "Page", "text": "Sets NRC’s strategy for customer service and happiness and for aftercare. It welcomes and guides new patients, supports resident patients, runs aftercare and reintegration, and manages NRC’s facilities and security.", "answer": "Sets NRC’s strategy for customer service and happiness and for aftercare. It welcomes and guides new patients, supports resident patients, runs aftercare and reintegration, and manages NRC’s facilities and security.", "keys": "operations department reception and patient affairs   involuntary patients   security"}, {"title": "Our staff", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "NRC attracts leading medical and administrative experts and gives its teams world-class orientation and training.", "answer": "NRC attracts leading medical and administrative experts and gives its teams world-class orientation and training.", "keys": "staff team people doctors"}, {"title": "Treatment team", "url": "/web/nrc-website/treatment-team", "type": "Page", "text": "NRC’s treatment team: Dr. Mohammed Aljneibi, Consultant Psychiatrist, Dr. Khalid Saran, Specialist Internal Medicine, Dr. Ahmed Yousif Ali, Head, Psychiatry Department, Dr. Mansour M. Shawky, Consultant Psychiatrist, Dr. Abuelgasim Elrasheed, Laboratory Supervisor.", "answer": "NRC’s treatment team: Dr. Mohammed Aljneibi, Consultant Psychiatrist, Dr. Khalid Saran, Specialist Internal Medicine, Dr. Ahmed Yousif Ali, Head, Psychiatry Department, Dr. Mansour M. Shawky, Consultant Psychiatrist, Dr. Abuelgasim Elrasheed, Laboratory Supervisor.", "keys": "treatment team psychiatrist doctors"}, {"title": "Amal Alghafri", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Amal Alghafri, Organization Development Department Director. Master’s in International Business, University of Wollongong (2006); bachelor’s in applied science, HCT.", "answer": "Amal Alghafri, Organization Development Department Director. Master’s in International Business, University of Wollongong (2006); bachelor’s in applied science, HCT.", "keys": "amal alghafri organization development department director"}, {"title": "Dr. Mohammed Aljneibi", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Mohammed Aljneibi, Consultant Psychiatrist. Arab Board-certified psychiatrist. Treats general adult psychiatry and addiction with co-occurring conditions.", "answer": "Dr. Mohammed Aljneibi, Consultant Psychiatrist. Arab Board-certified psychiatrist. Treats general adult psychiatry and addiction with co-occurring conditions.", "keys": "dr. mohammed aljneibi consultant psychiatrist"}, {"title": "Dr. Khalid Saran", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Khalid Saran, Specialist Internal Medicine. MRCP (UK) and Arab Board in internal medicine. Worked at Al Ain Hospital from 2006 to 2014.", "answer": "Dr. Khalid Saran, Specialist Internal Medicine. MRCP (UK) and Arab Board in internal medicine. Worked at Al Ain Hospital from 2006 to 2014.", "keys": "dr. khalid saran specialist internal medicine"}, {"title": "Dr. Ahmed Yousif Ali", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Ahmed Yousif Ali, Head, Psychiatry Department. Consultant psychiatrist. Graduated from the University of Khartoum and trained at St George’s Hospital Medical School, University of London. Joined NRC in 2002.", "answer": "Dr. Ahmed Yousif Ali, Head, Psychiatry Department. Consultant psychiatrist. Graduated from the University of Khartoum and trained at St George’s Hospital Medical School, University of London. Joined NRC in 2002.", "keys": "dr. ahmed yousif ali head, psychiatry department"}, {"title": "Dr. Mansour M. Shawky", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Mansour M. Shawky, Consultant Psychiatrist. Medicine at Assiut University (1998), master’s in neurology and psychiatry (2003), then two years at UCLA training in addiction psychiatry.", "answer": "Dr. Mansour M. Shawky, Consultant Psychiatrist. Medicine at Assiut University (1998), master’s in neurology and psychiatry (2003), then two years at UCLA training in addiction psychiatry.", "keys": "dr. mansour m. shawky consultant psychiatrist"}, {"title": "Dr. Samya Mohammed Al Mamari", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Samya Mohammed Al Mamari, Acting Medical Services Sector Director. BSc in nursing, University of Sharjah; Master of Quality Management, University of Wollongong in Dubai (2007); Master of Public Health (2011).", "answer": "Dr. Samya Mohammed Al Mamari, Acting Medical Services Sector Director. BSc in nursing, University of Sharjah; Master of Quality Management, University of Wollongong in Dubai (2007); Master of Public Health (2011).", "keys": "dr. samya mohammed al mamari acting medical services sector director"}, {"title": "Dr. Abuelgasim Elrasheed", "url": "/web/nrc-website/our-staff", "type": "Page", "text": "Dr. Abuelgasim Elrasheed, Laboratory Supervisor. Joined NRC in January 2012 as clinical scientist and laboratory supervisor. Specialty certificate in clinical chemistry (doctorate), Medical University of Sofia.", "answer": "Dr. Abuelgasim Elrasheed, Laboratory Supervisor. Joined NRC in January 2012 as clinical scientist and laboratory supervisor. Specialty certificate in clinical chemistry (doctorate), Medical University of Sofia.", "keys": "dr. abuelgasim elrasheed laboratory supervisor"}, {"title": "Achievements and accreditations", "url": "/web/nrc-website/achievements", "type": "Page", "text": "NRC earned three-year CARF accreditation in 2025 for detox and withdrawal management, inpatient and outpatient treatment. It ran the national survey with UNODC (2013 to 2015) and a global youth forum with the Colombo Plan (2014).", "answer": "NRC earned three-year CARF accreditation in 2025 for detox and withdrawal management, inpatient and outpatient treatment. It ran the national survey with UNODC (2013 to 2015) and a global youth forum with the Colombo Plan (2014).", "keys": "achievements accreditations carf unodc colombo plan who icd-11 king’s college mclean"}, {"title": "Partnerships", "url": "/web/nrc-website/partnerships", "type": "Page", "text": "NRC’s partners include the World Health Organization, UNODC, the Colombo Plan, King’s College London, McLean Hospital, CARF International, the Department of Health, Abu Dhabi, the Ministry of Interior, Abu Dhabi Education Council and the Family Development Foundation.", "answer": "NRC’s partners include the World Health Organization, UNODC, the Colombo Plan, King’s College London, McLean Hospital, CARF International, the Department of Health, Abu Dhabi, the Ministry of Interior, Abu Dhabi Education Council and the Family Development Foundation.", "keys": "partners partnerships who unodc colombo plan department of health"}, {"title": "Policies", "url": "/web/nrc-website/policies", "type": "Page", "text": "Policies published by NRC: business continuity management policy, patient rights and responsibilities, privacy policy, disclaimer.", "answer": "Policies published by NRC: business continuity management policy, patient rights and responsibilities, privacy policy, disclaimer.", "keys": "policies policy business continuity privacy disclaimer patient rights"}, {"title": "Business continuity management policy", "url": "/web/nrc-website/business-continuity-policy", "type": "Page", "text": "NRC is committed to a Business Continuity Management System that complies with NCEMA 7000:2021 and ISO 22301, so the organisation stays resilient. The policy applies to all NRC sectors and keeps services running during a disaster, emergency or crisis. Reviewed every year and shared with all stakeholders.", "answer": "NRC is committed to a Business Continuity Management System that complies with NCEMA 7000:2021 and ISO 22301, so the organisation stays resilient. The policy applies to all NRC sectors and keeps services running during a disaster, emergency or crisis. Reviewed every year and shared with all stakeholders.", "keys": "business continuity policy ncema 7000 iso 22301 resilience"}, {"title": "About the UAE", "url": "/web/nrc-website/about-the-uae", "type": "Page", "text": "The UAE has developed at great speed: free public education for nationals, a diverse economy, and a wide network of hospitals and clinics.", "answer": "The UAE has developed at great speed: free public education for nationals, a diverse economy, and a wide network of hospitals and clinics.", "keys": "about the uae education economy healthcare"}, {"title": "Reports and publications", "url": "/web/nrc-website/reports", "type": "Page", "text": "Guides and brochures to download: Excellence and leadership (English) and seven Arabic guides, including a family guide, a patient’s guide and guides on alcohol, opioids and types of psychoactive substances.", "answer": "Guides and brochures to download: Excellence and leadership (English) and seven Arabic guides, including a family guide, a patient’s guide and guides on alcohol, opioids and types of psychoactive substances.", "keys": "reports publications brochure guides download pdf family guide patient guide"}, {"title": "Journals", "url": "/web/nrc-website/journals", "type": "Page", "text": "Journal issues will be listed here when NRC publishes them.", "answer": "Journal issues will be listed here when NRC publishes them.", "keys": "journals journal issues"}, {"title": "Research", "url": "/web/nrc-website/research", "type": "Page", "text": "NRC aims to build a broad portfolio of multidisciplinary addiction research, including the national survey on drug use with UNODC (2013 to 2015).", "answer": "NRC aims to build a broad portfolio of multidisciplinary addiction research, including the national survey on drug use with UNODC (2013 to 2015).", "keys": "research studies survey unodc hepatitis"}, {"title": "Services", "url": "/web/nrc-website/services", "type": "Page", "text": "What NRC offers (prevention, treatment, rehabilitation, scientific research, training institute) and six services on TAMM: book an assessment, request a consultation, a medical report, a certificate, specialised training or an awareness workshop.", "answer": "What NRC offers (prevention, treatment, rehabilitation, scientific research, training institute) and six services on TAMM: book an assessment, request a consultation, a medical report, a certificate, specialised training or an awareness workshop.", "keys": "services e-services tamm book appointment consultation medical report certificate training workshop"}, {"title": "Prevention", "url": "/web/nrc-website/prevention", "type": "Page", "text": "NRC’s prevention programmes work with families and parents, children, young people, adults and women. They prevent risk factors and strengthen protective factors, at three levels of prevention.", "answer": "NRC’s prevention programmes work with families and parents, children, young people, adults and women. They prevent risk factors and strengthen protective factors, at three levels of prevention.", "keys": "prevention awareness families children young people protective factors"}, {"title": "Treatment", "url": "/web/nrc-website/treatment-services", "type": "Page", "text": "NRC provides the full range of addiction care: assessment and planning, detox, inpatient treatment, outpatient treatment, and recovery maintenance and relapse prevention.", "answer": "NRC provides the full range of addiction care: assessment and planning, detox, inpatient treatment, outpatient treatment, and recovery maintenance and relapse prevention.", "keys": "treatment care stages detox inpatient outpatient relapse"}, {"title": "Rehabilitation", "url": "/web/nrc-website/rehabilitation", "type": "Page", "text": "NRC offers rehabilitation and community reintegration services. Supportive programmes build psychological and behavioural strength; the motivational programme rebuilds confidence and everyday skills; aftercare keeps people stable as they return to the community.", "answer": "NRC offers rehabilitation and community reintegration services. Supportive programmes build psychological and behavioural strength; the motivational programme rebuilds confidence and everyday skills; aftercare keeps people stable as they return to the community.", "keys": "rehabilitation التأهيل"}, {"title": "Scientific research", "url": "/web/nrc-website/scientific-research", "type": "Page", "text": "NRC aims to build a broad portfolio of multidisciplinary addiction research. Its Research and studies section prepares clinical and scientific research and works with university researchers. With UNODC it ran the country’s largest survey on drug use (2013 to 2015).", "answer": "NRC aims to build a broad portfolio of multidisciplinary addiction research. Its Research and studies section prepares clinical and scientific research and works with university researchers. With UNODC it ran the country’s largest survey on drug use (2013 to 2015).", "keys": "scientific research البحث العلمي"}, {"title": "Training institute", "url": "/web/nrc-website/training-institute", "type": "Page", "text": "In the 2020s NRC launched an institute to train professionals and advance research in addiction treatment and prevention. Building skills and capacity in addiction and mental health is one of NRC’s seven strategic objectives.", "answer": "In the 2020s NRC launched an institute to train professionals and advance research in addiction treatment and prevention. Building skills and capacity in addiction and mental health is one of NRC’s seven strategic objectives.", "keys": "training institute معهد التدريب"}, {"title": "Treatment and rehabilitation", "url": "/web/nrc-website/treatment", "type": "Page", "text": "NRC’s treatment starts with a thorough assessment by a team from several specialties: welcome, nursing, psychiatric, psychological, medical and social assessments, then a treatment plan made for you and a referral. Services are free for UAE nationals.", "answer": "NRC’s treatment starts with a thorough assessment by a team from several specialties: welcome, nursing, psychiatric, psychological, medical and social assessments, then a treatment plan made for you and a referral. Services are free for UAE nationals.", "keys": "treatment rehabilitation assessment first visit confidential free fees appointment walk in"}, {"title": "Medical and psychological assessment", "url": "/web/nrc-website/medical-and-psychological-assessment", "type": "Page", "text": "The first step of outpatient care. A psychiatrist, a clinical psychologist, a doctor, a nurse and a social worker each assess you, then meet to agree your treatment plan.", "answer": "The first step of outpatient care. A psychiatrist, a clinical psychologist, a doctor, a nurse and a social worker each assess you, then meet to agree your treatment plan.", "keys": "medical psychological assessment outpatient psychiatrist psychologist"}, {"title": "Follow-up visits", "url": "/web/nrc-website/follow-up-visits", "type": "Page", "text": "Outpatient follow-up continues your care after the first phase of treatment. At regular appointments the team checks your progress, reviews any assessments you need, and looks after your overall wellbeing: physical, psychological and social. The team also works with you and your family, so concerns are spotted early and recovery lasts.", "answer": "Outpatient follow-up continues your care after the first phase of treatment. At regular appointments the team checks your progress, reviews any assessments you need, and looks after your overall wellbeing: physical, psychological and social. The team also works with you and your family, so concerns are spotted early and recovery lasts.", "keys": "follow-up visits outpatient appointments progress"}, {"title": "Matrix relapse prevention programme", "url": "/web/nrc-website/matrix-programme", "type": "Page", "text": "The Matrix relapse prevention programme is a structured outpatient programme: early recovery group, relapse prevention group, family education group, social support group, 12-step group and individual sessions.", "answer": "The Matrix relapse prevention programme is a structured outpatient programme: early recovery group, relapse prevention group, family education group, social support group, 12-step group and individual sessions.", "keys": "matrix relapse prevention programme outpatient groups family education 12-step"}, {"title": "Aftercare programme", "url": "/web/nrc-website/aftercare", "type": "Page", "text": "Ongoing support after treatment ends, to keep you stable and help you return to the community. You build on the progress you have made, with guidance and psychological and social support that fit your needs. Regular check-ins and supportive activities strengthen the skills you gained in treatment and help you handle everyday challenges with confidence and independence.", "answer": "Ongoing support after treatment ends, to keep you stable and help you return to the community. You build on the progress you have made, with guidance and psychological and social support that fit your needs. Regular check-ins and supportive activities strengthen the skills you gained in treatment and help you handle everyday challenges with confidence and independence.", "keys": "aftercare after care support community return"}, {"title": "Detox programme", "url": "/web/nrc-website/detox-programme", "type": "Page", "text": "A medically supervised programme that helps you manage withdrawal safely, with comfort and care. It combines specialised medical treatment, psychological support sessions and medication that eases symptoms and lowers the risk of complications. A team from several specialties monitors your condition closely, keeps you physically and emotionally stable, and prepares you for the next stage of treatment.", "answer": "A medically supervised programme that helps you manage withdrawal safely, with comfort and care. It combines specialised medical treatment, psychological support sessions and medication that eases symptoms and lowers the risk of complications. A team from several specialties monitors your condition closely, keeps you physically and emotionally stable, and prepares you for the next stage of treatment.", "keys": "detox detoxification withdrawal unit inpatient"}, {"title": "Stabilisation unit", "url": "/web/nrc-website/stabilisation-unit", "type": "Page", "text": "Detoxification manages acute intoxication and withdrawal. Doctors and nurses give medication to help people through withdrawal safely. Signs that need immediate medical attention include hallucinations and a temperature above 38°C.", "answer": "Detoxification manages acute intoxication and withdrawal. Doctors and nurses give medication to help people through withdrawal safely. Signs that need immediate medical attention include hallucinations and a temperature above 38°C.", "keys": "stabilisation unit detoxification withdrawal intoxication signs"}, {"title": "Motivational programmes", "url": "/web/nrc-website/motivational-programmes", "type": "Page", "text": "For the later stages of recovery. The programme helps you rebuild confidence and practise everyday skills: managing your time, taking responsibility and communicating well, so you can live more independently. Interactive activities and guided training prepare you for a smoother return to daily life and the community.", "answer": "For the later stages of recovery. The programme helps you rebuild confidence and practise everyday skills: managing your time, taking responsibility and communicating well, so you can live more independently. Interactive activities and guided training prepare you for a smoother return to daily life and the community.", "keys": "motivational programmes confidence skills independence"}, {"title": "Motivational programme: involuntary admission", "url": "/web/nrc-website/motivational-programme-involuntary", "type": "Page", "text": "An 8-week inpatient programme for adult men referred by the criminal justice system who have alcohol or drug dependence and related conditions.", "answer": "An 8-week inpatient programme for adult men referred by the criminal justice system who have alcohol or drug dependence and related conditions.", "keys": "involuntary admission motivational programme criminal justice court referred"}, {"title": "Inpatient relapse prevention programme", "url": "/web/nrc-website/inpatient-relapse-prevention", "type": "Page", "text": "A 4-week inpatient programme for adult men with alcohol or drug dependence. It follows the detox unit and leads to aftercare. It includes biological, psychological, social and spiritual support.", "answer": "A 4-week inpatient programme for adult men with alcohol or drug dependence. It follows the detox unit and leads to aftercare. It includes biological, psychological, social and spiritual support.", "keys": "inpatient relapse prevention programme voluntary 4 weeks"}, {"title": "Facilities and supportive programmes", "url": "/web/nrc-website/facilities", "type": "Page", "text": "Facilities: library, gym, majlis and garden. Supportive rehabilitation programmes: pottery and ceramics, Positive Circle, Qur’an memorisation, religious counselling, drawing and art, sports.", "answer": "Facilities: library, gym, majlis and garden. Supportive rehabilitation programmes: pottery and ceramics, Positive Circle, Qur’an memorisation, religious counselling, drawing and art, sports.", "keys": "facilities library gym majlis garden supportive rehabilitation programmes pottery art sport quran"}, {"title": "Patient stories", "url": "/web/nrc-website/patient-stories", "type": "Page", "text": "People who recovered at NRC tell what changed for them: Ali: “My insistence on treatment is the best apology to my family”; Khalifa: “I regret I lost my life with no remarkable fingerprint”; Ibrahim: “I never thought drug addiction would be so disastrous”; Khalifa: “If you are not self-motivated, treatment won’t work out”; Abdullah: “I came back to life thanks to the NRC”; Ali: “The decision to quit using was a turning point in my life”.", "answer": "People who recovered at NRC tell what changed for them: Ali: “My insistence on treatment is the best apology to my family”; Khalifa: “I regret I lost my life with no remarkable fingerprint”; Ibrahim: “I never thought drug addiction would be so disastrous”; Khalifa: “If you are not self-motivated, treatment won’t work out”; Abdullah: “I came back to life thanks to the NRC”; Ali: “The decision to quit using was a turning point in my life”.", "keys": "patient stories success stories recovery"}, {"title": "Abdullah: “I came back to life thanks to the NRC”", "url": "/web/nrc-website/patient-stories", "type": "Page", "text": "Abdullah recovered from heroin addiction. He tells how it began, how his family pushed him towards treatment, and how NRC’s specialists received him with respect.", "answer": "Abdullah recovered from heroin addiction. He tells how it began, how his family pushed him towards treatment, and how NRC’s specialists received him with respect.", "keys": "abdullah story recovery heroin"}, {"title": "Patient rights and responsibilities", "url": "/web/nrc-website/patient-rights", "type": "Page", "text": "Your rights at NRC include confidentiality, a part in decisions about your treatment, an interpreter, a second opinion and knowing costs before treatment. To complain, dial 0 for Patients’ Affairs or use the complaint form.", "answer": "Your rights at NRC include confidentiality, a part in decisions about your treatment, an interpreter, a second opinion and knowing costs before treatment. To complain, dial 0 for Patients’ Affairs or use the complaint form.", "keys": "patient rights responsibilities complaint confidentiality interpreter second opinion"}, {"title": "Understanding addiction", "url": "/web/nrc-website/understanding-addiction", "type": "Page", "text": "Plain answers about addiction: what it is, psychoactive substances, internet and gaming addiction, prevention and awareness, and why treatment matters.", "answer": "Plain answers about addiction: what it is, psychoactive substances, internet and gaming addiction, prevention and awareness, and why treatment matters.", "keys": "understanding addiction general information substances gaming prevention treatment"}, {"title": "What is addiction?", "url": "/web/nrc-website/what-is-addiction", "type": "Page", "text": "Addiction is a chronic disorder that affects the brain and behaviour. Risk factors include family environment, peer pressure and easy access to drugs. Signs include mood swings, red eyes, weight loss and hiding use from family.", "answer": "Addiction is a chronic disorder that affects the brain and behaviour. Risk factors include family environment, peer pressure and easy access to drugs. Signs include mood swings, red eyes, weight loss and hiding use from family.", "keys": "what is addiction definition risk factors stages signs symptoms behaviours complications"}, {"title": "What are psychoactive substances?", "url": "/web/nrc-website/psychoactive-substances", "type": "Page", "text": "Psychoactive substances affect a person’s mental state. The main groups are stimulants, depressants and hallucinogens, plus controlled prescription drugs and tobacco and e-smoking products. Most act on the brain’s reward system by raising dopamine.", "answer": "Psychoactive substances affect a person’s mental state. The main groups are stimulants, depressants and hallucinogens, plus controlled prescription drugs and tobacco and e-smoking products. Most act on the brain’s reward system by raising dopamine.", "keys": "psychoactive substances drugs depressants stimulants hallucinogens cannabis alcohol heroin prescription tobacco dopamine"}, {"title": "Internet and gaming addiction", "url": "/web/nrc-website/gaming-addiction", "type": "Page", "text": "The World Health Organization recognises gaming disorder in ICD-11. A diagnosis needs loss of control, gaming taking priority, and gaming that continues despite harm, usually for at least 12 months.", "answer": "The World Health Organization recognises gaming disorder in ICD-11. A diagnosis needs loss of control, gaming taking priority, and gaming that continues despite harm, usually for at least 12 months.", "keys": "internet gaming addiction disorder icd-11 online games children"}, {"title": "Prevention and awareness", "url": "/web/nrc-website/prevention-and-awareness", "type": "Page", "text": "Guides for families, awareness films, and awareness workshops and lectures for companies, government entities and schools in the UAE.", "answer": "Guides for families, awareness films, and awareness workshops and lectures for companies, government entities and schools in the UAE.", "keys": "prevention awareness parents schools workshop lecture guides films children"}, {"title": "Why treatment matters", "url": "/web/nrc-website/why-treatment-matters", "type": "Page", "text": "Treatment works best when it is shaped around the person. Its stages: assessment, detox, inpatient treatment, outpatient treatment, and recovery maintenance and relapse prevention.", "answer": "Treatment works best when it is shaped around the person. Its stages: assessment, detox, inpatient treatment, outpatient treatment, and recovery maintenance and relapse prevention.", "keys": "why treatment matters does treatment work stages recovery prevention"}, {"title": "News", "url": "/web/nrc-website/news", "type": "Page", "text": "The latest from NRC: NRC marks the International Day Against Drug Abuse with events from 24 to 28 June; NRC concludes its participation in the sixth Sakina Integrated Mental Health Conference; From drug addiction to advocacy: a recovery story from NRC; NRC earns three-year CARF accreditation.", "answer": "The latest from NRC: NRC marks the International Day Against Drug Abuse with events from 24 to 28 June; NRC concludes its participation in the sixth Sakina Integrated Mental Health Conference; From drug addiction to advocacy: a recovery story from NRC; NRC earns three-year CARF accreditation.", "keys": "news latest press media"}, {"title": "NRC concludes its participation in the sixth Sakina Integrated Mental Health Conference", "url": "/web/nrc-website/news", "type": "Page", "text": "NRC took part in the sixth Sakina Integrated Mental Health Conference. Its experts presented scientific papers on addiction treatment and prevention.", "answer": "NRC took part in the sixth Sakina Integrated Mental Health Conference. Its experts presented scientific papers on addiction treatment and prevention.", "keys": "sakina conference mental health news 2026"}, {"title": "Events", "url": "/web/nrc-website/events", "type": "Page", "text": "No events are planned right now. Past events include NRC welcomes H.E. Sheikh Zayed bin Hamad Al Nahyan (3 Aug 2025); UAE National Day (2 Dec 2024); Commemoration Day (30 Nov 2024); International Day for Tolerance (16 Nov 2024).", "answer": "No events are planned right now. Past events include NRC welcomes H.E. Sheikh Zayed bin Hamad Al Nahyan (3 Aug 2025); UAE National Day (2 Dec 2024); Commemoration Day (30 Nov 2024); International Day for Tolerance (16 Nov 2024).", "keys": "events past events calendar"}, {"title": "UAE National Day", "url": "/web/nrc-website/events", "type": "Page", "text": "UAE National Day, 2 December 2024, at the National Rehabilitation Center, Abu Dhabi.", "answer": "UAE National Day, 2 December 2024, at the National Rehabilitation Center, Abu Dhabi.", "keys": "uae national day event"}, {"title": "Media centre", "url": "/web/nrc-website/media-centre", "type": "Page", "text": "NRC’s media centre: 48 photos from exhibitions and events in October 2025, 7 videos (six on YouTube), 3 audio clips and 1 awareness film.", "answer": "NRC’s media centre: 48 photos from exhibitions and events in October 2025, 7 videos (six on YouTube), 3 audio clips and 1 awareness film.", "keys": "media centre photos videos sounds audio awareness films youtube"}, {"title": "Careers at NRC", "url": "/web/nrc-website/careers", "type": "Page", "text": "No open vacancies right now. Recently closed: consultant psychiatrist, addiction, 2 openings, closed on 28 May 2026.", "answer": "No open vacancies right now. Recently closed: consultant psychiatrist, addiction, 2 openings, closed on 28 May 2026.", "keys": "careers jobs vacancies work at nrc psychiatrist"}, {"title": "Consultant psychiatrist, addiction", "url": "/web/nrc-website/careers", "type": "Page", "text": "NRC is looking for a consultant psychiatrist, addiction: medical degree, specialisation in psychiatry with at least 5 years’ experience after qualifying. Apply with the form.", "answer": "NRC is looking for a consultant psychiatrist, addiction: medical degree, specialisation in psychiatry with at least 5 years’ experience after qualifying. Apply with the form.", "keys": "vacancy consultant psychiatrist job apply application"}, {"title": "Contact us", "url": "/web/nrc-website/contact", "type": "Page", "text": "Call 800 2252, toll-free, or 02 306 0000; email info@nrc.gov.ae; visit New NRC Building, Shakhbout City, Abu Dhabi, UAE, PO Box 55001. Monday to Thursday 8:00 am to 6:00 pm, Friday 8:00 am to 12:00 pm. NRC does not handle emergencies or overdoses.", "answer": "Call 800 2252, toll-free, or 02 306 0000; email info@nrc.gov.ae; visit New NRC Building, Shakhbout City, Abu Dhabi, UAE, PO Box 55001. Monday to Thursday 8:00 am to 6:00 pm, Friday 8:00 am to 12:00 pm. NRC does not handle emergencies or overdoses.", "keys": "contact phone call email address location map working hours opening times emergency"}, {"title": "Frequently asked questions", "url": "/web/nrc-website/faq", "type": "Page", "text": "24 common questions about NRC.", "answer": "24 common questions about NRC.", "keys": "faq faqs questions answers help"}, {"title": "Is my treatment confidential?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes. NRC does not share a patient’s identity with anyone.", "answer": "Yes. NRC does not share a patient’s identity with anyone.", "keys": "confidentiality and cost"}, {"title": "What does treatment cost?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "It is free for UAE nationals. Fees apply for others; call 800 2252.", "answer": "It is free for UAE nationals. Fees apply for others; call 800 2252.", "keys": "confidentiality and cost"}, {"title": "Can I ask for an assessment anonymously?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes, without using your own account.", "answer": "Yes, without using your own account.", "keys": "confidentiality and cost"}, {"title": "How do I book an assessment?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Choose a date and time on TAMM; NRC calls to confirm.", "answer": "Choose a date and time on TAMM; NRC calls to confirm.", "keys": "appointments"}, {"title": "Can I come without an appointment?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes, but patients with appointments are seen first.", "answer": "Yes, but patients with appointments are seen first.", "keys": "appointments"}, {"title": "Who can book?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Anyone living in the UAE.", "answer": "Anyone living in the UAE.", "keys": "appointments"}, {"title": "Can someone book for me?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes: a relative, family member or friend.", "answer": "Yes: a relative, family member or friend.", "keys": "appointments"}, {"title": "Who can ask for a specialised consultation?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Any UAE resident. A specialist calls within 24 hours.", "answer": "Any UAE resident. A specialist calls within 24 hours.", "keys": "appointments"}, {"title": "Are meals and laundry provided?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes: three meals a day planned by a nutritionist, and laundry, free of charge.", "answer": "Yes: three meals a day planned by a nutritionist, and laundry, free of charge.", "keys": "staying at nrc"}, {"title": "Can I smoke?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Only in the designated areas.", "answer": "Only in the designated areas.", "keys": "staying at nrc"}, {"title": "Can I use my phone?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "No. Inpatients can make and receive calls through the switchboard and use NRC’s computers at set times.", "answer": "No. Inpatients can make and receive calls through the switchboard and use NRC’s computers at set times.", "keys": "staying at nrc"}, {"title": "Can family and friends visit?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes. Family involvement is part of treatment.", "answer": "Yes. Family involvement is part of treatment.", "keys": "staying at nrc"}, {"title": "Can I leave inpatient treatment early?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Voluntary patients can choose to leave.", "answer": "Voluntary patients can choose to leave.", "keys": "staying at nrc"}, {"title": "Is addiction treatable?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes. It is a chronic condition that can be treated.", "answer": "Yes. It is a chronic condition that can be treated.", "keys": "treatment"}, {"title": "Can I be treated as an outpatient?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Yes, if you meet the criteria.", "answer": "Yes, if you meet the criteria.", "keys": "treatment"}, {"title": "What levels of care does NRC offer?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "The full range, starting with an assessment that decides the right level.", "answer": "The full range, starting with an assessment that decides the right level.", "keys": "treatment"}, {"title": "Does NRC provide home care?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Some assessments and interventions, depending on need.", "answer": "Some assessments and interventions, depending on need.", "keys": "treatment"}, {"title": "Does NRC handle emergencies?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "No. Go to a hospital emergency department.", "answer": "No. Go to a hospital emergency department.", "keys": "treatment"}, {"title": "Does NRC treat physical disability?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "No.", "answer": "No.", "keys": "treatment"}, {"title": "Who can ask for an awareness workshop?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Companies, government entities and schools in the UAE.", "answer": "Companies, government entities and schools in the UAE.", "keys": "workshops and training"}, {"title": "What kinds are there?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "A workshop, longer and more detailed, and a lecture, shorter and for younger audiences.", "answer": "A workshop, longer and more detailed, and a lecture, shorter and for younger audiences.", "keys": "workshops and training"}, {"title": "What do I need?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "A formal letter, uploaded on TAMM.", "answer": "A formal letter, uploaded on TAMM.", "keys": "workshops and training"}, {"title": "How long does it take?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Up to two weeks.", "answer": "Up to two weeks.", "keys": "workshops and training"}, {"title": "How can I reach NRC?", "url": "/web/nrc-website/faq", "type": "FAQ", "text": "Toll-free 800 2252 · 02 306 0000 · info@nrc.gov.ae · PO Box 55001, Abu Dhabi", "answer": "Toll-free 800 2252 · 02 306 0000 · info@nrc.gov.ae · PO Box 55001, Abu Dhabi", "keys": "contact"}, {"title": "Complaints and suggestions", "url": "/web/nrc-website/complaints-and-suggestions", "type": "Page", "text": "Send a complaint or suggestion with the form. Patients can also dial 0 on the switchboard for Patients’ Affairs.", "answer": "Send a complaint or suggestion with the form. Patients can also dial 0 on the switchboard for Patients’ Affairs.", "keys": "complaint complaints suggestion feedback"}, {"title": "Report fraud", "url": "/web/nrc-website/report-fraud", "type": "Page", "text": "Employees, suppliers and anyone who works with NRC can report suspected or confirmed fraud. Your report is confidential.", "answer": "Employees, suppliers and anyone who works with NRC can report suspected or confirmed fraud. Your report is confidential.", "keys": "report fraud whistleblowing corruption"}, {"title": "Disclaimer", "url": "/web/nrc-website/disclaimer", "type": "Page", "text": "NRC is not responsible for loss or damage from using, or not being able to use, the website Links to other websites are for convenience; NRC is not responsible for their content Other websites may link to pages on this website", "answer": "NRC is not responsible for loss or damage from using, or not being able to use, the website Links to other websites are for convenience; NRC is not responsible for their content Other websites may link to pages on this website", "keys": "disclaimer"}, {"title": "Privacy policy", "url": "/web/nrc-website/privacy", "type": "Page", "text": "The website does not collect personal information unless you choose to give it Some services ask for details such as your identity and contact numbers If you email or contact NRC, it may keep your details to reply Only authorised staff can see personal information NRC takes measures to protect information from loss, misuse or change NRC may change the policy at any time without notice", "answer": "The website does not collect personal information unless you choose to give it Some services ask for details such as your identity and contact numbers If you email or contact NRC, it may keep your details to reply Only authorised staff can see personal information NRC takes measures to protect information from loss, misuse or change NRC may change the policy at any time without notice", "keys": "privacy"}, {"title": "Accessibility", "url": "/web/nrc-website/accessibility", "type": "Page", "text": "NRC wants the website to be easy for everyone to reach and use Recommended browsers: Chrome, Internet Explorer, Firefox, Opera, Safari Adobe PDF Reader is needed to open some files Screen sizes: 1024 × 768 minimum, 1920 × 1080 recommended", "answer": "NRC wants the website to be easy for everyone to reach and use Recommended browsers: Chrome, Internet Explorer, Firefox, Opera, Safari Adobe PDF Reader is needed to open some files Screen sizes: 1024 × 768 minimum, 1920 × 1080 recommended", "keys": "accessibility"}, {"title": "Home", "url": "/web/nrc-website", "type": "Page", "text": "The National Rehabilitation Center (NRC) gives hope to people living with addiction. Book an assessment, request a consultation or call 800 2252, toll-free.", "answer": "The National Rehabilitation Center (NRC) gives hope to people living with addiction. Book an assessment, request a consultation or call 800 2252, toll-free.", "keys": "home nrc national rehabilitation center addiction help"}];


/* ---- assets/js/kit.js ---- */
;/* Prototype kit: behaviour for every page of every entity site (ZAPIA, Awqaf, ...). Per-site settings come from window.SITE (assets/js/site.js). No framework, no build step at runtime.
   Pages are static HTML generated by tools/build.py; this file adds the interactions:
   top bar (scroll, highlight, Work with us panel, search, menu), accessibility panel, endorsement, section index,
   accordions, filters, hero films, the assistant, search results, forms, toasts and reveals. */
(function(){
  'use strict';
  const D=document,H=D.documentElement,SITE=window.SITE||{};
  H.classList.remove('no-js');
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let reduce=mq.matches;
  const $=(s,r)=>(r||D).querySelector(s), $$=(s,r)=>[...(r||D).querySelectorAll(s)];
  const I={
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arrow:'<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    spark:'<svg class="sp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  /* ---------- toast ---------- */
  const toastEl=D.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');D.body.appendChild(toastEl);
  let tt;const toast=m=>{toastEl.textContent=m;toastEl.classList.add('is-on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('is-on'),2600)};
  window.ZToast=toast;

  /* ---------- top bar ---------- */
  const strip=$('.strip'),bar=$('.bar');
  if(strip){
    /* the bar keeps its scrolled look from the top of the page and never changes while scrolling (review: no motion in the menu) */
    strip.classList.add('is-solid','is-still');
    const nav=$('.nav',strip),hl=nav&&$('.hl',nav);
    /* the nav never squeezes: if the links cannot keep their spacing in the narrowest (scrolled) bar, the bar uses the menu instead */
    if(nav){const bar=$('.bar',strip);const fit=()=>{const solid=strip.classList.contains('is-solid');strip.classList.remove('is-compact');
        bar.style.transition='none';strip.classList.add('is-solid');$$('.visit,.visit .lbl',strip).forEach(n=>n.style.transition='none');void bar.offsetWidth;
        const ls=$$(':scope>a,:scope>.dd>button',nav),need=ls.length?ls[ls.length-1].getBoundingClientRect().right-ls[0].getBoundingClientRect().left+12:0;
        const tight=getComputedStyle(nav).display!=='none'&&need>nav.clientWidth+2;
        void bar.offsetWidth;bar.style.transition='';$$('.visit,.visit .lbl',strip).forEach(n=>n.style.transition='');
        strip.classList.toggle('is-compact',tight)};
      fit();addEventListener('resize',fit);D.fonts&&D.fonts.ready.then(fit);
      /* the bar's call to action: its full label width, so hovering the folded icon can widen the bar by exactly that much */
      const cta=$('.visit .lbl',strip);const ctaW=()=>{if(cta)bar.style.setProperty('--cta-w',(cta.scrollWidth+20)+'px')};ctaW();D.fonts&&D.fonts.ready.then(ctaW)}
    if(nav&&hl){
      /* measured against the nav itself, so the Work with us button (inside its own wrapper) is placed correctly */
      const move=a=>{const n=nav.getBoundingClientRect(),r=a.getBoundingClientRect();hl.style.width=r.width+'px';hl.style.transform=`translateX(${(r.left-n.left).toFixed(1)}px)`};
      $$(':scope>a,:scope>.dd>button',nav).forEach(a=>{
        a.addEventListener('pointerenter',()=>{if(!nav.classList.contains('is-hover')){hl.style.transition='none';move(a);void hl.offsetWidth;hl.style.transition=''}nav.classList.add('is-hover');move(a)});
        a.addEventListener('focus',()=>{nav.classList.add('is-hover');move(a)});a.addEventListener('blur',()=>nav.classList.remove('is-hover'));
      });
      nav.addEventListener('pointerleave',()=>nav.classList.remove('is-hover'));
    }
    /* Work with us: opens on click and on hover; Esc and outside click close it */
    $$('.dd',strip).forEach(dd=>{
      const b=$('button',dd);let t,hov=0;
      const set=o=>{dd.classList.toggle('is-open',o);b.setAttribute('aria-expanded',String(o))};
      /* a click right after the hover opened it keeps it open (otherwise the click would close what the hover just opened) */
      /* a section with its own page (data-href): its name opens that page, its arrow (or hovering) opens the menu (review) */
      b.addEventListener('click',e=>{if(b.dataset.href&&!e.target.closest('.chev')){location.href=b.dataset.href;return}
        if(Date.now()-hov<600&&dd.classList.contains('is-open'))return;set(!dd.classList.contains('is-open'))});
      b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();set(true);const a=$('.dd-panel a',dd);a&&a.focus()}});
      dd.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(t);if(!dd.classList.contains('is-open'))hov=Date.now();set(true)}});
      dd.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')t=setTimeout(()=>set(false),180)});
      addEventListener('keydown',e=>{if(e.key==='Escape'&&dd.classList.contains('is-open')){set(false);b.focus()}});
      D.addEventListener('pointerdown',e=>{if(!dd.contains(e.target))set(false)});
    });
    /* search (EMAN round 1, #204, as on apple.com): the icon opens a panel under the strip with one large field and
       quick links, the page dimmed behind it; Esc, the dim area or the icon close it */
    const sf=$('.search',strip);
    if(sf){const btn=$('button',sf),inl=$('input',sf);if(inl)inl.tabIndex=-1;btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
      const EXT='<svg class="ext" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M23.25 8.25V0.75H15.75M23.25 0.75L9.49878 14.5012M19.5 13.2488V20.7488C19.5 21.4125 19.2375 22.05 18.7687 22.5187C18.3 22.9875 17.6625 23.25 16.9988 23.25H3.25125C2.5875 23.25 1.95 22.9875 1.48125 22.5187C1.0125 22.05 0.75 21.4125 0.75 20.7488V7.00125C0.75 6.3375 1.0125 5.7 1.48125 5.23125C1.95 4.7625 2.5875 4.5 3.25125 4.5H10.7513"/></svg>';
      /* quick links: this site's own top navigation, then Get in touch (SITE.ql can set them instead) */
      const QL=SITE.ql||(()=>{const seen=new Set(),out=[];$$('.nav a[href]',strip).forEach(a=>{const h=a.getAttribute('href');const t=(a.querySelector('b')||a).textContent.trim();
        if(!h||h==='#'||!t||/^index\.html/.test(h)||seen.has(h))return;seen.add(h);out.push([t,h,/^https?:/.test(h)?1:0])});
        if(!seen.has('/web/nrc-website/contact'))out.push(['Get in touch','/web/nrc-website/contact']);return out.slice(0,6)})();
      const drop=D.createElement('div');drop.className='sdrop';
      drop.innerHTML=`<div class="sdrop__scrim" data-sclose></div><div class="sdrop__panel" role="dialog" aria-modal="true" aria-label="Search this website"><div class="sdrop__in">
        <form class="sdrop__form" action="/web/nrc-website/search" role="search"><svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M23.25 23.25L17.8762 17.8762M10.7513 20.7488C16.2713 20.7488 20.7488 16.2713 20.7488 10.7513C20.7488 5.2275 16.2713 0.75 10.7513 0.75C5.2275 0.75 0.75 5.2275 0.75 10.7513C0.75 16.2713 5.2275 20.7488 10.7513 20.7488Z"/></svg>
          <label class="sr-only" for="sdrop-q">Search this website</label><input id="sdrop-q" name="q" type="search" autocomplete="off" placeholder="Search this website">
          <button type="button" class="sdrop__x" data-sclose aria-label="Close search">${I.x}</button></form>
        <p class="sdrop__h">Quick links</p><ul class="sdrop__ql">${QL.map(([t,u,ext])=>`<li><a href="${u}"${ext?' target="_blank" rel="noopener"':''}>${ext?EXT:I.arrow}<span>${t}</span></a></li>`).join('')}</ul></div></div>`;
      D.body.appendChild(drop);const panel=$('.sdrop__panel',drop),inp=$('#sdrop-q',drop);panel.inert=true;
      const set=(o,back)=>{drop.classList.toggle('is-open',o);panel.inert=!o;btn.setAttribute('aria-expanded',String(o));D.body.classList.toggle('lock',o);
        if(o)setTimeout(()=>inp.focus({preventScroll:true}),reduce?0:120);else{inp.value='';if(back)btn.focus({preventScroll:true})}};
      btn.addEventListener('click',e=>{e.preventDefault();set(!drop.classList.contains('is-open'))});
      sf.addEventListener('submit',e=>{e.preventDefault();set(true)});
      drop.addEventListener('click',e=>{if(e.target.closest('[data-sclose]'))set(false,true)});
      $('form',drop).addEventListener('submit',e=>{if(!inp.value.trim()){e.preventDefault();inp.focus()}});
      addEventListener('keydown',e=>{if(e.key==='Escape'&&drop.classList.contains('is-open'))set(false,true)});
    }
    /* menu (narrow screens) */
    const menu=$('#menu'),mb=$('.burger');
    if(menu&&mb){menu.inert=true;
      const set=o=>{menu.classList.toggle('is-open',o);menu.inert=!o;mb.setAttribute('aria-expanded',String(o));if(o)setTimeout(()=>{const a=$('input,a',menu);a&&a.focus({preventScroll:true})},reduce?0:200)};
      mb.addEventListener('click',()=>set(!menu.classList.contains('is-open')));
      addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('is-open')){set(false);mb.focus()}});
      D.addEventListener('pointerdown',e=>{if(menu.classList.contains('is-open')&&!menu.contains(e.target)&&!mb.contains(e.target))set(false)});
    }
  }

  /* ---------- language: Arabic follows in the next pass ---------- */
  D.addEventListener('click',e=>{if(e.target.closest('[data-lang]')){e.preventDefault();toast('The Arabic version of this website comes next.')}});

  /* ---------- accessibility panel (as on the main gate) ---------- */
  (function(){
    const ic={
      con:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/></svg>',
      spc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
      lnk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
      mot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/></svg>',
      rst:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>'};
    const row=(k,i,t,d)=>`<li><button type="button" class="ax-row" role="switch" aria-checked="false" data-ax="${k}"><span class="ax-ic">${ic[i]}</span><span class="ax-tx"><span class="t">${t}</span><span class="d">${d}</span></span><span class="sw" aria-hidden="true"></span></button></li>`;
    const p=D.createElement('div');p.className='ax';p.innerHTML=`<div class="ax-scrim" data-ax-close></div>
      <aside class="ax-sheet" role="dialog" aria-modal="true" aria-labelledby="ax-h" tabindex="-1">
        <div class="ax-head"><div><h2 id="ax-h">Accessibility</h2><p>Adjust this website to suit you. Your choices are remembered on this device.</p></div>
          <button type="button" class="x" data-ax-close aria-label="Close">${I.x}</button></div>
        <div class="ax-body">
          <section><p class="ax-label">Text size</p><div class="ax-seg" role="radiogroup" aria-label="Text size">
            <button type="button" role="radio" data-size="0"><span style="font-size:15px">A</span>Standard</button>
            <button type="button" role="radio" data-size="1"><span style="font-size:19px">A</span>Large</button>
            <button type="button" role="radio" data-size="2"><span style="font-size:23px">A</span>Larger</button></div></section>
          <ul class="ax-list">${row('contrast','con','Higher contrast','Stronger text and edges')}${row('spacing','spc','Reading spacing','More space between letters, words and lines')}${row('links','lnk','Underline links','Every link is underlined')}${row('motion','mot','Stop animations','Pause films and moving effects')}</ul>
          <section><p class="ax-label">This page</p><div class="ax-share"><button type="button" class="btn" data-copy>Copy link<span class="disc">${I.arrow}</span></button><button type="button" class="btn" data-share>Share<span class="disc">${I.arrow}</span></button></div></section>
          <button type="button" class="ax-reset" data-ax-reset>${ic.rst}Reset all</button>
        </div></aside>`;
    D.body.appendChild(p);
    const sheet=$('.ax-sheet',p);sheet.inert=true;let opener=null;
    const KEY=(SITE.key||'site')+'-a11y';let st={size:0,contrast:false,spacing:false,links:false,motion:false};
    try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(x){}
    const apply=()=>{H.dataset.axSize=String(st.size);H.classList.toggle('ax-contrast',!!st.contrast);H.classList.toggle('ax-spacing',!!st.spacing);
      H.classList.toggle('ax-links',!!st.links);H.classList.toggle('ax-still',!!st.motion);reduce=mq.matches||!!st.motion;window.ZHero&&window.ZHero();window.ZMotion&&window.ZMotion();
      $$('video[data-hero]').forEach(v=>{if(reduce)v.pause();else if(!v.dataset.userPaused)v.play().catch(()=>{})});
      $$('[data-size]',p).forEach(b=>b.setAttribute('aria-checked',String(+b.dataset.size===st.size)));
      $$('[data-ax]',p).forEach(b=>b.setAttribute('aria-checked',String(!!st[b.dataset.ax])));
      try{localStorage.setItem(KEY,JSON.stringify(st))}catch(x){}};
    const set=(o,b)=>{p.classList.toggle('is-open',o);sheet.inert=!o;D.body.classList.toggle('lock',o);$$('[data-a11y]').forEach(x=>x.setAttribute('aria-expanded',String(o)));
      if(o){opener=b||D.activeElement;setTimeout(()=>{($('[data-size][aria-checked="true"]',p)||sheet).focus({preventScroll:true})},reduce?0:260)}else if(opener)opener.focus({preventScroll:true})};
    p.addEventListener('click',e=>{const s=e.target.closest('[data-size]'),t=e.target.closest('[data-ax]');
      if(s){st.size=+s.dataset.size;apply()} if(t){st[t.dataset.ax]=!st[t.dataset.ax];apply()}
      if(e.target.closest('[data-ax-reset]')){st={size:0,contrast:false,spacing:false,links:false,motion:false};apply();toast('Settings reset')}
      if(e.target.closest('[data-ax-close]'))set(false)});
    addEventListener('keydown',e=>{if(!p.classList.contains('is-open'))return;if(e.key==='Escape'){e.preventDefault();set(false)}
      if(e.key==='Tab'){const f=$$('button',sheet).filter(b=>b.offsetParent);const a=f[0],z=f[f.length-1];
        if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus()}}});
    D.addEventListener('click',e=>{const b=e.target.closest('[data-a11y]');if(b){e.preventDefault();set(!p.classList.contains('is-open'),b)}});
    mq.addEventListener&&mq.addEventListener('change',apply);
    apply();
  })();
  /* copy and share */
  D.addEventListener('click',e=>{
    if(e.target.closest('[data-copy]')){navigator.clipboard&&navigator.clipboard.writeText(location.href).then(()=>toast('Link copied'),()=>toast('Copy the address from your browser bar'))}
    if(e.target.closest('[data-share]')){if(navigator.share)navigator.share({title:D.title,url:location.href}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(location.href);toast('Link copied')}}
  });

  /* ---------- endorsement: shows its label on arrival, then folds to the shield; Learn more opens the how-to-check panel ---------- */
  const tr=$('.trust');
  if(tr){const face=$('.trust__face',tr),panel=$('.trust__panel',tr);panel.inert=true;
    const set=o=>{tr.classList.toggle('is-open',o);panel.inert=!o;face.setAttribute('aria-expanded',String(o));if(o)setTimeout(()=>$('.x',panel).focus({preventScroll:true}),reduce?0:200)};
    face.addEventListener('click',()=>set(!tr.classList.contains('is-open')));
    $('.x',panel).addEventListener('click',()=>{set(false);face.focus()});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&tr.classList.contains('is-open')){set(false);face.focus()}});
    D.addEventListener('pointerdown',e=>{if(!tr.contains(e.target))set(false)});
    /* the endorsement opens by itself only on the first page of a visit; later pages show the closed badge */
    let seen=false;try{seen=sessionStorage.getItem((SITE.key||'site')+'-trust-seen')==='1';sessionStorage.setItem((SITE.key||'site')+'-trust-seen','1')}catch(e){}
    if(!seen){tr.classList.add('is-peek');setTimeout(()=>tr.classList.remove('is-peek'),5000);
      addEventListener('scroll',function once(){if(scrollY>40){tr.classList.remove('is-peek');removeEventListener('scroll',once)}},{passive:true})}
  }

  /* ---------- hero films: muted, looping; one control; still frame when motion is reduced ---------- */
  $$('video[data-hero]').forEach(v=>{
    const b=v.closest('.hero').querySelector('.vid-toggle');
    const sync=()=>{if(!b)return;b.setAttribute('aria-label',v.paused?'Play the film':'Pause the film');b.innerHTML=v.paused?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'};
    v.addEventListener('play',sync);v.addEventListener('pause',sync);
    if(reduce)v.pause();else v.play().catch(()=>{});sync();
    b&&b.addEventListener('click',()=>{if(v.paused){delete v.dataset.userPaused;v.play()}else{v.dataset.userPaused='1';v.pause()}});
  });

  /* ---------- section index: tabs and panels; auto-advance every 6 s ----------
     The timer pauses while the pointer is on the big card (not the tabs), while anything in the section has keyboard focus,
     and while the section is off screen. A pause holds the remaining time: leaving the card continues the timer, it never restarts it.
     The bar under the active tab is a CSS animation paused and resumed with the same class, so it stays in step. */
  /* Whole card clickable (Ahmad, 23 Oct): a card marked data-hit opens its own main link from a click anywhere on it. The link stays
     the one keyboard stop, so tab order and screen readers are unchanged; selecting text does not navigate. */
  document.addEventListener('click',ev=>{const c=ev.target.closest('[data-hit]');
    if(!c||ev.target.closest('a,button,input,select,textarea,label,summary')||String(getSelection()).trim())return;
    const a=c.querySelector('a[href]');if(a)a.click()});
  $$('.index').forEach(ix=>{
    const DUR=6000,tabs=$$('.index__tab',ix),panels=$$('.index__panel',ix);
    let i=0,timer=0,left=DUR,startedAt=0,hover=false,focus=false,offscreen=true,stopped=false;
    /* once someone picks a tab, it stays: the row stops moving on its own (review: let people stop it instead of it moving on) */
    const blocked=()=>reduce||hover||focus||offscreen||stopped;
    const hold=()=>{if(timer){clearTimeout(timer);timer=0;left=Math.max(0,left-(Date.now()-startedAt))}ix.classList.add('is-paused')};
    const run=()=>{if(timer)return;if(blocked()){hold();return}ix.classList.remove('is-paused');startedAt=Date.now();timer=setTimeout(()=>{timer=0;go(i+1)},left)};
    const update=()=>{if(blocked())hold();else run()};
    /* a new tab starts a fresh 6 s and a fresh bar */
    const go=(n,f)=>{i=(n+tabs.length)%tabs.length;tabs.forEach((t,k)=>{t.setAttribute('aria-selected',String(k===i));t.tabIndex=k===i?0:-1});
      panels.forEach((p,k)=>p.classList.toggle('is-on',k===i));if(f)tabs[i].focus();
      clearTimeout(timer);timer=0;left=DUR;ix.classList.remove('is-running');void ix.offsetWidth;if(!reduce&&!stopped)ix.classList.add('is-running');update()};
    const stop=()=>{stopped=true;ix.classList.add('is-stopped');ix.classList.remove('is-running')};
    tabs.forEach((t,k)=>{t.addEventListener('click',()=>{stop();go(k)});t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();stop();go(i+1,true)}if(e.key==='ArrowLeft'){e.preventDefault();stop();go(i-1,true)}})});
    panels.forEach(p=>{p.addEventListener('pointerenter',()=>{hover=true;update()});p.addEventListener('pointerleave',()=>{hover=false;update()})});
    ix.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){focus=true;update()}});
    ix.addEventListener('focusout',e=>{if(!ix.contains(e.relatedTarget)){focus=false;update()}});
    new IntersectionObserver(es=>es.forEach(en=>{offscreen=!en.isIntersecting;update()}),{threshold:.35}).observe(ix);
    go(0);
  });

  /* ---------- accordions ---------- */
  $$('.acc__btn').forEach(b=>{const it=b.closest('.acc__item'),pn=$('.acc__panel',it);pn.inert=!it.classList.contains('is-open');
    b.addEventListener('click',()=>{const o=!it.classList.contains('is-open');it.classList.toggle('is-open',o);b.setAttribute('aria-expanded',String(o));pn.inert=!o})});

  /* ---------- filters on listings (chips set a category; cards carry data-cat) ---------- */
  $$('[data-filters]').forEach(g=>{const scope=D.getElementById(g.dataset.filters);
    g.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;
      $$('[data-f]',g).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      let n=0;$$('[data-cat]',scope).forEach(c=>{const on=b.dataset.f==='all'||c.dataset.cat.split(' ').includes(b.dataset.f);c.hidden=!on;if(on)n++});
      const cnt=D.querySelector(`[data-count="${g.dataset.filters}"]`);if(cnt)cnt.textContent=n+(n===1?' item':' items')})});
  /* ?f=<category> in the address opens a list already filtered (e.g. the footer's Endowments / Minors' funds links) */
  {const f=new URLSearchParams(location.search).get('f');if(f){const b=$(`[data-filters] [data-f="${CSS.escape(f)}"]`);b&&b.click()}}

  /* ---------- links whose destination the entity has not confirmed yet: a note instead of a dead link ---------- */
  D.addEventListener('click',e=>{if(e.target.closest('[data-soon]')){e.preventDefault();toast('This link is added when the destination is confirmed.')}});
  /* the enquiry form can arrive with its category chosen (/web/nrc-website/contact?c=partnership) */
  const pre=new URLSearchParams(location.search).get('c'),sel=$('#f-cat');if(pre&&sel){const o=[...sel.options].find(o=>o.value===pre);if(o)sel.value=pre}

  /* ---------- downloads ---------- */
  D.addEventListener('click',e=>{if(e.target.closest('a[download]'))toast('Download started')});

  /* ---------- forms: check, then confirm (nothing leaves this demo) ---------- */
  $$('form[data-enquiry]').forEach(f=>{
    f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
      $$('[required]',f).forEach(i=>{const fd=i.closest('.field,.check');const bad=i.type==='checkbox'?!i.checked:i.type==='email'?!/^\S+@\S+\.\S+$/.test(i.value):!i.value.trim();fd&&fd.classList.toggle('is-bad',bad);if(bad&&ok){ok=false;i.focus()}});
      if(!ok)return;f.reset();toast(f.dataset.sent||'Thank you. Your enquiry is sent. We reply by email.')})});

  /* ---------- the assistant ---------- */
  const IDX=window.SITE_INDEX||window.ZAPIA_INDEX||[];
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,' ');
  /* words that appear on almost every page carry no meaning for ranking */
  const STOP=new Set(('a an and are at be by can do for from how i in is it me my of on or the to what when where which who why with you your does abu dhabi us we our '+(SITE.stop||'')).trim().split(/\s+/));
  const terms=q=>norm(q).split(/\s+/).filter(w=>w.length>1&&!STOP.has(w));
  const hits=(it,ts)=>{let s=0,n=0;const t=norm(it.title),b=norm(it.text+' '+(it.keys||''));ts.forEach(w=>{const stem=w.replace(/(ies|es|s)$/,'');/* engine:search-words */const wre=new RegExp('(^|\\s)'+(stem||w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));const a=wre.test(t),c=wre.test(b);if(a)s+=5;if(c)s+=2;if(a||c)n++});return{s,n}};
  /* strict (search page): every word must be found, then pages with most of the words; loose (assistant): any word, ranked */
  const find=(q,strict)=>{const ts=terms(q);if(!ts.length)return[];const r=IDX.map(it=>Object.assign({it},hits(it,ts))).filter(x=>x.n>0);
    let keep=r;if(strict){keep=r.filter(x=>x.n===ts.length);if(!keep.length&&ts.length>2)keep=r.filter(x=>x.n>=Math.ceil(ts.length*2/3))}
    return keep.sort((a,b)=>b.n-a.n||b.s-a.s).map(x=>x.it)};
  window.ZFind=find;
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let asst;
  function buildAsst(){
    asst=D.createElement('div');asst.className='asst asst--chat3';asst.innerHTML=`<div class="asst__scrim" data-asst-close></div>
      <section class="asst__sheet" role="dialog" aria-modal="true" aria-labelledby="asst-h">
        <div class="asst__head"><div><h2 id="asst-h">Ask the assistant</h2><p>Answers come from this website’s pages. Check the source before you act.</p></div>
          <button type="button" class="x" data-asst-close aria-label="Close">${I.x}</button></div>
        <div class="asst__log" aria-live="polite"></div>
        <div class="asst__in"><div class="ask"><form><canvas class="zorb" data-size="30" aria-hidden="true"></canvas><input type="text" name="q" autocomplete="off" aria-label="Your question" placeholder="Ask in your own words"><button type="submit">Ask${I.send}</button></form></div></div>
      </section>`;
    D.body.appendChild(asst);window.ZOrbs&&window.ZOrbs(asst);
    /* engine:asst-chat */ /* chat v3 (DGE Option 2, abb 26 Oct): an answer reads as plain text after a quiet search step, with small
       numbered sources, icon actions and related questions, so it never looks like a ready prompt. The frame stays this site's own */
    const qa=(s,r)=>[...(r||D).querySelectorAll(s)];
    const log=$('.asst__log',asst),form=$('form',asst),inp=$('input',form),send=$('button[type="submit"]',form),newb=$('[data-asst-new]',asst),asked=new Set(),SUG=SITE.sugg||[];
    const full=()=>asst.classList.add('is-full');inp.addEventListener('input',()=>{if(inp.value.trim())full()});
    const AI={copy:'<path d="M4 16C2.9 16 2 15.1 2 14V4C2 2.9 2.9 2 4 2H14C15.1 2 16 2.9 16 4M10 8H20C21.1046 8 22 8.89543 22 10V20C22 21.1046 21.1046 22 20 22H10C8.89543 22 8 21.1046 8 20V10C8 8.89543 8.89543 8 10 8Z"/>',
      check:'<path d="M20 6L9 17L4 12"/>',
      up:'<path d="M7 10V22M15 5.88L14 10H19.83C20.1405 10 20.4467 10.0723 20.7244 10.2111C21.0021 10.35 21.2437 10.5516 21.43 10.8C21.6163 11.0484 21.7422 11.3367 21.7977 11.6422C21.8533 11.9477 21.8369 12.2619 21.75 12.56L19.42 20.56C19.2988 20.9754 19.0462 21.3404 18.7 21.6C18.3538 21.8596 17.9327 22 17.5 22H4C3.46957 22 2.96086 21.7893 2.58579 21.4142C2.21071 21.0391 2 20.5304 2 20V12C2 11.4696 2.21071 10.9609 2.58579 10.5858C2.96086 10.2107 3.46957 10 4 10H6.76C7.13208 9.9998 7.49674 9.89581 7.81296 9.69972C8.12917 9.50363 8.38442 9.22321 8.55 8.89L12 2C12.4716 2.00584 12.9357 2.11817 13.3578 2.3286C13.7799 2.53902 14.1489 2.84211 14.4374 3.2152C14.7259 3.5883 14.9263 4.02176 15.0237 4.4832C15.1212 4.94464 15.113 5.42213 15 5.88Z"/>',
      down:'<path d="M17 14V2M9.00004 18.12L10 14H4.17004C3.85955 14 3.55333 13.9277 3.27562 13.7889C2.99791 13.65 2.75634 13.4484 2.57004 13.2C2.38375 12.9516 2.25785 12.6633 2.2023 12.3578C2.14676 12.0523 2.16311 11.7381 2.25004 11.44L4.58004 3.44C4.70121 3.02457 4.95385 2.65964 5.30004 2.4C5.64624 2.14036 6.0673 2 6.50004 2H20C20.5305 2 21.0392 2.21071 21.4143 2.58579C21.7893 2.96086 22 3.46957 22 4V12C22 12.5304 21.7893 13.0391 21.4143 13.4142C21.0392 13.7893 20.5305 14 20 14H17.24C16.868 14.0002 16.5033 14.1042 16.1871 14.3003C15.8709 14.4964 15.6156 14.7768 15.45 15.11L12 22C11.5285 21.9942 11.0643 21.8818 10.6422 21.6714C10.2202 21.461 9.85112 21.1579 9.56264 20.7848C9.27416 20.4117 9.07373 19.9782 8.97631 19.5168C8.87889 19.0554 8.887 18.5779 9.00004 18.12Z"/>',
      speak:'<path d="M15.54 8.46005C16.4774 9.39769 17.0039 10.6692 17.0039 11.9951C17.0039 13.3209 16.4774 14.5924 15.54 15.5301M19.07 4.93005C20.9447 6.80533 21.9979 9.34841 21.9979 12.0001C21.9979 14.6517 20.9447 17.1948 19.07 19.0701M11 5.00005L6 9.00005H2V15.0001H6L11 19.0001V5.00005Z"/>',
      stop:'<path d="M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z"/>',
      share:'<path d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12M8 6L12 2L16 6M12 2V15"/>',
      again:'<path d="M3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.516 3.00947 16.931 3.99122 18.74 5.74L21 8M16 8H21V3M21 12C21 14.3869 20.0518 16.6761 18.364 18.364C16.6761 20.0518 14.3869 21 12 21C9.48395 20.9905 7.06897 20.0088 5.26 18.26L3 16M3 21V16H8"/>',
      more:'<path d="M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13Z"/><path d="M19 13C19.5523 13 20 12.5523 20 12C20 11.4477 19.5523 11 19 11C18.4477 11 18 11.4477 18 12C18 12.5523 18.4477 13 19 13Z"/><path d="M5 13C5.55228 13 6 12.5523 6 12C6 11.4477 5.55228 11 5 11C4.44772 11 4 11.4477 4 12C4 12.5523 4.44772 13 5 13Z"/>',
      flag:'<path d="M4 15C4 15 5 14 8 14C11 14 13 16 16 16C19 16 20 15 20 15V3C20 3 19 4 16 4C13 4 11 2 8 2C5 2 4 3 4 3V15ZM4 15V22"/>'};
    const ai=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AI[k]}</svg>`;
    const XT='<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>',NEWTAB='<span class="sr-only"> (opens in a new tab)</span>';
    const chips=list=>list.length?`<div class="sugg">${list.map(q=>`<button type="button"><span>${esc(q)}</span>${I.arrow}</button>`).join('')}</div>`:'';
    const hello=()=>{log.innerHTML=`<div class="asst__hello"><p class="asst__hi">Hello. Ask about us in your own words, or start with one of these.</p>${chips(SUG)}</div>`;if(newb)newb.hidden=true;asked.clear()};
    hello();
    /* a page counts only when it holds the question's words as words (a word that starts with the term), for at least half the terms */
    const wordHit=(it,w)=>{const st=w.replace(/(ies|es|s)$/,'')||w;return new RegExp('(^|\\s)'+st.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(norm(it.title+' '+it.text+' '+(it.keys||'')))};
    const relevant=q=>{const ts=terms(q);if(!ts.some(w=>w.length>=3))return null;const need=Math.max(1,Math.ceil(ts.length/2));
      return find(q).filter(it=>ts.filter(w=>wordHit(it,w)).length>=need).slice(0,3)};
    const related=q=>SUG.filter(x=>x!==q&&!asked.has(x)).slice(0,3);
    const relHTML=q=>{const l=related(q);return l.length?`<div class="rel"><p class="rel__lbl">Related</p>${l.map(x=>`<button type="button" class="rel__q">${I.arrow}<span>${esc(x)}</span></button>`).join('')}</div>`:''};
    const stream=(el,text)=>new Promise(res=>{if(reduce){el.textContent=text;return res()}const ws=text.split(/(\s+)/);let i=0;
      const step=()=>{i+=4;el.textContent=ws.slice(0,i).join('');log.scrollTop=log.scrollHeight;i<ws.length?setTimeout(step,26):res()};step()});
    const acts=q=>{const t=D.createElement('div');t.className='msg-acts';t.setAttribute('role','toolbar');t.setAttribute('aria-label','Answer actions');t.dataset.q=q;
      t.innerHTML=`<button type="button" data-act="copy" aria-label="Copy" title="Copy">${ai('copy')}</button>`
        +`<button type="button" data-act="up" aria-label="Good answer" aria-pressed="false" title="Good answer">${ai('up')}</button>`
        +`<button type="button" data-act="down" aria-label="Bad answer" aria-pressed="false" title="Bad answer">${ai('down')}</button>`
        +`<button type="button" data-act="speak" aria-label="Read aloud" aria-pressed="false" title="Read aloud">${ai('speak')}</button>`
        +`<button type="button" data-act="share" aria-label="Share" title="Share">${ai('share')}</button>`
        +`<button type="button" data-act="again" aria-label="Answer again" title="Answer again">${ai('again')}</button>`
        +`<span class="msg-acts__more"><button type="button" data-act="more" aria-label="More" aria-haspopup="true" aria-expanded="false" title="More">${ai('more')}</button>`
        +`<span class="msg-acts__menu" hidden><button type="button" data-act="report">${ai('flag')}<span>Report this answer</span></button></span></span>`;return t};
    /* every page link in an answer opens in a new tab, so the conversation stays; its icon says it leaves */
    const leave=b=>qa('.src a',b).forEach(a=>{a.target='_blank';a.rel='noopener';const r=a.querySelector('.arr');if(r)r.outerHTML=XT;else if(!a.querySelector('.ext'))a.insertAdjacentHTML('beforeend',XT);if(!a.querySelector('.sr-only'))a.insertAdjacentHTML('beforeend',NEWTAB)});
    const answer=q=>{full();const h=$('.asst__hello',log);if(h)h.remove();if(newb)newb.hidden=false;asked.add(q);
      const me=D.createElement('div');me.className='msg msg--me';me.textContent=q;log.appendChild(me);
      const bot=D.createElement('div');bot.className='msg msg--bot';bot.innerHTML=`<p class="msg__step is-busy"><span class="msg__dots" aria-hidden="true"><i></i><i></i><i></i></span>Searching this website</p>`;
      log.appendChild(bot);log.scrollTop=log.scrollHeight;
      const r=relevant(q);
      setTimeout(()=>{const st=$('.msg__step',bot);st.classList.remove('is-busy');
        if(r===null){st.innerHTML=`${ai('check')}Searched this website`;
          bot.insertAdjacentHTML('beforeend',`<p class="msg__a">I’m not sure what you mean by “${esc(q)}”. Try a few more words, or pick one of these.</p>${chips(related(q))}`);bot.appendChild(acts(q))}
        else if(!r.length){st.innerHTML=`${ai('check')}Searched this website, no page matched`;
          const tail=`call <a href="tel:${SITE.tel||''}">${SITE.phone||''}</a>, or write to us on <a href="/web/nrc-website/contact">${SITE.contactLabel||'Get in touch'}</a>.`;
          /* nothing matched: the closest pages (window.ZNearMsg) instead of a dead end */
          bot.insertAdjacentHTML('beforeend',`<div class="msg__a">${(window.ZNearMsg&&window.ZNearMsg(q,'You can also try other words, '+tail))||'I could not find that on this website. Try other words, '+tail}</div>`);leave(bot);bot.appendChild(acts(q))}
        else{st.innerHTML=`${ai('check')}Searched this website · ${r.length} ${r.length>1?'pages':'page'}`;
          const a=D.createElement('p');a.className='msg__a';bot.appendChild(a);
          stream(a,r[0].answer||r[0].text).then(()=>{bot.insertAdjacentHTML('beforeend',
            `<div class="src"><span class="src__lbl">Sources</span>${r.map((x,i)=>`<a href="${x.url}" target="_blank" rel="noopener" title="${esc(x.title)}"><b>${i+1}</b><span class="src__t">${esc(x.title)}</span>${XT}${NEWTAB}</a>`).join('')}</div>`+
            relHTML(q));const rl=$('.rel',bot);bot.insertBefore(acts(q),rl);
            log.scrollTop=log.scrollHeight})}
        log.scrollTop=log.scrollHeight},reduce?0:650)};
    if(send&&send.classList.contains('asst__send')){send.disabled=true;inp.addEventListener('input',()=>{send.disabled=!inp.value.trim()})}
    form.addEventListener('submit',e=>{e.preventDefault();const q=inp.value.trim();if(!q)return;inp.value='';if(send&&send.classList.contains('asst__send'))send.disabled=true;answer(q)});
    const said=m=>($('.msg__a',m)||m).textContent.trim(),withSrc=m=>said(m)+(qa('.src a',m).length?'\n'+qa('.src a',m).map(a=>a.href).join('\n'):'');
    const flash=(b,k)=>{const o=b.innerHTML;b.innerHTML=ai(k);setTimeout(()=>{b.innerHTML=o},1500)};
    asst.addEventListener('click',e=>{const s=e.target.closest('.sugg button,.rel__q');if(s)answer(s.textContent.trim());if(e.target.closest('[data-asst-close]'))setA(false);
      if(e.target.closest('[data-asst-new]')){hello();inp.focus({preventScroll:true})}
      const b=e.target.closest('[data-act]');if(!b)return;const bar=b.closest('.msg-acts'),bot=bar.closest('.msg--bot')||bar.previousElementSibling,q=bar.dataset.q,a=b.dataset.act;
      if(a==='copy'){if(navigator.clipboard)navigator.clipboard.writeText(withSrc(bot)).then(()=>{flash(b,'check');toast('Answer copied')},()=>toast('Select the answer to copy it'))}
      else if(a==='up'||a==='down'){const on=b.getAttribute('aria-pressed')!=='true';qa('[data-act="up"],[data-act="down"]',bar).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(on));if(on)toast('Thank you for your feedback')}
      else if(a==='speak'){if(!('speechSynthesis' in window)){toast('Reading aloud is not available in this browser');return}
        const on=b.getAttribute('aria-pressed')==='true';speechSynthesis.cancel();qa('[data-act="speak"]',log).forEach(x=>{x.setAttribute('aria-pressed','false');x.innerHTML=ai('speak')});
        if(!on){const u=new SpeechSynthesisUtterance(said(bot));u.lang=D.documentElement.lang||'en';u.onend=()=>{b.setAttribute('aria-pressed','false');b.innerHTML=ai('speak')};b.setAttribute('aria-pressed','true');b.innerHTML=ai('stop');speechSynthesis.speak(u)}}
      else if(a==='share'){const txt=q+'\n\n'+withSrc(bot);if(navigator.share)navigator.share({title:SITE.org||D.title,text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>toast('Answer copied, ready to share'))}
      else if(a==='again'){const p=$('.msg__a',bot);bot.classList.add('is-again');setTimeout(()=>{bot.classList.remove('is-again');if(p)stream(p,p.textContent)},reduce?0:420)}
      else if(a==='more'){const m=b.nextElementSibling,o=m.hidden;qa('.msg-acts__menu',log).forEach(x=>x.hidden=true);qa('[data-act="more"]',log).forEach(x=>x.setAttribute('aria-expanded','false'));m.hidden=!o;b.setAttribute('aria-expanded',String(o))}
      else if(a==='report'){b.closest('.msg-acts__menu').hidden=true;toast('Thank you. We will review this answer.')}});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&asst.classList.contains('is-open'))setA(false)});
    asst.answer=answer;
  }
  let aOpener;
  function setA(o,q){if(!asst)buildAsst();asst.classList.toggle('is-open',o);if(!o)asst.classList.remove('is-full');D.body.classList.toggle('lock',o);
    if(o){aOpener=D.activeElement;if(q)asst.answer(q);setTimeout(()=>$('input',asst).focus({preventScroll:true}),reduce?0:250)}else if(aOpener)aOpener.focus({preventScroll:true})}
  window.ZAsk=setA;
  D.addEventListener('click',e=>{const b=e.target.closest('[data-ask-open]');if(b){e.preventDefault();setA(true)}});
  $$('form[data-ask]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const q=$('input',f).value.trim();$('input',f).value='';setA(true,q||'')}));

  /* ---------- search results page ---------- */
  const sr=$('#results');
  if(sr){const q=(new URLSearchParams(location.search).get('q')||'').trim();
    const inp=$('#q');if(inp)inp.value=q;
    const r=q?find(q,true):[];
    const hl=s=>{let o=esc(s);terms(q).forEach(w=>{const stem=w.replace(/(ies|es|s)$/,'');if(stem.length>1)o=o.replace(new RegExp('(^|[^\\p{L}\\p{N}])('+stem.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','giu'),'$1<mark>$2</mark>')});return o};
    /* no results: a working empty state (a line in the entity's voice from SITE.empty_line, then alternatives to go on with), one design on every site */
    const empty=!!q&&!r.length,cut=s=>s.length>32?s.slice(0,31).trim()+'…':s;
    $$('[data-empty]').forEach(n=>n.hidden=!empty);const sh=$('.head--search');if(sh)sh.classList.toggle('head--empty',empty);   /* the alternatives are filled below */
    $('#res-title').textContent=q?(r.length?'Search results':`We could not find “${cut(q)}”`):'Search';
    $('#res-sub').innerHTML=q?(r.length?`Results for “${esc(q)}”.`:esc(SITE.empty_line||'Try another word, or ask the assistant.')):'Search our pages in your own words.';
    $('#res-crumb').textContent=r.length||!q?'Search results':'No results';
    D.title=(q?(r.length?'Search results':'No results')+' for “'+q+'”':'Search')+' | '+(SITE.org||'');
    $('#res-found').hidden=!r.length;$('#res-none').hidden=!q||!!r.length;
    $('#res-count').textContent=r.length+(r.length===1?' result':' results');
    sr.innerHTML=r.map(x=>`<a class="result" href="${x.url}"${x.cat?` data-cat="${esc(x.cat)}"`:''}><span class="chip">${esc(x.type)}</span><h3>${hl(x.title)}</h3><p>${hl(x.text)}</p></a>`).join('');
    /* optional category chips on the search page ([data-res-f], e.g. AWQAF IA U1: Endowments · Minors): show one category's results */
    $$('[data-res-f]').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.resF;$$('[data-res-f]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      let n=0;$$('.result',sr).forEach(it=>{const on=f==='all'||it.dataset.cat===f;it.hidden=!on;if(on)n++});$('#res-count').textContent=n+(n===1?' result':' results')}));
    $$('[data-scope]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.scope==='all'){toast('Searching all of the Government of Abu Dhabi happens on the main portal.')}}));
  }

  /* ---------- right rail (the main gate's sticky widgets), from the bottom up: Ask, Share, On this page ----------
     One open at a time; Esc, an outside click or the face closes it. On Home, Ask waits while the hero's own ask bar is on screen.
     Option 2 sites (SITE.variant 'o2') use the notch from o2.js instead. */
  (function(){
    if(SITE.variant==='o2')return;
    const all=[];
    const S=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const ICN={spark:S('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
      tools:S('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
      list:S('<path d="M5 7h14M5 12h14M5 17h9"/>'),share:S('<circle cx="16.5" cy="6.5" r="1.9"/><circle cx="7.5" cy="12" r="1.9"/><circle cx="16.5" cy="17.5" r="1.9"/><path d="m9.2 11 5.6-3.4M9.2 13l5.6 3.4"/>'),
      copy:S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
      a11y:S('<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5v4.5M12 14l-3 6.5M12 14l3 6.5"/>'),
      send:S('<path d="M12 19V5M6 11l6-6 6 6"/>')};
    function make(key,face,body,label){
      const m=D.createElement('div');m.className='mx mx-'+key;
      m.innerHTML=`<button type="button" class="mx-face" aria-expanded="false" aria-controls="mx-${key}" aria-label="${label}">${face}</button><div class="mx-body" id="mx-${key}" role="region" aria-label="${label}">${body}</div>`;
      D.body.appendChild(m);const c={m,face:$('.mx-face',m),body:$('.mx-body',m),open:false};c.body.inert=true;
      c.set=(on,back)=>{if(on){all.forEach(o=>o!==c&&o.open&&o.set(false));c.onopen&&c.onopen();m.style.setProperty('--mw',c.body.offsetWidth+'px');m.style.setProperty('--mh',c.body.offsetHeight+'px')}
        c.open=on;m.toggleAttribute('data-open',on);c.face.setAttribute('aria-expanded',String(on));c.body.inert=!on;
        if(on){const f=$('input,button',c.body);f&&setTimeout(()=>f.focus({preventScroll:true}),reduce?0:240)}else if(back)c.face.focus({preventScroll:true})};
      c.face.addEventListener('click',()=>c.set(!c.open));all.push(c);return c}
    addEventListener('keydown',e=>{if(e.key==='Escape')all.forEach(o=>o.open&&o.set(false,true))});
    D.addEventListener('pointerdown',e=>all.forEach(o=>{if(o.open&&!o.m.contains(e.target))o.set(false)}));
    const ORB=n=>`<canvas class="zorb" data-size="${n}" aria-hidden="true"></canvas>`;
    const ask=make('ask',ORB(48),`<form class="mx-askf">${ORB(30)}<input name="q" autocomplete="off" placeholder="Ask in your own words" aria-label="Ask the assistant"><button type="submit" aria-label="Ask">${ICN.send}</button></form>`,'Ask the assistant');
    $('form',ask.body).addEventListener('submit',e=>{e.preventDefault();const i=$('input',ask.body),q=i.value.trim();ask.set(false);i.value='';window.ZAsk(true,q)});
    /* Share: one button, no menu (the share sheet, or the link is copied where sharing is not available) */
    const tools={m:D.createElement('div')};tools.m.className='mx mx-tools';
    tools.m.innerHTML=`<button type="button" class="mx-face" data-share aria-label="Share this page">${ICN.share}</button>`;D.body.appendChild(tools.m);
    /* On this page: the page's own sections that carry a heading */
    /* every page with content gets it (review: on every main and inner page); a section without a heading is named by its label,
       its first sub-heading, or the page title */
    const secs=$$('main>section').filter(s=>!s.classList.contains('hero')&&!s.classList.contains('head')&&s.offsetHeight>0);
    let otp=null;
    if(secs.length>=1){
      otp=make('otp',`<svg class="mx-ring" viewBox="0 0 56 56" aria-hidden="true"><circle class="trk" cx="28" cy="28" r="26.5"/><circle class="val" cx="28" cy="28" r="26.5" pathLength="100"/></svg>${ICN.list}`,
        `<div class="mx-pad"><div class="mx-head"><p class="mx-h">On this page</p><span class="mx-pct"></span></div><ol class="mx-list"></ol></div>`,'On this page');
      const list=$('.mx-list',otp.body),pct=$('.mx-pct',otp.body),val=$('.mx-ring .val',otp.m);
      const h1=(($('main h1')||{}).textContent||D.title.split('|')[0]).trim();
      const label=s=>{const n=$('h2',s)||$('.eyebrow',s);const t=n?n.textContent:(s.getAttribute('aria-label')||(($('h3',s)||{}).textContent)||h1);return (t||'').replace(/\s+/g,' ').trim()};
      otp.onopen=()=>{list.innerHTML=secs.map((s,i)=>`<li><button type="button" data-i="${i}">${esc(label(s))}</button></li>`).join('');spy()};
      list.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const s=secs[+b.dataset.i];
        scrollTo({top:s.getBoundingClientRect().top+scrollY-(strip?strip.offsetHeight:0),behavior:reduce?'auto':'smooth'});setTimeout(()=>otp.set(false),160)});
      let raf=0;function spy(){raf=0;const max=H.scrollHeight-innerHeight,p=Math.max(0,Math.min(1,scrollY/Math.max(1,max)));
        val.style.strokeDashoffset=(100-p*100).toFixed(2);pct.textContent=Math.round(p*100)+'%';otp.face.setAttribute('aria-label',`On this page, ${Math.round(p*100)}% read`);
        let cur=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=i});$$('button',list).forEach((b,i)=>b.classList.toggle('is-on',i===cur))}
      addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(spy)},{passive:true});spy();
    }
    /* the rail settles: while the hero's ask bar is on screen, Ask waits and the rail sits one step lower */
    const STEP=68;
    /* SOS: the emergency numbers in the same slot, under Share (ADCMC review). A site lists them in SITE.sos; icons from our library */
    let sos=null;
    if(SITE.sos&&SITE.sos.length){
      const SI={police:S('<path d="M7 18V12C7 10.6739 7.52678 9.40215 8.46447 8.46447C9.40215 7.52678 10.6739 7 12 7C13.3261 7 14.5979 7.52678 15.5355 8.46447C16.4732 9.40215 17 10.6739 17 12V18M7 18H17M7 18C6.46957 18 5.96086 18.2107 5.58579 18.5858C5.21071 18.9609 5 19.4696 5 20V21C5 21.2652 5.10536 21.5196 5.29289 21.7071C5.48043 21.8946 5.73478 22 6 22H18C18.2652 22 18.5196 21.8946 18.7071 21.7071C18.8946 21.5196 19 21.2652 19 21V20C19 19.4696 18.7893 18.9609 18.4142 18.5858C18.0391 18.2107 17.5304 18 17 18M21 12H22M18.5 4.5L18 5M2 12H3M12 2V3M4.929 4.929L5.636 5.636M12 12V18"/>'),
        ambulance:S('<path d="M10 10H6M14 18V6C14 5.46957 13.7893 4.96086 13.4142 4.58579C13.0391 4.21071 12.5304 4 12 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V17C2 17.2652 2.10536 17.5196 2.29289 17.7071C2.48043 17.8946 2.73478 18 3 18H5M5 18C5 19.1046 5.89543 20 7 20C8.10457 20 9 19.1046 9 18M5 18C5 16.8954 5.89543 16 7 16C8.10457 16 9 16.8954 9 18M19 18H21C21.2652 18 21.5196 17.8946 21.7071 17.7071C21.8946 17.5196 22 17.2652 22 17V13.72C21.9998 13.5102 21.9337 13.3058 21.8109 13.1356C21.6882 12.9655 21.515 12.8383 21.316 12.772L19.393 12.131C19.2684 12.0894 19.1532 12.0236 19.0541 11.9375C18.9549 11.8514 18.8737 11.7465 18.815 11.629L17.276 8.553C17.193 8.38692 17.0654 8.24722 16.9075 8.14955C16.7496 8.05188 16.5677 8.0001 16.382 8H14M19 18C19 19.1046 18.1046 20 17 20C15.8954 20 15 19.1046 15 18M19 18C19 16.8954 18.1046 16 17 16C15.8954 16 15 16.8954 15 18M8 8V12M9 18H15"/>'),
        fire:S('<path d="M8.5 14.5C9.16304 14.5 9.79893 14.2366 10.2678 13.7678C10.7366 13.2989 11 12.663 11 12C11 10.62 10.5 10 10 9C8.928 6.857 9.776 4.946 12 3C12.5 5.5 14 7.9 16 9.5C18 11.1 19 13 19 15C19 15.9193 18.8189 16.8295 18.4672 17.6788C18.1154 18.5281 17.5998 19.2997 16.9497 19.9497C16.2997 20.5998 15.5281 21.1154 14.6788 21.4672C13.8295 21.8189 12.9193 22 12 22C11.0807 22 10.1705 21.8189 9.32122 21.4672C8.47194 21.1154 7.70026 20.5998 7.05025 19.9497C6.40024 19.2997 5.88463 18.5281 5.53284 17.6788C5.18106 16.8295 5 15.9193 5 15C5 13.847 5.433 12.706 6 12C6 12.663 6.26339 13.2989 6.73223 13.7678C7.20107 14.2366 7.83696 14.5 8.5 14.5Z"/>'),
        coast:S('<path d="M4.93 4.93L9.17 9.17M14.83 9.17L19.07 4.93M14.83 14.83L19.07 19.07M9.17 14.83L4.93 19.07M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM16 12C16 14.2091 14.2091 16 12 16C9.79086 16 8 14.2091 8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12Z"/>'),
        phone:S('<path d="M22.0001 16.92V19.92C22.0012 20.1985 21.9441 20.4742 21.8326 20.7294C21.721 20.9845 21.5574 21.2136 21.3521 21.4019C21.1469 21.5901 20.9046 21.7335 20.6408 21.8227C20.377 21.9119 20.0974 21.9451 19.8201 21.92C16.7429 21.5856 13.7871 20.5342 11.1901 18.85C8.77388 17.3147 6.72539 15.2662 5.19006 12.85C3.50003 10.2412 2.4483 7.271 2.12006 4.18001C2.09507 3.90347 2.12793 3.62477 2.21656 3.36163C2.30518 3.09849 2.44763 2.85669 2.63482 2.65163C2.82202 2.44656 3.04986 2.28271 3.30385 2.17053C3.55783 2.05834 3.8324 2.00027 4.11006 2.00001H7.11006C7.59536 1.99523 8.06585 2.16708 8.43382 2.48354C8.80179 2.79999 9.04213 3.23945 9.11005 3.72001C9.23668 4.68007 9.47151 5.62273 9.81006 6.53001C9.9446 6.88793 9.97372 7.27692 9.89396 7.65089C9.81421 8.02485 9.62892 8.36812 9.36005 8.64001L8.09006 9.91001C9.51361 12.4136 11.5865 14.4865 14.0901 15.91L15.3601 14.64C15.6319 14.3711 15.9752 14.1859 16.3492 14.1061C16.7231 14.0263 17.1121 14.0555 17.4701 14.19C18.3773 14.5286 19.32 14.7634 20.2801 14.89C20.7658 14.9585 21.2095 15.2032 21.5266 15.5775C21.8437 15.9518 22.0122 16.4296 22.0001 16.92Z"/>')};
      sos=make('sos','<span class="mx-sos__face">SOS</span>',`<div class="mx-pad"><div class="mx-head"><p class="mx-h">Emergency numbers</p></div><ul class="sos-list">${SITE.sos.map(([n,l,k])=>`<li><a href="tel:${n}">${SI[k]||''}<b>${n}</b><span>${l}</span>${SI.phone}</a></li>`).join('')}</ul><p class="sos-note">These numbers work anywhere in the UAE.</p></div>`,'Emergency numbers, SOS')}
    /* On this page, Share and SOS share one slot: one capsule, top to bottom (ADMO/Eman: fewer floating controls) */
    const stack=[otp,tools,sos].filter(Boolean);
    if(stack.length>1)stack.forEach((c,i)=>{c.m.classList.add('mx-joined',i===0?'mx-top':i===stack.length-1?'mx-bottom':'mx-mid')});
    const setRail=on=>{const s=on?STEP:0;ask.m.style.setProperty('--mb','24px');stack.slice().reverse().forEach((c,i)=>c.m.style.setProperty('--mb',(24+s+56*i)+'px'));
      ask.m.classList.toggle('is-waiting',!on);if(!on&&ask.open)ask.set(false)};
    const heroAsk=$('main form[data-ask]');
    if(heroAsk&&'IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(en=>setRail(!en.isIntersecting)),{threshold:0}).observe(heroAsk);else setRail(true);
    setRail(!heroAsk);
  })();

  /* ---------- the assistant's mascot: a living orb (the main gate's, so the assistant looks the same on every
     Government of Abu Dhabi site, in each entity's own colours from SITE.orb). A glass sphere with liquid light; calm at rest, quicker while
     you hover or type, paused when the tab is hidden, one still frame when motion is reduced. ---------- */
  (function(){
    const list=[],dpr=Math.min(2,window.devicePixelRatio||1),TAU=Math.PI*2;
    const O=SITE.orb||{},OB=O.blobs||['63,125,56','107,167,96','41,69,39','155,232,139'],OBASE=O.base||['#F9FCF7','#E3EFDF','#BCD3B5'],ORIM=O.rim||'25,37,26';
    const BLOBS=[[OB[0],.24,.11,.08,0,.60],[OB[1],.27,.07,.10,2.2,.56],[OB[2],.25,.09,.06,4.1,.46],[OB[3],.22,.06,.09,1.2,.34]];
    function setup(c){if(c._orb)return;c._orb=1;list.push(c);const z=+c.dataset.size||48;c.width=c.height=Math.round(z*dpr);c.style.width=c.style.height=z+'px';
      c._t=Math.random()*20;c._v=1;c._goal=1;const host=c.closest('.mx-face,.mx-askf,.ask,[data-ask-open]')||c;
      host.addEventListener('pointerenter',()=>{c._goal=2.6});host.addEventListener('pointerleave',()=>{c._goal=c._typing?2:1});
      const inp=host.querySelector&&host.querySelector('input');
      if(inp){inp.addEventListener('focus',()=>{c._typing=1;c._goal=2});inp.addEventListener('blur',()=>{c._typing=0;c._goal=1});inp.addEventListener('input',()=>{c._v=3.2})}}
    function paint(c){const x=c.getContext('2d'),W=c.width,R=W/2,t=c._t;x.save();x.clearRect(0,0,W,W);x.beginPath();x.arc(R,R,R,0,TAU);x.clip();
      let g=x.createRadialGradient(R,R*.72,0,R,R,R);g.addColorStop(0,OBASE[0]);g.addColorStop(.55,OBASE[1]);g.addColorStop(1,OBASE[2]);x.fillStyle=g;x.fillRect(0,0,W,W);
      BLOBS.forEach((b,i)=>{const cx=R+Math.sin(t*b[2]*TAU+b[4])*b[1]*W+Math.sin(t*.05*TAU+i)*.04*W,cy=R+Math.cos(t*b[3]*TAU+b[4]*1.3)*b[1]*W,rr=b[5]*W*(.86+.14*Math.sin(t*.13*TAU+b[4]));
        const gg=x.createRadialGradient(cx,cy,0,cx,cy,rr);gg.addColorStop(0,`rgba(${b[0]},.92)`);gg.addColorStop(.45,`rgba(${b[0]},.5)`);gg.addColorStop(1,`rgba(${b[0]},0)`);x.fillStyle=gg;x.fillRect(0,0,W,W)});
      x.globalCompositeOperation='screen';g=x.createRadialGradient(R*1.04,R*1.1,0,R,R,R*.62);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,W);
      x.globalCompositeOperation='source-over';g=x.createRadialGradient(R,R,R*.66,R,R,R);g.addColorStop(0,`rgba(${ORIM},0)`);g.addColorStop(1,`rgba(${ORIM},.32)`);x.fillStyle=g;x.fillRect(0,0,W,W);
      g=x.createRadialGradient(R*.7,R*.4,0,R*.7,R*.4,R*.46);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,W);x.restore()}
    window.ZOrbs=root=>{$$('canvas.zorb',root).forEach(c=>{setup(c);paint(c)})};
    window.ZOrbs(D);
    let last=performance.now(),raf=0;
    function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;
      for(let i=list.length-1;i>=0;i--){const c=list[i];if(!c.isConnected){list.splice(i,1);continue}c._v+=(c._goal-c._v)*.05;c._t+=dt*c._v;if(c.getClientRects().length)paint(c)}
      raf=reduce?0:requestAnimationFrame(tick)}
    const run=()=>{if(!raf&&!D.hidden&&!reduce){last=performance.now();raf=requestAnimationFrame(tick)}};
    D.addEventListener('visibilitychange',()=>{if(D.hidden&&raf){cancelAnimationFrame(raf);raf=0}else run()});run();
  })();


  /* ---------- hero: full screen, square at rest; on desktop it holds while it scales into a rounded window on the page grid (main gate Option 1).
     One rAF reads scrollY once per frame; static on small screens and when motion is reduced. ---------- */
  (function(){
    const run=$('[data-hero-run]');if(!run)return;
    const hero=$('.hero',run),inner=$('.hero__in',hero),media=$('.hero__media',hero),vid=$('video',media),tog=$('.vid-toggle',hero),small=matchMedia('(max-width:900px)');
    const clamp=v=>Math.min(1,Math.max(0,v)),ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
    let pin=false,top=0,len=1,h=0,shrink=.16,tick=false;
    const R=()=>parseFloat(getComputedStyle(hero).getPropertyValue('--hr'))||48;
    function measure(){
      const on=!reduce&&!small.matches;
      if(on!==pin){pin=on;run.classList.toggle('is-pin',on);if(!on)[hero,inner,media,vid,tog].forEach(n=>{n&&(n.style.transform='',n.style.clipPath='')})}
      let y=0;for(let n=run;n;n=n.offsetParent)y+=n.offsetTop;top=y;h=hero.offsetHeight;len=Math.max(1,run.offsetHeight-h);
      /* the window ends exactly on the page grid, the same width the top bar narrows to */
      shrink=Math.max(0,1-inner.offsetWidth/Math.max(1,hero.offsetWidth));
    }
    function frame(){tick=false;if(!pin)return;
      const e=ease(clamp((scrollY-top)/len)),s=1-shrink*e,r=R();
      /* only the film window shrinks; the words and the search keep their size, step a little inside the window and lift */
      const W=hero.offsetWidth,ix=W*(1-s)/2,ib=h*.28*(1-s),dir=H.dir==='rtl'?-1:1;
      media.style.transform=`scale(${s.toFixed(4)})`;
      media.style.clipPath=`inset(0 round ${(r*e/s).toFixed(2)}px)`;
      if(vid)vid.style.transform=`scale(${(1+(1/s-1)*.55).toFixed(4)})`;
      inner.style.transform=`translate3d(${(dir*56*e).toFixed(1)}px,${(-.04*h*e).toFixed(1)}px,0)`;
      if(tog)tog.style.transform=`translate3d(${(-dir*ix).toFixed(1)}px,${(-ib).toFixed(1)}px,0)`;
    }
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
    measure();frame();
    addEventListener('scroll',req,{passive:true});
    addEventListener('resize',()=>{measure();req()});small.addEventListener('change',()=>{measure();req()});
    mq.addEventListener&&mq.addEventListener('change',()=>{reduce=mq.matches||H.classList.contains('ax-still');measure();req()});
    window.ZHero=()=>{measure();req()};
  })();

  /* ---------- page feedback: thumbs up or down, then a thank-you (nothing is sent in the prototype) ---------- */
  /* Page feedback (Ahmad, 24 Oct): Yes turns the bar into a five-star rating, No opens a message field; the answer stays on the bar */
  $$('[data-fbx]').forEach(f=>{const q=f.querySelector('.fb__q'),step=n=>f.querySelectorAll('[data-step]').forEach(s=>s.hidden=s.dataset.step!==n);
    const stars=[...f.querySelectorAll('.fb__star')],lit=n=>stars.forEach(s=>s.classList.toggle('is-lit',+s.dataset.n<=n));let rated=0;
    f.addEventListener('click',e=>{const b=e.target.closest('[data-fb]');if(!b)return;
      if(b.dataset.fb==='yes'){q.textContent='Glad it helped. How would you rate this page?';step('rate');stars[0].focus({preventScroll:true})}
      else{q.textContent='Sorry about that. What were you looking for?';step('note');f.querySelector('textarea').focus({preventScroll:true})}});
    stars.forEach(s=>{s.addEventListener('mouseenter',()=>{if(!rated)lit(+s.dataset.n)});
      s.addEventListener('click',()=>{rated=+s.dataset.n;lit(rated);stars.forEach(x=>{x.setAttribute('aria-checked',String(x===s));x.disabled=true});
        q.textContent=`Thank you. You rated this page ${rated} out of 5.`;f.classList.add('is-done')})});
    f.querySelector('.fb__stars').addEventListener('mouseleave',()=>{if(!rated)lit(0)});
    f.querySelector('.fb__stars').addEventListener('keydown',e=>{const i=stars.indexOf(document.activeElement);if(i<0)return;
      if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();const n=stars[Math.min(4,i+1)];n.focus();lit(+n.dataset.n)}
      if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();const n=stars[Math.max(0,i-1)];n.focus();lit(+n.dataset.n)}});
    f.querySelector('.fb__note').addEventListener('submit',e=>{e.preventDefault();const t=f.querySelector('textarea');if(!t.value.trim()){t.focus();return}
      step('none');q.textContent='Thank you. Your message helps us improve this page.';f.classList.add('is-done')});});

  /* ---------- reveals: sections arrive once as they enter the screen ---------- */
  const rv=SITE.variant==='o2'?[]:$$('.rv,.rv-st,.head__media');  /* Option 2 sites use the portal reveals from o2.js */
  if('IntersectionObserver' in window&&!reduce){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});rv.forEach(el=>io.observe(el))}
  else rv.forEach(el=>el.classList.add('is-in'));

  /* ---------- dropdown fields: the site's own menu in place of the browser's list (which cannot be styled); the native
     select stays underneath, so the form, its checks and ?c= preselection keep working. Keyboard: arrows, Home/End,
     Enter or Space to pick, Esc to close, a letter jumps to the next option starting with it. ---------- */
  /* ---------- the document library: type chips, Status / Year / Topic menus and the sort filter the books on every shelf;
     a shelf with nothing left hides, the count follows (kit.py library_filters, shelf, book data-*) ---------- */
  $$('[data-library]').forEach(lib=>{
    const books=$$('.book',lib),menus=$$('[data-lib]',lib),chips=$$('[data-lib-type]',lib),cnt=$('[data-lib-count]',lib),none=$('.lib__empty',lib);
    let type='all';
    const val=n=>{const m=menus.find(x=>x.dataset.lib===n);return m?m.value:''};
    function run(){
      const want={status:val('status'),year:val('year'),topic:val('topic')},sort=val('sort')||'new';let shown=0;
      books.forEach(b=>{const ok=(type==='all'||b.dataset.type===type)&&['status','year','topic'].every(k=>!want[k]||want[k]==='any'||b.dataset[k]===want[k]);
        b.hidden=!ok;if(ok)shown++});
      $$('.shelf',lib).forEach(sh=>{const list=$('.books',sh),items=[...list.children];
        items.sort((a,b)=>sort==='az'?$('.book__name',a).textContent.localeCompare($('.book__name',b).textContent):(sort==='old'?1:-1)*((a.dataset.date||'').localeCompare(b.dataset.date||'')));
        items.forEach(i=>list.appendChild(i));
        const n=items.filter(i=>!i.hidden).length;sh.hidden=!n;const c=$('[data-shelf-count]',sh);if(c)c.textContent=n+(n===1?' document':' documents')});
      if(cnt)cnt.textContent=shown+(shown===1?' document':' documents');if(none)none.hidden=!!shown}
    chips.forEach(c=>c.addEventListener('click',()=>{type=c.dataset.libType;chips.forEach(x=>x.setAttribute('aria-pressed',String(x===c)));run()}));
    menus.forEach(m=>m.addEventListener('change',run));
    run();
  });
  $$('.field select').forEach((sel,n)=>{
    const fd=sel.closest('.field'),lab=fd&&$('label',fd),id='sel'+n,CH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    const wrap=D.createElement('div');wrap.className='sel';sel.parentNode.insertBefore(wrap,sel);
    const btn=D.createElement('button');btn.type='button';btn.className='sel__btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',id+'-list');
    btn.innerHTML=`<span class="sel__val" id="${id}-val"></span>${CH.replace('<svg','<svg class="sel__chev"')}<path d="m6 9 6 6 6-6"/></svg>`;
    if(lab){lab.id=lab.id||id+'-lab';btn.setAttribute('aria-labelledby',lab.id+' '+id+'-val');lab.addEventListener('click',e=>{e.preventDefault();btn.focus()})}
    const list=D.createElement('ul');list.className='sel__list';list.id=id+'-list';list.setAttribute('role','listbox');list.tabIndex=-1;list.hidden=true;
    if(lab)list.setAttribute('aria-labelledby',lab.id);
    [...sel.options].forEach((o,i)=>{if(i===0&&!o.value)return;const li=D.createElement('li');li.id=id+'-o'+i;li.dataset.i=i;li.setAttribute('role','option');
      li.innerHTML=`<span></span>${CH.replace('<svg','<svg class="sel__tick"')}<path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;li.firstChild.textContent=o.textContent;list.appendChild(li)});
    wrap.append(sel,btn,list);sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
    const items=[...list.children];let act=-1;
    const sync=()=>{const o=sel.options[sel.selectedIndex];$('.sel__val',btn).textContent=o?o.textContent:'';btn.classList.toggle('is-ph',!sel.value);
      items.forEach(li=>li.setAttribute('aria-selected',String(+li.dataset.i===sel.selectedIndex)))};
    const mark=i=>{if(!items[i])return;act=i;items.forEach((li,k)=>li.classList.toggle('is-act',k===i));list.setAttribute('aria-activedescendant',items[i].id);items[i].scrollIntoView({block:'nearest'})};
    const open=()=>{list.hidden=false;wrap.classList.add('is-open');btn.setAttribute('aria-expanded','true');mark(Math.max(0,items.findIndex(li=>+li.dataset.i===sel.selectedIndex)));list.focus({preventScroll:true})};
    const close=back=>{if(list.hidden)return;list.hidden=true;wrap.classList.remove('is-open');btn.setAttribute('aria-expanded','false');if(back)btn.focus({preventScroll:true})};
    const pick=i=>{const li=items[i];if(!li)return;sel.selectedIndex=+li.dataset.i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));
      if(fd&&sel.value)fd.classList.remove('is-bad');close(true)};
    btn.addEventListener('click',()=>list.hidden?open():close());
    btn.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();open()}});
    list.addEventListener('keydown',e=>{const k=e.key;
      if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();mark(Math.min(items.length-1,Math.max(0,act+(k==='ArrowDown'?1:-1))))}
      else if(k==='Home'||k==='End'){e.preventDefault();mark(k==='Home'?0:items.length-1)}
      else if(k==='Enter'||k===' '){e.preventDefault();pick(act)}
      else if(k==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
      else if(k==='Tab')close();
      else if(k.length===1){const c=k.toLowerCase(),t=li=>li.textContent.trim().toLowerCase().startsWith(c);let j=items.findIndex((li,x)=>x>act&&t(li));if(j<0)j=items.findIndex(t);if(j>=0)mark(j)}});
    list.addEventListener('click',e=>{const li=e.target.closest('li');if(li)pick(items.indexOf(li))});
    list.addEventListener('pointermove',e=>{const li=e.target.closest('li');if(li&&items.indexOf(li)!==act)mark(items.indexOf(li))});
    D.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close()});
    sel.addEventListener('focus',()=>btn.focus({preventScroll:true}));sel.addEventListener('change',sync);
    const form=sel.form;if(form)form.addEventListener('reset',()=>setTimeout(sync,0));
    sync();
  });
})();

/* ---------- search with no results: "did you mean", the closest pages and the assistant's recommendation
   (Ahmad, review of the No results state: "let the search experience show suggestions and AI recommendations when no results are found").
   Self-contained: it reads globals only (ZFind, ZAsk, ZOrbs, the site index, SITE), so the same block runs in the kit and at the end of
   ZAPIA Option 2's zapia.js. Everything it says comes from the site's own index; nothing is made up.
   window.ZNear(q) gives the corrected query (if any) and up to three pages; window.ZNearMsg(q, tail) is the assistant's reply
   when nothing matches, so the assistant offers the same pages instead of a dead end. ---------- */
(function(){
  'use strict';
  const D=document,W=window,IDX=W.SITE_INDEX||W.ZAPIA_INDEX||[],SITE=W.SITE||{};
  if(!IDX.length||!W.ZFind)return;
  const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ');
  const STOP=new Set(('a an and are at be by can do for from how i in is it me my of on or the to what when where which who why with you your does abu dhabi us we our '+(SITE.stop||'')).trim().split(/\s+/));
  const words=s=>norm(s).split(/\s+/).filter(w=>w.length>2&&!/^\d+$/.test(w));
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ARR='<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  /* the site's vocabulary: every word of the index's titles, keys and text, with how often it is used; and its topic words (titles and keys) */
  let V=null,VT=null;
  const count=(m,s)=>words(s).forEach(w=>m.set(w,(m.get(w)||0)+1));
  const vocab=()=>{if(!V){V=new Map();VT=new Map();IDX.forEach(it=>{count(V,it.title+' '+(it.keys||'')+' '+it.text);count(VT,it.title+' '+(it.keys||''))})}return V};
  /* edit distance (a swapped pair of letters counts once); gives up as soon as it passes max */
  const dist=(a,b,max)=>{if(Math.abs(a.length-b.length)>max)return max+1;let pp=null,p=Array.from({length:b.length+1},(_,j)=>j);
    for(let i=1;i<=a.length;i++){const c=[i];let lo=i;
      for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
        if(pp&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<lo)lo=v}
      if(lo>max)return max+1;pp=p;p=c}
    return p[b.length]};
  /* did you mean: each unknown word becomes the site's closest word (1 letter off up to 5 letters, 2 for longer; the most used wins a tie).
     A short word has many accidental neighbours ("test", "text"), so it is matched only against topic words used on two pages or more.
     Offered only when the corrected search finds pages. */
  const fix=q=>{const v=vocab();let changed=false;
    const out=norm(q).split(/\s+/).filter(Boolean).map(w=>{if(w.length<3||STOP.has(w)||v.has(w)||W.ZFind(w,true).length)return w;
      const max=w.length<=5?1:2;let best='',bd=max+1,bn=0;
      (max===1?VT:v).forEach((n,c)=>{if(max===1&&n<2)return;const d=dist(w,c,max);if(d<=max&&(d<bd||(d===bd&&n>bn))){best=c;bd=d;bn=n}});
      if(best){changed=true;return best}return w});
    const f=out.join(' ');return changed&&W.ZFind(f,true).length?f:''};
  /* close in spelling: letter triples of each query word against the words of each page's title and keys; a page qualifies when
     one of the query's words is close to one of its words, and pages close to more of the words come first */
  const tri=w=>{const s=' '+w+' ',t=new Set();for(let i=0;i<s.length-2;i++)t.add(s.slice(i,i+3));return t};
  const dice=(a,b)=>{let n=0;a.forEach(x=>{if(b.has(x))n++});return 2*n/(a.size+b.size)};
  let E=null;
  const fuzzy=q=>{const qs=[...new Set(words(q).filter(w=>!STOP.has(w)))].map(tri);if(!qs.length)return[];
    E=E||IDX.map(it=>({it,ws:[...new Set(words(it.title+' '+(it.keys||'')))].map(tri)}));
    return E.map(e=>{let k=0,s=0;qs.forEach(a=>{let b=0;e.ws.forEach(w=>{const d=dice(a,w);if(d>b)b=d});if(b>=.65){k++;s+=b}});return{it:e.it,k,s}})
      .filter(x=>x.k).sort((a,b)=>b.k-a.k||b.s-a.s).map(x=>x.it)};
  const clean=r=>{const seen=new Set();return r.filter(it=>{const k=it.url+'|'+it.title;if(seen.has(k)||/(^|\/)search\.html/.test(it.url))return false;seen.add(k);return true})};
  /* nothing close: the main rooms of the top bar, as the index describes them (never Home or Search) */
  const popular=()=>{const nav=[...D.querySelectorAll('.nav>a[href]')].map(a=>a.getAttribute('href'));
    let r=nav.map(u=>IDX.find(it=>it.url===u)).filter(Boolean);
    if(r.length<3)r=r.concat(IDX.filter(it=>it.type==='Page'&&!/#/.test(it.url)));
    return clean(r).filter(it=>!/^(index|search)\.html$/.test(it.url))};
  const near=q=>{const f=fix(q);let pages=f?W.ZFind(f,true):[],kind=f?'fix':'close';
    if(!pages.length)pages=fuzzy(q);
    if(!pages.length){pages=popular();kind='popular'}
    return{fix:f,kind,pages:clean(pages).slice(0,3)}};
  W.ZNear=near;
  W.ZNearMsg=(q,tail)=>{const n=near(q);if(!n.pages.length)return'';
    const lead=n.kind==='fix'?`I could not find that on this website. Did you mean “${esc(n.fix)}”? These pages cover it.`
      :n.kind==='close'?'I could not find that on this website. These pages come closest.':'I could not find that on this website. You could start with one of these pages.';
    return `${lead} ${tail||''}<div class="src">${n.pages.map(x=>`<a href="${x.url}">${esc(x.title)}${ARR}</a>`).join('')}</div>`};

  /* the search page */
  const none=D.getElementById('res-none'),q=(new URLSearchParams(location.search).get('q')||'').trim();
  if(!none||!D.getElementById('results')||!q||W.ZFind(q,true).length)return;
  const host=none.querySelector('.wrap')||none,n=near(q),top=n.pages[0];
  const short=s=>s.length>28?s.slice(0,27).trim()+'…':s;
  const first=s=>String(s||'').split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
  const say=n.kind==='popular'
    ?`I could not find “${esc(q)}” on this website. Describe what you need in your own words, and I will point you to the right page.`
    :`I could not find “${esc(q)}” on this website${n.fix?`, but I found pages for “${esc(n.fix)}”`:''}. The closest page is <a href="${top.url}">${esc(top.title)}</a>${/[.?!]$/.test(top.title)?'':'.'} ${esc(first(top.text))}`;
  const sugg=((SITE.sugg&&SITE.sugg.length?SITE.sugg:W.ZAPIA_SUGG)||[]).slice(0,4);
  /* the header's alternatives, right under the box: a corrected search, the closest (or most popular) pages, questions to ask */
  const alts=D.querySelector('.alts');
  if(alts){const S2=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const SRCH=S2('<path d="M21 21L16.7 16.7M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"/>'),
      PAGE=S2('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
      ASK=S2('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l.9-4.4A8 8 0 1 1 20 12z"/>');
    const sg=((SITE.sugg&&SITE.sugg.length?SITE.sugg:W.ZAPIA_SUGG)||[]).slice(0,3);
    const grp=(h,items)=>items?`<div class="alts__g"><p class="alts__h">${h}</p><div class="alts__row">${items}</div></div>`:'';
    alts.innerHTML=(n.fix?grp('Did you mean',`<a class="alt alt--fix" href="/web/nrc-website/search?q=${encodeURIComponent(n.fix)}">${SRCH}<span>${esc(n.fix)}</span></a>`):'')
      +grp(n.kind==='popular'?'Popular pages':'Closest pages',n.pages.map(x=>`<a class="alt" href="${x.url}">${PAGE}<span>${esc(x.title)}</span></a>`).join(''))
      +grp('Or ask the assistant',sg.map(x=>`<button type="button" class="alt alt--ask" data-nores-q="${esc(x)}">${ASK}<span>${esc(x)}</span></button>`).join(''));
    alts.addEventListener('click',e=>{const b=e.target.closest('[data-nores-q]');if(b&&W.ZAsk)W.ZAsk(true,b.dataset.noresQ)})}
  const box=D.createElement('div');box.className='nores';box.setAttribute('aria-live','polite');
  host.insertBefore(box,host.firstChild);
  const fill=()=>{box.innerHTML=`<div class="sec-head"><div class="stack-12"><p class="eyebrow">Suggestions</p>
      <h2 class="h-sec">${n.fix?`Did you mean “${esc(n.fix)}”?`:n.kind==='close'?'Pages close to your search':'Start with a popular page'}</h2></div>
      ${n.fix?`<a class="btn btn--dark" href="/web/nrc-website/search?q=${encodeURIComponent(n.fix)}">Search for “${esc(short(n.fix))}”<span class="disc">${ARR}</span></a>`:''}</div>
    <div class="nores__grid">
      <div class="nores__ai">
        <div class="nores__who"><canvas class="zorb" data-size="40" aria-hidden="true"></canvas><h3>Assistant</h3></div>
        <p class="nores__say">${say}</p>
        ${sugg.length?`<div class="sugg-wrap"><p class="sugg__label">Try asking</p><div class="sugg">${sugg.map(s=>`<button type="button" data-nores-q="${esc(s)}"><span>${esc(s)}</span>${ARR}</button>`).join('')}</div></div>`:''}
        <button type="button" class="btn btn--dark nores__ask" data-nores-q="${esc(q)}" aria-label="Ask the assistant about “${esc(q)}”">Ask the assistant about “${esc(short(q))}”<span class="disc">${ARR}</span></button>
      </div>
      ${alts?'':`<div class="nores__pages">
        <h3 class="nores__label">${n.kind==='popular'?'Popular pages':'Closest pages'}</h3>
        <div class="results">${n.pages.map(x=>`<a class="result" href="${x.url}"><span class="chip">${esc(x.type)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></a>`).join('')}</div>
      </div>`}
    </div>`;
    W.ZOrbs&&W.ZOrbs(box)};
  /* filled a moment after the empty live region is in place, so screen readers announce it */
  setTimeout(fill,60);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-nores-q]');if(b&&W.ZAsk)W.ZAsk(true,b.dataset.noresQ)});
})();


/* ---- assets/js/o2.js ---- */
;/* Option 2 layer for every entity's Option 2 (generated by Prototype-Kit/o2/make_o2.py from ZAPIA Option 2; do not edit by hand).
   Loads after kit.js. kit.js skips its own rail and reveals when SITE.variant is 'o2'. */
(function(){
  'use strict';
  const D=document,H=D.documentElement,SITE=window.SITE||{};
  const P=Object.assign({place:'Abu Dhabi',lat:24.45,lon:54.38},SITE.o2||{}),WXK=(SITE.key||'site')+'-wx';
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let reduce=mq.matches||H.classList.contains('ax-still');
  const $=(s,r)=>(r||D).querySelector(s), $$=(s,r)=>[...(r||D).querySelectorAll(s)];
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const toast=m=>window.ZToast&&window.ZToast(m);
  const strip=$('.strip');
  /* the assistant's face: the pearl (kit.js draws every canvas.zorb) */
  const FALCON=n=>`<span class="falcon" style="--fs:${n}px" aria-hidden="true"><canvas class="zorb" data-size="${n}"></canvas></span>`;
  /* scroll-driven modules register here; the accessibility panel's "stop motion" re-runs them (kit.js calls ZMotion) */
  const motion=[];
  window.ZMotion=()=>{reduce=mq.matches||H.classList.contains('ax-still');motion.forEach(f=>f())};
  /* the Home hero text and film settle in (the entrance veil was removed) */
  H.classList.add('hero-media-go','hero-text-go');

  /* ---------- the notch (the Hub concept's): a dark strip down the right edge with a bulge that holds the page widgets,
     top to bottom: On this page (with reading progress), Page tools, Ask (the falcon) and SOS. Each opens its panel beside
     the notch; one at a time; Esc, an outside click or the button closes it. On Home the falcon waits while the hero's own
     ask box is on screen. On narrow screens the notch sits along the bottom and steps aside while the hero is on screen. ---------- */
  (function(){
    const all=[];
    const S=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const ICN={tools:S('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
      list:S('<path d="M5 7h14M5 12h14M5 17h9"/>'),share:S('<circle cx="16.5" cy="6.5" r="1.9"/><circle cx="7.5" cy="12" r="1.9"/><circle cx="16.5" cy="17.5" r="1.9"/><path d="m9.2 11 5.6-3.4M9.2 13l5.6 3.4"/>'),
      copy:S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
      a11y:S('<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5v4.5M12 14l-3 6.5M12 14l3 6.5"/>'),
      send:S('<path d="M12 19V5M6 11l6-6 6 6"/>'),x:S('<path d="M18 6 6 18M6 6l12 12"/>'),
      phone:S('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>')};
    const edge=D.createElement('div');edge.className='dock-edge';edge.setAttribute('aria-hidden','true');
    const notch=D.createElement('div');notch.className='notch';notch.setAttribute('role','toolbar');notch.setAttribute('aria-label','Page tools and help');notch.setAttribute('aria-orientation','vertical');
    const rail=D.createElement('div');rail.className='rail';notch.appendChild(rail);
    D.body.append(edge,notch);
    const narrow=matchMedia('not all');   /* o2-mobile (D-037, 19 Nov): the side dock on every screen; phones and tablets keep it behind a tab at the edge (o2-mobile.js) */
    function make(key,face,body,label,cls){
      const b=D.createElement('button');b.type='button';b.className='rbtn rbtn--'+key+(cls?' '+cls:'');
      b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','pop-'+key);b.setAttribute('aria-label',label);b.innerHTML=face;rail.appendChild(b);
      const p=D.createElement('div');p.className='pop pop--'+key;p.id='pop-'+key;p.setAttribute('role','dialog');p.setAttribute('aria-label',label);p.innerHTML=body;D.body.appendChild(p);p.inert=true;
      const c={key,face:b,body:p,open:false};
      /* beside its own button, kept inside the window; on narrow screens the panel sits above the notch instead */
      c.place=()=>{if(narrow.matches){p.style.top='';return}const r=b.getBoundingClientRect(),h=p.offsetHeight;
        p.style.top=Math.round(Math.min(innerHeight-16-h,Math.max(16,r.top+r.height/2-h/2)))+'px'};
      c.set=(on,back)=>{if(on){all.forEach(o=>o!==c&&o.open&&o.set(false));c.onopen&&c.onopen();c.place()}
        c.open=on;p.classList.toggle('is-open',on);b.classList.toggle('is-on',on);b.setAttribute('aria-expanded',String(on));p.inert=!on;
        if(on){const f=$('input,a,button',p);f&&setTimeout(()=>f.focus({preventScroll:true}),reduce?0:200)}else if(back)b.focus({preventScroll:true})};
      b.addEventListener('click',()=>c.set(!c.open));all.push(c);return c}
    addEventListener('keydown',e=>{if(e.key==='Escape')all.forEach(o=>o.open&&o.set(false,true))});
    D.addEventListener('pointerdown',e=>all.forEach(o=>{if(o.open&&!o.body.contains(e.target)&&!o.face.contains(e.target))o.set(false)}));
    addEventListener('resize',()=>all.forEach(o=>o.open&&o.place()));
    /* Time and weather: the place's time and the weather there now (Open-Meteo, no key; only the place's coordinates are sent),
       today's sunrise and sunset, and the page light: Auto follows this device's own clock, or pick Day, Sunset or Night. */
    const WX={0:['Clear','sun'],1:['Mostly clear','sun'],2:['Partly cloudy','part'],3:['Cloudy','cloud'],45:['Fog','fog'],48:['Fog','fog'],51:['Drizzle','rain'],53:['Drizzle','rain'],55:['Drizzle','rain'],
      61:['Rain','rain'],63:['Rain','rain'],65:['Heavy rain','rain'],80:['Showers','rain'],81:['Showers','rain'],82:['Heavy showers','rain'],95:['Thunderstorm','storm'],96:['Thunderstorm','storm'],99:['Thunderstorm','storm']};
    const WI={sun:S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
      moon:S('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),part:S('<path d="M8 4v1.5M3.5 8H5M4.8 4.8l1 1M11.2 4.8l-1 1"/><path d="M6.4 11a3 3 0 1 1 4.8-3.5"/><path d="M8 20h9a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 8 20z"/>'),
      cloud:S('<path d="M7 19h10a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.5 2A3.5 3.5 0 0 0 7 19z"/>'),fog:S('<path d="M4 10h16M3 14h18M6 18h12"/>'),
      rain:S('<path d="M7 15h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 15z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>'),storm:S('<path d="M7 15h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 15z"/><path d="M12 15l-2 4h3l-2 3"/>')};
    const clk=make('clock',`<span class="clk"><b class="clk__t">--:--</b><span class="clk__w" hidden><span class="clk__i"></span><span class="clk__d"></span></span></span>`,
      `<div class="mx-pad clkp"><p class="mx-h">${P.place} now</p><p class="clkp__time">--:--</p><p class="clkp__day"></p>
        <div class="clkp__wx" hidden><span class="clkp__i"></span><b class="clkp__deg"></b><span class="clkp__desc"></span></div><p class="clkp__sun" hidden></p><p class="clkp__none" hidden>Weather is not available right now.</p></div>`,'Time and weather in '+P.place);
    const tf=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'2-digit',minute:'2-digit',hour12:false}),df=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',weekday:'long',day:'numeric',month:'long'});
    const tick=()=>{const n=new Date(),t=tf.format(n);$('.clk__t',clk.face).textContent=t;$('.clkp__time',clk.body).textContent=t;$('.clkp__day',clk.body).textContent=df.format(n);
      clk.face.setAttribute('aria-label',`Time and weather in ${P.place}: ${t}${clk.wx?`, ${clk.wx}`:''}`);light()};
    /* page light: always day (the time-of-day lights, sky and stars were removed: they cannot be shared with other entities' sites) */
    const mode='day';
    function part(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;return h>=5&&h<6.5?'dawn':h>=6.5&&h<16.5?'day':h>=16.5&&h<19?'sunset':'night'}
    function light(){const p=mode==='auto'?part():mode;if(H.dataset.light!==p){H.dataset.light=p;D.dispatchEvent(new CustomEvent('zlight',{detail:p}))}
      $$('[data-light]',clk.body).forEach(b=>b.setAttribute('aria-checked',String(b.dataset.light===mode)))}
        tick();setTimeout(()=>{tick();setInterval(tick,60000)},(60-new Date().getSeconds())*1000);
    (async()=>{let d=null;try{const c=JSON.parse(sessionStorage.getItem(WXK)||'null');if(c&&Date.now()-c.at<9e5)d=c.d}catch(x){}
      if(!d){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${P.lat}&longitude=${P.lon}&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset&timezone=Asia%2FDubai&forecast_days=1`);
        if(r.ok){d=await r.json();try{sessionStorage.setItem(WXK,JSON.stringify({at:Date.now(),d}))}catch(x){}}}catch(x){}}
      if(!d||!d.current){$('.clkp__none',clk.body).hidden=false;return}
      const c=d.current,w=WX[c.weather_code]||['Clear','sun'],ic=w[1]==='sun'&&!c.is_day?'moon':w[1],deg=Math.round(c.temperature_2m)+'°';
      $('.clk__i',clk.face).innerHTML=WI[ic];$('.clk__d',clk.face).textContent=deg;$('.clk__w',clk.face).hidden=false;
      $('.clkp__i',clk.body).innerHTML=WI[ic];$('.clkp__deg',clk.body).textContent=deg;$('.clkp__desc',clk.body).textContent=w[0];$('.clkp__wx',clk.body).hidden=false;
      if(d.daily&&d.daily.sunrise){const hm=v=>String(v).slice(11,16);const sn=$('.clkp__sun',clk.body);sn.textContent=`Sunrise ${hm(d.daily.sunrise[0])} · Sunset ${hm(d.daily.sunset[0])}`;sn.hidden=false}
      clk.wx=`${deg}, ${w[0].toLowerCase()}`;tick()})();
    /* On this page: the page's own sections that carry a heading */
    /* EMAN r2 #218: On this page is on every page. The top of the page comes first; a page with fewer than two
       headed sections lists its own headings instead; items that are hidden (the alerts page's other view) are skipped */
    let secs=$$('main>section').filter(s=>($('h2',s)||$('.eyebrow',s))&&!s.classList.contains('hero')&&!s.classList.contains('head')&&!s.classList.contains('fb-sec')&&!s.classList.contains('amode-sec'));
    if(secs.length<2)secs=$$('main h2,main h3').filter(h=>!h.closest('.fb-sec,.band,.hero,.head,[data-step]'));
    const top=$('main .hero,main .head');if(top)secs.unshift(top);
    if(secs.length>=1){
      const otp=make('otp',`<svg class="mx-ring" viewBox="0 0 56 56" aria-hidden="true"><circle class="trk" cx="28" cy="28" r="26.5"/><circle class="val" cx="28" cy="28" r="26.5" pathLength="100"/></svg>${ICN.list}`,
        `<div class="mx-pad"><div class="mx-head"><p class="mx-h">On this page</p><span class="mx-pct"></span></div><ol class="mx-list"></ol></div>`,'On this page');
      const list=$('.mx-list',otp.body),pct=$('.mx-pct',otp.body),val=$('.mx-ring .val',otp.face);
      const label=s=>{const h=s.matches('h1,h2,h3')?s:($('h1',s)||$('h2',s)||$('.eyebrow',s));return ((h&&h.textContent)||'').replace(/\s+/g,' ').trim()};
      let vis=secs;const shown=s=>!!(s.offsetWidth||s.offsetHeight||s.getClientRects().length);
      otp.onopen=()=>{vis=secs.filter(shown);list.innerHTML=vis.map((s,i)=>`<li><button type="button" data-i="${i}">${esc(label(s))}</button></li>`).join('');spy()};
      list.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const s=vis[+b.dataset.i];
        scrollTo({top:s.getBoundingClientRect().top+scrollY-(strip?strip.offsetHeight:0),behavior:reduce?'auto':'smooth'});setTimeout(()=>otp.set(false),160)});
      let raf=0;function spy(){raf=0;const max=H.scrollHeight-innerHeight,p=Math.max(0,Math.min(1,scrollY/Math.max(1,max)));
        val.style.strokeDashoffset=(100-p*100).toFixed(2);pct.textContent=Math.round(p*100)+'%';otp.face.setAttribute('aria-label',`On this page, ${Math.round(p*100)}% read`);
        let cur=0;vis.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=i});$$('button',list).forEach((b,i)=>b.classList.toggle('is-on',i===cur))}
      addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(spy)},{passive:true});spy();
    }
    /* Share: one button, no menu (as on the main ZAPIA site) */
    const share=D.createElement('button');share.type='button';share.className='rbtn rbtn--share';share.setAttribute('data-share','');share.setAttribute('aria-label','Share this page');share.innerHTML=ICN.share;rail.appendChild(share);
    const ask=make('ask',FALCON(36),`<form class="mx-askf">${FALCON(30)}<input name="q" autocomplete="off" placeholder="Ask in your own words" aria-label="Ask the assistant"><button type="submit" aria-label="Ask">${ICN.send}</button></form>`,'Ask the assistant');
    $('form',ask.body).addEventListener('submit',e=>{e.preventDefault();const i=$('input',ask.body),q=i.value.trim();ask.set(false);i.value='';window.ZAsk(true,q)});
    /* on Home the falcon waits while the hero's own ask box is on screen; on narrow screens the whole notch steps aside
       while the hero's ask box or announcement bar is on screen, so it never covers them */
    const heroAsk=$('main form[data-ask]'),heroBar=$('.hnews');
    let askOn=false,barOn=false;
    const away=()=>{const hide=narrow.matches&&(askOn||barOn);notch.classList.toggle('is-away',hide);notch.inert=hide;if(hide)all.forEach(o=>o.open&&o.set(false))};
    narrow.addEventListener&&narrow.addEventListener('change',()=>{away();all.forEach(o=>o.open&&o.place())});
    const setAsk=on=>{askOn=on;ask.face.classList.toggle('is-waiting',on);ask.face.tabIndex=on?-1:0;if(on&&ask.open)ask.set(false);away()};
    if('IntersectionObserver' in window){
      if(heroAsk)new IntersectionObserver(es=>es.forEach(en=>setAsk(en.isIntersecting)),{threshold:0}).observe(heroAsk);
      if(heroBar)new IntersectionObserver(es=>es.forEach(en=>{barOn=en.isIntersecting;away()}),{threshold:0}).observe(heroBar);
    }
    setAsk(!!heroAsk);
  })();

  /* ---------- reveals (the portal's): every item rises in on its own as it enters the screen; items that arrive
     together follow 70 ms apart (8 steps at most). Runs on `translate` with the Web Animations API, so each card keeps
     its own hover transitions. Header photos keep their own reveal. ---------- */
  (function(){
    const EASE='cubic-bezier(.2,.7,.2,1)',items=[];
    $$('.rv,.rv-st').forEach(g=>{if(g.classList.contains('rv')){items.push(g);return}
      [...g.children].forEach(k=>{if(k.classList.contains('bento__col'))items.push(...k.children);else items.push(k)})});
    const media=$$('.head__media');
    const show=el=>el.classList.add('is-in');
    if(!('IntersectionObserver' in window)||reduce){items.forEach(show);media.forEach(show);return}
    const io=new IntersectionObserver(es=>{let k=0;
      es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;io.unobserve(el);
        if(el.classList.contains('head__media')||reduce||el.closest('.deal.is-on .doors,.dpin.on .odir')){show(el);return}
        const delay=Math.min(k++,8)*70;show(el);
        el.animate([{opacity:0},{opacity:1}],{duration:900,delay,easing:EASE,fill:'backwards'});
        el.animate([{translate:'0 36px'},{translate:'0 0'}],{duration:1000,delay,easing:EASE,fill:'backwards'})})},
      {rootMargin:'0px 0px -10% 0px',threshold:.08});
    items.forEach(el=>io.observe(el));media.forEach(el=>io.observe(el));
  })();

  /* ---------- the falcon ask box (the Hub concept's): a suggested question asks it straight away; the voice button
     listens where the browser can (it stays hidden elsewhere, never a dead control) ---------- */
  $$('[data-ask-q]').forEach(b=>b.addEventListener('click',()=>window.ZAsk&&window.ZAsk(true,b.dataset.askQ)));
  (function(){
    const vb=$('.hask__voice'),inp=$('#hero-q'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!vb||!inp||!SR)return;
    vb.hidden=false;let rec=null;
    vb.addEventListener('click',()=>{if(rec){rec.stop();return}
      rec=new SR();rec.lang='en-US';rec.interimResults=true;
      rec.onresult=e=>{inp.value=[...e.results].map(r=>r[0].transcript).join('')};
      rec.onerror=()=>toast('Voice is not available here. Type your question instead.');
      rec.onend=()=>{vb.setAttribute('aria-pressed','false');rec=null;if(inp.value.trim())inp.form.requestSubmit()};
      vb.setAttribute('aria-pressed','true');rec.start()});
  })();

  /* ---------- the announcement bar (the Hub concept's): the latest stories take turns every 6 s with a progress line;
     hovering, focusing or scrolling the bar out of view holds it, and the arrows step through by hand ---------- */
  (function(){
    const bar=$('.hnews');if(!bar)return;
    let items=[];try{items=JSON.parse(bar.dataset.items||'[]')}catch(x){}
    const link=$('.hnews__link',bar),tag=$('.hnews__tag',bar),title=$('.hnews__title',bar),pos=$('.hnews__pos',bar),prog=$('.hnews__prog',bar);
    const DUR=6000;let i=0,timer=0,left=DUR,start=0,hover=false,focus=false,off=false;
    const blocked=()=>reduce||hover||focus||off||items.length<2;
    const hold=()=>{if(timer){clearTimeout(timer);timer=0;left=Math.max(0,left-(Date.now()-start))}bar.classList.add('is-held')};
    const run=()=>{if(timer)return;if(blocked()){hold();return}bar.classList.remove('is-held');start=Date.now();timer=setTimeout(()=>{timer=0;show(i+1)},left)};
    function show(n,manual){
      i=(n+items.length)%items.length;const it=items[i];
      link.href=it.href;tag.textContent=it.tag;title.textContent=it.title;pos.textContent=(i+1)+' / '+items.length;
      link.setAttribute('aria-live',manual?'polite':'off');
      [tag,title].forEach(e=>{e.classList.remove('is-tick');void e.offsetWidth;e.classList.add('is-tick')});
      clearTimeout(timer);timer=0;left=DUR;prog.classList.remove('is-run');void prog.offsetWidth;if(!reduce)prog.classList.add('is-run');run()}
    bar.addEventListener('pointerenter',()=>{hover=true;hold()});bar.addEventListener('pointerleave',()=>{hover=false;run()});
    bar.addEventListener('focusin',()=>{focus=true;hold()});bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget)){focus=false;run()}});
    $$('.hnews__btn',bar).forEach(b=>b.addEventListener('click',()=>show(i+(+b.dataset.dir),true)));
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(en=>{off=!en.isIntersecting;H.classList.toggle('hnews-on',en.isIntersecting);off?hold():run()}),{threshold:0}).observe(bar);
    show(0);
  })();

  

  /* ---------- the deal (the portal's life-moments cards): the doors start as one stack in the middle of the stage and
     are dealt to their places in the grid, each on a small arc toward the viewer; settled doors lift when hovered.
     The stage holds while it plays. Wide screens only; elsewhere the doors simply arrive with the reveals. ---------- */
  (function(){
    const wrap=$('[data-deal]');if(!wrap)return;
    const stage=wrap.firstElementChild,grid=$('.doors',stage),cards=[...grid.children];
    const N=cards.length,mid=(N-1)/2,cl=v=>Math.min(1,Math.max(0,v));
    const M={p:null,last:0,raf:0,on:false,hov:cards.map(()=>({h:0,th:0}))};
    const clear=()=>cards.forEach(el=>{el.style.transform=el.style.zIndex=el.style.borderRadius=el.style.boxShadow=el.style.pointerEvents=''});
    function step(ts){M.raf=0;
      /* only while the four doors fit in one row (the grid goes two by two at 1100 px) and the stage has room */
      const want=!reduce&&innerWidth>1100&&innerHeight>=600;
      if(want!==M.on){M.on=want;wrap.classList.toggle('is-on',want);clear();M.p=null;M.last=0;
        if(want)cards.forEach(el=>el.classList.add('is-in'))}
      if(!want)return;
      const dt=M.last?Math.min(.05,(ts-M.last)/1000):1/60;M.last=ts;
      const a=1-Math.exp(-dt*9);
      const r=wrap.getBoundingClientRect();if(!M.t0&&r.top<innerHeight*.8&&r.bottom>innerHeight*.2)M.t0=ts;   /* dealt once, by time, when it comes into view */
      const tp=M.t0?Math.min(1.12,(ts-M.t0)/1500):0;   /* runs past 1 so the last door always lands flat on the grid (5 doors did not) */
      if(M.p==null)M.p=tp;
      M.p+=(tp-M.p)*a;let busy=Math.abs(tp-M.p)>.0005||(M.t0&&tp<1.12);if(!busy)M.p=tp;   /* keeps playing until every door has landed */
      const cx=grid.clientWidth/2,cy=grid.clientHeight/2;
      cards.forEach((el,i)=>{
        const hv=M.hov[i];hv.h+=(hv.th-hv.h)*Math.min(1,a*1.6);if(Math.abs(hv.th-hv.h)>.002)busy=true;else hv.h=hv.th;
        const t=cl((M.p-(.05+i*.12))/.5),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
        const arc=Math.sin(Math.PI*e),u=1-e,dir=Math.sign(i-mid);
        /* the stack sits at the grid's centre: each door starts offset from its own place by the distance to it */
        const ox=cx-(el.offsetLeft+el.offsetWidth/2),oy=cy-(el.offsetTop+el.offsetHeight/2);
        /* the portal's stack and arc, a little smaller here: the section heading sits just above the row */
        const sx=ox+(i-mid)*9,sy=oy-i*12,srz=(i-mid)*-3,ssc=1.1-i*.04;
        const lift=hv.h*(e>.98?1:0);
        const x=sx*u,y=sy*u-arc*30-lift*10,zz=-i*46*u+arc*70,ry=-dir*arc*18,rz=srz*u,sc=ssc+(1-ssc)*e+arc*.03;
        el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${zz.toFixed(1)}px) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
        el.style.zIndex=String(10-i);
        el.style.borderRadius=(32-arc*10).toFixed(1)+'px';
        /* a shadow while the doors are in the air so the stack reads as separate cards; none once they land */
        const s=Math.max(u,arc,lift);
        el.style.boxShadow=s>.01?`0 0 0 1px rgba(41,69,39,${(.06*s).toFixed(3)}),0 ${(14+22*s).toFixed(1)}px ${(32+34*s).toFixed(1)}px -20px rgba(25,40,22,${(.32*s).toFixed(3)})`:'';
        el.style.pointerEvents=e>.95||(i===0&&e<.02)?'':'none';
      });
      if(busy)M.raf=requestAnimationFrame(step)}
    const kick=()=>{if(!M.raf){M.last=0;M.raf=requestAnimationFrame(step)}};
    cards.forEach((el,i)=>{el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){M.hov[i].th=1;kick()}});
      el.addEventListener('pointerleave',()=>{M.hov[i].th=0;kick()})});
    addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
    motion.push(kick);kick();
  })();

  /* ---------- tile pile (the portal's directory): while the stage holds, the tiles arrive one by one from below,
     each settling on a pile in the middle, then all spread to their places in the grid on a small arc. The portal's
     ten-tile timing is rescaled to however many tiles there are. Wide, tall screens only. ---------- */
  (function(){
    const pin=$('.dpin');if(!pin)return;
    const stage=pin.firstElementChild,grid=$('.odir',stage),cards=[...grid.children];
    const N=cards.length,cl=v=>Math.min(1,Math.max(0,v)),eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    const ent=[[-1,1],[1,.8],[-.6,1.1],[.8,.9],[-1,.7],[.5,1.2],[1,1],[-.8,.8]];
    const IN=.6/N,INL=.16,SP=.64,SPL=.26,S=1.12;
    const D={p:null,last:0,raf:0,on:false};
    const clear=()=>cards.forEach(el=>{el.style.transform=el.style.opacity=el.style.zIndex=el.style.boxShadow=el.style.pointerEvents=''});
    function step(ts){D.raf=0;
      const want=!reduce&&innerWidth>=1025&&innerHeight>=700;
      if(want!==D.on){D.on=want;pin.classList.toggle('on',want);clear();D.p=null;D.last=0;if(want)cards.forEach(el=>el.classList.add('is-in'))}
      if(!want)return;
      const dt=D.last?Math.min(.05,(ts-D.last)/1000):1/60;D.last=ts;
      const r=pin.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||0;
      const tp=cl((top-r.top)/Math.max(1,pin.offsetHeight-stage.offsetHeight));
      if(D.p==null||Math.abs(tp-D.p)>.3)D.p=tp;
      D.p+=(tp-D.p)*(1-Math.exp(-dt*10));let busy=Math.abs(tp-D.p)>.0004;if(!busy)D.p=tp;
      const p=D.p,cx=grid.clientWidth/2,cy=grid.clientHeight/2,settled=p>=.97;
      pin.classList.toggle('dset',settled);
      const tIn=cards.map((_,i)=>cl((p-i*IN)/INL));
      cards.forEach((el,i)=>{
        if(settled){el.style.transform=el.style.boxShadow=el.style.zIndex=el.style.opacity=el.style.pointerEvents='';return}
        const ox=cx-(el.offsetLeft+el.offsetWidth/2),oy=cy-(el.offsetTop+el.offsetHeight/2);
        const t=tIn[i],e=eo(t);
        let depth=0;for(let k=i+1;k<N;k++)depth+=eo(tIn[k]);
        const en=ent[i%ent.length],dd=Math.min(depth,5);
        /* arriving: from below and to one side, tipped back; on the pile, each tile a little smaller under the next */
        const sx=(1-e)*en[0]*180,sy=(1-e)*en[1]*240-dd*14,srz=(1-e)*en[0]*9,srx=(1-e)*22;
        const ssc=S*(1-Math.min(depth,6)*.035)*(.9+.1*e);
        const d=eio(cl((p-SP-i*.01)/SPL)),arc=Math.sin(Math.PI*d);
        const x=(ox+sx)*(1-d),y=(oy+sy)*(1-d)-arc*26,rz=srz*(1-d)+arc*en[0]*3.5,rx=srx*(1-d),sc=ssc+(1-ssc)*d;
        el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${(arc*60).toFixed(1)}px) rotateX(${rx.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
        el.style.opacity=cl(t*2.4).toFixed(3);
        el.style.zIndex=String(i+1);
        const sh=1-d;
        el.style.boxShadow=`0 ${(14+22*sh).toFixed(1)}px ${(32+34*sh).toFixed(1)}px -20px rgba(25,40,22,${(.28+.12*sh).toFixed(3)})`;
        el.style.pointerEvents=d>.98||(depth<.05&&t>.98&&d<.02)?'':'none';
      });
      if(busy)D.raf=requestAnimationFrame(step)}
    const kick=()=>{if(!D.raf){D.last=0;D.raf=requestAnimationFrame(step)}};
    addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
    motion.push(kick);kick();
  })();

  /* ---------- curved carousel (In this section, after the reference abb shared): the cards stand on a ring that fills
     the whole width, the middle card facing you, its neighbours turning away and receding, the outer ones thin slivers
     at the edges. It loops; with only a few pages the set repeats to fill both sides (the repeats are hidden from
     screen readers and the tab order). Drag, swipe, a sideways trackpad, the arrow keys or the buttons turn it; it
     settles on the nearest card; clicking a side card brings it to the middle. ---------- */
  $$('.flow').forEach(sec=>{
    const stage=$('.flow__track',sec),cnt=$('.flow__count',sec),real=$$('.flow__card',stage),N=real.length;if(!N)return;
    const reps=Math.max(1,Math.ceil(8/N));
    for(let r=1;r<reps;r++)real.forEach(c=>{const k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.tabIndex=-1;k.classList.add('is-clone');stage.appendChild(k)});
    const cards=$$('.flow__card',stage),T=cards.length,STEP=26*Math.PI/180;
    let pos=0,target=0,raf=0,last=0,R=800,drag=null;
    const wrap=d=>{d=((d%T)+T)%T;return d>T/2?d-T:d};
    function layout(){const g=sec.querySelector('.wrap')||document.querySelector('.wrap'),gs=getComputedStyle(g),gw=g.getBoundingClientRect().width-parseFloat(gs.paddingLeft)-parseFloat(gs.paddingRight),n=innerWidth<680?1:3,cw=Math.max(220,(gw-28*(n-1))/n);sec.style.setProperty('--cw',cw.toFixed(1)+'px');R=cw+28;stage.style.setProperty('--fh',cards[0].offsetHeight+'px');kick()}
    function draw(){   /* flat: the cards stand in a row on the page grid, no curve and no overlap; d is a card's distance from the middle */
      cards.forEach((c,k)=>{const d=wrap(k-pos),ad=Math.abs(d);
        if(ad>2.2){c.style.visibility='hidden';c.style.pointerEvents='none';return}
        c.style.visibility='visible';
        c.style.transform=`translate3d(${(d*R).toFixed(1)}px,0,0)`;
        c.style.opacity=Math.max(0,Math.min(1,2-ad)).toFixed(3);
        c.style.zIndex='1';
        c.style.pointerEvents=ad<1.05?'auto':'none';
        $('.flow__txt',c).style.opacity='1'});
      const i=((Math.round(pos)%N)+N)%N;cnt.textContent=(i+1)+' / '+N}
    /* (was the curved ring) */
    function tick(ts){raf=0;const dt=last?Math.min(.05,(ts-last)/1000):1/60;last=ts;
      if(!drag){pos+=(target-pos)*(reduce?1:1-Math.exp(-dt*9));if(Math.abs(target-pos)<.0005)pos=target}
      draw();if(drag||pos!==target)raf=requestAnimationFrame(tick);else last=0}
    function kick(){if(!raf)raf=requestAnimationFrame(tick)}
    const go=n=>{target=Math.round(target)+n;kick()};
    $$('.r3-btn',sec).forEach(b=>b.addEventListener('click',()=>go(+b.dataset.dir)));
    stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
    /* drag or swipe: the ring follows the pointer; a short tap still opens the card */
    let moved=false;
    stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,p:pos,id:e.pointerId};moved=false;kick()});
    addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6){moved=true;
      if(!stage.hasPointerCapture(drag.id))try{stage.setPointerCapture(drag.id)}catch(x){}}
      pos=drag.p-dx/(cards[0].offsetWidth*.9);target=pos});
    const end=()=>{if(!drag)return;drag=null;target=Math.round(pos);kick()};
    addEventListener('pointerup',end);addEventListener('pointercancel',end);
    /* sideways trackpad scrolling turns it too; vertical wheel scrolling is left to the page */
    let wt=0;stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();
      pos+=e.deltaX/400;target=pos;kick();clearTimeout(wt);wt=setTimeout(()=>{target=Math.round(pos);kick()},120)},{passive:false});
    cards.forEach((c,k)=>{
      c.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;return}
        const d=wrap(k-pos);if(Math.abs(d)>.5){e.preventDefault();target=Math.round(pos+d);kick()}});
      c.addEventListener('dragstart',e=>e.preventDefault());
      if(!c.classList.contains('is-clone'))c.addEventListener('focus',()=>{const d=wrap(k-pos);if(Math.abs(d)>.5){target=Math.round(pos+d);kick()}})});
    /* it turns by itself, one card every 3 s (Ahmad, 22 Oct: "every 2.5-3 seconds"), and holds while the pointer is over it, while it has keyboard focus,
       while it is dragged, while it is off screen, and when motion is reduced */
    let hov=false,foc=false,seen=false,auto=0;
    const plan=()=>{clearInterval(auto);auto=0;if(reduce||hov||foc||!seen)return;auto=setInterval(()=>{if(!drag)go(1)},3000)};
    sec.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hov=true;plan()}});sec.addEventListener('pointerleave',()=>{hov=false;plan()});
    sec.addEventListener('focusin',()=>{foc=true;plan()});sec.addEventListener('focusout',e=>{if(!sec.contains(e.relatedTarget)){foc=false;plan()}});
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(en=>{seen=en.isIntersecting;plan()}),{threshold:.35}).observe(stage);
    addEventListener('resize',layout);motion.push(()=>{kick();plan()});layout();draw();
  });

  /* ---------- the history camera (About, A legacy continues): the milestones stand in depth, one behind another and
     a little to either side. On arrival the camera zooms into 1968; each further stretch of scroll flies it to the next
     milestone and lets it rest there. Wide screens only; elsewhere the cards simply stack. ---------- */
  $$('[data-hist]').forEach(h=>{
    const stage=$('.hist__stage',h),world=$('.hist__world',h),head=$('.hist__head',h),cards=$$('.hcard',h),ys=$$('.hist__years button',h);
    const N=cards.length,D=1150,cl=v=>Math.min(1,Math.max(0,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    const pos=cards.map((_,i)=>({x:i?(i%2?1:-1)*.16:0,y:i?(i%2?-1:1)*.035:0,z:-i*D}));
    const S={on:false,f:null,raf:0,last:0};
    const INTRO=.12,SEG=(1-INTRO)/(N-1);
    /* scroll progress to a camera position f: -1.6 (far) to 0 (1968) in the intro, then whole numbers with a rest at each */
    const fOf=p=>{if(p<INTRO)return -1.6*(1-ease(p/INTRO));const q=(p-INTRO)/SEG,k=Math.min(N-1,Math.floor(q)),fr=q-k;
      if(k>=N-1)return N-1;const mv=cl((fr-.35)/.65);return k+ease(mv)};
    /* a year on the rail lands on that milestone's resting stretch */
    const pOf=i=>Math.min(1,INTRO+SEG*(i+.1));
    function clear(){world.style.transform='';world.style.top='';S.cw=S.wy=null;cards.forEach(c=>{c.style.transform=c.style.opacity=c.style.visibility=c.style.filter=''})}
    function step(ts){S.raf=0;
      const want=!reduce&&innerWidth>900&&innerHeight>=600;
      if(want!==S.on){S.on=want;h.classList.toggle('is-on',want);clear();S.f=null;S.last=0}
      if(!want)return;
      const dt=S.last?Math.min(.05,(ts-S.last)/1000):1/60;S.last=ts;
      const r=h.getBoundingClientRect(),p=cl(-r.top/Math.max(1,h.offsetHeight-innerHeight)),tf=fOf(p);
      if(S.f==null||Math.abs(tf-S.f)>1.5)S.f=tf;S.f+=(tf-S.f)*(1-Math.exp(-dt*8));
      const busy=Math.abs(tf-S.f)>.0005;if(!busy)S.f=tf;
      const f=S.f,W=innerWidth,Hh=innerHeight,k=Math.max(0,Math.min(N-2,Math.floor(f))),fr=f<0?0:f-k;
      /* the cards live in the space under the heading: size and centre them there */
      const hb=head?head.offsetTop+head.offsetHeight:0,avail=Math.max(240,stage.clientHeight-hb-36),cw=Math.round(Math.min(W*.62,880,avail*1.5)),wy=Math.round(hb+avail/2+12);
      if(S.cw!==cw){S.cw=cw;stage.style.setProperty('--hcw',cw+'px')}if(S.wy!==wy){S.wy=wy;world.style.top=wy+'px';stage.style.setProperty('--wy',wy+'px')}
      const a=pos[Math.max(0,Math.min(N-1,k))],b=pos[Math.min(N-1,k+1)];
      const camX=(a.x+(b.x-a.x)*fr)*W,camY=(a.y+(b.y-a.y)*fr)*Hh,camZ=f*D;
      world.style.transform=`translate3d(${(-camX).toFixed(1)}px,${(-camY).toFixed(1)}px,${camZ.toFixed(1)}px)`;
      cards.forEach((c,i)=>{const P=pos[i],rel=P.z+camZ;
        c.style.transform=`translate3d(${(P.x*W).toFixed(1)}px,${(P.y*Hh).toFixed(1)}px,${P.z}px)`;
        /* in front of the camera: gone; far behind: fades into the haze */
        const op=rel>0?cl(1-rel/240):cl(1+rel/(3.4*D));
        c.style.opacity=op.toFixed(3);c.style.visibility=op<=.01?'hidden':'visible';
        c.style.filter=rel<-200?`saturate(${(.75+.25*cl(1+rel/(2.5*D))).toFixed(3)})`:'none'});
      const curI=Math.max(0,Math.min(N-1,Math.round(f)));ys.forEach((y,i)=>{y.classList.toggle('is-on',i===curI);y.setAttribute('aria-current',i===curI?'step':'false')});
      if(busy)S.raf=requestAnimationFrame(step)}
    const kick=()=>{if(!S.raf){S.last=0;S.raf=requestAnimationFrame(step)}};
    ys.forEach((y,i)=>y.addEventListener('click',()=>{if(!S.on)return;let top=0;for(let n=h;n;n=n.offsetParent)top+=n.offsetTop;
      scrollTo({top:top+pOf(i)*(h.offsetHeight-innerHeight),behavior:reduce?'auto':'smooth'})}));
    addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
    motion.push(kick);kick();
  });

  /* ---------- counters: a figure counts up from 0 to its value the first time it comes into view, keeping its unit
     and sign (3,500 m², 200+). Years and words stay as they are; nothing moves when motion is reduced. ---------- */
  (function(){
    const els=$$('.fig b,.pcard__num').filter(b=>{const m=b.textContent.trim().match(/^([\d,]+)(.*)$/);if(!m)return false;
      const v=+m[1].replace(/,/g,'');if(!m[1].includes(',')&&v>=1900&&v<=2100&&!m[2].trim())return false;b._n={v,comma:m[1].includes(','),tail:m[2],txt:b.textContent};return true});
    if(!els.length)return;
    const fmt=(n,c)=>c?n.toLocaleString('en-US'):String(n);
    const run=b=>{const {v,comma,tail,txt}=b._n;b.setAttribute('aria-label',txt.trim());if(reduce){b.textContent=txt;return}
      const D=1600+Math.min(900,Math.log10(v+1)*250),t0=performance.now();
      const f=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,4);b.textContent=fmt(Math.round(v*e),comma)+tail;if(k<1)requestAnimationFrame(f);else b.textContent=txt};
      b.textContent=fmt(0,comma)+tail;requestAnimationFrame(f)};
    if(reduce||!('IntersectionObserver' in window)){els.forEach(b=>b.setAttribute('aria-label',b._n.txt.trim()));return}
    els.forEach(b=>b.textContent=fmt(0,b._n.comma)+b._n.tail);
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){io.unobserve(en.target);run(en.target)}}),{threshold:.6});
    els.forEach(b=>io.observe(b));
  })();

  /* ---------- news ring (the portal's): the stories stand on a 3D ring. The arrows, the arrow keys on the stage or a
     swipe turn it one story at a time (1 s, the site's ease); stories toward the back dim and leave the tab order;
     the front story lifts when hovered. When motion is reduced the ring turns without the glide. ---------- */
  (function(){
    const root=$('.r3');if(!root)return;
    const stage=$('.r3-stage',root),cards=$$('.r3c',root),cnt=$('.r3-count',root);
    const N=cards.length,step=360/N;
    const R={a:0,from:0,to:0,t0:0,dur:1000,raf:0,idx:0,W:340,H:440,rad:380,tilt:7,hov:cards.map(()=>({h:0,th:0}))};
    /* cubic-bezier(.22,1,.36,1), solved for x */
    const bz=(x1,y1,x2,y2)=>{const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
      const sx=t=>((ax*t+bx)*t+cx)*t,sy=t=>((ay*t+by)*t+cy)*t,dx=t=>(3*ax*t+2*bx)*t+cx;
      return x=>{let t=x;for(let i=0;i<8;i++){const e=sx(t)-x,d=dx(t);if(Math.abs(e)<1e-5||Math.abs(d)<1e-6)break;t-=e/d}return sy(Math.min(1,Math.max(0,t)))}};
    const ease=bz(.22,1,.36,1);
    function layout(){   /* flat: the stories stand in a row on the page grid, three across on wide screens, one on phones */
      const w=stage.clientWidth||innerWidth,mob=w<680,g=root.closest('.wrap')||document.querySelector('.wrap'),gs=g&&getComputedStyle(g);
      const gw=g?g.getBoundingClientRect().width-parseFloat(gs.paddingLeft)-parseFloat(gs.paddingRight):Math.min(1200,w-48);
      R.gap=28;R.W=Math.round(mob?Math.min(320,w*.8):(gw-2*R.gap)/3);
      R.H=Math.round(R.W*1.3);
      R.rad=0;R.tilt=0;
      stage.style.setProperty('--r3w',R.W+'px');stage.style.setProperty('--r3ch',R.H+'px');stage.style.setProperty('--r3h',Math.round(R.H+56)+'px');
      draw()}
    function draw(){   /* t runs continuously while it turns; a card's place is its distance d from t, one column per story */
      const t=-R.a/step;
      for(let i=0;i<N;i++){
        const c=cards[i],hv=R.hov[i];
        let d=((i-t)%N+N)%N;if(d>N/2)d-=N;const ad=Math.abs(d),lift=hv.h*(ad<.5?1:0),on=ad<=1.05;
        c.style.transform=`translate3d(${(d*(R.W+R.gap)).toFixed(2)}px,${(-lift*8).toFixed(2)}px,0)`;
        c.style.opacity=(ad<=1?1:Math.max(0,2-ad)).toFixed(3);
        c.style.zIndex=String(100-Math.round(ad*10));
        c.style.filter='none';
        c.style.pointerEvents=on?'auto':'none';c.tabIndex=on?0:-1;c.setAttribute('aria-hidden',on?'false':'true');
        c.style.boxShadow=`0 ${(14+lift*14).toFixed(1)}px 34px -24px rgba(25,40,22,${(.18+.1*lift).toFixed(3)})`;
      }}
    /* (was the 3D ring) */
    /* */
    /* */
    function tick(ts){R.raf=0;let busy=false;
      if(R.t0){const p=Math.min(1,(ts-R.t0)/R.dur);R.a=R.from+(R.to-R.from)*ease(p);if(p<1)busy=true;else{R.a=R.to;R.t0=0}}
      for(const hv of R.hov){hv.h+=(hv.th-hv.h)*.18;if(Math.abs(hv.th-hv.h)>.002)busy=true;else hv.h=hv.th}
      draw();if(busy)R.raf=requestAnimationFrame(tick)}
    const kick=()=>{if(!R.raf)R.raf=requestAnimationFrame(tick)};
    function go(dir){
      R.idx=((R.idx+dir)%N+N)%N;if(cnt)cnt.textContent=(R.idx+1)+' / '+N;
      R.from=R.a;R.to=-R.idx*step;let d=R.to-R.from;d=((d%360)+540)%360-180;R.to=R.from+d;
      if(reduce){R.a=R.to;R.t0=0;draw();return}
      R.t0=performance.now();kick()}
    $$('.r3-btn',root).forEach(b=>b.addEventListener('click',()=>{go(+b.dataset.dir);plan()}));
    /* the ring turns by itself every 3 s (a 1 s turn, then a 2 s rest to read; Ahmad, 22 Oct); it holds while hovered or focused, while it is
       off screen and when motion is reduced, and a manual turn restarts the count */
    let auto=0,hov=false,foc=false,vis=false;
    function plan(){clearTimeout(auto);auto=0;if(reduce||hov||foc||!vis)return;auto=setTimeout(()=>{go(1);plan()},3000)}
    root.addEventListener('pointerenter',()=>{hov=true;plan()});root.addEventListener('pointerleave',()=>{hov=false;plan()});
    root.addEventListener('focusin',()=>{foc=true;plan()});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){foc=false;plan()}});
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(en=>{vis=en.isIntersecting;plan()}),{threshold:.3}).observe(stage);
    motion.push(plan);
    stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
    let sx=null;
    stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')sx=e.clientX});
    stage.addEventListener('pointerup',e=>{if(sx!=null){const dx=e.clientX-sx;if(Math.abs(dx)>40)go(dx<0?1:-1);sx=null}});
    cards.forEach((c,i)=>{
      c.addEventListener('pointerenter',()=>{R.hov[i].th=1;kick()});c.addEventListener('pointerleave',()=>{R.hov[i].th=0;kick()});
      /* tabbing onto a neighbour turns the ring to it */
      c.addEventListener('focus',()=>{if(i!==R.idx&&!R.t0){let d=i-R.idx;if(d>N/2)d-=N;if(d<-N/2)d+=N;if(Math.abs(d)===1)go(d)}})});
    addEventListener('resize',layout);
    layout();
  })();

  /* ---------- expanding cards keep their line structure (see .xrow[data-rest] in zapia.css): every card in a row rests
     at the same width; a card narrowed by its hovered neighbour scales its text by its width over that resting width. */
  $$('.xrow').forEach(row=>{
    const cards=$$('.xc',row);if(!cards.length)return;
    const wide=matchMedia('(hover:hover) and (min-width:901px)');let rest=0;
    const fit=()=>{if(rest)cards.forEach(c=>c.style.setProperty('--s',Math.min(1,(c.offsetWidth-32)/(rest-32)).toFixed(4)))};
    const measure=()=>{
      if(!wide.matches){rest=0;row.removeAttribute('data-rest');return}
      const g=parseFloat(getComputedStyle(row).columnGap)||0;
      rest=(row.clientWidth-g*(cards.length-1))/cards.length;
      row.style.setProperty('--rest',rest.toFixed(2)+'px');row.dataset.rest='';fit()};
    if('ResizeObserver' in window)new ResizeObserver(()=>{measure()}).observe(row);
    if('ResizeObserver' in window)cards.forEach(c=>new ResizeObserver(fit).observe(c));
    wide.addEventListener('change',measure);measure();
  });

  /* canvases added by the notch and the hero ask box are drawn by the kit's orb */
  window.ZOrbs&&window.ZOrbs(D);
})();


/* ---- assets/js/glass-material.js ---- */
;/* Glass material for the web, 28 Oct 2026. Two modes on any element that holds a .glass-stack:

   "apple" (default): Apple's Liquid Glass (WWDC25 "Meet Liquid Glass", Apple HIG Materials), Regular variant.
     - Lensing: the material bends and concentrates light at its edge. The bend is physical: a convex squircle bezel,
       refracted with Snell's law (glass n = 1.5), traced per distance from the rim (after kube.io's method), written into a
       displacement map for the element's exact size and radius. The rim shows the backdrop sharp and bent; the middle
       stays clear but softened so the labels read.
     - Specular highlights that respond to geometry and travel around the silhouette as the light moves (the pointer is the
       light; the light also drifts with scrolling, as Apple's does with device motion).
     - Adaptive: a small element flips from light to dark glass with what is behind it, and its labels flip with it; its
       shadow grows over text and fades over light backgrounds.
     - Interaction: it flexes like a gel when pressed and illuminates from within, from under the pointer outwards.
     - It materializes by modulating the light bending (the lens grows from flat), not by fading.
     - Accessibility: Reduce Transparency makes it frostier, Increase Contrast makes it solid with a border, Reduce Motion
       removes the flex, the travelling light and the materialize.
   "figma": the Figma file's material, exact (Templates OPS TEAM, "Custom / Page header" > Top bar > Glass): blur 24, the
     five fills as one colour matrix, frost 6, refraction .7 over depth 30, dispersion .2.

   Chrome and Edge render the lens (url() backdrop filters); Safari and Firefox keep the blur, tint, light and behaviour.
   Usage: the markup in /web/nrc-website (.glass-stack inside the host), then GlassMaterial.init().
   Hub copy, 3 Nov 2026 (owner: "go with more glass like apple exactly, and even for the search, and header"): copied
   unchanged from DGE V2 (/Users/abb/dge-v2-1027/site/assets/js), with two additions: a host with data-tone-lock keeps that
   tone (Apple lets small elements flip between light and dark glass; large ones, bars, sheets and panels, do not), and a
   host can set its own lens (data-glass-bezel, -thickness, -lens, -core, -rim, -saturate: the APPLE values below) and its own light
   range (data-glass-range="slope intercept"; Apple's legibility band is .3 .7, which washes a busy page to near white). */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const supports = (CSS.supports('backdrop-filter', 'url(#x)') || CSS.supports('-webkit-backdrop-filter', 'url(#x)')) &&
    (!!window.chrome || /Chrome|Edg\//.test(navigator.userAgent));
  const mq = q => window.matchMedia && matchMedia(q).matches;
  const REDUCE_MOTION = mq('(prefers-reduced-motion: reduce)');
  let defs = null, n = 0, ro = null;

  /* DGE copy, 28 Oct: coreBlur 8 -> 12 for a little more frost (abb); legibility after Apple's guidance: the luminosity range
     (RANGE), brightness-based flipping with hysteresis (lumAt), and the scroll edge layer's tone (glass-header.js) */
  const APPLE = { bezel: 24, thickness: 30, base: 12, ior: 1.5, lens: 1, rimBlur: .8, coreBlur: 12, saturate: 1.6, blur: 1 };   // a 25px bend at the rim

  function ensureDefs() {
    if (defs) return defs;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs); document.body.appendChild(svg);
    return defs;
  }
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  // signed distance from (px,py) to a rounded rectangle w x h, radius r (negative inside), with its outward normal
  function sdf(px, py, w, h, r) {
    const qx = Math.abs(px - w / 2) - (w / 2 - r), qy = Math.abs(py - h / 2) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
    let nx, ny;
    if (qx > 0 && qy > 0) { const l = Math.hypot(ox, oy) || 1; nx = ox / l; ny = oy / l; }
    else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
    return { d, nx: nx * Math.sign(px - w / 2 || 1), ny: ny * Math.sign(py - h / 2 || 1) };
  }

  // ---------------------------------------------------------------- Apple: the physical lens
  // The bezel's height profile is a convex squircle, y = (1 - (1 - x)^4)^(1/4), x = 0 at the rim to 1 where the glass turns
  // flat. A vertical ray meets the surface at the slope's angle t1, refracts to t2 = asin(sin t1 / n), and crosses the glass
  // (base + profile height) before reaching the backdrop: its sideways shift is H tan(t1 - t2), pointing inwards (a convex
  // bezel keeps every sample inside the shape). Traced at 128 distances, normalised by the largest shift M.
  const squircle = x => Math.pow(1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 4), .25);
  function bezelProfile(P) {
    const N = 128, out = new Float32Array(N); let M = 0;
    for (let i = 0; i < N; i++) {
      const x = (i + .5) / N, dx = .002;
      const slope = P.thickness * (squircle(x + dx) - squircle(x - dx)) / (2 * dx) / P.bezel;
      const t1 = Math.atan(slope), t2 = Math.asin(Math.sin(t1) / P.ior);
      const s = (P.base + P.thickness * squircle(x)) * Math.tan(t1 - t2);
      out[i] = s; if (s > M) M = s;
    }
    return { out, M };
  }
  // R, G: the shift (128 = none); B: where the lens is (255 at the rim, 0 in the flat middle), for the sharp-rim mask
  function appleMap(w, h, r, P) {
    const { out, M } = bezelProfile(P); const bz = Math.min(P.bezel, h / 2);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); const img = g.createImageData(w, h); const a = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const { d, nx, ny } = sdf(x + .5, y + .5, w, h, r); const inside = -d; const i = (y * w + x) * 4;
      let m = 0, k = 0;
      if (inside >= 0 && inside < bz) { const t = inside / bz; m = out[Math.min(127, Math.floor(t * 128))] / M; k = 1 - t; }
      a[i] = 128 - nx * m * 127; a[i + 1] = 128 - ny * m * 127; a[i + 2] = Math.round(k * 255); a[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return { url: c.toDataURL(), M };
  }

  const RANGE = { light: { slope: .3, intercept: .7 }, dark: { slope: .44, intercept: 0 } };
  function applyRange(node, tone) {
    if (!node || !node._lum) return; let R = RANGE[tone === 'dark' ? 'dark' : 'light'];
    // Hub: a host may widen the light range (data-glass-range="slope intercept") so more of the page shows through
    const hr = (node.closest('.glass-host') || {}).dataset; const m = hr && hr.glassRange && hr.glassRange.split(/\s+/).map(Number);
    if (m && m.length === 2 && tone !== 'dark' && m.every(v => !isNaN(v))) R = { slope: m[0], intercept: m[1] };
    node._lum.forEach(fn => { fn.setAttribute('slope', R.slope); fn.setAttribute('intercept', R.intercept); });
    /* the browser may keep showing the old filter result: set the backdrop filter again so the new range paints at once, in
       the same frame as the labels flip */
    const bf = node.style.backdropFilter; if (bf && bf !== 'none') { node.style.backdropFilter = node.style.webkitBackdropFilter = 'none'; void node.offsetWidth; node.style.backdropFilter = node.style.webkitBackdropFilter = bf; }
  }
  function buildApple(node, w, h, r) {
    const host = node.closest('.glass-host'), o = host ? host.dataset : {}, num = (v, d) => v != null && v !== '' && !isNaN(+v) ? +v : d;
    const P = Object.assign({}, APPLE, { bezel: num(o.glassBezel, APPLE.bezel), thickness: num(o.glassThickness, APPLE.thickness), lens: num(o.glassLens, APPLE.lens),
      coreBlur: num(o.glassCore, APPLE.coreBlur), rimBlur: num(o.glassRim, APPLE.rimBlur), saturate: num(o.glassSaturate, APPLE.saturate) });
    const id = node._glassId; const { url, M } = appleMap(w, h, r, P);
    const f = el('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, ensureDefs());
    el('feImage', { href: url, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' }, f);
    // the map's 127 steps cover half the scale: scale 2M gives the traced shift in pixels
    const dm = el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 2 * M * P.lens, xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }, f);
    el('feGaussianBlur', { in: 'bent', stdDeviation: P.rimBlur / 2, result: 'rimImg' }, f);
    el('feGaussianBlur', { in: 'bent', stdDeviation: P.coreBlur / 2, result: 'coreImg' }, f);
    el('feColorMatrix', { in: 'map', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', result: 'mask' }, f);
    el('feComposite', { in: 'rimImg', in2: 'mask', operator: 'in', result: 'rimM' }, f);
    el('feComposite', { in: 'coreImg', in2: 'mask', operator: 'out', result: 'coreM' }, f);
    el('feComposite', { in: 'rimM', in2: 'coreM', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'glass' }, f);
    // Apple's glass lets colour through vividly: a saturation lift
    el('feColorMatrix', { in: 'glass', type: 'saturate', values: P.saturate, result: 'sat' }, f);
    /* DGE, 28 Oct (Apple HIG Materials: the regular variant "blurs and adjusts the luminosity of background content to maintain
       legibility"; WWDC25: "the amount of tint and the dynamic range shift to always ensure buttons remain legible"). The backdrop's
       brightness is pressed into a band the labels always read on: light glass keeps it at 70% or brighter behind dark labels,
       dark glass at 44% or darker behind white labels, so the labels hold 4.5:1 or more over anything. Set per tone in adapt(). */
    const ct = el('feComponentTransfer', { in: 'sat' }, f);
    node._lum = ['feFuncR', 'feFuncG', 'feFuncB'].map(k => el(k, { type: 'linear', slope: 1, intercept: 0 }, ct));
    applyRange(node, (node.closest('.glass-host') || {}).dataset ? node.closest('.glass-host').dataset.tone : 'light');
    node._lens = { dm, full: 2 * M * P.lens };
    return `blur(${P.blur}px) url(#${id})`;
  }

  // ---------------------------------------------------------------- Figma: the file's material, exact
  function figmaMap(w, h, r, depth) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); const img = g.createImageData(w, h); const a = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const { d, nx, ny } = sdf(x + .5, y + .5, w, h, r); const inside = -d; let k = 0;
      if (inside >= 0 && inside < depth) { const t = 1 - inside / depth; k = t * t * (3 - 2 * t); }
      const i = (y * w + x) * 4; a[i] = 128 - nx * k * 127; a[i + 1] = 128 - ny * k * 127; a[i + 2] = 128; a[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c.toDataURL();
  }
  function buildFigma(node, w, h, r) {
    const o = node.dataset, id = node._glassId;
    const P = { refraction: +(o.refraction ?? .7), depth: +(o.depth ?? 30), dispersion: +(o.dispersion ?? .2), frost: +(o.frost ?? 6) };
    const f = el('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, ensureDefs());
    el('feImage', { href: figmaMap(w, h, r, Math.min(P.depth, h / 2)), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' }, f);
    // the five fills (#000 25%, #FFF 25%, #444 60% linear dodge, #F8F8F8 20% luminosity, #FFF 55%) as one exact matrix:
    // out = .253125c - .050625 lum(c) + .785170, lum = .3R + .59G + .11B
    // tinted glass (Ahmad, 11 Nov, the glass dock): data-tint="#rrggbb" swaps the fills' light base (.78517) for that colour; the page
    // still comes through the same way (the same 25 % share, blur, frost and lens), over the tint instead of the light grey
    const T = /^#[0-9a-f]{6}$/i.test(o.tint || '') ? [1, 3, 5].map(i => (parseInt(o.tint.slice(i, i + 2), 16) / 255).toFixed(5)) : ['.78517', '.78517', '.78517'];
    el('feColorMatrix', { in: 'SourceGraphic', type: 'matrix', result: 'filled', values:
      `.2379375 -.02986875 -.00556875 0 ${T[0]}  -.0151875 .22325625 -.00556875 0 ${T[1]}  -.0151875 -.02986875 .24755625 0 ${T[2]}  0 0 0 1 0` }, f);
    el('feGaussianBlur', { in: 'filled', stdDeviation: P.frost / 2, result: 'frost' }, f);
    const base = 2 * P.refraction * P.depth;
    for (const [c, m, mat] of [['r', 1 + P.dispersion, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['g', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['b', 1 - P.dispersion, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']]) {
      el('feDisplacementMap', { in: 'frost', in2: 'map', scale: base * m, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + c }, f);
      el('feColorMatrix', { in: 'd' + c, type: 'matrix', values: mat, result: c }, f);
    }
    el('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rg' }, f);
    el('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0 }, f);
    node._lens = null;
    return `blur(12px) url(#${id})`;
  }

  function build(node) {
    const mode = node.dataset.mode === 'figma' ? 'figma' : 'apple';
    const host = node.closest('.glass-host') || node.parentElement.parentElement;
    host.dataset.glass = mode;
    if (!supports) return;
    const w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);   // layout size, before any transform
    if (!w || !h) return;
    const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, h / 2, w / 2);
    const key = [w, h, r, mode].join(':'); if (node._glassKey === key) return; node._glassKey = key;
    node._glassId = node._glassId || 'glass-' + (++n);
    const old = document.getElementById(node._glassId); if (old) old.remove();
    const chain = mode === 'figma' ? buildFigma(node, w, h, r) : buildApple(node, w, h, r);
    if (mode !== 'figma') applyRange(node, host.dataset.tone);
    node.style.backdropFilter = node.style.webkitBackdropFilter = chain;
    document.documentElement.classList.add('glass-refraction');
  }

  // ---------------------------------------------------------------- Apple: behaviour
  function lum(rgb) { const m = rgb.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); if (a < .5) return null;
    const L = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * L(r) + .7152 * L(g) + .0722 * L(b); }
  function toneAt(e) {
    // what is behind: an element's own data-tone, else the first solid background up the tree
    for (let x = e; x && x !== document.documentElement; x = x.parentElement) {
      if (x.dataset && x.dataset.tone) return x.dataset.tone;
      const L = lum(getComputedStyle(x).backgroundColor); if (L !== null) return L < .22 ? 'dark' : 'light';
    }
    return 'light';
  }
  const TEXT = /^(P|H1|H2|H3|H4|LI|A|SPAN|BLOCKQUOTE)$/;
  const imgLum = new Map();
  function avgLum(img) {   // a photo's average relative luminance, from a 16 x 16 copy (same-origin images only)
    const k = img.currentSrc || img.src; if (imgLum.has(k)) return imgLum.get(k);
    let L = null; try { if (img.complete && img.naturalWidth) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
      g.drawImage(img, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let s = 0;
      for (let i = 0; i < d.length; i += 4) s += lum(`rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); L = s / 256; } } catch (e) { L = null; }
    if (L !== null) imgLum.set(k, L); return L;
  }
  function lumAt(stack, x, y) {   // the brightness behind the bar at (x, y): the first layer that can tell
    for (const e of stack) {
      if (e.dataset && e.dataset.tone) return e.dataset.tone === 'dark' ? .05 : .9;
      if (e.tagName === 'IMG') { const L = avgLum(e); if (L !== null) return L; continue; }
      if (e.tagName === 'CANVAS') { continue; /* DGE copy, 5 Nov: never ask a page canvas for a 2D context: on DGE that stole the WebGL particle canvases (Digital government) before their own scripts ran */ try { const g = e.getContext('2d'); if (g) { const r = e.getBoundingClientRect(), sx = e.width / r.width, sy = e.height / r.height;
        const d = g.getImageData(Math.floor((x - r.left) * sx), Math.floor((y - r.top) * sy), 1, 1).data; if (d[3] > 128) return lum(`rgb(${d[0]},${d[1]},${d[2]})`); } } catch (er) {} continue; }
      const L = lum(getComputedStyle(e).backgroundColor); if (L !== null) return L;
    }
    return lum(getComputedStyle(document.body).backgroundColor) ?? 1;
  }

  function behave(host) {
    if (host._behave) return; host._behave = true;
    let la = -60, target = -60, raf = 0;            // the light: degrees around the rim, -60 = from the upper left
    // adapt to what is behind: sample along the bar's middle line, below the bar's own layers
    /* DGE, 28 Oct: Apple's small elements "flip from light to dark based on the background". The flip reads the brightness that is
       really behind the bar, not only background colours: photos (their average brightness, cached) and 2D canvases (the pixel)
       count, and it only flips past a margin either side of the middle, so it never flickers on mid-tone content. */
    const adapt = () => {
      const b = host.getBoundingClientRect(); const y = b.top + b.height / 2; let sum = 0, text = 0, all = 0;
      for (let i = 1; i <= 11; i++) {
        const x = b.left + b.width * i / 12; const stack = document.elementsFromPoint(x, y).filter(e => !host.contains(e) && !e.closest('[data-glass-ignore]'));
        if (!stack.length) continue; const L = lumAt(stack, x, y); if (L === null) continue; all++; sum += L;
        if (stack.some(e => TEXT.test(e.tagName) && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()))) text++;
      }
      const mean = all ? sum / all : 1, was = host.dataset.tone || 'light';
      const tone = host.dataset.toneLock || (was === 'dark' ? (mean > .34 ? 'light' : 'dark') : (mean < .22 ? 'dark' : 'light'));
      host.dataset.glassLum = mean.toFixed(2);
      if (host.dataset.tone !== tone) { applyRange(host.querySelector('.glass'), tone); host.dataset.tone = tone; }
      const edge = document.querySelector('.glass-edge'); if (edge) { edge.dataset.tone = tone; edge.classList.toggle('is-on', scrollY > 2); }
      // the shadow: stronger over text, softer over a light solid background, deeper on dark
      host.style.setProperty('--glass-shadow', tone === 'dark' ? .3 : text > 2 ? .16 : .07);
      // the tint: more over busy content so the labels stay legible, as little as possible otherwise (Apple: "the amount
      // of tint and the dynamic range shift to always ensure buttons remain legible, while letting as much of the content through")
      host.style.setProperty('--glass-tint', tone === 'dark' ? (text > 2 ? .5 : .36) : (text > 2 ? .42 : .16));
    };
    const tick = () => { raf = 0; la += (target - la) * .12; host.style.setProperty('--glass-light-angle', la.toFixed(2) + 'deg'); if (Math.abs(target - la) > .2) raf = requestAnimationFrame(tick); };
    const aim = a => { target = a; if (REDUCE_MOTION) { la = a; host.style.setProperty('--glass-light-angle', a + 'deg'); } else if (!raf) raf = requestAnimationFrame(tick); };
    let sraf = 0;
    addEventListener('scroll', () => { if (sraf) return; sraf = requestAnimationFrame(() => { sraf = 0; adapt();
      if (!host._pointer) aim(-60 + Math.sin(scrollY / 420) * 28); }); }, { passive: true });
    addEventListener('resize', adapt);
    // the pointer is the light: highlights face it and travel around the rim as it moves
    addEventListener('pointermove', e => { host._pointer = true; const b = host.getBoundingClientRect();
      const a = Math.atan2(e.clientY - (b.top + b.height / 2), (e.clientX - (b.left + b.width / 2)) * (b.height / b.width) * 3) * 180 / Math.PI + 90;
      aim(a > 180 ? a - 360 : a);
      const s = b.width / host.offsetWidth || 1;   // the pointer inside the bar, in the bar's own pixels (it may be scaled)
      host.style.setProperty('--gx', ((e.clientX - b.left) / s) + 'px'); host.style.setProperty('--gy', ((e.clientY - b.top) / s) + 'px'); }, { passive: true });
    host.addEventListener('pointerenter', () => host.classList.add('is-lit'));
    host.addEventListener('pointerleave', () => host.classList.remove('is-lit', 'is-pressed'));
    // press: the gel flexes, and the light spreads from under the pointer through the whole element
    host.addEventListener('pointerdown', () => host.classList.add('is-pressed'));
    addEventListener('pointerup', () => host.classList.remove('is-pressed'));
    adapt(); aim(-60);
  }

  // materialize: the lens grows from flat while the light and tint come up (no fade of the content behind)
  function materialize(host, node) {
    const L = node._lens; const t0 = performance.now(), D = REDUCE_MOTION ? 0 : 750;
    const ease = t => 1 - Math.pow(1 - t, 3);
    host.classList.remove('is-in'); void host.offsetWidth;
    const step = now => { const t = D ? Math.min(1, (now - t0) / D) : 1; if (L) L.dm.setAttribute('scale', (L.full * ease(t)).toFixed(2)); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(() => { host.classList.add('is-in'); requestAnimationFrame(step); });
  }

  const GlassMaterial = {
    supported: supports,
    init(root = document) {
      const nodes = [...root.querySelectorAll('.glass')];
      ro = ro || new ResizeObserver(es => es.forEach(e => build(e.target)));
      nodes.forEach(nd => { build(nd); ro.observe(nd); const host = nd.closest('.glass-host');
        if (host && nd.dataset.mode !== 'figma') { behave(host); if (!host._mat) { host._mat = true; materialize(host, nd); } } });
      if (!supports) document.documentElement.classList.add('glass-no-refraction');
    },
    mode(m, root = document) {
      document.documentElement.classList.remove('glass-off');
      root.querySelectorAll('.glass').forEach(nd => { nd.dataset.mode = m; nd._glassKey = null; });
      this.init(root);
      if (m !== 'figma') root.querySelectorAll('.glass-host').forEach(h => materialize(h, h.querySelector('.glass')));
    },
    off(root = document) {
      root.querySelectorAll('.glass').forEach(nd => { nd.style.backdropFilter = nd.style.webkitBackdropFilter = 'none'; nd._glassKey = null; });
      document.documentElement.classList.remove('glass-refraction'); document.documentElement.classList.add('glass-off');
    },
  };
  window.GlassMaterial = GlassMaterial;
})();


/* ---- assets/js/r1105-glass.js ---- */
;/* 5 Nov 2026, abb: the header bar wears the Hub's Liquid Glass (Hub r1103-glass.js, same lens values). */
(()=>{const D=document;
  const STACK='<div class="glass-stack" aria-hidden="true"><div class="glass-shadow"></div><div class="glass-fill"></div>'
    +'<div class="glass" data-mode="apple"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="rim"></i><i class="sheen"></i><i class="glow"></i></div></div>';
  const go=()=>{const bar=D.querySelector('.strip .bar');if(!bar||bar.classList.contains('glass-host'))return;
    Object.assign(bar.dataset,{glassBezel:'44',glassThickness:'60',glassLens:'2.2',glassCore:'6',glassRim:'.4',glassRange:'.66 .34'});
    bar.classList.add('glass-host');bar.dataset.tone='light';bar.dataset.toneLock='light';
    bar.insertAdjacentHTML('beforeend',STACK);
    if(window.GlassMaterial)window.GlassMaterial.init(bar)};
  /* abb, 5 Nov: "even the sub menu should be glass": every drop-down panel and the mobile menu wear the same material */
  const panels=()=>D.querySelectorAll('.dd-panel,.menu,.sdrop__panel').forEach(p=>{if(p.classList.contains('glass-host'))return;
    Object.assign(p.dataset,{glassBezel:'26',glassThickness:'34',glassLens:'1.3',glassCore:'22',glassRim:'.4',glassRange:'.66 .34'});
    p.classList.add('glass-host');p.dataset.tone='light';p.dataset.toneLock='light';
    p.insertAdjacentHTML('beforeend',STACK);if(window.GlassMaterial)window.GlassMaterial.init(p)});
  const all=()=>{go();panels()};
  D.readyState==='loading'?D.addEventListener('DOMContentLoaded',all):all()})();


/* ---- assets/js/figma-glass.js ---- */
;/* Option 2 glass in the Figma file's own material (Ahmad, 11 Nov: "apply the figma glass on all glass elements in all 4 websites";
   "make sure when I click the endorsement widget the popup that opens should be glass as well"; "the endorsement widget is still using
   the old glass"). Runs after r1105-glass.js: every glass host (the top bar, its drop-down panels, the phone menu, the search panel)
   switches from Apple's Liquid Glass to the Templates (OPS TEAM) "Custom / Page header" > Top bar > Glass material, the Glass-Navbar
   demo's "Figma exact (subtle)"; the endorsement badge (.trust__face) and its popup (.trust__panel) become glass hosts too.
   glass-material.js builds each lens when its host has a size, so a closed popup costs nothing. A host that scrolls (the phone menu
   on a long site) carries its glass down with the scroll, so the glass always covers what is on screen. */
(()=>{const D=document;
  const stack=t=>`<${t} class="glass-stack" aria-hidden="true"><${t} class="glass-shadow"></${t}><${t} class="glass-fill"></${t}>`
    +`<${t} class="glass" data-mode="figma"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="rim"></i><i class="sheen"></i><i class="glow"></i></${t}></${t}>`;
  const host=(el,t)=>{if(el.classList.contains('glass-host'))return;
    el.classList.add('glass-host');el.dataset.tone='light';el.dataset.toneLock='light';el.insertAdjacentHTML('beforeend',stack(t))};
  const go=()=>{
    D.querySelectorAll('.trust__panel').forEach(p=>host(p,'div'));
    D.querySelectorAll('.trust__face').forEach(f=>host(f,'span'));   /* inside a button: phrasing elements only */
    /* the hero's AI field keeps its own material (D-029, Ahmad: "keep the AI field in the hero as is"; 29 Nov: on DGE 2 it is a glass host,
       and switching it made it see-through over the dark hero, the placeholder unreadable) */
    D.querySelectorAll('.glass-host .glass').forEach(g=>{if(g.closest('.hero'))return;if(g.dataset.mode!=='figma'){g.dataset.mode='figma';g._glassKey=null}});
    D.querySelectorAll('.glass-host').forEach(h=>{const s=h.querySelector(':scope>.glass-stack');if(!s||h._glassScroll)return;h._glassScroll=1;
      h.addEventListener('scroll',()=>{s.style.transform=h.scrollTop?`translateY(${h.scrollTop}px)`:''},{passive:true})});
    if(window.GlassMaterial)window.GlassMaterial.init(D)};
  D.readyState==='loading'?D.addEventListener('DOMContentLoaded',go):go()})();


/* ---- assets/js/glass-dock.js ---- */
;/* The glass dock (Ahmad, 11 Nov: "apply the glass dock on all options 2 ... make it the main variant and keep the solid as a second
   variant"). The side tool dock (.notch) in the nav's own Figma glass, tinted with the site's brand colour, in the dock's own shape.
   Runs after figma-glass.js. <html data-dock="solid">, or data-dock="solid" on one dock, keeps the solid dock. GlassDock.apply(root)
   glasses docks drawn later (the playbook); a change of brand, theme or contrast on <html> re-tints them.
   - The tint lives inside the material (glass-material.js data-tint): the Figma fills' light base becomes the brand colour, so the page
     comes through exactly as in the nav (25 % of it, blurred, frosted, bent), over the brand instead of light grey. The base is the
     site's own deep brand shade (--g-900 with a fifth of --g-800), dark enough that white icons and the clock pass AA over a white page.
   - The material's edge, what makes the nav read as glass, is drawn along the dock's real outline (its 32 px rounded side and the two
     24 px curved joins to the window edge), at the Figma file's strengths, because the material's own edge layers follow a rectangle:
     a soft band of light inside the edge (stronger at the bottom, as the nav's), a faint shade at the top, a 1 px rim at the file's
     15 to 25 % white, and a soft shadow under the whole shape. The rim runs half a stroke inside the outline so it keeps one width
     round the curves. */
(()=>{const D=document,NS='http://www.w3.org/2000/svg';
  const rgb=v=>{v=v.trim();if(v[0]==='#'){if(v.length===4)v='#'+[...v.slice(1)].map(c=>c+c).join('');return[1,3,5].map(i=>parseInt(v.slice(i,i+2),16))}
    const m=v.match(/\d+/g);return m?m.slice(0,3).map(Number):[36,61,99]};
  /* AA for any brand: over a white page the glass adds about a fifth of white to its base; if white text would fall under 4.6:1 on
     that, the base is darkened in steps of 10 % until it passes (the four sites already pass; the playbook's 60 brands may not) */
  const lin=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4},L=a=>.2126*lin(a[0])+.7152*lin(a[1])+.0722*lin(a[2]);
  /* the colours: the design system's brand tokens where the page has them (a brand pin on a wrapper changes those, while a page-level
     --g-900 stays as computed at the root), else the site's own scale */
  const tok=(cs,a,b)=>(cs.getPropertyValue(a).trim()||cs.getPropertyValue(b));
  const tint=(el=D.documentElement)=>{const cs=getComputedStyle(el),a=rgb(tok(cs,'--ad-surface-brand','--g-900')),b=rgb(tok(cs,'--ad-action-primary','--g-800'));
    let t=a.map((x,i)=>x*.8+b[i]*.2);for(let i=0;i<14&&1.05/(L(t.map(x=>Math.min(255,x+51)))+.05)<4.6;i++)t=t.map(x=>x*.9);
    return '#'+t.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')};
  const stack=t=>'<div class="glass-stack" aria-hidden="true"><div class="glass-shadow"></div><div class="glass-fill"></div>'
    +`<div class="glass" data-mode="figma" data-tint="${t}"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="rim"></i><i class="sheen"></i><i class="glow"></i></div></div>`;
  /* the outline's open edge (the window edge has no edge light); d = how far inside the outline the line runs */
  /* phone (15 Nov, Ahmad: "keep the dock with fillets"): an island standing on the window's bottom edge, its top corners rounded
     (R) and a concave fillet (F) where each side meets the edge, the same language as the desktop dock's joins. Not drawn since
     17 Nov (option B, see draw()); kept so the island can come back by removing that early return */
  const F=20,R=28;
  const edge=(W,H,phone,d=0)=>phone?`M 0 ${H} A ${F+d} ${F+d} 0 0 0 ${F+d} ${H-F} V ${R} A ${R-d} ${R-d} 0 0 1 ${F+R} ${d} H ${W-F-R} A ${R-d} ${R-d} 0 0 1 ${W-F-d} ${R} V ${H-F} A ${F+d} ${F+d} 0 0 0 ${W} ${H}`
    :`M ${W+d} 0 A ${24+d} ${24+d} 0 0 1 ${W-24} ${24+d} H 32 A ${32-d} ${32-d} 0 0 0 ${d} 56 V ${H-56} A ${32-d} ${32-d} 0 0 0 32 ${H-24-d} H ${W-24} A ${24+d} ${24+d} 0 0 1 ${W+d} ${H}`;
  const shape=(W,H,phone,ox=0,oy=0)=>{const P=(x,y)=>`${x+ox} ${y+oy}`;return phone
    ?`M ${P(0,H)} A ${F} ${F} 0 0 0 ${P(F,H-F)} V ${R+oy} A ${R} ${R} 0 0 1 ${P(F+R,0)} H ${W-F-R+ox} A ${R} ${R} 0 0 1 ${P(W-F,R)} V ${H-F+oy} A ${F} ${F} 0 0 0 ${P(W,H)} Z`
    :`M ${P(W,0)} A 24 24 0 0 1 ${P(W-24,24)} H ${32+ox} A 32 32 0 0 0 ${P(0,56)} V ${H-56+oy} A 32 32 0 0 0 ${P(32,H-24)} H ${W-24+ox} A 24 24 0 0 1 ${P(W,H)} Z`};
  /* mirrored: the rounded side on the right (a right-to-left layout); the outline is drawn left to right and mirrored as a drawing,
     never by flipping the glass (that would mirror the page seen through it) */
  const mirrored=h=>{const c=getComputedStyle(h);return parseFloat(c.borderTopRightRadius)>parseFloat(c.borderTopLeftRadius)};
  let n=0;
  const edges=(host,st)=>{const id='gdk'+(++n);
    /* inside the glass: the edge light, the top shade and the rim, clipped to the shape */
    const svg=D.createElementNS(NS,'svg');svg.setAttribute('class','dock-rim');svg.setAttribute('aria-hidden','true');
    svg.innerHTML=`<defs><clipPath id="${id}c"><path/></clipPath><filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`
      +`<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".30"/></linearGradient>`
      +`<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>`
      +`<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".12" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`
      +`<g class="mx"><g clip-path="url(#${id}c)"><path class="sh" fill="url(#${id}s)"/><path class="lt" fill="none" stroke="url(#${id}l)" stroke-width="16" filter="url(#${id}b)"/></g>`
      +`<path class="rm" fill="none" stroke="url(#${id}r)" stroke-width="1"/></g>`;
    st.appendChild(svg);
    /* under the glass: the soft shadow of the whole shape (outside the glass, so it never cuts the glass off from the page) */
    const sh=D.createElementNS(NS,'svg');sh.setAttribute('class','dock-shadow');sh.setAttribute('aria-hidden','true');
    sh.innerHTML=`<defs><filter id="${id}d" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs><g class="mx"><path fill="#0B1220" fill-opacity=".34" filter="url(#${id}d)"/></g>`;
    host.insertBefore(sh,st);
    const draw=()=>{const W=st.offsetWidth,H=st.offsetHeight;if(!W||!H)return;const phone=false,M=36   /* o2-mobile (D-037, 19 Nov): the desktop outline on every screen (the side dock waits behind a tab on phones) */,mir=mirrored(host);
      /* phones and tablets (17 Nov, Ahmad: "use option B for now but make it collapsible to a button with liquid motion"): the bottom
         bar in the right corner, its one rounded corner, rim, shade and fold are o2-mobile.css's (a clip on each glass layer, so the
         fold never resizes the glass); the island outline is not drawn and no mask is set */
      if(phone){st.querySelectorAll(':scope>:is(.glass,.glass-fill)').forEach(l=>{l.style.removeProperty('-webkit-mask');l.style.removeProperty('mask')});return}
      host.classList.toggle('dock-mirror',mir);svg.querySelector('.mx').setAttribute('transform',mir?`matrix(-1 0 0 1 ${W} 0)`:'');
      sh.querySelector('.mx').setAttribute('transform',mir?`matrix(-1 0 0 1 ${W+M} 0)`:'');
      svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
      const cl=shape(W,H,phone);svg.querySelector('clipPath path').setAttribute('d',cl);svg.querySelector('.sh').setAttribute('d',cl);
      svg.querySelector('.lt').setAttribute('d',edge(W,H,phone,0));svg.querySelector('.rm').setAttribute('d',edge(W,H,phone,.5));
      st.querySelectorAll(':scope>:is(.glass,.glass-fill)').forEach(l=>{if(phone){const u=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${cl}" fill="#000"/></svg>`)}") 0 0 / ${W}px ${H}px no-repeat`;
        l.style.setProperty('-webkit-mask',u,'important');l.style.setProperty('mask',u,'important')}else{l.style.removeProperty('-webkit-mask');l.style.removeProperty('mask')}});
      const SW=phone?W+2*M:W+M;   /* the phone island has open air on both sides */
      sh.setAttribute('viewBox',`0 0 ${SW} ${H+2*M}`);sh.setAttribute('width',SW);sh.setAttribute('height',H+2*M);
      sh.style.left=mir?'auto':(-M)+'px';sh.style.right=mir?(-M)+'px':'auto';sh.style.top=(st.offsetTop-M)+'px';sh.querySelector('path').setAttribute('d',shape(W,H,phone,M,M+6))};
    new ResizeObserver(draw).observe(st);draw()};
  /* GlassDock.apply(root): every dock under root that is not marked solid (pages that draw docks later, such as the playbook, call it again) */
  const apply=(root=D)=>{if(D.documentElement.dataset.dock==='solid')return;
    root.querySelectorAll('.notch').forEach(h=>{if(h.classList.contains('glass-host')||h.dataset.dock==='solid')return;const t=tint(h);h.style.setProperty('--dock-tint',t);
      h.classList.add('glass-host');h.dataset.tone='dark';h.dataset.toneLock='dark';h.insertAdjacentHTML('afterbegin',stack(t));edges(h,h.querySelector(':scope>.glass-stack'))});
    if(window.GlassMaterial)window.GlassMaterial.init(root)};
  /* a change of brand, theme or contrast on the page re-tints every glass dock */
  const retint=()=>{D.querySelectorAll('.notch.glass-host').forEach(h=>{const t=tint(h),g=h.querySelector(':scope>.glass-stack>.glass');h.style.setProperty('--dock-tint',t);
      if(g&&g.dataset.tint!==t){g.dataset.tint=t;g._glassKey=null}});
    if(window.GlassMaterial)window.GlassMaterial.init(D)};
  new MutationObserver(retint).observe(D.documentElement,{attributes:true,attributeFilter:['data-ad-brand','data-ad-theme','data-ad-contrast']});
  window.GlassDock={apply,retint};
  D.readyState==='loading'?D.addEventListener('DOMContentLoaded',()=>apply()):apply()})();


/* ---- assets/js/gate-link.js ---- */
;/* The main gate link (Ahmad, 12 Nov: "a new widget to the side dock for the 4 websites that bridges the entity website with the
   main gate, when clicked it redirects from the entity website to the main gate"). A link, not a button (it goes to another site),
   first in the dock's rail, the Abu Dhabi Government crest in full colour on a white disc. Its name shows
   beside it on hover and on keyboard focus, on the open side of the dock. The address is one setting: GATE below, or SITE.gate. */
(()=>{const D=document,GATE=(window.SITE&&window.SITE.gate)||'https://main-gate.websitehub.workers.dev/';
  const ar=/^ar/i.test(D.documentElement.lang||'');
  const NAME=ar?'حكومة أبوظبي':'Abu Dhabi Government',/* Arabic is a draft until Ahmad reads it */
    LABEL=ar?'اذهب إلى بوابة حكومة أبوظبي':'Go to the Abu Dhabi Government main site';
  /* the government crest, full colour on a white disc (the main gate's own crest file). ADG wants the crest at 35 px or more and not
     inside a holding shape (p22, p40, p61); Ahmad, 12 Nov: "go with B, we will try to get an exception" */
  const ICON='<span class="gate-crest" aria-hidden="true"><img src="/o/nrc-theme/img/gate-crest.svg" alt="" width="20" height="28" decoding="async"></span>';
  const put=()=>{const rail=D.querySelector('.notch .rail');if(!rail)return false;if(rail.querySelector('.rbtn--gate'))return true;
    const a=D.createElement('a');a.className='rbtn rbtn--gate';a.href=GATE;a.setAttribute('aria-label',LABEL);
    a.innerHTML=ICON+`<span class="gate-tip" aria-hidden="true">${NAME}</span>`;rail.insertBefore(a,rail.firstChild);return true};
  /* the dock is drawn by o2.js (or zapia.js) on load; wait for it if it is not there yet */
  if(!put()){const mo=new MutationObserver(()=>{if(put())mo.disconnect()});mo.observe(D.documentElement,{childList:true,subtree:true});
    addEventListener('load',()=>{put();mo.disconnect()})}
})();


/* ---- assets/js/o2-mobile.js ---- */
;/* The phone view's behaviour (o2-mobile.css). Nine things (7 to 9 are described where they are made):
   1. Footer link groups fold on a phone: each group heading becomes a button that opens its list (the entity's address and socials
      stay open). On a wider window the buttons go and every list shows, as before.
   2. The official-website shield rides with the bottom bar: when the bar slides away (.notch.is-away), the shield goes with it.
   3. The top bar's link to the entity's other website (AWQAF "Contribute", ZAPIA "Visit Al Ain Zoo") has no room on a phone, so the
      menu carries it (it is never dropped).
   4. The official-website shield is the dock's first button on phones and tablets (Ahmad, 15 Nov: the floating circle "looks like a
      glitch"): it opens the same panel as the shield, and says whether it is open; the shield's first-visit label still shows once.
   5. The dock on phones and tablets is the desktop's own side dock behind a tab at the window's edge, as on the main gate (Ahmad,
      19 Nov: "use the same behavior of the dock in this version for all websites"): the tab, or a drag, brings it out and back.
   6. The menu on phones and tablets (Ahmad, 17 Nov: "for the burger menu use the one from Apple website same experience for the
      mobile"): built from the desktop's own menus (header .nav), so it always lists the same pages, in the same words. Large main
      items; a section with pages of its own opens in place with a back button; search at the top; Accessibility, Arabic and the
      other website at the foot. The site's own script still opens and closes it (kit.js / zapia.js: Esc, the cross, a tap outside). */
(()=>{const D=document,H=D.documentElement,mq=matchMedia('(max-width:680px)'),wide=matchMedia('(max-width:1024px)');
  const CHEV='<svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M0.75 6.375L12 17.625L23.25 6.375"/></svg>';   /* chevron-down from the ADDLS icon set (AWQAF-06, 22 Nov), on all four sites */
  const RIGHT='<svg class="am-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const LEFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const store=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(x){return null}};
  let n=0;
  const folds=()=>{D.querySelectorAll('footer.foot .foot__top>div:not(.foot__id)>h2').forEach(h=>{
    const ul=h.nextElementSibling;if(!ul||ul.tagName!=='UL')return;   /* a column may hold two groups (DGE: Laws and policies, News and media) */
    if(!ul.id)ul.id='m-fold-'+(++n);
    let b=h.querySelector(':scope>.m-fold');
    if(mq.matches){
      if(!b){const t=h.textContent;h.textContent='';b=D.createElement('button');b.type='button';b.className='m-fold';b.setAttribute('aria-controls',ul.id);
        b.innerHTML=`<span>${esc(t)}</span>${CHEV}`;b.setAttribute('aria-expanded','false');h.appendChild(b);
        b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(o));ul.hidden=!o})}
      ul.hidden=b.getAttribute('aria-expanded')!=='true';
    }else if(b){h.textContent=b.textContent;ul.hidden=false}
  })};
  const bar=()=>{const nt=D.querySelector('.notch');if(!nt)return;
    const sync=()=>H.classList.toggle('m-bar-away',nt.classList.contains('is-away'));
    new MutationObserver(sync).observe(nt,{attributes:true,attributeFilter:['class']});sync()};
  const visit=()=>{const v=D.querySelector('header .tools .visit'),acts=D.querySelector('#menu .acts');if(!v||!acts||acts.querySelector('.m-visit'))return;
    const a=v.cloneNode(true);a.className='btn m-visit';const l=a.querySelector('.lbl');if(l)l.replaceWith(...l.childNodes);acts.insertBefore(a,acts.firstChild)};
  const shield=()=>{const t=D.querySelector('.trust'),face=t&&t.querySelector('.trust__face'),rail=D.querySelector('.notch .rail');
    if(!face||!rail||rail.querySelector('.rbtn--trust'))return !!(face&&rail);
    const b=D.createElement('button');b.type='button';b.className='rbtn rbtn--trust';
    b.setAttribute('aria-label',(face.querySelector('.trust__lbl')||{}).textContent||'An official website of The Government of Abu Dhabi');
    b.setAttribute('aria-controls',face.getAttribute('aria-controls')||'trust-panel');b.setAttribute('aria-expanded','false');
    const ic=face.querySelector('.trust__ic svg');b.innerHTML='<span class="trust-ic" aria-hidden="true">'+(ic?ic.outerHTML:'')+'</span>';
    b.addEventListener('click',()=>face.click());
    new MutationObserver(()=>b.setAttribute('aria-expanded',String(t.classList.contains('is-open')))).observe(t,{attributes:true,attributeFilter:['class']});
    rail.insertBefore(b,rail.firstChild);return true};

  /* 5. the dock as a drawer (Ahmad, 19 Nov: "use the same behavior of the dock in this version for all websites", the main gate's
     phone dock; D-037): on phones and tablets the desktop's own side dock rests just past the window's edge, with a tab on its open
     side. A tap on the tab or a drag brings it out and back; a tap outside or Escape puts it back. While it is away its buttons are
     out of reach (inert) and an open panel closes first. */
  const drawer=()=>{const nt=D.querySelector('.notch'),rail=nt&&nt.querySelector('.rail');if(!rail)return false;if(D.querySelector('.m-tab'))return true;
    if(!rail.id)rail.id='m-rail';
    const ar=(H.getAttribute('lang')||'').slice(0,2)==='ar';
    const tab=D.createElement('button');tab.type='button';tab.className='m-tab';tab.setAttribute('aria-controls',rail.id);tab.setAttribute('aria-expanded','false');
    tab.setAttribute('aria-label',ar?'أدوات الصفحة':'Page tools');
    D.body.appendChild(tab);
    let W=96,NW=76,open=false,dx=W,mir=false,start=null,startDx=0,moved=false;
    const icon=()=>{tab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(mir?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg>'};
    /* where the dock is (its side, width and middle) and its tint, which the tab wears */
    const span=()=>{if(!wide.matches)return;const r=nt.getBoundingClientRect();if(r.height<20)return;
      const m=nt.classList.contains('dock-mirror')||getComputedStyle(nt).right==='auto';if(m!==mir){mir=m;tab.classList.toggle('is-left',mir);icon()}
      NW=Math.round(nt.offsetWidth)||76;W=NW+20;H.style.setProperty('--m-nw',NW+'px');
      H.style.setProperty('--m-tt',Math.round(r.top+r.height/2-36)+'px');
      const t=getComputedStyle(nt).getPropertyValue('--dock-tint').trim();if(t)H.style.setProperty('--m-tint',t);
      if(!open)set(W,false)};
    const items=()=>[...rail.children];
    const set=(x,anim)=>{dx=Math.max(0,Math.min(W,x));const sg=mir?-1:1;
      H.style.setProperty('--m-dx',(sg*dx)+'px');H.style.setProperty('--m-hx',(-sg*Math.max(0,NW-dx))+'px');
      H.classList.toggle('m-drag',!anim);H.classList.toggle('m-anim',!!anim)};
    const setOpen=on=>{open=on;if(!on)rail.querySelectorAll('.rbtn.is-on[aria-expanded="true"]').forEach(x=>x.click());
      set(on?0:W,true);tab.setAttribute('aria-expanded',String(on));H.classList.toggle('m-drawer-open',on);items().forEach(x=>{x.inert=!on})};
    tab.addEventListener('pointerdown',e=>{start=e.clientX;startDx=dx;moved=false;tab.setPointerCapture(e.pointerId)});
    tab.addEventListener('pointermove',e=>{if(start==null)return;const d=(e.clientX-start)*(mir?-1:1);if(Math.abs(d)>10)moved=true;if(moved)set(startDx+d,false)});   /* 20 Nov: a finger's tap drifts a few px; under 10 px it is a tap, not a drag */
    const end=()=>{if(start==null)return;start=null;if(!moved){setOpen(!open);return}setOpen(dx<W/2)};
    tab.addEventListener('pointerup',end);tab.addEventListener('pointercancel',()=>{if(start!=null&&!moved){start=null;setOpen(!open);return}end()});
    tab.addEventListener('click',e=>{if(e.detail===0)setOpen(!open)});   /* the keyboard (Enter, Space) */
    D.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&wide.matches&&!D.querySelector('.pop.is-open')){setOpen(false);tab.focus({preventScroll:true})}});
    D.addEventListener('pointerdown',e=>{if(open&&!e.target.closest('.notch,.m-tab,.pop.is-open,.trust.is-open,.toast'))setOpen(false)});
    const mode=()=>{if(wide.matches){span();items().forEach(x=>{x.inert=!open})}else{open=false;H.classList.remove('m-drawer-open');items().forEach(x=>{x.inert=false});tab.setAttribute('aria-expanded','false')}};
    icon();mode();wide.addEventListener('change',mode);addEventListener('resize',span);addEventListener('load',span);setTimeout(span,800);
    new ResizeObserver(span).observe(nt);
    return true};

  /* 6. the menu, as on apple.com */
  const txt=el=>{if(!el)return'';const c=el.cloneNode(true);c.querySelectorAll('.sr-only,svg').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
  /* a link reads as its page is named (DGE's desktop menu shortens "Media centre" to "Media") */
  const NAMES={'/web/nrc-website/media-centre':'Media centre'};
  const lk=a=>{const h=a.getAttribute('href'),t=txt(a.querySelector('b')||a);return {t:t==='Media'&&NAMES[h]?NAMES[h]:t,href:h,ext:a.target==='_blank',cur:a.getAttribute('aria-current')}};
  const aTag=(l,cls='')=>`<a${cls?` class="${cls}"`:''} href="${esc(l.href)}"${l.ext?' target="_blank" rel="noopener"':''}${l.cur?` aria-current="${esc(l.cur)}"`:''}>${esc(l.t)}${l.ext?'<span class="sr-only"> (opens in a new tab)</span>':''}</a>`;
  const menu=()=>{const m=D.getElementById('menu'),mb=D.querySelector('header .burger'),nav=D.querySelector('header .nav');
    if(!m||!mb||!nav||m.querySelector(':scope>.am'))return;
    /* the sections, read from the desktop menus */
    const secs=[];
    [...nav.children].forEach(c=>{
      if(c.matches('a[href]')){secs.push({label:txt(c),href:c.getAttribute('href'),cur:c.getAttribute('aria-current')});return}
      if(!c.classList.contains('dd'))return;
      const top=c.querySelector(':scope>a,:scope>button'),p=c.querySelector(':scope>.dd-panel');if(!top)return;
      const s={label:txt(top),href:top.getAttribute('href')||top.dataset.href||null,big:[],groups:[]};
      if(p)[...p.children].forEach(x=>{
        if(x.matches('a[href]')){s.big.push(lk(x));return}
        const ls=[...x.querySelectorAll('a[href]')].map(lk).filter(l=>l.t);if(!ls.length)return;
        s.groups.push({h:txt(x.querySelector('.dd-grp__h')),links:ls})});
      s.big=s.big.filter(l=>l.t);
      if(s.href&&![...s.big,...s.groups.flatMap(g=>g.links)].some(l=>l.href===s.href))s.big.unshift({t:s.label+' overview',href:s.href});
      secs.push(s)});
    if(!secs.length)return;
    const f=m.querySelector('form[role=search]')||m.querySelector('form'),fi=f&&f.querySelector('input');
    const SRCH='<svg viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M23.25 23.25L17.88 17.88M10.75 20.75C16.27 20.75 20.75 16.27 20.75 10.75C20.75 5.23 16.27 .75 10.75 .75C5.23 .75 .75 5.23 .75 10.75C.75 16.27 5.23 20.75 10.75 20.75Z"/></svg>';
    let i=0;
    const am=D.createElement('div');am.className='am';
    am.innerHTML=`<nav class="am-view am-root" aria-label="Menu">`
      +(f?`<form class="am-search am-in" style="--i:${i++}" role="search" action="${esc(f.getAttribute('action')||'/web/nrc-website/search')}" method="get">${SRCH}<input name="${esc((fi&&fi.name)||'q')}" type="search" autocomplete="off" placeholder="${esc((fi&&fi.placeholder)||'Search this website')}" aria-label="${esc((fi&&fi.getAttribute('aria-label'))||'Search this website')}"></form>`:'')
      +`<ul class="am-l1">${secs.map((s,k)=>`<li class="am-in" style="--i:${i++}">`+(s.big?(s.big.length+s.groups.length?`<button type="button" data-am="${k}" aria-expanded="false">${esc(s.label)}${RIGHT}</button>`:aTag({t:s.label,href:s.href||'#'})):aTag({t:s.label,href:s.href,cur:s.cur}))+`</li>`).join('')}</ul>`
      +`<div class="am-foot am-quiet am-in" style="--i:${i++}"></div></nav>`
      +`<div class="am-view am-sub" role="region" aria-label="Section" inert></div>`;
    m.insertBefore(am,m.firstChild);
    const root=am.querySelector('.am-root'),sub=am.querySelector('.am-sub'),foot=am.querySelector('.am-foot');
    const acts=m.querySelector(':scope>.acts');if(acts)[...acts.children].forEach(x=>{const c=x.cloneNode(true);if(c.matches('[data-lang]')){c.setAttribute('lang','ar');c.setAttribute('aria-label','العربية, Arabic')}foot.appendChild(c)});
    let opener=null;
    const open=k=>{const s=secs[k];let j=0;
      sub.setAttribute('aria-label',s.label);
      sub.innerHTML=`<button type="button" class="am-back am-in" style="--i:${j++}">${LEFT}<span>Menu</span></button>`
        +`<p class="am-h am-in" style="--i:${j++}">${esc(s.label)}</p>`
        +(s.big.length?`<ul class="am-pages">${s.big.map(l=>`<li class="am-in" style="--i:${j++}">${aTag(l)}</li>`).join('')}</ul>`:'')
        /* a named group lists pages like the section's own; a group without a name (help, another website) is a row of quiet links */
        +s.groups.map(g=>g.h?`<div class="am-grp"><p class="am-h am-in" style="--i:${j++}">${esc(g.h)}</p><ul class="am-pages">${g.links.map(l=>`<li class="am-in" style="--i:${j++}">${aTag(l)}</li>`).join('')}</ul></div>`
          :`<ul class="am-quiet">${g.links.map(l=>`<li class="am-in" style="--i:${j++}">${aTag(l)}</li>`).join('')}</ul>`).join('');
      opener=root.querySelector(`[data-am="${k}"]`);opener&&opener.setAttribute('aria-expanded','true');
      sub.scrollTop=0;am.classList.add('is-sub');root.inert=true;sub.inert=false;
      setTimeout(()=>{const bk=sub.querySelector('.am-back');bk&&bk.focus({preventScroll:true})},reduce?0:60)};
    const back=(focus=true)=>{am.classList.remove('is-sub');sub.inert=true;root.inert=false;
      if(opener){opener.setAttribute('aria-expanded','false');if(focus)opener.focus({preventScroll:true})}};
    root.addEventListener('click',e=>{const b=e.target.closest('[data-am]');if(b)open(+b.dataset.am)});
    sub.addEventListener('click',e=>{if(e.target.closest('.am-back'))back()});
    /* a link to the page already open (or a place on it) closes the menu */
    am.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target==='_blank')return;
      const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&mb.getAttribute('aria-expanded')==='true')setTimeout(()=>mb.click(),0)});
    /* the burger's three lines */
    if(!mb.querySelector('.am-bun'))mb.insertAdjacentHTML('beforeend','<span class="am-bun" aria-hidden="true"><i></i><i></i><i></i></span>');
    /* the menu starts under the bar, and its words line up with the logo's edge */
    const top=()=>{const b=D.querySelector('header.strip .bar')||D.querySelector('header');const r=b.getBoundingClientRect(),cs=getComputedStyle(b);
      m.style.setProperty('--am-top',Math.max(56,Math.round(r.bottom+4))+'px');m.style.setProperty('--am-gut',Math.max(16,Math.round(r.left+(parseFloat(cs.paddingLeft)||0)))+'px')};
    const mode=()=>{const on=wide.matches;m.classList.toggle('am-on',on);mb.classList.toggle('am-b',on);if(on)top();sync()};
    /* the page under the menu is out of reach while it is open (Tab never lands on something the menu covers) */
    const was=new Map();
    /* every part of the page beside the top bar and the menu: the content, the contact band, the footer, the dock and its panels
       (the dock and the shield are also hidden by o2-mobile.css, as the dock's own script resets its reach) */
    const behind=o=>{if(o)[...D.body.children].forEach(x=>{if(x.contains(m)||x.contains(mb)||x.matches('script,style,link,template'))return;was.set(x,x.inert);x.inert=true});
      else{was.forEach((v,x)=>{x.inert=v});was.clear()}};
    const sync=()=>{const o=mb.getAttribute('aria-expanded')==='true'&&m.classList.contains('am-on');if(o!==H.classList.contains('am-open'))behind(o);H.classList.toggle('am-open',o);
      if(o){top();setTimeout(()=>{if(mb.getAttribute('aria-expanded')!=='true')return;const a=root.querySelector('.am-l1 a,.am-l1 button');a&&a.focus({preventScroll:true})},reduce?0:240)}
      else setTimeout(()=>{if(mb.getAttribute('aria-expanded')!=='true'){back(false);root.scrollTop=0}},reduce?0:520)};
    new MutationObserver(sync).observe(mb,{attributes:true,attributeFilter:['aria-expanded']});
    wide.addEventListener('change',mode);addEventListener('resize',()=>{if(H.classList.contains('am-open'))top()});
    mode()};

  /* 7. the hero's ask box on a phone: "Search or ask: renew a trade licence, find a job..." is cut mid-word at this width, so it shows
     its own first words ("Search or ask"); the full example comes back on a wider window */
  /* if those words still do not fit the field (AWQAF 16 Nov: "Type a question or a topic, for example: minors' funds"), it stops at the
     first comma, then drops whole words from the end, never ending on a small word ("Type a question"); never "..." mid-word */
  const ask=()=>{const cv=D.createElement('canvas').getContext('2d'),SMALL=/^(a|an|the|or|and|of|for|to|in|on|with|by|your|my)$/i;
    const fits=(i,s)=>{const c=getComputedStyle(i),w=i.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);if(!cv||w<=0)return true;
      cv.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;return cv.measureText(s).width<=w-2};
    const set=()=>D.querySelectorAll('.hask input[placeholder]').forEach(i=>{if(!i.dataset.ph)i.dataset.ph=i.placeholder;const full=i.dataset.ph;
      if(!mq.matches){i.placeholder=full;return}
      let s=full;const k=s.indexOf(':');if(k>0)s=s.slice(0,k);
      if(!fits(i,s)&&s.indexOf(',')>0)s=s.slice(0,s.indexOf(','));
      const w=s.split(' ');while(w.length>2&&!fits(i,w.join(' '))){w.pop();while(w.length>2&&SMALL.test(w[w.length-1]))w.pop()}
      i.placeholder=w.join(' ')});
    set();mq.addEventListener('change',set);addEventListener('resize',set);addEventListener('load',set);D.fonts&&D.fonts.ready.then(set)};
  /* 9. AWQAF's placeholder marks (aw-r1116.js, 16 Nov: "PLACEHOLDER – replace before launch" on every image not yet approved) sit in a
     fixed corner of the photo, which on some cards is where the card's own label is (the Orphans chip, "Objective 01", the "Scroll"
     hint, a banner's eyebrow). At any width, a mark that covers words or an icon of its own card moves just below them, or just above
     them when there is no room below. The mark and its words are unchanged. */
  const marks=()=>{const box=e=>e.getBoundingClientRect(),area=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)-1)*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)-1);
    D.querySelectorAll('.aw-ph').forEach(t=>{if(mq.matches&&t.parentElement&&t.parentElement.matches('.head__media')){const hd=t.parentElement.closest('.head');
        if(hd&&getComputedStyle(hd).position!=='static')hd.appendChild(t)}   /* on a phone, above the head's shade */
      const m=t.parentElement;if(!m)return;const S=t.style;S.top=S.bottom=S.left=S.right='';
      const a0=box(t);if(!a0.width)return;
      /* a card turned or scaled in 3D (the services ring, a card fan) cannot be measured flat: its mark stays where it was */
      const mr=box(m);if(Math.abs(mr.width-m.offsetWidth)>2||Math.abs(mr.height-m.offsetHeight)>2)return;
      const card=m.closest('.xc,.cf__card,.door,.bn,.card,.head,.hero,article,li,a')||m.parentElement||m,cb=box(card);
      /* what it must not cover: words, icons, and small filled shapes (chips, round buttons) of its own card; words count three times */
      const others=[];card.querySelectorAll('*').forEach(e=>{if(e===t||t.contains(e)||e.contains(t)||e.closest('.aw-ph')||/^(IMG|PICTURE|VIDEO|SOURCE)$/.test(e.tagName))return;
        const c=getComputedStyle(e),b=box(e);if(c.display==='none'||!b.width||!b.height)return;   /* words still to fade in count too */
        const own=[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()),svg=e.tagName.toLowerCase()==='svg',
          fill=!/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor)&&b.width*b.height<cb.width*cb.height*.25;
        if(own||svg||fill)others.push([b,own||svg?3:1])});
      /* and the pinned top bar, which covers the top of the page's first photo */
      const hb=D.querySelector('header.strip');if(hb){const y=scrollY;others.push([{left:0,right:innerWidth,top:-y,bottom:box(hb).height-y},3])}
      const pad=r=>({left:r.left-6,right:r.right+6,top:r.top-6,bottom:r.bottom+6});   /* and keeps 6 px clear of them */
      const score=r=>others.reduce((s,[b,w])=>s+area(pad(r),b)*w,0);
      const mb=box(m),w=a0.width,h=a0.height,g=12;if(!score(a0))return;
      const at=(x,y)=>({left:mb.left+x,top:mb.top+y,right:mb.left+x+w,bottom:mb.top+y+h});
      /* first: where it was; then along the photo's top edge and bottom edge, then down its sides; the first clear place, else the
         place that covers least */
      const xs=[],ys=[];for(let x=g;x<=mb.width-w-g;x+=8)xs.push(x);xs.push(Math.max(g,mb.width-w-g));
      for(let y=g;y<=mb.height-h-g;y+=8)ys.push(y);
      /* a photo that starts under the pinned top bar: its "top edge" is just below the bar */
      const yt=hb?Math.max(g,Math.round(box(hb).height-(mb.top+scrollY))+16):g;
      const tries=[...(yt>g?xs.map(x=>[x,yt]):[]),...xs.map(x=>[x,g]),...xs.map(x=>[x,mb.height-h-g]),...ys.map(y=>[g,y]),...ys.map(y=>[mb.width-w-g,y])];
      let best=[a0.left-mb.left,a0.top-mb.top],bs=score(a0);
      for(const [x,y] of tries){const s=score(at(x,y));if(s<bs){bs=s;best=[x,y];if(!s)break}}
      Object.assign(S,{left:Math.round(best[0])+'px',top:Math.round(best[1])+'px',right:'auto',bottom:'auto'})});};
  let mt;const markLater=()=>{clearTimeout(mt);mt=setTimeout(marks,120)};
  /* 8. words that belong together: each breadcrumb separator travels with the page after it (no "›" left at a line's end); a time
     and its AM or PM, a phone number's groups, a sum ("AED 17 million"), a date ("22 Oct 2026"), Eid Al Adha and a hyphenated
     product name never break; the Arabic button is read as Arabic */
  const words=()=>{D.querySelectorAll('.crumbs .sep').forEach(s=>{const n=s.nextElementSibling;if(!n||s.parentNode.classList.contains('m-cr'))return;
      const w=D.createElement('span');w.className='m-cr';s.before(w);w.append(s,n)});
    /* and two-word names (Al Ain, Al Rawdah, Abu Dhabi, Sheikh Zayed); the top bar, the menus and form fields are left alone */
    const tw=D.createTreeWalker(D.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest('script,style,textarea,header,nav,.am,.menu')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const re=/\b(?:AED|Dhs|USD) \d[\d.,]*(?: (?:million|billion|thousand))?\b|\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b|\bEid Al [A-Z][a-z]+|(\d{1,2}:\d{2}) (AM|PM)|\b(800|04|02|\+971) (\d{1,3})(?: (\d{3,4}))?\b|([A-Z]{2,})-([A-Z]{2,})|\b(Al|Abu|Sheikh|Sheikha) ([A-Z][a-z]+)|\b([A-Za-z]{1,2})-([A-Za-z]{3,})/g;let x;
    while((x=tw.nextNode())){if(re.test(x.nodeValue)){re.lastIndex=0;x.nodeValue=x.nodeValue.replace(re,m=>m.replace(/ /g,'\u00A0').replace(/-/g,'\u2011'))}re.lastIndex=0}
    D.querySelectorAll('button[data-lang],a[data-lang]').forEach(b=>{if(/[\u0600-\u06FF]/.test(b.textContent)&&!b.hasAttribute('lang'))b.setAttribute('lang','ar')})};
  /* 10. rows of cards (Ahmad, 19 Nov: "for cards categorize them into important and less important, for the less important make
     them a carousel on mobile in all websites"; his split: cards that lead to a main task, such as services, life events, sectors,
     step-by-step guides and key contacts, stay laid out in full; news, events, stories, related links, partners, publications and
     resources become one row with a left and a right arrow and a count, and swipe, as on the main gate). Phones only (680 px). */
  /* the card sets of the four sites, read by the heading of their section (the sites share one kit, so a class says only how a set
     is drawn, not what it holds). LESS: the sets that become rows. Everything else, such as "Start here", the areas of work, a
     section's own pages, services, routes, initiatives, entities and every way to get in touch, stays laid out in full. */
  const SETS='.grid.g2,.grid.g3,.grid.g4,.doors,.ats,.xrow,.books,.lib,.pcards,.sp-dir__grid,.sp-docs,.odir,.soc__grid,.wst';
  /* sets of figures are one row on every page, whatever their heading (the main gate's Key facts and In numbers are rows; 19 Nov review: a column of figures ran three screens) */
  const FIGS='.obento,.dg-figs5,.ifg__list,.figs,.ef__cards,.frx__figs,.ptx__figs';
  const LESS=/^(more from|more news|latest|news and announcements|related pages|where to go next|recent partnerships|recognised|memberships|other services|more ways|public awareness campaigns|visitors|learning, and the zoo|leadership programmes|where the strategy stands|what adcmc is working on|phases of|newest first|al jadaara|what the programme offers|all documents|the documents|all publications|download the guides|guides to download|dge brand identity|follow|photos and videos|suppliers directory|supplier guide|government employees|understanding risk|who dge works with|who we work with|towards the government of the future)/i;
  const heading=t=>{const sec=t.closest('section')||t.parentElement;const h=sec&&sec.querySelector('h2,h3');return h?(h.innerText||'').replace(/\s+/g,' ').trim():''};
  const ARW=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;
  const row=(track,items)=>{if(track.dataset.mRow||items.length<3)return;   /* 23 Nov: two cards are never a swipe row, they stack, first on top (Ahmad 20 Nov, the gate's pa-two) */
    track.dataset.mRow='1';track.classList.add('m-track');
    items.forEach(it=>it.classList.add('m-slide'));
    const sec=track.closest('section');const h=sec&&sec.querySelector('h2,h3');const name=h?(h.innerText||'').trim():'';
    track.setAttribute('role','group');if(name&&!track.hasAttribute('aria-label'))track.setAttribute('aria-label',name);
    const c=D.createElement('div');c.className='m-ctrl';
    c.innerHTML=`<button type="button" class="m-arr" data-d="-1" aria-label="Previous${name?', '+esc(name):''}">${ARW(-1)}</button><p class="m-count" aria-live="polite"><span class="m-i">1</span> / ${items.length}</p><button type="button" class="m-arr" data-d="1" aria-label="Next${name?', '+esc(name):''}">${ARW(1)}</button>`;
    track.insertAdjacentElement('afterend',c);
    /* on a dark band the count and the arrows are light (19 Nov review: ZAPIA's suppliers directory) */
    for(let e=track.parentElement;e&&e!==D.body;e=e.parentElement){const bg=getComputedStyle(e).backgroundColor,m=bg.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>.5)){const L=(.2126*m[0]+.7152*m[1]+.0722*m[2])/255;if(L<.4)c.classList.add('m-ctrl--dark');break}}
    const out=c.querySelector('.m-i'),bs=c.querySelectorAll('.m-arr');
    const idx=()=>{const tr=track.getBoundingClientRect();let best=0,bd=1e9;items.forEach((s,i)=>{const d=Math.abs(s.getBoundingClientRect().left-tr.left-parseFloat(getComputedStyle(track).paddingLeft||0));if(d<bd){bd=d;best=i}});return best};
    const paint=()=>{const i=idx();out.textContent=i+1;const end=track.scrollLeft+track.clientWidth>=track.scrollWidth-4;bs[0].disabled=i===0&&track.scrollLeft<4;bs[1].disabled=end};
    const go=d=>{const i=Math.max(0,Math.min(items.length-1,idx()+d)),b=items[i].getBoundingClientRect(),tr=track.getBoundingClientRect();
      track.scrollBy({left:b.left-tr.left-parseFloat(getComputedStyle(track).paddingLeft||0),behavior:reduce?'auto':'smooth'})};
    bs[0].addEventListener('click',()=>go(-1));bs[1].addEventListener('click',()=>go(1));
    let t;track.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(paint,60)},{passive:true});paint()};
  const rows=()=>{if(!mq.matches)return;D.querySelectorAll('main :is('+SETS+','+FIGS+')').forEach(t=>{if(t.dataset.mRow||t.closest('header,footer,.menu,.notch,.m-track')||!(t.matches(FIGS)?t.children.length>1:LESS.test(heading(t))))return;
    const it=[...t.children].filter(k=>!k.classList.contains('m-ctrl')&&getComputedStyle(k).display!=='none'&&k.getBoundingClientRect().height>0);if(it.length>2)row(t,it)})};
  const go=()=>{folds();bar();visit();menu();ask();words();rows();setTimeout(rows,900);addEventListener('load',()=>setTimeout(rows,300));mq.addEventListener('change',rows);
    /* marks are added by a later script, so they are placed once the page has loaded, and again on resize (no marks: nothing runs) */
    addEventListener('load',markLater);addEventListener('resize',markLater);D.fonts&&D.fonts.ready.then(markLater);
    D.readyState==='complete'?markLater():D.addEventListener('DOMContentLoaded',markLater);
    /* the dock is drawn by o2.js (or zapia.js); wait for it if it is not there yet */
    const dock=()=>{const a=shield(),b=drawer();return a&&b};
    if(!dock()){const mo=new MutationObserver(()=>{if(dock())mo.disconnect()});mo.observe(D.documentElement,{childList:true,subtree:true});addEventListener('load',()=>{dock();mo.disconnect()})}};
  D.readyState==='loading'?D.addEventListener('DOMContentLoaded',go):go();
  mq.addEventListener('change',folds);
})();


})();
