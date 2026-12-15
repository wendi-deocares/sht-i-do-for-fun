/* =====================================================================
   WD'S WARDROBE - script.js
   Sections (search for the "====" headers):
     A. SETTINGS YOU CAN EDIT  (icons, categories, arc shape, random chances, tuck, close-ups)
     B. App code (you normally don't need to touch this)
   ===================================================================== */


/* =====================================================================
   A. SETTINGS YOU CAN EDIT
   ===================================================================== */

/* ---------- A1. CATEGORY ICONS ----------
   Each icon is drawn on a 24x24 grid. To change one, replace the shapes inside the quotes
   with another icon's <path> / <circle> shapes (lucide.dev has many; copy the inside of the <svg>).
   Colors and line thickness are set in style.css (.cb svg). */
var ICONS = {
  hair:     '<path d="M12 3c-4 0-6.5 3-6.5 7 0 3-1 5-2 7 2 0 4-1 5-3 1 1 2 1.5 3.5 1.5s2.5-.5 3.5-1.5c1 2 3 3 5 3-1-2-2-4-2-7 0-4-2.5-7-6.5-7z"/>',
  earring:  '<path d="M12 3v7"/><circle cx="12" cy="16" r="5"/>',
  necklace: '<path d="M4 4c1 9 4 12 8 12s7-3 8-12"/><circle cx="12" cy="19.5" r="2.2"/>',
  jacket:   '<path d="M8 3L3 7l2 5 3-1v10h8V11l3 1 2-5-5-4-4 3z"/><path d="M12 6v15"/>',
  top:      '<path d="M8 3L2 7l2 4 3-1v11h10V10l3 1 2-4-6-4a4 4 0 0 1-8 0z"/>',
  bracelet: '<ellipse cx="12" cy="10" rx="9" ry="5"/><path d="M3 10v4a9 5 0 0 0 18 0v-4"/>',
  ring:     '<circle cx="12" cy="15" r="6"/><path d="M9 4h6l2 3-5 3-5-3z"/>',
  bottom:   '<path d="M6 3h12l1 18h-5l-2-10-2 10H5z"/>',
  socks:    '<path d="M9 3h6v9l4 5a3 3 0 0 1-2 5H9a3 3 0 0 1-3-3z"/>',
  shoes:    '<path d="M3 16l2-8h5v4l8 2c2 .5 3 1 3 3v1H3z"/>',
  heart:    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'   // favorite heart (not a category)
};

/* ---------- A2. SHAPE OF THE CURVED BUTTON ROW ----------
   Numbers are percentages of the model area (50 = middle).
   radius:  how far the curve is from the model (bigger = wider curve)
   start / end: where the curve begins and ends, in degrees.
                0 = straight right of the model, negative = up, positive = down.
                -70 to 70 gives the half-moon in your mockup. Try -50 to 50 for a tighter arc.
   centerX / centerY: the middle point the curve wraps around. */
var ARC = { radius: 41, start: -70, end: 70, centerX: 50, centerY: 50 };

/* ---------- A3. CATEGORIES ----------
   The ORDER here is the order of the buttons from top to bottom along the curve.
   You can reorder lines to move buttons. Don't change "k" (it's the internal name).

   n:   name shown at the top of the tray
   d:   where the item lands on the model when you tap it (percent of the model's box)
        x = left/right (50 = center), y = up/down (0 = top of head, 100 = feet)
        w = item width as a percent of the model's width
        z = layer order (higher sits on top of lower)
   c:   camera close-up when you press the button
        x, y = the point to zoom into, s = zoom amount (1 = full body, 4 = very close)

   EARRINGS, BRACELETS and RINGS work differently: they are placed in the CLOSE-UP WINDOW
   (see A8), so instead of x / y / w in "d" they have:
   close: which close-up window they use: "ear" or "hand"
   cd:    where a new item lands on the close-up PHOTO (percent of the photo, 50 = middle),
          w = item width as a percent of the photo's width.
          Handy to adjust once your own photos are in (left side; the right side is mirrored). */
var CATS = [
  { k:"hair",     n:"Hairstyles", d:{x:50,   y:15,   w:44, z:10},          c:{x:50, y:13, s:3}   },
  { k:"earring",  n:"Earrings",   d:{z:80}, close:"ear",  cd:{x:50, y:62, w:30}, c:{x:50, y:12, s:3.4} },
  { k:"necklace", n:"Necklaces",  d:{x:50,   y:21,   w:22, z:60},          c:{x:50, y:22, s:3.3} },
  { k:"jacket",   n:"Jackets",    d:{x:50,   y:36,   w:66, z:40},          c:{x:50, y:34, s:1.9} },
  { k:"top",      n:"Tops",       d:{x:50,   y:33,   w:55, z:30},          c:{x:50, y:34, s:1.9} },
  { k:"bracelet", n:"Bracelets",  d:{z:70}, close:"hand", cd:{x:50, y:84, w:55}, c:{x:50, y:51, s:2.1} },
  { k:"ring",     n:"Rings",      d:{z:70}, close:"hand", cd:{x:64, y:50, w:14}, c:{x:50, y:51, s:2.1} },
  { k:"bottom",   n:"Bottoms",    d:{x:50,   y:66,   w:48, z:20},          c:{x:50, y:66, s:1.8} },
  { k:"socks",    n:"Socks",      d:{x:50,   y:85,   w:38, z:10},          c:{x:50, y:80, s:2.4} },
  { k:"shoes",    n:"Shoes",      d:{x:50,   y:92,   w:38, z:50},          c:{x:50, y:84, s:3}   }
];

