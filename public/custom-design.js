const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const pieces = ['Pendant','Ring','Necklace','Earrings','Bracelet','Bangles'];
const metals = ['22K yellow gold','18K yellow gold','18K rose gold','18K white gold','925 silver','Help me choose'];
const defaults = () => ({piece:'Pendant',metal:'22K yellow gold',style:'Minimal',stones:'No preference',personalisation:'',measurement:'',weight:'',budget:'',idea:'',occasion:''});
export function briefText(d, photoCount = 0) {
  return ['Hello Shubham Jewellers & Pearls, I would like to discuss a personal jewellery design.', '',
    `Piece: ${d.piece}`, `Metal preference: ${d.metal}`, `Style: ${d.style}`, `Stone preference: ${d.stones}`,
    d.personalisation && `Name / engraving: ${d.personalisation}`,
    d.measurement && `Size / measurement request: ${d.measurement}`,
    d.weight && `Preferred approximate weight: ${d.weight} g`,
    d.budget && `Budget preference: ${d.budget}`, d.occasion && `Occasion: ${d.occasion}`,
    d.idea && `My design idea: ${d.idea}`, photoCount > 0 && `I will attach ${photoCount} reference photo${photoCount === 1 ? '' : 's'} separately.`,
    '', 'Please advise on design feasibility, sizing, final price and completion time. This is a design enquiry, not an order.'
  ].filter(x => x !== false && x !== undefined).join('\n');
}
export function whatsappUrl(d, count) { return 'https://wa.me/919959935547?text=' + encodeURIComponent(briefText(d, count)); }
export function validPhoto(file) { return ['image/jpeg','image/png','image/webp'].includes(file.type) && file.size <= 10 * 1024 * 1024; }

// Original schematic line drawings. They are visual cues, never product renders.
let drawingId = 0;
function drawing(piece, tone, words = '') {
  const gradientId = 'studioMetal' + drawingId++;
  const shapes = {
    Pendant:'<path d="M96 45Q96 150 200 190Q304 150 304 45"/><ellipse cx="200" cy="202" rx="9" ry="15"/><rect x="142" y="217" width="116" height="64" rx="28"/><path d="M153 235Q200 213 247 235" opacity=".35"/>',
    Ring:'<ellipse cx="200" cy="215" rx="84" ry="89"/><ellipse cx="200" cy="215" rx="71" ry="76"/><path d="m171 113 14-22h30l14 22-29 39Z M171 113h58m-44-22 15 61 15-61"/>',
    Necklace:'<path d="M76 55Q80 267 200 290Q320 267 324 55 M95 55Q100 239 200 262Q300 239 305 55"/><path d="m200 265 19 26-19 26-19-26Z"/><path d="M135 214l-9 17m39 10-6 20m76-20 6 20m24-47 9 17"/>',
    Earrings:'<path d="M122 94v33m156-33v33"/><circle cx="122" cy="86" r="11"/><circle cx="278" cy="86" r="11"/><path d="M122 127c-86 95-48 135 0 135s86-40 0-135Zm156 0c-86 95-48 135 0 135s86-40 0-135Z"/><circle cx="122" cy="218" r="19"/><circle cx="278" cy="218" r="19"/>',
    Bracelet:'<ellipse cx="200" cy="190" rx="137" ry="65"/><ellipse cx="200" cy="190" rx="122" ry="50"/><rect x="145" y="226" width="110" height="37" rx="17"/><path d="M70 171l16 10m228 0 16-10"/>',
    Bangles:'<ellipse cx="178" cy="193" rx="95" ry="107" transform="rotate(-22 178 193)"/><ellipse cx="178" cy="193" rx="83" ry="95" transform="rotate(-22 178 193)"/><ellipse cx="233" cy="207" rx="95" ry="107" transform="rotate(22 233 207)"/><ellipse cx="233" cy="207" rx="83" ry="95" transform="rotate(22 233 207)"/>'
  };
  const color = tone === 'icon' ? '#997338' : tone.includes('rose') ? '#dca58c' : tone.includes('silver') || tone.includes('white') ? '#d5dfec' : '#dfbf79';
  return `<svg viewBox="0 0 400 370" role="img" aria-label="${escape(piece)} concept illustration"><defs><linearGradient id="${gradientId}" x1="0" x2="1" y2="1"><stop stop-color="${color}"/><stop offset=".5" stop-color="#fff0d0"/><stop offset="1" stop-color="${color}"/></linearGradient></defs><g fill="none" stroke="url(#${gradientId})" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shapes[piece] || shapes.Pendant}</g>${words && ['Pendant','Bracelet'].includes(piece) ? `<text x="200" y="${piece === 'Pendant' ? '257' : '251'}" text-anchor="middle" fill="${color}" font-family="Georgia,serif" font-size="${words.length > 10 ? 11 : 17}">${escape(words.slice(0,20))}</text>` : ''}</svg>`;
}

