(() => {
  'use strict';
  const config = window.CAMPAIGN || {};
  const name = String(config.candidateName || 'Devan Giese').trim();
  const committee = String(config.registeredCommitteeName || 'Friends of Devan Giese').trim();
  const page = document.body.dataset.currentPage;

  document.querySelectorAll('[data-candidate-name]').forEach((el) => {el.textContent = name;});
  document.querySelectorAll('[data-year]').forEach((el) => {el.textContent = String(new Date().getFullYear());});
  const disclaimer = document.querySelector('#campaign-disclaimer');
  if (disclaimer) disclaimer.textContent = `Paid for by ${committee}`;

  const nav = document.getElementById('site-navigation');
  const toggle = document.querySelector('.menu-toggle');
  if (nav && toggle) {
    nav.querySelectorAll('a[data-page]').forEach((link) => {
      if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    });
    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      nav.classList.remove('nav-open');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('nav-open', open);
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {if (event.key === 'Escape') closeMenu();});
    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }

  const photo = String(config.candidatePhoto || '').trim();
  if (photo && (/^https:\/\//i.test(photo) || /^assets\/[\w.-]+\.(png|jpg|jpeg|webp|avif)$/i.test(photo))) {
    ['home-portrait','about-portrait'].forEach((id) => {
      const img = document.getElementById(id);
      if (!img) return;
      img.src = photo;
      img.alt = `Portrait of ${name}`;
      img.hidden = false;
      const placeholder = img.parentElement.querySelector('.portrait-placeholder');
      if (placeholder) placeholder.hidden = true;
      img.addEventListener('error', () => {
        img.hidden = true;
        if (placeholder) placeholder.hidden = false;
      });
    });
  }

  const bio = String(config.biography || '').trim();
  const bioContainer = document.querySelector('#candidate-bio');
  if (bio && bioContainer) {
    bioContainer.replaceChildren();
    bio.split(/\n\s*\n/).forEach((paragraph) => {
      if (!paragraph.trim()) return;
      const p = document.createElement('p');
      p.textContent = paragraph.trim();
      bioContainer.appendChild(p);
    });
    bioContainer.hidden = false;
    const placeholder = document.querySelector('#bio-placeholder');
    if (placeholder) placeholder.hidden = true;
  }

  // Optional transparent portrait layered over the landscape hero.
  const heroHeadshot = String(config.heroHeadshot || '').trim();
  const heroImage = document.getElementById('hero-headshot');
  if (heroImage && (/^https:\/\//i.test(heroHeadshot) || /^assets\/[\w.-]+\.(png|webp|avif)$/i.test(heroHeadshot))) {
    heroImage.addEventListener('load', () => { heroImage.hidden = false; document.querySelector('.landscape-hero')?.classList.add('has-headshot'); });
    heroImage.addEventListener('error', () => { heroImage.hidden = true; document.querySelector('.landscape-hero')?.classList.remove('has-headshot'); });
    heroImage.src = heroHeadshot;
  }

  const email = String(config.contactEmail || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.querySelectorAll('[data-campaign-email]').forEach((a) => {
      a.href = `mailto:${email}?subject=${encodeURIComponent('Green Bay District 9 campaign inquiry')}`;
      const text = a.querySelector('[data-email-text]');
      if (text) text.textContent = email;
      a.hidden = false;
    });
    document.querySelectorAll('[data-email-pending]').forEach((el) => {el.hidden = true;});
  }

  const urlFields = [
    ['volunteerUrl','[data-volunteer-link]','[data-volunteer-pending]'],
    ['socialUrl','[data-social-link]','[data-social-pending]'],
    ['donationUrl','[data-donation-link]',null]
  ];
  urlFields.forEach(([key, selector, pending]) => {
    const url = String(config[key] || '').trim();
    if (!/^https:\/\//i.test(url)) return;
    document.querySelectorAll(selector).forEach((a) => {
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.hidden = false;
    });
    if (pending) document.querySelectorAll(pending).forEach((el) => {el.hidden = true;});
    if (key === 'donationUrl') {
      const row = document.querySelector('[data-donation-wrap]');
      if (row) row.hidden = false;
    }
  });
})();


// Local weather & clock: Green Bay, Wisconsin (timezone-safe across daylight saving).
// Open-Meteo is used only for current weather, not for the clock itself.
(() => {
  'use strict';
  const clock = document.getElementById('gb-local-time');
  const weather = document.getElementById('gb-weather-text');
  const weatherIcon = document.getElementById('gb-weather-icon');
  if (!clock || !weather) return;
  const timeZone = 'America/Chicago';
  const renderClock = () => {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = new Intl.DateTimeFormat('en-US', {
      timeZone, weekday:'short', month:'short', day:'numeric',
      hour:'numeric',minute:'2-digit',timeZoneName:'short'
    }).format(now);
  };
  const describe = (code) => {
    if (code === 0) return ['☀','Clear'];
    if ([1,2].includes(code)) return ['⛅','Partly cloudy'];
    if (code === 3) return ['☁','Cloudy'];
    if ([45,48].includes(code)) return ['≋','Foggy'];
    if ([51,53,55,56,57].includes(code)) return ['☂','Drizzle'];
    if ([61,63,65,66,67,80,81,82].includes(code)) return ['☂','Rain'];
    if ([71,73,75,77,85,86].includes(code)) return ['❄','Snow'];
    if ([95,96,99].includes(code)) return ['☁','Thunderstorms'];
    return ['◌','Conditions'];
  };
  let fetching = false;
  let lastFetch = 0;
  async function updateWeather(force = false) {
    if (fetching || (!force && Date.now() - lastFetch < 15 * 60 * 1000)) return;
    fetching = true;
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=44.5133&longitude=-88.0133&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago';
    try {
      const controller = new AbortController();
      const abort = setTimeout(() => controller.abort(), 8000);
      let response;
      try { response = await fetch(url, {signal: controller.signal}); }
      finally {clearTimeout(abort);}
      if (!response.ok) throw new Error('Weather service unavailable');
      const data = await response.json();
      const temp = data?.current?.temperature_2m;
      const weatherCode = data?.current?.weather_code;
      if (!Number.isFinite(temp) || !Number.isInteger(weatherCode)) throw new Error('Weather data missing');
      const [symbol, summary] = describe(weatherCode);
      weather.textContent = `${Math.round(temp)}°F · ${summary}`;
      if (weatherIcon) weatherIcon.textContent = symbol;
      lastFetch = Date.now();
    } catch (_) {
      weather.textContent = 'Weather unavailable';
      if (weatherIcon) weatherIcon.textContent = '◌';
      lastFetch = Date.now();
    } finally {fetching = false;}
  }
  renderClock();
  updateWeather();
  setInterval(renderClock, 30 * 1000);
  setInterval(updateWeather, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {renderClock(); updateWeather();}
  });
})();


// Public campaign events (no API key or backend; Google-hosted embeds update live).
(() => {
  'use strict';
  const id = String(window.CAMPAIGN?.publicCalendarId || '').trim();
  // Google Calendar IDs are email-like. Reject placeholders or malformed values.
  if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+$/.test(id)) return;
  function embedUrl(mode) {
    const url = new URL('https://calendar.google.com/calendar/embed');
    url.searchParams.set('src', id);
    url.searchParams.set('ctz', 'America/Chicago');
    url.searchParams.set('mode', mode);
    url.searchParams.set('showTitle', '0');
    url.searchParams.set('showPrint', '0');
    url.searchParams.set('showCalendars', '0');
    url.searchParams.set('showTz', '0');
    url.searchParams.set('bgcolor', '#FFFFFF');
    return url.toString();
  }
  const preview = document.getElementById('campaign-calendar-preview');
  if (preview) {
    preview.src = embedUrl('AGENDA');
    preview.hidden = false;
    document.getElementById('calendar-preview-empty')?.setAttribute('hidden', '');
  }
  const full = document.getElementById('campaign-calendar-full');
  if (full) {
    full.src = embedUrl('MONTH');
    full.hidden = false;
    document.getElementById('calendar-full-empty')?.setAttribute('hidden', '');
    const open = document.getElementById('campaign-calendar-open');
    if (open) {
      // Shareable view: links straight to the public embedded calendar.
      open.href = embedUrl('MONTH');
      open.hidden = false;
    }
  }
})();