/* ---------- A4. RANDOMIZE ----------
   Chance (0 to 1) that the dice picks something from each category.
   1 = always (if you have an item), 0.5 = half the time, 0 = never. */
var RANDOM_CHANCE = {
  hair:1, top:1, bottom:1, shoes:1,
  jacket:.35, socks:.5, necklace:.6, earring:.6, ring:.5, bracelet:.5
};
var RANDOM_TUCK_CHANCE = 0.5;  // how often a random top is tucked in
var TUCK_DEFAULT = 22;         // how deep a random tuck is (0 to 45, same as the Tuck slider)
var TUCK_SLIDER_MAX = 45;      // the slider's highest value

/* ---------- A5. OTHER SETTINGS ---------- */
var ITEM_IMAGE_MAX_PX  = 600;   // uploaded clothing photos are shrunk to this size (bigger = sharper but uses more browser storage)
var MODEL_IMAGE_MAX_PX = 1100;  // same, for your model photo
var CLOSE_PHOTO_MAX_PX = 900;   // same, for the ear and hand close-up photos
var STORAGE_KEY = "closet-studio-v2";  // change this to start with a completely empty closet
var MODEL_FILL = "#fcfff0";     // default mannequin body color
var MODEL_LINE = "#272727";     // default mannequin outline color

/* ---------- A6. SAMPLE ITEMS ----------
   Shown only until you upload your own. Safe to delete the whole list: set SAMPLES = [] */
function svg(s){ return "data:image/svg+xml;utf8," + encodeURIComponent(s); }
var SAMPLES = [
  { id:"s1", cat:"top",      name:"Sample tee",   src:svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160"><path d="M60 10l40 12 40-12 50 30-20 30-20-10v80H50V60L30 70 10 40z" fill="#368ed8"/></svg>') },
  { id:"s2", cat:"bottom",   name:"Sample jeans", src:svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260"><path d="M20 5h120l12 255h-48l-14-170-14 170H8z" fill="#272727"/></svg>') },
  { id:"s3", cat:"earring",  name:"Sample hoop",  src:svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 90"><circle cx="30" cy="42" r="22" fill="none" stroke="#d4a437" stroke-width="7"/></svg>') },
  { id:"s4", cat:"necklace", name:"Sample chain", src:svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><path d="M10 6Q100 120 190 6" fill="none" stroke="#d4a437" stroke-width="4"/><circle cx="100" cy="66" r="9" fill="#d4a437"/></svg>') }
];

/* ---------- A7. DEFAULT MODEL ----------
   This grey-free white mannequin shows until you press the upload button and add your own model photo.
   Your own model should be a transparent PNG, standing straight, arms slightly away from the body. */
var MANNEQ = svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><g fill="' + MODEL_FILL + '" stroke="' + MODEL_LINE + '" stroke-width="1.5" stroke-linejoin="round"><ellipse cx="150" cy="52" rx="23" ry="29"/><rect x="139" y="78" width="22" height="22"/><path d="M95 108q55-14 110 0l16 150-22 4-10-100-4 120 12 200h-30l-17-190-17 190h-30l12-200-4-120-10 100-22-4z"/></g></svg>');

/* ---------- A8. CLOSE-UP WINDOWS (ears and hands) ----------
   Each window has a Left and a Right side, as they appear in the FULL-BODY picture
   (so "Left" is the ear/hand on the left of the picture).
   You upload a close-up photo for each side. Then "Fit on model" lines the photo up with the
   ear/hand on the full-body model, so jewelry you place in the close-up shows up there too.

   regions: where each close-up photo sits on the full-body model (the starting position).
            x, y = center of the box (percent of the model's box, 50 = middle)
            w    = width of the box (percent of the model's width)
            The box height follows the shape of your photo.
            You normally set this with the "Fit on model" button instead of typing numbers. */
var CLOSE = {
  ear:  { label:"ear",  regions:{ L:{x:41,   y:12, w:12}, R:{x:59,   y:12, w:12} } },
  hand: { label:"hand", regions:{ L:{x:29.5, y:52, w:14}, R:{x:70.5, y:52, w:14} } }
};
var WORLD_ASPECT = 0.6;  // model box width / height. Matches aspect-ratio:3/5 on .world in style.css. Don't change unless you change that too.

/* Pictures shown in the close-up window until you upload a photo */
var PH = {
  ear:  svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#4a4a50"/><path d="M150 50c70 0 92 70 78 130-9 40-30 70-38 100-6 28-38 34-52 14-12-18 4-34-6-56-22-46-52-90-34-134 10-26 28-54 52-54z" fill="#e6c3a8"/><path d="M150 100c36 0 46 40 36 78-8 28-22 44-24 64-30-34-62-74-54-110 4-18 20-32 42-32z" fill="#d3a98a"/><text x="150" y="378" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#dddddd">Upload a close-up ear photo</text></svg>'),
  hand: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#4a4a50"/><g fill="#e6c3a8"><rect x="82" y="110" width="30" height="120" rx="15"/><rect x="118" y="70" width="32" height="160" rx="16"/><rect x="156" y="85" width="30" height="145" rx="15"/><rect x="192" y="125" width="27" height="110" rx="13"/><rect x="85" y="170" width="140" height="110" rx="30"/><rect x="105" y="260" width="100" height="100"/><rect x="40" y="190" width="30" height="100" rx="15" transform="rotate(-35 55 240)"/></g><text x="150" y="385" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#dddddd">Upload a close-up hand photo</text></svg>')
};


/* =====================================================================
   B. APP CODE  (you normally don't need to edit below this line)
   ===================================================================== */

var S = { items:[], worn:{}, looks:[], model:null, cat:null, mode:"items", sel:null,
          side:"L", fit:false, cmin:false, regions:{}, favs:{}, favOnly:false };
var P = {}, AR = {};   // P: close-up photos (data URLs) by "ear-L" etc.   AR: their width/height shapes
try {
  var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved) { S.items = saved.items || []; S.worn = saved.worn || {}; S.looks = saved.looks || []; S.model = saved.model || null; S.regions = saved.regions || {}; S.favs = saved.favs || {}; }
} catch (e) {}

var $ = function (s) { return document.querySelector(s); };
var world = $("#world"), els = {}, sEls = {};

function all()  { return S.items.length ? S.items : SAMPLES; }
function find(id) { return all().find(function (i) { return i.id === id; }); }
function def(c) { return CATS.find(function (x) { return x.k === c; }); }

/* ----- what is being worn -----
   Normal categories:  S.worn.top = { id, x, y, w, r, f, t }
   Earrings / bracelets / rings (they have "close"):  S.worn.earring = { L:{ id, x, y, w, r, f }, R:{ ... } }
   For those, x / y / w are measured on the close-up PHOTO, not on the model. */
function sides(c) { return def(c).close ? ["L", "R"] : [null]; }
function ent(c, s) { var o = S.worn[c]; return o ? (s ? o[s] : o) : null; }
function anyWorn(c) { return sides(c).some(function (s) { return !!ent(c, s); }); }
function isWorn(c, id) { return sides(c).some(function (s) { var w = ent(c, s); return !!w && w.id === id; }); }
function mk(id, cd, mirror) {  // a new close-up item. The right side starts as a mirror of the left.
  return mirror ? { id:id, x:100 - cd.x, y:cd.y, w:cd.w, r:0, f:true } : { id:id, x:cd.x, y:cd.y, w:cd.w, r:0, f:false };
}
function norm(worn) {  // upgrades outfits saved before the close-up windows existed
  Object.keys(worn).forEach(function (c) {
    var d = def(c);
    if (d && d.close && worn[c] && worn[c].id) worn[c] = { L:mk(worn[c].id, d.cd, false), R:mk(worn[c].id, d.cd, true) };
  });
  return worn;
}
function tidy(c) { var d = def(c); if (d && d.close && S.worn[c] && !S.worn[c].L && !S.worn[c].R) delete S.worn[c]; }
function curEntry() {
  if (!S.sel || !def(S.sel)) return null;
  return ent(S.sel, def(S.sel).close ? S.side : null);
}
norm(S.worn); S.looks.forEach(function (l) { norm(l.worn); });

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ items:S.items, worn:S.worn, looks:S.looks, model:S.model, regions:S.regions, favs:S.favs })); }
  catch (e) { toast("Storage is full. Remove a few items to save more."); }
}
var tt;
function toast(m) {  // small pop-up message at the bottom
  var t = $("#toast"); t.textContent = m; t.classList.add("on");
  clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2800);
}