export function createDesignStudio({app}) {
  let data = defaults(), step = 0, photos = [], nextId = 0, photoGeneration = 0;
  const steps = ['Your piece','The details','Make it personal','Your brief'];
  const select = (name, label, values) => `<label class="field">${label}<select name="${name}">${values.map(v => `<option ${data[name] === v ? 'selected' : ''}>${escape(v)}</option>`).join('')}</select></label>`;
  const field = (name, label, placeholder, extra = '') => `<label class="field">${label}<input name="${name}" value="${escape(data[name])}" placeholder="${placeholder}" ${extra}></label>`;
  function release() { photoGeneration++; photos.forEach(p => URL.revokeObjectURL(p.url)); photos = []; }
  function clear() { release(); data = defaults(); step = 0; }
  function content() {
    if (step === 0) return `<span class="eyebrow">01 / A BEAUTIFUL BEGINNING</span><h2>What do you have in mind?</h2><p>Start with the piece. We’ll help you put the little details into words.</p><fieldset class="studio-piece-options"><legend class="sr-only">Choose your jewellery piece</legend>${pieces.map(p => `<label class="studio-choice"><input type="radio" name="piece" value="${p}" ${data.piece === p ? 'checked' : ''}>${drawing(p, 'icon')}<span>${p}</span><b aria-hidden="true">✓</b></label>`).join('')}</fieldset><div class="studio-tip">Have an heirloom to reimagine or a completely different idea? Add it to your design notes in the next steps.</div>`;
    if (step === 1) return `<span class="eyebrow">02 / THE FINER DETAILS</span><h2>Your taste. Your starting point.</h2><p>Choose your preferences. It’s fine to leave the technical decisions to the jeweller.</p><div class="studio-fields">${select('metal','Metal & purity preference',metals)}${select('style','Design style',['Minimal','Traditional','Temple-inspired','Contemporary','Vintage-inspired','Help me choose'])}${select('stones','Stone preference',['No preference','Without stones','Natural diamonds','Lab-grown diamonds','Coloured stones','Pearls'])}${select('budget','Budget (optional)',['','Under ₹25,000','₹25,000–₹50,000','₹50,000–₹1,00,000','₹1,00,000–₹2,00,000','Above ₹2,00,000','Discuss with the jeweller'])}</div><div class="studio-tip">These are design preferences, subject to feasibility. Gold purity, stones, craftsmanship and final weight affect the quotation.</div>`;
    if (step === 2) {
      const sizing = {Ring:['Ring size / finger (optional)','e.g. Indian size 14, right ring finger'],Pendant:['Pendant dimensions (optional)','e.g. approximately 20 mm tall'],Necklace:['Necklace length (optional)','e.g. 18 inches'],Earrings:['Earring length / fastening (optional)','e.g. 25 mm drop, screw back'],Bracelet:['Wrist size / length (optional)','e.g. 6.5 inch wrist circumference'],Bangles:['Bangle size (optional)','e.g. Indian size 2-4']}[data.piece];
      return `<span class="eyebrow">03 / SOMETHING ONLY YOU COULD IMAGINE</span><h2>Tell your story.</h2><p>A name, a memory, a small detail. Bring the idea a little closer.</p>${field('personalisation','Name, initials or engraving (optional)','e.g. Aanya, A & R, or a special date','maxlength="40"')}<p class="studio-hint">Exact wording is included in your brief. Placement and lettering will be agreed with the jeweller.</p><div class="studio-fields">${field('measurement',sizing[0],sizing[1],'maxlength="100"')}${field('weight','Preferred approximate weight in grams (optional)','e.g. 8','type="number" min="0.1" max="1000" step="0.1" inputmode="decimal"')}</div><p class="studio-hint">Unsure about sizing or weight? Leave them blank. The jeweller will help you choose.</p>${field('occasion','Occasion (optional)','e.g. Birthday gift, wedding, everyday wear','maxlength="100"')}<label class="field">Your design idea (optional)<textarea name="idea" maxlength="1500" rows="4" placeholder="Tell us about shapes, motifs, finishes or anything you want to avoid…">${escape(data.idea)}</textarea></label><label class="studio-upload">Add reference photos <span>Up to 3 · JPG, PNG or WebP · 10 MB each</span><input id="studioPhotos" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><p id="photoError" class="studio-error" role="alert"></p><div id="studioPhotoList" class="studio-photos"></div><p class="studio-hint">Photos stay in this tab. Attach them separately in WhatsApp when you send your brief.</p>`;
    }
    const rows = [['Piece',data.piece],['Metal preference',data.metal],['Style',data.style],['Stone preference',data.stones],['Personalisation',data.personalisation||'None specified'],['Measurements',data.measurement||'Sizing help needed'],['Approximate weight',data.weight ? data.weight+' g requested' : 'Discuss with the jeweller'],['Budget',data.budget||'Not specified'],['Occasion',data.occasion||'Not specified']];
    return `<span class="eyebrow">04 / READY FOR A CONVERSATION</span><h2>A little more you.</h2><p>Review your design brief, then discuss it with Shubham on WhatsApp.</p><dl class="studio-review">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl>${data.idea?`<div class="studio-notes"><h3>Your idea</h3><p>${escape(data.idea)}</p></div>`:''}<div id="studioPhotoList" class="studio-photos"></div><div class="studio-tip"><strong>What happens next?</strong><p>The jeweller will discuss feasibility, final measurements, price and completion time with you. No order or payment is placed here.</p>${photos.length?'<p>Your reference photos are not sent with the link. Please attach them in WhatsApp.</p>':''}</div><a class="btn full studio-send" href="${escape(whatsappUrl(data,photos.length))}" target="_blank" rel="noopener noreferrer">Discuss my design on WhatsApp ↗</a><p class="studio-hint">Opens a message draft to +91 99599 35547. You choose when to send it.</p>`;
  }
  function render(focus = false) {
    app.innerHTML = `<section class="studio-page"><div class="breadcrumbs"><a href="#/">Home</a><span>/</span><span>Create your jewellery</span></div><div class="studio-heading"><div><span class="eyebrow">THE SHUBHAM DESIGN STUDIO</span><h1>Imagined by you.<br><em>Made personal.</em></h1></div><p>A piece with your name on it.<br>A story that starts with you.</p></div><ol class="studio-progress" aria-label="Design steps">${steps.map((s,i)=>`<li ${step===i?'aria-current="step"':''} class="${i===step?'current':i<step?'complete':''}"><span>${i<step?'✓':String(i+1).padStart(2,'0')}</span>${i<step?`<button type="button" data-studio-step="${i}">${s}</button>`:s}</li>`).join('')}</ol><div class="studio-layout"><aside class="studio-visual"><div class="studio-art"><span class="eyebrow">A LITTLE INSPIRATION</span><div id="studioDrawing">${drawing(data.piece,data.metal,data.personalisation)}</div><div class="studio-art-title"><h2 id="studioPieceName">${data.piece}</h2><span id="studioMetalName">${escape(data.metal)}</span></div><span class="studio-art-corner">SJ</span></div><p class="studio-caption">Illustrative concept only. The drawing shows the piece type and metal tone, not your final design, stones or dimensions.</p><div class="studio-promise"><span>01 &nbsp; Share your idea</span><span>02 &nbsp; Explore it with the jeweller</span><span>03 &nbsp; Agree the final design</span></div></aside><form id="studioForm" class="studio-panel"><div id="studioStep" tabindex="-1">${content()}</div><div class="studio-controls">${step>0?'<button type="button" class="text-link" id="studioBack">← Back</button>':'<a class="text-link" href="#/">← Back to home</a>'}${step<3?`<button class="btn" type="submit">${step===2?'Review my design':'Continue'} →</button>`:'<button type="button" class="text-link" id="studioReset">Start a new design</button>'}</div></form></div><p class="studio-session-note">Your brief stays in this tab until you refresh or close it. Nothing is submitted automatically.</p></section>`;
    const form = app.querySelector('#studioForm');
    form.addEventListener('input', e => {
      if (!(e.target.name in data)) return;
      if(e.target.name === 'piece' && data.piece !== e.target.value) data.measurement = '';
      data[e.target.name] = e.target.value;
      app.querySelector('#studioDrawing').innerHTML = drawing(data.piece,data.metal,data.personalisation);
      app.querySelector('#studioPieceName').textContent = data.piece;
      app.querySelector('#studioMetalName').textContent = data.metal;
    });
    form.onsubmit = e => {e.preventDefault();if(step<3){step++;render(true)}};
    app.querySelector('#studioBack')?.addEventListener('click',()=>{step--;render(true)});
    app.querySelectorAll('[data-studio-step]').forEach(b=>b.onclick=()=>{step=Number(b.dataset.studioStep);render(true)});
    app.querySelector('#studioReset')?.addEventListener('click',()=>{clear();render(true)});
    app.querySelector('#studioPhotos')?.addEventListener('change', async e => {
      const errors = [], generation = photoGeneration;
      e.target.disabled = true;
      for (const file of e.target.files) {
        if(photos.length>=3){errors.push('You can add up to 3 reference photos. Remove one to add another.');break}
        if(!validPhoto(file)){errors.push(`${file.name}: choose a JPG, PNG or WebP up to 10 MB.`);continue}
        const url = URL.createObjectURL(file);
        try { const img = new Image();img.src=url;await img.decode();if(generation !== photoGeneration){URL.revokeObjectURL(url);break}photos.push({id:nextId++,name:file.name,url}); }
        catch { URL.revokeObjectURL(url);errors.push(`${file.name}: this image could not be opened.`); }
      }
      e.target.value='';e.target.disabled=false;
      const error = app.querySelector('#photoError');if(error)error.textContent=errors.join(' ');
      renderPhotos();
    });
    renderPhotos();
    if(focus)app.querySelector('#studioStep').focus({preventScroll:false});
  }
  function renderPhotos() {
    const list = app.querySelector('#studioPhotoList');if(!list)return;
    list.innerHTML = photos.map((p,i)=>`<div><img src="${p.url}" alt="Your reference photo ${i+1}"><span>${escape(p.name)}</span>${step===2?`<button type="button" data-remove-photo="${p.id}" aria-label="Remove reference photo ${i+1}">×</button>`:''}</div>`).join('');
    list.querySelectorAll('[data-remove-photo]').forEach(b=>b.onclick=()=>{const p=photos.find(p=>p.id===Number(b.dataset.removePhoto));URL.revokeObjectURL(p.url);photos=photos.filter(x=>x!==p);renderPhotos();app.querySelector('#photoError').textContent=''});
  }
  window.addEventListener('pagehide',release);
  return {render,clear};
}
