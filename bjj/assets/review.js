'use strict';
// IDs survive wording and ordering changes. Each topic follows its guide's flowchart.md.
const topics = [
  ['Escape a pin','Mount','escapes/mount',[
    ['mount-knee','You’re under mount, facing up. Your right elbow fits inside their left knee. How can you bring your right knee back into play?',
     'Bridge toward your right shoulder and shift your hips back. Slide your right knee under their left shin toward your right elbow. That space lets your left heel scoop their left ankle.'],
    ['mount-catch','Under mount, your left heel has caught their left ankle, but their left knee is still beside your right hip. Are you in half guard yet?',
     'No. Keep the ankle caught, lift your hips slightly and turn toward the ceiling. Bring your right thigh around their left knee. Once the knee is between your thighs, face them and defend the crossface.']
  ]],
  ['Escape a pin','Side control','escapes/side-control',[
    ['side-space','They pin your chest from your right side. Your frames open space at your right hip. Which knee comes inside first?',
     'Move your hips away and bring your right knee inside. It is closest to the opening and restores a barrier between you. Trap one of their legs for half guard if you can.'],
    ['side-under','Under side control, they block your knee from coming inside but leave space under their arm. What must you secure before turning to your knees?',
     'Win an underhook and protect your head and neck. Turning without that protection can expose your back or a front headlock. If they control your neck, rebuild frames first.']
  ]],
  ['Escape a pin','Back control','escapes/back-control',[
    ['back-hands','They’re behind you with hooks in. As you try to get a shoulder to the mat, their choking arm tightens. What takes priority?',
     'Stop the turn and return to hand defense. Protect your neck and tap early. Gaining shoulder position is secondary to stopping the choke.'],
    ['back-turn','They control your back. You’ve protected your neck, one shoulder reaches the mat and you can clear their hook on that side. What comes next?',
     'Clear their hip control and turn to face them while maintaining hand defense. Look for half guard. If they follow into mount, keep your elbows inside for the next escape.']
  ]],
  ['Escape a pin','North–south','escapes/north-south',[
    ['north-track','You’re underneath with their chest above your head, facing your feet. They circle toward your right side. How do you follow?',
     'Track the turn with your frames and keep your elbows inside. As their chest moves across yours, use your side-control escape. Their position has changed the pin.'],
    ['north-knees','Under north–south, you turn onto your side and your knees clear their torso. How do you use the space?',
     'Bring your legs between you and rebuild guard. Inside hooks can lead to seated butterfly guard. If they isolate your head or arm, defend it and reset your frames first.']
  ]],
  ['Retain guard','Pass recovery','guard-retention',[
    ['drag-knee','You’re on your back. The passer drags both your legs to one side. What do you recover before trying to swing both legs back?',
     'Post an open hand on their shoulder, shift your hips and get one knee inside as a barrier. If only one knee fits, look to trap a leg for half guard. If both fit, face them again.'],
    ['cut-hook','You’re playing guard. Their cutting knee is crossing your thigh but hasn’t reached the mat. What changes once it lands and you’re holding one leg?',
     'While their knee is up, hook their passing leg from the inside (reverse De La Riva) and put your free foot on their hip to recover distance. Once the knee lands with a leg caught, rebuild inside frames and a knee shield in half guard.'],
    ['late-arm','The passer has cleared your feet and turned your hips away. Your foot can still reach their far biceps, the upper arm farther from you. Do you need to invert?',
     'No. Use that contact to turn back toward them. If you are still facing them and can reach the closer shoulder, frame there with your foot and bring your other knee inside.'],
    ['late-hip','The passer clears your feet and drops low. Only their farther hip is reachable, and your shoulders are pinned. Should you roll through?',
     'No. Protect your neck and rebuild frames. Hip contact alone is insufficient. The trained shoulder roll requires free shoulders, an unloaded neck and a foot free to turn.']
  ]],
  ['Sweep or come up','Half guard','sweeps/half-guard',[
    ['half-rise','From bottom half guard, you have an underhook and good head position. How do you build up to the kneeling position called dogfight?',
     'Come to your elbow, then your knees, controlling their hip farther from you. The underhook and head position support the rise. If they flatten you with a crossface, recover your frames first.'],
    ['half-hook','In bottom half guard they drive forward, leaving space for your foot inside their thigh. What option uses that pressure?',
     'Build a butterfly hook inside their thigh while keeping half guard and an upper-body connection. This gives you a way to elevate their forward weight.']
  ]],
  ['Sweep or come up','Butterfly','sweeps/butterfly',[
    ['fly-post','You’re seated with your feet hooked inside their thighs. They plant a hand wide on the side you want to sweep toward. Why isn’t lifting enough?',
     'Their hand supports their weight. Re-center, control that posting arm or change your angle to attack the other side. When their weight comes forward and the post is gone, elevate and rotate toward a corner.'],
    ['fly-stand','From your seated butterfly guard, they pull away and stand. What changes before you try to come up on a leg?',
     'Maintain distance and check your head position before connecting to a leg. Their weight is off your hooks, so a wrestle-up may fit better than forcing elevation.']
  ]],
  ['Sweep or come up','Dogfight','sweeps/dogfight',[
    ['dog-base','You’ve come to your knees from half guard with an underhook. They narrow their base and you can reach their knee farther from you. What opening appears?',
     'Control that leg and drive through their narrowed base to come on top. If they disengage, follow to a stable top position instead of chasing their neck.']
  ]],
  ['Sweep or come up','Wrestle-up','sweeps/wrestle-up',[
    ['wrestle-reset','You come up from seated guard on a leg. They throw their hips back and down before you build posture. Should you hang on underneath?',
     'Protect your neck, release the attack and return to guard. Staying under their hips risks a front headlock. A balanced single-leg finish needs posture first.']
  ]]
];