/* ----- close-up photos live in IndexedDB (much roomier than the rest of the browser storage) ----- */
var DBP = null;
function db() {
  return DBP || (DBP = new Promise(function (res, rej) {
    var q = indexedDB.open("wd-wardrobe", 1);
    q.onupgradeneeded = function () { q.result.createObjectStore("photos"); };
    q.onsuccess = function () { res(q.result); };
    q.onerror = function () { rej(q.error); };
  }));
}
function idbSet(k, v) {
  return db().then(function (d) {
    return new Promise(function (res, rej) {
      var t = d.transaction("photos", "readwrite"); t.objectStore("photos").put(v, k);
      t.oncomplete = res; t.onerror = function () { rej(t.error); };
    });
  });
}
function measure(key, u) {  // learns the shape of a photo so the close-up lines up with the model
  var im = new Image();
  im.onload = function () { AR[key] = im.naturalWidth / im.naturalHeight; build(); renderClose(); };
  im.src = u;
}
function loadPhotos() {
  try {
    db().then(function (d) {
      var rq = d.transaction("photos").objectStore("photos").openCursor();
      rq.onsuccess = function () {
        var cur = rq.result; if (!cur) return;
        P[cur.key] = cur.value; measure(cur.key, cur.value); cur.continue();
      };
    }).catch(function () {});
  } catch (e) {}
}

/* ----- close-up geometry -----
   A close-up photo is mapped onto a box ("region") on the model. A spot on the photo (percent)
   becomes a spot on the model, and sizes scale by the same amount. */