// Campaign telephone and optional Formspree feedback
(() => {
  const c=window.CAMPAIGN || {};
  const digits=String(c.contactPhone||'').replace(/\D/g,'');
  if(digits.length===10) document.querySelectorAll('[data-campaign-phone]').forEach(a=>{a.href='tel:+1'+digits;a.textContent='('+digits.slice(0,3)+') '+digits.slice(3,6)+'-'+digits.slice(6);});
  const form=document.getElementById('community-feedback');
  if(!form) return;
  const endpoint=String(c.feedbackEndpoint||'').trim();
  if(!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint)) return;
  form.action=endpoint; form.hidden=false;
  document.getElementById('feedback-fields').disabled=false;
  document.getElementById('feedback-unavailable').hidden=true;
  const output=document.getElementById('feedback-result');
  const btn=form.querySelector('button[type="submit"]');
  let sending=false;
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending || !form.reportValidity()) return;
    const answered=[...form.querySelectorAll('[data-survey-answer]')].some(el=>
      ['checkbox','radio'].includes(el.type) ? el.checked : el.value.trim()!==''
    );
    if(!answered){ output.textContent='Please answer at least one survey question before submitting.'; output.focus(); return; }
    const data=new FormData(form);
    if(data.has('reply_requested') && !String(data.get('email')||'').trim() && !String(data.get('phone')||'').trim()){
      output.textContent='Please provide an email or phone number if you would like a reply, or uncheck the reply request.'; output.focus(); return;
    }
    // Consolidate multi-select answers so they appear together in email notifications.
    for(const key of ['connection','local_issues','community_activities']){
      const values=data.getAll(key); if(values.length) data.set(key,values.join('; '));
    }
    for(const [key,value] of [...data.entries()]) if(typeof value==='string' && !value.trim() && key!=='_gotcha') data.delete(key);
    sending=true; btn.disabled=true; form.setAttribute('aria-busy','true'); output.textContent='Sending…';
    try {
      const response=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});
      if(!response.ok) throw new Error('Submission rejected');
      form.reset(); output.textContent='Your feedback was submitted. Thank you for sharing your experiences.';
    } catch(err) {
      output.textContent='Your feedback could not be submitted. Your answers are still here. Please try again or contact the campaign directly.';
    } finally {sending=false; btn.disabled=false; form.removeAttribute('aria-busy'); output.focus();}
  });
})();