const cards = topics.flatMap(([branch,topic,path,items]) =>
  items.map(([id,q,a]) => ({branch,topic,path,id,q,a})));
const $ = id => document.getElementById(id);
const key = 'no-gi-bjj.review.v1';
const day = 86400000;
const packet = progress => JSON.stringify({deck:'no-gi-bjj',version:1,progress},null,2);
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
function parse(raw) {
  const file = JSON.parse(raw);
  if (!object(file) || file.version !== 1 || file.deck !== 'no-gi-bjj' ||
      !object(file.progress) || Object.keys(file).length !== 3) throw Error();
  for (const [id,r] of Object.entries(file.progress)) {
    if (!cards.some(c => c.id === id) || !object(r) ||
        Object.keys(r).sort().join() !== 'due,streak,time' ||
        ![r.time,r.due,r.streak].every(Number.isSafeInteger) ||
        r.streak < 0 || r.streak > 1000000 || r.time < 1 || r.time > Date.now()+day ||
        r.due <= r.time || r.due > r.time+180*day) throw Error();
  }
  return file.progress;
}

let progress = {}, snapshot = null, locked = false, pending, scope = '', current;
function warn(text) { $('warning').textContent = text; }
function lock() {
  locked = true;
  warn('Saved progress could not be read. Existing data is protected. Export a copy before restoring a valid backup.');
}
try {
  snapshot = localStorage.getItem(key);
  if (snapshot !== null) progress = parse(snapshot);
} catch { lock(); }

function save(next, restoring = false) {
  if (locked && !restoring) return false;
  try {
    if (localStorage.getItem(key) !== snapshot) {
      warn('Progress changed in another tab. Reload before continuing.');
      return false;
    }
    const raw = packet(next);
    localStorage.setItem(key,raw);
    snapshot = raw;
    progress = next;
    locked = false;
    warn('');
    return true;
  } catch {
    warn('Storage unavailable. Your change was not saved. Enable site storage and try again.');
    return false;
  }
}