function reg(part, side) {
  var k = part + "-" + side;
  if (!S.regions[k]) S.regions[k] = JSON.parse(JSON.stringify(CLOSE[part].regions[side]));
  return S.regions[k];
}
function arOf(part, side) { return AR[part + "-" + side] || 0.75; }
function regH(part, side) { return reg(part, side).w * WORLD_ASPECT / arOf(part, side); }   // box height, percent of the model's height
function toWorld(c, side, w) {
  var part = def(c).close, q = reg(part, side), h = regH(part, side);
  return { x:q.x + (w.x - 50) * q.w / 100, y:q.y + (w.y - 50) * h / 100, w:w.w * q.w / 100 };
}
function curKey() { return def(S.cat).close + "-" + S.side; }

/* Camera: moves/zooms the model so point (x,y) is centered */
function cam(c) {
  var s = c ? c.s : 1, x = c ? c.x : 50, y = c ? c.y : 50;
  world.style.transform = "translate(" + (50 - s * x) + "%," + (50 - s * y) + "%) scale(" + s + ")";
}

/* Positions one clothing image on the model */
function place(el, c, w) {
  var tucked = c === "top" && w.t > 0;
  el.style.left = w.x + "%";
  el.style.top = w.y + "%";
  el.style.width = w.w + "%";
  el.style.zIndex = tucked ? 15 : def(c).d.z;   // a tucked top goes BEHIND the bottoms (15 is lower than bottoms' 20)
  el.style.clipPath = tucked ? "inset(0 0 " + w.t + "% 0)" : "none";  // hides the tucked part of the hem
  el.style.transform = "translate(-50%,-50%) rotate(" + w.r + "deg) scaleX(" + (w.f ? -1 : 1) + ")";
}
/* Same, for an earring / bracelet / ring: its place on the close-up photo is converted to a place on the model */
function placeClose(el, c, s, w) {
  var m = toWorld(c, s, w);
  el.style.left = m.x + "%";
  el.style.top = m.y + "%";
  el.style.width = m.w + "%";
  el.style.zIndex = def(c).d.z;
  el.style.clipPath = "none";
  el.style.transform = "translate(-50%,-50%) rotate(" + w.r + "deg) scaleX(" + (w.f ? -1 : 1) + ")";
}
function placeAny(el, c, s, w) { if (s) placeClose(el, c, s, w); else place(el, c, w); }
/* Same, inside the close-up window itself (percent of the photo) */
function placeStage(el, c, w) {
  el.style.left = w.x + "%";
  el.style.top = w.y + "%";
  el.style.width = w.w + "%";
  el.style.zIndex = def(c).d.z;
  el.style.transform = "translate(-50%,-50%) rotate(" + w.r + "deg) scaleX(" + (w.f ? -1 : 1) + ")";
}

function build() {  // redraws the model and everything it's wearing
  world.innerHTML = '<div class="floor"></div>'; els = {};
  var m = document.createElement("img");
  m.className = "model"; m.alt = "Model"; m.src = S.model || MANNEQ; world.appendChild(m);
  Object.keys(S.worn).forEach(function (c) {
    var d = def(c);
    if (!d) { delete S.worn[c]; return; }
    els[c] = [];
    sides(c).forEach(function (s) {
      var w = ent(c, s), it = w && find(w.id);
      if (!it) { if (s) { if (S.worn[c]) delete S.worn[c][s]; } else delete S.worn[c]; return; }
      var im = document.createElement("img");
      im.className = "layer"; im.src = it.src; im.alt = it.name; im.draggable = false;
      im.dataset.cat = c; if (s) im.dataset.s = s;
      placeAny(im, c, s, w); world.appendChild(im); els[c].push(im);
    });
    tidy(c);
    if (!S.worn[c] || !anyWorn(c)) { delete S.worn[c]; delete els[c]; }
  });
  if (S.fit && S.cat && def(S.cat).close) {   // the dashed "fit" box
    var rg = document.createElement("div"), ri = new Image();
    rg.className = "region"; ri.src = P[curKey()] || PH[def(S.cat).close]; rg.appendChild(ri); world.appendChild(rg);
    updateRegionEl();
  }
  mark();
}
function updateRegionEl() {
  var el = world.querySelector(".region"); if (!el || !S.cat) return;
  var part = def(S.cat).close, q = reg(part, S.side);
  el.style.left = q.x + "%"; el.style.top = q.y + "%"; el.style.width = q.w + "%"; el.style.height = regH(part, S.side) + "%";
}
function relayer(c) {
  (els[c] || []).forEach(function (e) { var s = e.dataset.s || null, w = ent(c, s); if (w) placeAny(e, c, s, w); });
  (sEls[c] || []).forEach(function (e) { var w = ent(c, e.dataset.s); if (w) placeStage(e, c, w); });
}
function relayerAll() { CATS.forEach(function (c) { if (c.close) relayer(c.k); }); updateRegionEl(); }
function mark() {
  function on(e, c) { e.classList.toggle("sel", c === S.sel && (!e.dataset.s || e.dataset.s === S.side)); }
  Object.keys(els).forEach(function (c) { els[c].forEach(function (e) { on(e, c); }); });
  Object.keys(sEls).forEach(function (c) { sEls[c].forEach(function (e) { on(e, c); }); });
}

/* ----- curved category buttons ----- */
function buildArc() {
  var n = CATS.length, h = "";
  CATS.forEach(function (c, i) {
    var deg = ARC.start + (ARC.end - ARC.start) * i / (n - 1), th = deg * Math.PI / 180;
    var x = ARC.centerX + ARC.radius * Math.cos(th), y = ARC.centerY + ARC.radius * Math.sin(th);
    h += '<button class="cb" data-c="' + c.k + '" style="left:' + x + '%;top:' + y + '%" aria-label="' + c.n + '" title="' + c.n + '"><svg viewBox="0 0 24 24">' + ICONS[c.k] + '</svg><i></i></button>';
  });
  $("#rig").insertAdjacentHTML("beforeend", h);
}
function arcState() {
  document.querySelectorAll(".cb").forEach(function (b) {
    b.classList.toggle("on", b.dataset.c === S.cat);
    b.classList.toggle("has", anyWorn(b.dataset.c));
  });
}
function refresh() { document.body.classList.toggle("open", !!S.cat); arcState(); renderGrid(); renderCtrl(); renderClose(); }
function pick(k) {
  var wasFit = S.fit; S.fit = false; if (wasFit) build();
  if (S.cat === k) { S.cat = null; cam(null); }          // pressing the same button again closes the tray
  else { S.cat = k; S.mode = "items"; cam(def(k).c); }
  refresh();
}
$("#rig").addEventListener("click", function (e) { var b = e.target.closest(".cb"); if (b) pick(b.dataset.c); });
$("#bFull").onclick  = function () { cam(null); };
$("#bReset").onclick = function () { S.worn = {}; S.sel = null; save(); build(); refresh(); };

/* ----- fullscreen model view ----- */
function openFs() {
  var stage = $("#fsStage");
  stage.innerHTML = world.innerHTML;
  stage.querySelectorAll(".region").forEach(function (n) { n.remove(); });
  stage.querySelectorAll(".layer.sel").forEach(function (n) { n.classList.remove("sel"); });
  $("#fs").classList.add("on");
  $("#fs").setAttribute("aria-hidden", "false");
}
function closeFs() {
  $("#fs").classList.remove("on");
  $("#fs").setAttribute("aria-hidden", "true");
  $("#fsStage").innerHTML = "";
}
$("#bFs").onclick = openFs;
$("#fsClose").onclick = function (e) { e.stopPropagation(); closeFs(); };
$("#fs").addEventListener("click", function (e) { if (e.target === $("#fs")) closeFs(); });
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#fs").classList.contains("on")) closeFs(); });

/* ----- close-up window ----- */
function fitStage(part) {  // sizes the photo area to the window, keeping the photo's shape
  var b = $("#cBody"), a = arOf(part, S.side), W = b.clientWidth - 24, H = b.clientHeight - 12;
  var w = Math.max(40, Math.min(W, H * a)), st = $("#cStage");
  st.style.width = w + "px"; st.style.height = (w / a) + "px";
}
function renderStage(part) {
  var st = $("#cStage"), key = part + "-" + S.side;
  st.innerHTML = ""; sEls = {};
  var ph = document.createElement("img");
  ph.className = "cphoto"; ph.src = P[key] || PH[part]; ph.alt = ""; ph.draggable = false; st.appendChild(ph);
  CATS.forEach(function (cc) {
    if (cc.close !== part) return;
    var w = ent(cc.k, S.side), it = w && find(w.id); if (!it) return;
    var im = document.createElement("img");
    im.className = "layer"; im.src = it.src; im.alt = it.name; im.draggable = false;
    im.dataset.cat = cc.k; im.dataset.s = S.side;
    placeStage(im, cc.k, w); st.appendChild(im); (sEls[cc.k] = sEls[cc.k] || []).push(im);
  });
  mark();
}
function renderClose() {  // shows / hides the window and redraws it
  var d = S.cat && def(S.cat), open = !!(d && d.close && S.mode === "items");
  document.body.classList.toggle("close-open", open);
  if (!open) { if (S.fit) { S.fit = false; build(); } return; }
  var part = d.close, lab = CLOSE[part].label;
  document.querySelectorAll("#cSide button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.s === S.side);
    b.textContent = (b.dataset.s === "L" ? "Left " : "Right ") + lab;
  });
  $("#cFit").textContent = S.fit ? "Done" : "Fit on model";
  $("#cFit").classList.toggle("on", S.fit);
  $("#cPhoto").textContent = P[part + "-" + S.side] ? "Change photo" : "Upload photo";
  $("#close").classList.toggle("min", S.cmin);
  $("#cMin").innerHTML = S.cmin ? "&#10530;" : "&#10531;";
  fitStage(part); renderStage(part);
}
function applyFit() {  // enters / leaves "Fit on model"
  var d = def(S.cat);
  if (S.fit) { var q = reg(d.close, S.side); cam({ x:q.x, y:q.y, s:Math.min(9, 60 / q.w) }); if (window.matchMedia("(max-width:820px)").matches) S.cmin = true; }
  else cam(d.c);
  build(); renderClose(); renderCtrl();
}
$("#cSide").onclick = function (e) {
  var b = e.target.closest("button"); if (!b) return;
  S.side = b.dataset.s;
  if (S.sel && !curEntry()) S.sel = null;
  if (S.fit) { applyFit(); return; }
  mark(); renderClose(); renderCtrl();
};
$("#cFit").onclick = function () { S.fit = !S.fit; applyFit(); };
$("#cMin").onclick = function () { S.cmin = !S.cmin; renderClose(); };
$("#cPhoto").onclick = function () { $("#fClose").click(); };
$("#fClose").onchange = function (e) {
  var f = e.target.files[0]; if (!f || !S.cat || !def(S.cat).close) { e.target.value = ""; return; }
  var key = curKey();
  shrink(f, CLOSE_PHOTO_MAX_PX, function (u, w, h) {
    P[key] = u; AR[key] = w / h;
    idbSet(key, u).catch(function () { toast("Couldn't keep that photo for next time (browser storage is blocked)."); });
    build(); renderClose(); renderCtrl();
  });
  e.target.value = "";
};
window.addEventListener("resize", function () { if (document.body.classList.contains("close-open")) fitStage(def(S.cat).close); });