function options(id) {
  const n = progress[id]?.streak || 0;
  const days = Math.min(90, Math.round(2.5 ** Math.min(n,6)));
  return [['Again',600000,0],['Hard',day,0],['Good',days*day,n+1],['Easy',2*days*day,n+1]];
}
function status(c) {
  const r = progress[c.id];
  if (!r) return 'New';
  if (r.due <= Date.now()) return 'Due';
  return r.streak >= 3 ? 'Mastered' : 'Learning';
}
function count(list,state) { return list.filter(c => status(c) === state).length; }
function stats(list) {
  return '<small><span class="due">'+count(list,'Due')+' due</span> · '+count(list,'New')+
    ' new · '+count(list,'Mastered')+'/'+list.length+' mastered</small>';
}
function select(topic) {
  scope = topic;
  draw(true);
}
$('all').onclick = () => select('');
for (const branch of new Set(cards.map(c=>c.branch))) {
  const group = document.createElement('details');
  group.open = true;
  group.innerHTML = '<summary></summary><div class="branch"></div>';
  group.dataset.branch = branch;
  for (const [,topic] of topics.filter(t=>t[0]===branch)) {
    const button = document.createElement('button');
    button.className = 'leaf';
    button.dataset.topic = topic;
    button.onclick = () => select(topic);
    group.lastChild.append(button);
  }
  $('tree').append(group);
}
function indicators() {
  $('totals').innerHTML = ['Due','New','Learning','Mastered'].map(state =>
    '<span><b>'+count(cards,state)+'</b>'+state+'</span>').join('');
  $('all').setAttribute('aria-pressed',String(!scope));
  for (const group of $('tree').children) {
    const branch = group.dataset.branch;
    group.firstChild.innerHTML = branch+stats(cards.filter(c=>c.branch===branch));
    for (const button of group.lastChild.children) {
      const topic = button.dataset.topic;
      button.innerHTML = topic+stats(cards.filter(c=>c.topic===topic));
      button.setAttribute('aria-pressed',String(scope===topic));
    }
  }
}
function draw(focus=false) {
  indicators();
  const list = cards.filter(c=>!scope || c.topic===scope);
  const due = list.filter(c=>status(c)==='Due').sort((a,b)=>progress[a.id].due-progress[b.id].due);
  current = due[0] || list.find(c=>!progress[c.id]);
  const box = $('card');
  if (!current) {
    const next = Math.min(...list.map(c=>progress[c.id].due));
    box.innerHTML = '<div class="eyebrow">'+(scope || 'All branches')+'</div><h2 tabindex="-1">Caught up</h2>'+
      '<p>Next review · '+new Date(next).toLocaleString()+'</p>'+
      (scope ? '<button id="more">Review all branches</button>' : '<small>Come back when a card is due.</small>');
    if ($('more')) $('more').onclick = () => select('');
  } else {
    const {topic,q,a,path,id} = current;
    box.innerHTML = '<div class="eyebrow">'+topic+' · '+status(current)+'</div><h2 tabindex="-1">'+q+
      '</h2><button class="primary" id="show">Reveal answer</button><div id="answer" hidden>'+
      '<p tabindex="-1">'+a+'</p><a href="'+path+'/index.html" target="_blank" rel="noopener">Study this position ↗</a>'+
      '<small>How well did you recall it? Again or Hard restarts your streak.</small><div id="ratings"></div></div>';
    $('show').onclick = () => {
      $('show').hidden = true;
      $('answer').hidden = false;
      $('answer').firstChild.focus();
    };
    for (const [label,delay,streak] of options(id)) {
      const b = document.createElement('button');
      if (label==='Good') b.className = 'primary';
      b.innerHTML = label+'<span>'+(delay<day?'10 min':delay/day===1?'1 day':delay/day+' days')+'</span>';
      b.onclick = () => {
        const time = Date.now();
        if (save({...progress,[id]:{time,due:time+delay,streak}})) {
          cancel();
          draw(true);
        } else $('warning').scrollIntoView();
      };
      $('ratings').append(b);
    }
  }
  if (focus) box.querySelector('h2').focus();
}
draw();
setInterval(() => {
  if (!current && cards.some(c=>(!scope || scope===c.topic) && status(c)==='Due')) draw();
  else indicators();
},30000);

function download() {
  const data = locked ? snapshot : packet(progress);
  if (!data) return;
  const url = URL.createObjectURL(new Blob([data],{type:'application/json'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'no-gi-'+new Date().toISOString().replace(/:/g,'-')+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function cancel() {
  pending = null;
  $('preview').hidden = true;
  $('message').textContent = '';
}
$('export').onclick = download;
$('cancel').onclick = cancel;
$('import').onclick = () => $('file').click();
$('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  cancel();
  $('import').disabled = true;
  try {
    if (file.size > 100000) throw Error();
    pending = parse(await file.text());
    const ids = Object.keys(pending);
    $('summary').textContent = ids.length+' saved cards in file · '+Object.keys(progress).length+
      ' on device. Merge keeps the latest rating per card (this device wins ties). Replace discards all local ratings and uses only this file. Export first to keep a copy.';
    $('merge').disabled = locked;
    $('preview').hidden = false;
    $('cancel').focus();
  } catch {
    $('message').textContent = 'Invalid or incompatible backup. Choose a version 1 no-gi JSON export. Nothing changed.';
  } finally { $('import').disabled = false; }
};
function restore(replace) {
  if (!pending) return;
  if (replace && !confirm('Replace all local progress with this backup? Missing cards will become new.')) return;
  const next = replace ? {} : {...progress};
  for (const [id,r] of Object.entries(pending)) {
    if (!next[id] || r.time > next[id].time) next[id] = r;
  }
  if (save(next,replace)) {
    cancel();
    draw();
    $('message').textContent = replace ? 'Backup restored.' : 'Progress merged.';
  } else $('warning').scrollIntoView();
}
$('replace').onclick = () => restore(true);
$('merge').onclick = () => restore(false);