/* dragging items inside the close-up window */
var sdrag = null, stage = $("#cStage");
stage.addEventListener("pointerdown", function (e) {
  var t = e.target.closest(".layer");
  if (!t) { S.sel = null; mark(); renderCtrl(); return; }
  S.sel = t.dataset.cat; mark(); renderCtrl();
  sdrag = { c:S.sel, lx:e.clientX, ly:e.clientY };
  try { t.setPointerCapture(e.pointerId); } catch (x) {}
});
stage.addEventListener("pointermove", function (e) {
  if (!sdrag) return;
  var r = stage.getBoundingClientRect(), w = ent(sdrag.c, S.side); if (!w) return;
  w.x += (e.clientX - sdrag.lx) / r.width * 100; w.y += (e.clientY - sdrag.ly) / r.height * 100;
  sdrag.lx = e.clientX; sdrag.ly = e.clientY; relayer(sdrag.c);
});
function endSDrag() { if (sdrag) { sdrag = null; save(); } }
stage.addEventListener("pointerup", endSDrag);
stage.addEventListener("pointercancel", endSDrag);

/* ----- tray: item cards and saved looks ----- */
function mini(L) {  // small preview of a saved look
  var d = document.createElement("div"); d.className = "mini";
  var m = new Image(); m.className = "model"; m.src = S.model || MANNEQ; d.appendChild(m);
  Object.keys(L.worn).forEach(function (c) {
    var dd = def(c); if (!dd) return;
    sides(c).forEach(function (s) {
      var w = s ? (L.worn[c] || {})[s] : L.worn[c], it = w && find(w.id); if (!it) return;
      var im = new Image(); im.src = it.src; im.dataset.cat = c; placeAny(im, c, s, w); d.appendChild(im);
    });
  });
  return d;
}
function renderGrid() {
  var g = $("#grid"), d = def(S.cat);
  $("#bLooks").textContent = S.mode === "looks" ? "Items" : "Looks";   // button label text
  $("#bFav").classList.toggle("on", S.favOnly && S.mode !== "looks"); $("#bFav").setAttribute("aria-pressed", String(S.favOnly && S.mode !== "looks"));
  if (S.mode === "looks") {
    $("#title").textContent = "Saved looks"; g.innerHTML = "";
    S.looks.forEach(function (L) {
      var c = document.createElement("div");
      c.className = "card look"; c.dataset.look = L.id; c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", "Load saved look");
      c.appendChild(mini(L));
      c.insertAdjacentHTML("beforeend", '<button class="x" data-dellook="' + L.id + '" aria-label="Delete look">×</button>');
      g.appendChild(c);
    });
    if (!S.looks.length) g.innerHTML = '<p class="hint">No looks yet. Dress the model, then press the save button under it.</p>';
    return;
  }
  if (!d) return;
  var h = '<div class="card add" id="addTile" role="button" tabindex="0"><b>+</b>Add ' + d.n.toLowerCase() + '</div>', n = 0;
  all().filter(function (i) { return i.cat === S.cat && (!S.favOnly || S.favs[i.id]); })
       .sort(function (a, b) { return (S.favs[b.id] ? 1 : 0) - (S.favs[a.id] ? 1 : 0); })   // favorites first
       .forEach(function (i) {
    n++;
    var on = isWorn(i.cat, i.id), fv = !!S.favs[i.id];
    h += '<div class="card' + (on ? " worn" : "") + '" data-id="' + i.id + '" role="button" tabindex="0" aria-label="' + i.name + '"><img src="' + i.src + '" alt="">' +
         '<button class="fav' + (fv ? " on" : "") + '" data-fav="' + i.id + '" aria-pressed="' + fv + '" aria-label="' + (fv ? "Remove from favorites" : "Add to favorites") + '"><svg viewBox="0 0 24 24">' + ICONS.heart + '</svg></button>' +
         (S.items.length ? '<button class="x" data-del="' + i.id + '" aria-label="Remove from closet">×</button>' : "") + '</div>';
  });
  if (!n) h += S.favOnly ? '<p class="hint">No favorites here yet. Tap the heart on an item to add it.</p>'
                         : '<p class="hint">Nothing here yet. Add transparent PNG photos of your ' + d.n.toLowerCase() + '.</p>';
  $("#title").textContent = d.n; g.innerHTML = h;
}
$("#grid").onclick = function (e) {
  var fv = e.target.closest("[data-fav]");
  if (fv) { var fid = fv.dataset.fav; if (S.favs[fid]) delete S.favs[fid]; else S.favs[fid] = true; save(); renderGrid(); return; }
  var dl = e.target.closest("[data-dellook]");
  if (dl) { S.looks = S.looks.filter(function (l) { return l.id !== dl.dataset.dellook; }); save(); renderGrid(); return; }
  var lk = e.target.closest("[data-look]");
  if (lk) {
    var L = S.looks.find(function (l) { return l.id === lk.dataset.look; });
    if (L) { S.worn = JSON.parse(JSON.stringify(L.worn)); S.sel = null; save(); build(); cam(null); arcState(); renderClose(); toast("Look loaded"); }
    return;
  }
  var d = e.target.closest("[data-del]");
  if (d) {
    S.items = S.items.filter(function (i) { return i.id !== d.dataset.del; });
    delete S.favs[d.dataset.del];
    Object.keys(S.worn).forEach(function (c) {
      if (def(c) && def(c).close) { ["L", "R"].forEach(function (s) { if (S.worn[c][s] && S.worn[c][s].id === d.dataset.del) delete S.worn[c][s]; }); tidy(c); }
      else if (S.worn[c].id === d.dataset.del) delete S.worn[c];
    });
    if (S.sel && !curEntry()) S.sel = null;
    save(); build(); refresh(); return;
  }
  if (e.target.closest("#addTile")) { $("#fItems").click(); return; }
  var c = e.target.closest(".card"); if (!c || !c.dataset.id) return;
  var it = find(c.dataset.id), dd = def(it.cat);
  if (dd.close) {
    // earrings / bracelets / rings go on the side you are looking at in the close-up window.
    // If the other side is empty, it gets the matching (mirrored) one too, like a pair.
    var o = S.worn[it.cat] || (S.worn[it.cat] = {}), side = S.side, other = side === "L" ? "R" : "L";
    if (o[side] && o[side].id === it.id) { delete o[side]; tidy(it.cat); if (S.sel === it.cat) S.sel = null; }   // tap again = take off this side
    else {
      o[side] = mk(it.id, dd.cd, side === "R");
      if (!o[other]) o[other] = mk(it.id, dd.cd, other === "R");
      S.sel = it.cat;
    }
  } else {
    var cur = S.worn[it.cat];
    if (cur && cur.id === it.id) { delete S.worn[it.cat]; if (S.sel === it.cat) S.sel = null; }   // tap again = take off
    else { var d0 = dd.d; S.worn[it.cat] = { id:it.id, x:d0.x, y:d0.y, w:d0.w, r:0, f:false, t:0 }; S.sel = it.cat; }
  }
  save(); build(); refresh();
};
$("#grid").onkeydown = function (e) {
  if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("card")) { e.preventDefault(); e.target.click(); }
};
$("#bFav").onclick = function () {
  if (S.mode === "looks") { S.mode = "items"; S.favOnly = true; if (S.cat) cam(def(S.cat).c); }   // from the Looks page, go back to items with favorites on
  else S.favOnly = !S.favOnly;
  renderGrid(); renderCtrl(); renderClose();
};
$("#bLooks").onclick = function () {
  S.mode = S.mode === "looks" ? "items" : "looks";
  if (S.mode === "looks") cam(null); else if (S.cat) cam(def(S.cat).c);
  renderGrid(); renderCtrl(); renderClose();
};

/* ----- controls under the cards: size, turn, tuck, flip, take off ----- */
function renderCtrl() {
  var c = $("#ctrl");
  if (S.mode === "looks") { c.textContent = "Tap a look to put it on the model."; return; }
  var d0 = S.cat && def(S.cat);
  if (S.fit && d0 && d0.close) {   // "Fit on model" is on
    var q = reg(d0.close, S.side);
    c.innerHTML = '<span>Drag the dashed box onto the ' + CLOSE[d0.close].label + ' on the model.</span>' +
      '<label>Box size <input type="range" id="gS" min="4" max="40" step=".5" value="' + q.w + '"></label><button id="bDone">Done</button>';
    $("#gS").oninput = function (e) { q.w = +e.target.value; relayerAll(); };
    $("#gS").onchange = save;
    $("#bDone").onclick = function () { S.fit = false; applyFit(); };
    return;
  }
  var w = curEntry();
  if (!w) { c.textContent = d0 && d0.close ? "Tap an item to wear it, then drag it into place in the close-up window." : "Tap an item to wear it, then drag it into place."; return; }
  var isClose = !!def(S.sel).close;
  c.innerHTML =
    '<label>Size <input type="range" id="rS" min="3" max="130" step=".5" value="' + w.w + '"></label>' +
    '<label>Turn <input type="range" id="rR" min="-180" max="180" value="' + w.r + '"></label>' +
    (S.sel === "top" ? '<label title="0 is untucked. Slide up to tuck the hem behind your bottoms.">Tuck <input type="range" id="rT" min="0" max="' + TUCK_SLIDER_MAX + '" value="' + (w.t || 0) + '"></label>' : "") +
    '<button id="bF">Flip</button>' + (isClose ? '<button id="bC" title="Copy this one to the other side, mirrored">Copy to other side</button>' : "") + '<button id="bX">Take off</button>';
  $("#rS").oninput = function (e) { w.w = +e.target.value; relayer(S.sel); };
  $("#rR").oninput = function (e) { w.r = +e.target.value; relayer(S.sel); };
  if ($("#rT")) { $("#rT").oninput = function (e) { w.t = +e.target.value; relayer(S.sel); }; $("#rT").onchange = save; }
  $("#rS").onchange = $("#rR").onchange = save;
  $("#bF").onclick = function () { w.f = !w.f; relayer(S.sel); save(); };
  if ($("#bC")) $("#bC").onclick = function () {
    var o = S.worn[S.sel], os = S.side === "L" ? "R" : "L";
    o[os] = { id:w.id, x:100 - w.x, y:w.y, w:w.w, r:-w.r, f:!w.f };
    save(); build(); renderClose(); toast("Copied to the other side");
  };
  $("#bX").onclick = function () {
    if (isClose) { delete S.worn[S.sel][S.side]; tidy(S.sel); } else delete S.worn[S.sel];
    S.sel = null; save(); build(); refresh();
  };
}

/* ----- randomize (dice) ----- */
$("#bRand").onclick = function () {
  if (!S.cat || S.mode === "looks") { toast("Open a category first, then randomize."); return; }
  var c = def(S.cat);
  var list = all().filter(function (i) { return i.cat === c.k; });
  if (!list.length) { toast("Add some " + c.n.toLowerCase() + " first, then randomize."); return; }
  var it = list[Math.floor(Math.random() * list.length)], d = c.d;
  if (c.close) S.worn[c.k] = { L:mk(it.id, c.cd, false), R:mk(it.id, c.cd, true) };
  else S.worn[c.k] = { id:it.id, x:d.x, y:d.y, w:d.w, r:0, f:false, t:(c.k === "top" && Math.random() < RANDOM_TUCK_CHANCE) ? TUCK_DEFAULT : 0 };
  S.sel = c.k;
  save(); build(); refresh();
};

/* ----- save outfit ----- */
$("#bSave").onclick = function () {
  if (!Object.keys(S.worn).length) { toast("Dress the model first, then save the outfit."); return; }
  S.looks.push({ id:"l" + Date.now(), worn:JSON.parse(JSON.stringify(S.worn)) }); save();
  toast("Saved as look " + S.looks.length + ". Find it under Looks in the tray.");
  if (S.mode === "looks") renderGrid();
};

/* ----- dragging items on the model (mouse and touch) ----- */
var drag = null;
world.addEventListener("pointerdown", function (e) {
  var rg = e.target.closest(".region");
  if (rg) {   // moving the fit box
    drag = { reg:true, lx:e.clientX, ly:e.clientY };
    try { rg.setPointerCapture(e.pointerId); } catch (x) {}
    return;
  }
  var t = e.target.closest(".layer");
  if (!t) { S.sel = null; mark(); renderCtrl(); return; }
  S.sel = t.dataset.cat;
  if (t.dataset.s && t.dataset.s !== S.side) { S.side = t.dataset.s; renderClose(); }   // grabbing the other ear/hand switches the close-up to it
  mark(); renderCtrl();
  drag = { c:S.sel, s:t.dataset.s || null, lx:e.clientX, ly:e.clientY };
  try { t.setPointerCapture(e.pointerId); } catch (x) {}
});
world.addEventListener("pointermove", function (e) {
  if (!drag) return;
  var r = world.getBoundingClientRect();
  var dx = (e.clientX - drag.lx) / r.width * 100, dy = (e.clientY - drag.ly) / r.height * 100;
  drag.lx = e.clientX; drag.ly = e.clientY;
  if (drag.reg) { var q = reg(def(S.cat).close, S.side); q.x += dx; q.y += dy; relayerAll(); return; }
  var w = ent(drag.c, drag.s); if (!w) return;
  if (drag.s) {   // earrings etc: movement on the model is converted back to movement on the close-up photo
    var part = def(drag.c).close, g = reg(part, drag.s);
    w.x += dx / (g.w / 100); w.y += dy / (regH(part, drag.s) / 100);
  } else { w.x += dx; w.y += dy; }
  relayer(drag.c);
});
function endDrag() { if (drag) { drag = null; save(); } }
world.addEventListener("pointerup", endDrag);
world.addEventListener("pointercancel", endDrag);

/* ----- uploading photos (shrinks them first so they fit in browser storage) ----- */
function shrink(file, max, cb) {
  var fr = new FileReader();
  fr.onload = function () {
    var im = new Image();
    im.onload = function () {
      var s = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement("canvas");
      cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      var u = cv.toDataURL("image/webp", .85);                      // webp keeps transparency and is small
      if (u.indexOf("image/webp") < 0) u = cv.toDataURL("image/png"); // fallback for browsers without webp
      cb(u, cv.width, cv.height);
    };
    im.onerror = function () { toast("Could not read that image."); };
    im.src = fr.result;
  };
  fr.readAsDataURL(file);
}
$("#fItems").onchange = function (e) {
  var cat = S.cat; if (!cat) { e.target.value = ""; return; }
  Array.prototype.forEach.call(e.target.files, function (f) {
    shrink(f, ITEM_IMAGE_MAX_PX, function (u) {
      S.items.push({ id:"i" + Date.now() + Math.random().toString(36).slice(2, 6), cat:cat, name:f.name, src:u });
      save(); renderGrid();
    });
  });
  e.target.value = "";
};
$("#bModel").onclick = function () { $("#fModel").click(); };
$("#fModel").onchange = function (e) {
  var f = e.target.files[0]; if (!f) return;
  shrink(f, MODEL_IMAGE_MAX_PX, function (u) { S.model = u; save(); build(); });
  e.target.value = "";
};

/* ----- start ----- */
buildArc(); build(); cam(null); refresh(); loadPhotos();