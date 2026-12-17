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
var ARC = window.matchMedia("(max-width:420px)").matches
  ? { radius: 40, start: -60, end: 60, centerX: 50, centerY: 50 }   // small phones: centered/left enough to stay in frame
  : window.matchMedia("(max-width:820px)").matches
  ? { radius: 43, start: -58, end: 58, centerX: 58, centerY: 50 }   // mobile: shifted right and tighter so it covers less of the model
  : { radius: 41, start: -70, end: 70, centerX: 50, centerY: 50 };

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
  { k:"jacket",   n:"Layer",      d:{x:50,   y:36,   w:66, z:40},          c:{x:50, y:34, s:1.9} },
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
var SAMPLES = [];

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
  hand: {
    L: "assets/default_lefthand.png",
    R: "assets/default_righthand.png"
  }
};
function defaultClosePhoto(part, side) {
  var v = PH[part];
  var src = (v && typeof v === "object") ? (v[side] || v.L || v.R) : v;
  if (src && !AR[part + "-" + side]) {
    var im = new Image();
    im.onload = function () {
      if (!AR[part + "-" + side]) { AR[part + "-" + side] = im.naturalWidth / im.naturalHeight; if (S.cat && def(S.cat) && def(S.cat).close === part) { renderClose(); if (S.fit) build(); } }
    };
    im.src = src;
  }
  return src;
}


/* =====================================================================
   B. APP CODE  (you normally don't need to edit below this line)
   ===================================================================== */

var S = { items:[], worn:{}, looks:[], model:null, cat:null, mode:"items", sel:null,
          side:"L", fit:false, cmin:false, regions:{}, favs:{}, favOnly:false, poses:[], poseId:null };
var P = {}, AR = {};   // P: close-up photos (data URLs) by "ear-L" etc.   AR: their width/height shapes
try {
  var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved) { S.items = saved.items || []; S.worn = saved.worn || {}; S.looks = saved.looks || []; S.model = saved.model || null; S.regions = saved.regions || {}; S.favs = saved.favs || {}; S.poses = saved.poses || []; S.poseId = saved.poseId || null; }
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
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ items:S.items, worn:S.worn, looks:S.looks, model:S.model, regions:S.regions, favs:S.favs, poses:S.poses, poseId:S.poseId })); }
  catch (e) { toast("Storage is full. Remove a few items to save more."); }
}
var undoStack = [], redoStack = [], undoMax = 80, undoLock = false, keyGesture = false;
function snapshotState() {
  return JSON.stringify({ items:S.items, worn:S.worn, looks:S.looks, model:S.model, regions:S.regions, favs:S.favs, poses:S.poses, poseId:S.poseId });
}
function pushUndo() {
  if (undoLock) return;
  var snap = snapshotState();
  if (undoStack.length && undoStack[undoStack.length-1] === snap) return;
  undoStack.push(snap);
  if (undoStack.length > undoMax) undoStack.shift();
  redoStack.length = 0;
}
function restoreSnapshot(snap) {
  try {
    var d = JSON.parse(snap);
    S.items = d.items||[]; S.worn = d.worn||{}; S.looks = d.looks||[]; S.model = d.model||null;
    S.regions = d.regions||{}; S.favs = d.favs||{}; S.poses = d.poses||[]; S.poseId = d.poseId||null;
    if (S.sel && !anyWorn(S.sel) && !S.worn[S.sel]) S.sel = null;
    masks = {};
    warps = {};
    save(); build(); refresh();
  } catch(e) {}
}
function undo(){ if(!undoStack.length){ toast("Nothing to undo."); return; } redoStack.push(snapshotState()); var snap=undoStack.pop(); undoLock=true; restoreSnapshot(snap); undoLock=false; }
function redo(){ if(!redoStack.length){ toast("Nothing to redo."); return; } undoStack.push(snapshotState()); var snap=redoStack.pop(); undoLock=true; restoreSnapshot(snap); undoLock=false; }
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
var camS = 1;
var view = { s:1, x:50, y:50 };
function applyView(){
  camS = view.s;
  world.style.transform = "translate(" + (50 - view.s * view.x) + "%," + (50 - view.s * view.y) + "%) scale(" + view.s + ")";
  updateBrushCursorSize();
}
function cam(c) {
  view.s = c ? c.s : 1; view.x = c ? c.x : 50; view.y = c ? c.y : 50;
  applyView();
}

var pointers = new Map();
var pinch = null;
function pinchDist(){ var p=[...pointers.values()]; return Math.hypot(p[0].x-p[1].x, p[0].y-p[1].y); }
function pinchMid(){ var p=[...pointers.values()]; return {x:(p[0].x+p[1].x)/2, y:(p[0].y+p[1].y)/2}; }
function beginPinch(){
  if (pointers.size < 2) return;
  var mid = pinchMid();
  var r = world.getBoundingClientRect();
  var W = r.width || 1, H = r.height || 1;
  var lx = mid.x - r.left, ly = mid.y - r.top;
  var wx = view.x + (lx / W * 100 - 50) / view.s;
  var wy = view.y + (ly / H * 100 - 50) / view.s;
  pinch = { d: Math.max(1, pinchDist()), startS: view.s, wx: wx, wy: wy };
  if (paint) {
    if (paint.mode === "warp") { if (warpRAF){ cancelAnimationFrame(warpRAF); warpRAF=0; } warpToDataURL(paint.c, paint.s); }
    else { if (paintRAF){ cancelAnimationFrame(paintRAF); paintRAF=0; } maskToDataURL(paint.c, paint.s); }
    paint = null;
    save();
  }
  if (drag) { drag = null; save(); }
  hideBrushCursor();
}
function movePinch(){
  if (!pinch || pointers.size < 2) return;
  var mid = pinchMid();
  var r = world.getBoundingClientRect();
  var W = r.width || 1, H = r.height || 1;
  var ratio = pinchDist() / pinch.d;
  var ns = Math.min(8, Math.max(1, pinch.startS * ratio));
  var lx = mid.x - r.left, ly = mid.y - r.top;
  view.s = ns;
  view.x = pinch.wx - (lx / W * 100 - 50) / ns;
  view.y = pinch.wy - (ly / H * 100 - 50) / ns;
  view.x = Math.max(5, Math.min(95, view.x));
  view.y = Math.max(5, Math.min(95, view.y));
  applyView();
}

/* Positions one clothing image on the model */
function place(el, c, w) {
  var tucked = c === "top" && w.t > 0;
  var z = (w.z != null) ? w.z : def(c).d.z;
  el.style.left = w.x + "%";
  el.style.top = w.y + "%";
  el.style.width = w.w + "%";
  el.style.zIndex = tucked ? 15 : z;   // a tucked top goes BEHIND the bottoms (15 is lower than bottoms' 20)
  el.style.clipPath = tucked ? "inset(0 0 " + w.t + "% 0)" : "none";  // hides the tucked part of the hem
  el.style.transform = "translate(-50%,-50%) rotate(" + w.r + "deg) scaleX(" + (w.f ? -1 : 1) + ")";
}
/* Same, for an earring / bracelet / ring: its place on the close-up photo is converted to a place on the model */
function placeClose(el, c, s, w) {
  var m = toWorld(c, s, w);
  var z = (w.z != null) ? w.z : def(c).d.z;
  el.style.left = m.x + "%";
  el.style.top = m.y + "%";
  el.style.width = m.w + "%";
  el.style.zIndex = z;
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
  m.className = "model"; m.alt = "Model"; m.src = S.model || "assets/default_pose.png"; world.appendChild(m);
  Object.keys(S.worn).forEach(function (c) {
    var d = def(c);
    if (!d) { delete S.worn[c]; return; }
    els[c] = [];
    sides(c).forEach(function (s) {
      var w = ent(c, s), it = w && find(w.id);
      if (!it) { if (s) { if (S.worn[c]) delete S.worn[c][s]; } else delete S.worn[c]; return; }
      var im = document.createElement("img");
      im.className = "layer"; im.src = w.warpSrc || it.src; im.alt = it.name; im.draggable = false;
      im.dataset.cat = c; if (s) im.dataset.s = s;
      placeAny(im, c, s, w); applyMaskStyle(im, w); world.appendChild(im); els[c].push(im);
    });
    tidy(c);
    if (!S.worn[c] || !anyWorn(c)) { delete S.worn[c]; delete els[c]; }
  });
  if (S.fit && S.cat && def(S.cat).close) {   // the dashed "fit" box
    var rg = document.createElement("div"), ri = new Image();
    rg.className = "region"; ri.src = P[curKey()] || defaultClosePhoto(def(S.cat).close, S.side); rg.appendChild(ri); world.appendChild(rg);
    updateRegionEl();
  }
  var bc = document.createElement("div");
  bc.id = "brushCursor";
  bc.className = "brush-cursor";
  world.appendChild(bc);
  brushCursorEl = bc;
  updateBrushCursorSize();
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
function wornEntries() {
  var out = [];
  Object.keys(S.worn).forEach(function (c) {
    var d = def(c); if (!d) return;
    if (d.close) { ["L","R"].forEach(function (s) { var w = ent(c,s); if (w) out.push({ c:c, s:s, w:w }); }); }
    else { var w = ent(c,null); if (w) out.push({ c:c, s:null, w:w }); }
  });
  return out;
}
function effZ(c, w) { return (w && w.z != null) ? w.z : (def(c) ? def(c).d.z : 0); }
function moveLayer(c, s, dir) {
  var w = ent(c, s); if (!w) return;
  pushUndo();
  var myZ = effZ(c, w);
  var zs = wornEntries().filter(function (e) { return !(e.c === c && e.s === s); })
    .map(function (e) { return effZ(e.c, e.w); });
  if (dir > 0) {
    var higher = zs.filter(function (z) { return z > myZ; }).sort(function (a,b) { return a-b; });
    w.z = higher.length ? higher[0] + 1 : myZ + 1;
  } else {
    var lower = zs.filter(function (z) { return z < myZ; }).sort(function (a,b) { return b-a; });
    w.z = lower.length ? lower[0] - 1 : myZ - 1;
  }
  relayer(c);
  save();
}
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
function refresh() { document.body.classList.toggle("open", !!S.cat); arcState(); renderGrid(); renderCtrl(); renderClose(); renderPoses(); }
function pick(k) {
  var wasFit = S.fit; S.fit = false; if (wasFit) build();
  if (S.cat === k) { S.cat = null; cam(null); }          // pressing the same button again closes the tray
  else { S.cat = k; S.mode = "items"; cam(def(k).c); }
  refresh();
}
$("#rig").addEventListener("click", function (e) { var b = e.target.closest(".cb"); if (b) { document.body.classList.remove("tools-open"); pick(b.dataset.c); } });
$("#bFull").onclick  = function () { cam(null); };
$("#bReset").onclick = function () { pushUndo(); S.worn = {}; S.sel = null; save(); build(); refresh(); };
$("#bUndo").onclick = undo;
$("#bRedo").onclick = redo;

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
$("#bTools").onclick = function () { document.body.classList.toggle("tools-open"); };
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
  ph.className = "cphoto"; ph.src = P[key] || defaultClosePhoto(part, S.side); ph.alt = ""; ph.draggable = false; st.appendChild(ph);
  CATS.forEach(function (cc) {
    if (cc.close !== part) return;
    var w = ent(cc.k, S.side), it = w && find(w.id); if (!it) return;
    var im = document.createElement("img");
    im.className = "layer"; im.src = w.warpSrc || it.src; im.alt = it.name; im.draggable = false;
    im.dataset.cat = cc.k; im.dataset.s = S.side;
    placeStage(im, cc.k, w); applyMaskStyle(im, w); st.appendChild(im); (sEls[cc.k] = sEls[cc.k] || []).push(im);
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
  var m = new Image(); m.className = "model"; m.src = L.model || S.model || "assets/default_pose.png"; d.appendChild(m);
  Object.keys(L.worn).forEach(function (c) {
    var dd = def(c); if (!dd) return;
    sides(c).forEach(function (s) {
      var w = s ? (L.worn[c] || {})[s] : L.worn[c], it = w && find(w.id); if (!it) return;
      var im = new Image(); im.src = w.warpSrc || it.src; im.dataset.cat = c; placeAny(im, c, s, w); d.appendChild(im);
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
  if (fv) { pushUndo(); var fid = fv.dataset.fav; if (S.favs[fid]) delete S.favs[fid]; else S.favs[fid] = true; save(); renderGrid(); return; }
  var dl = e.target.closest("[data-dellook]");
  if (dl) { pushUndo(); S.looks = S.looks.filter(function (l) { return l.id !== dl.dataset.dellook; }); save(); renderGrid(); return; }
  var lk = e.target.closest("[data-look]");
  if (lk) {
    var L = S.looks.find(function (l) { return l.id === lk.dataset.look; });
    if (L) { pushUndo(); S.worn = JSON.parse(JSON.stringify(L.worn)); S.sel = null; if (L.model !== undefined) { S.model = L.model; S.poseId = L.poseId || null; } save(); build(); cam(null); refresh(); toast("Look loaded"); }
    return;
  }
  var d = e.target.closest("[data-del]");
  if (d) {
    pushUndo();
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
  pushUndo();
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
     '<button id="bF">Flip</button>' +
     '<button id="bUp" title="Bring this layer forward">Layer up</button>' +
     '<button id="bDn" title="Send this layer backward">Layer down</button>' +
     '<button id="bToolMove" class="' + (tool==="move"?"on":"") + '" title="Move item">Move</button>' +
     '<button id="bToolErase" class="' + (tool==="erase"?"on":"") + '" title="Erase parts of this item">Eraser</button>' +
     '<button id="bToolBrush" class="' + (tool==="brush"?"on":"") + '" title="Restore erased parts">Brush</button>' +
     '<button id="bToolWarp" class="' + (tool==="warp"?"on":"") + '" title="Warp/smudge pixels by dragging">Warp</button>' +
     (tool !== "move" ? '<div class="brush-ctrl"><span class="brush-label">Size</span><button id="bBrushMinus" class="sq brush-step" type="button" aria-label="Decrease brush size">−</button><input type="range" id="rBrush" min="4" max="80" value="' + curBrushSize() + '"><button id="bBrushPlus" class="sq brush-step" type="button" aria-label="Increase brush size">+</button></div>' : '') +
     (isClose ? '<button id="bC" title="Copy this one to the other side, mirrored">Copy to other side</button>' : "") +
     '<button id="bX">Take off</button>';
  $("#rS").oninput = function (e) { w.w = +e.target.value; relayer(S.sel); };
  $("#rR").oninput = function (e) { w.r = +e.target.value; relayer(S.sel); };
  if ($("#rT")) { $("#rT").oninput = function (e) { w.t = +e.target.value; relayer(S.sel); }; $("#rT").onchange = save; }
  $("#rS").onchange = $("#rR").onchange = save;
  $("#bF").onclick = function () { pushUndo(); w.f = !w.f; relayer(S.sel); save(); };
  $("#bUp").onclick = function () { var ss = (def(S.sel) && def(S.sel).close) ? S.side : null; moveLayer(S.sel, ss, 1); };
  $("#bDn").onclick = function () { var ss = (def(S.sel) && def(S.sel).close) ? S.side : null; moveLayer(S.sel, ss, -1); };
  function setTool(t){ tool = t; document.body.classList.toggle("painting", tool !== "move"); if (tool === "move") hideBrushCursor(); else updateBrushCursorSize(); renderCtrl(); }
  $("#bToolMove").onclick = function () { setTool("move"); };
  $("#bToolErase").onclick = function () { setTool(tool === "erase" ? "move" : "erase"); };
  $("#bToolBrush").onclick = function () { setTool(tool === "brush" ? "move" : "brush"); };
  $("#bToolWarp").onclick = function () { setTool(tool === "warp" ? "move" : "warp"); };
  var rBrush = $("#rBrush");
  function syncBrushUI(v){
    var val = setCurBrushSize(v);
    if (rBrush) rBrush.value = val;
    updateBrushCursorSize();
  }
  if (rBrush) rBrush.oninput = function (e) { syncBrushUI(+e.target.value); };
  if ($("#bBrushMinus")) $("#bBrushMinus").onclick = function () { syncBrushUI(curBrushSize() - 2); };
  if ($("#bBrushPlus")) $("#bBrushPlus").onclick = function () { syncBrushUI(curBrushSize() + 2); };
  if ($("#bC")) $("#bC").onclick = function () {
    pushUndo();
    var o = S.worn[S.sel], os = S.side === "L" ? "R" : "L";
    o[os] = { id:w.id, x:100 - w.x, y:w.y, w:w.w, r:-w.r, f:!w.f };
    if (w.z != null) o[os].z = w.z;
    if (w.mask) o[os].mask = w.mask;
    if (w.warpSrc) o[os].warpSrc = w.warpSrc;
    save(); build(); renderClose(); toast("Copied to the other side");
  };
  $("#bX").onclick = function () {
    pushUndo();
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
  pushUndo();
  var it = list[Math.floor(Math.random() * list.length)], d = c.d;
  if (c.close) S.worn[c.k] = { L:mk(it.id, c.cd, false), R:mk(it.id, c.cd, true) };
  else S.worn[c.k] = { id:it.id, x:d.x, y:d.y, w:d.w, r:0, f:false, t:(c.k === "top" && Math.random() < RANDOM_TUCK_CHANCE) ? TUCK_DEFAULT : 0 };
  S.sel = c.k;
  save(); build(); refresh();
};

/* ----- save outfit ----- */
$("#bSave").onclick = function () {
  if (!Object.keys(S.worn).length) { toast("Dress the model first, then save the outfit."); return; }
  pushUndo();
  S.looks.push({ id:"l" + Date.now(), worn:JSON.parse(JSON.stringify(S.worn)), model:S.model || null, poseId:S.poseId || null }); save();
  toast("Saved as look " + S.looks.length + ". Find it under Looks in the tray.");
  if (S.mode === "looks") renderGrid();
};

/* ----- dragging items on the model (mouse and touch) ----- */
var drag = null, lastTap = { time:0, cat:"", s:"", id:"" };
var tool = "move";
var toolSizes = { erase: 28, brush: 28, warp: 28 };
function curBrushSize(){ return toolSizes[tool] || 28; }
function setCurBrushSize(v){
  var k = (tool==="erase"||tool==="brush"||tool==="warp") ? tool : "brush";
  toolSizes[k] = Math.max(4, Math.min(80, Math.round(v)));
  return toolSizes[k];
}
var brushCursorEl = null;
function updateBrushCursorSize(){
  if (!brushCursorEl) brushCursorEl = document.getElementById("brushCursor");
  if (!brushCursorEl) return;
  var d = (curBrushSize() * 2) / (camS || 1);
  brushCursorEl.style.width = d + "px";
  brushCursorEl.style.height = d + "px";
}
function showBrushCursor(clientX, clientY){
  if (!brushCursorEl) brushCursorEl = document.getElementById("brushCursor");
  if (!brushCursorEl || tool === "move" || !S.sel) { hideBrushCursor(); return; }
  var r = world.getBoundingClientRect();
  var s = camS || 1;
  brushCursorEl.style.left = ((clientX - r.left) / s) + "px";
  brushCursorEl.style.top = ((clientY - r.top) / s) + "px";
  brushCursorEl.classList.add("on");
  updateBrushCursorSize();
}
function hideBrushCursor(){
  if (!brushCursorEl) brushCursorEl = document.getElementById("brushCursor");
  if (brushCursorEl) brushCursorEl.classList.remove("on");
}
var masks = {}, paint = null, paintRAF = 0;
var warps = {}, warpRAF = 0;
function applyMaskStyle(el, w) {
  if (w && w.mask) {
    var u = "url(" + w.mask + ")";
    el.style.webkitMaskImage = u; el.style.maskImage = u;
    el.style.webkitMaskSize = "100% 100%"; el.style.maskSize = "100% 100%";
    el.style.webkitMaskRepeat = "no-repeat"; el.style.maskRepeat = "no-repeat";
    el.style.webkitMaskPosition = "center"; el.style.maskPosition = "center";
    el.style.maskMode = "alpha";
  } else {
    el.style.webkitMaskImage = ""; el.style.maskImage = "";
    el.style.webkitMaskSize = ""; el.style.maskSize = "";
    el.style.webkitMaskRepeat = ""; el.style.maskRepeat = "";
    el.style.webkitMaskPosition = ""; el.style.maskPosition = "";
    el.style.maskMode = "";
  }
}
function maskKey(c,s){ return c + ":" + (s||""); }
function ensureMask(c,s,imgEl,cb){
  var w = ent(c,s); if (!w) return;
  var k = maskKey(c,s), iw = imgEl.naturalWidth || 300, ih = imgEl.naturalHeight || 300;
  if (masks[k] && masks[k].imgW === iw && masks[k].imgH === ih) { cb(masks[k], w); return; }
  var cv = document.createElement("canvas"); cv.width = iw; cv.height = ih;
  var ctx = cv.getContext("2d");
  function done(){ masks[k] = { c:cv, ctx:ctx, imgW:iw, imgH:ih }; cb(masks[k], w); }
  if (w.mask) {
    var im = new Image();
    im.onload = function(){ ctx.clearRect(0,0,iw,ih); ctx.drawImage(im,0,0,iw,ih); done(); };
    im.onerror = function(){ ctx.fillStyle="#fff"; ctx.fillRect(0,0,iw,ih); done(); };
    im.src = w.mask;
  } else { ctx.fillStyle="#fff"; ctx.fillRect(0,0,iw,ih); done(); }
}
function syncMaskToEls(c,s,url){
  (els[c]||[]).forEach(function(e){ if ((e.dataset.s||null) === (s||null)) { var w=ent(c,s); if(w){ w.mask=url; applyMaskStyle(e,w);} } });
  (sEls[c]||[]).forEach(function(e){ if ((e.dataset.s||null) === (s||null)) { var w=ent(c,s); if(w){ w.mask=url; applyMaskStyle(e,w);} } });
}
function maskToDataURL(c,s){
  var k = maskKey(c,s), m = masks[k], w = ent(c,s); if(!m||!w) return;
  var url = m.c.toDataURL("image/png");
  w.mask = url;
  syncMaskToEls(c,s,url);
}

function syncWarpToEls(c,s,url){
  (els[c]||[]).forEach(function(e){ if ((e.dataset.s||null) === (s||null)) e.src = url; });
  (sEls[c]||[]).forEach(function(e){ if ((e.dataset.s||null) === (s||null)) e.src = url; });
}
function ensureWarp(c,s,imgEl,cb){
  var w = ent(c,s); if(!w) return;
  var k = maskKey(c,s), iw = imgEl.naturalWidth || 300, ih = imgEl.naturalHeight || 300;
  if (warps[k] && warps[k].imgW === iw && warps[k].imgH === ih && warps[k].srcRef === (w.warpSrc || "")) { cb(warps[k], w); return; }
  var cv = document.createElement("canvas"); cv.width = iw; cv.height = ih;
  var ctx = cv.getContext("2d");
  var it = find(w.id);
  var src = w.warpSrc || (it && it.src) || imgEl.src;
  var im = new Image();
  im.onload = function(){
    ctx.clearRect(0,0,iw,ih); ctx.drawImage(im,0,0,iw,ih);
    warps[k] = { c:cv, ctx:ctx, imgW:iw, imgH:ih, srcRef:(w.warpSrc||"") };
    cb(warps[k], w);
  };
  im.onerror = function(){ try{ ctx.clearRect(0,0,iw,ih); ctx.drawImage(imgEl,0,0,iw,ih); }catch(e){} warps[k] = { c:cv, ctx:ctx, imgW:iw, imgH:ih, srcRef:(w.warpSrc||"") }; cb(warps[k], w); };
  im.src = src;
}
function warpToDataURL(c,s){
  var k = maskKey(c,s), m = warps[k], w = ent(c,s); if(!m||!w) return;
  var url = m.c.toDataURL("image/png");
  w.warpSrc = url;
  m.srcRef = url;
  syncWarpToEls(c,s,url);
}
function warpAt(c,s,imgEl,clientX,clientY,prevLocal){
  ensureWarp(c,s,imgEl,function(m,w){
    var aspect = (imgEl.naturalWidth||1)/(imgEl.naturalHeight||1);
    var loc = toLocal(clientX,clientY,w,aspect,world.getBoundingClientRect(),c,s);
    var x = loc.x * m.imgW, y = loc.y * m.imgH;
    if (!prevLocal) { paint._warpPrev = {x:x,y:y}; return; }
    var dx = x - prevLocal.x, dy = y - prevLocal.y;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
    var r = Math.max(6, curBrushSize() * (m.imgW / Math.max(1, loc.dw)));
    var x0 = Math.max(0, Math.floor(x-r)), y0 = Math.max(0, Math.floor(y-r));
    var x1 = Math.min(m.imgW, Math.ceil(x+r)), y1 = Math.min(m.imgH, Math.ceil(y+r));
    var bw = x1-x0, bh = y1-y0;
    if (bw < 2 || bh < 2) { paint._warpPrev = {x:x,y:y}; return; }
    var src = m.ctx.getImageData(x0,y0,bw,bh);
    var out = m.ctx.createImageData(bw,bh);
    out.data.set(src.data);
    var r2 = r*r;
    for (var py=0; py<bh; py++){
      for (var px=0; px<bw; px++){
        var gx = x0+px, gy = y0+py;
        var ddx = gx-x, ddy = gy-y;
        var d2 = ddx*ddx + ddy*ddy;
        if (d2 > r2) continue;
        var fall = 1 - (d2 / r2);
        fall = fall*fall;
        var sx = gx - dx*fall;
        var sy = gy - dy*fall;
        sx = Math.max(0, Math.min(m.imgW-1, sx));
        sy = Math.max(0, Math.min(m.imgH-1, sy));
        var sx0 = Math.floor(sx), sy0 = Math.floor(sy);
        var tx = sx-sx0, ty = sy-sy0;
        var sx1 = Math.min(m.imgW-1, sx0+1), sy1 = Math.min(m.imgH-1, sy0+1);
        function sample(ix,iy,cch){
          var lx = ix-x0, ly = iy-y0;
          lx = Math.max(0, Math.min(bw-1, lx));
          ly = Math.max(0, Math.min(bh-1, ly));
          return src.data[(ly*bw+lx)*4+cch];
        }
        var oi = (py*bw+px)*4;
        for (var cch=0;cch<4;cch++){
          var a = sample(sx0,sy0,cch), b = sample(sx1,sy0,cch), c0v = sample(sx0,sy1,cch), d = sample(sx1,sy1,cch);
          var v = a*(1-tx)*(1-ty) + b*tx*(1-ty) + c0v*(1-tx)*ty + d*tx*ty;
          out.data[oi+cch] = v;
        }
      }
    }
    m.ctx.putImageData(out,x0,y0);
    paint._warpPrev = {x:x,y:y};
    if (!warpRAF) {
      warpRAF = requestAnimationFrame(function(){ warpRAF = 0; warpToDataURL(c,s); });
    }
  });
}
function toLocal(px,py,wobj,aspect,worldRect,c,s){
  var d = s ? toWorld(c,s,wobj) : { x:wobj.x, y:wobj.y, w:wobj.w };
  var cx = worldRect.left + d.x/100*worldRect.width;
  var cy = worldRect.top + d.y/100*worldRect.height;
  var dw = d.w/100*worldRect.width;
  var dh = dw / aspect;
  var dxp = px-cx, dyp = py-cy;
  var ang = -wobj.r * Math.PI/180;
  var rx = dxp*Math.cos(ang) - dyp*Math.sin(ang);
  var ry = dxp*Math.sin(ang) + dyp*Math.cos(ang);
  if (wobj.f) rx = -rx;
  return { x:(rx + dw/2)/dw, y:(ry + dh/2)/dh, dw:dw };
}
function paintAt(c,s,imgEl,clientX,clientY){
  ensureMask(c,s,imgEl,function(m,w){
    var aspect = (imgEl.naturalWidth||1)/(imgEl.naturalHeight||1);
    var loc = toLocal(clientX,clientY,w,aspect,world.getBoundingClientRect(),c,s);
    var x = loc.x * m.imgW, y = loc.y * m.imgH;
    var r = Math.max(2, curBrushSize() * (m.imgW / Math.max(1, loc.dw)));
    var ctx = m.ctx;
    ctx.save();
    ctx.globalCompositeOperation = (tool === "erase") ? "destination-out" : "source-over";
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.restore();
    if (!paintRAF) {
      paintRAF = requestAnimationFrame(function(){ paintRAF = 0; maskToDataURL(c,s); });
    }
  });
}
world.addEventListener("pointerdown", function (e) {
  document.body.classList.remove("tools-open");
  pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (pointers.size >= 2) { beginPinch(); return; }
  if (pinch) return;
  var rg = e.target.closest(".region");
  if (rg) {   // moving the fit box
    pushUndo();
    drag = { reg:true, lx:e.clientX, ly:e.clientY };
    try { rg.setPointerCapture(e.pointerId); } catch (x) {}
    return;
  }
  var t = e.target.closest(".layer");
  if (!t) { S.sel = null; mark(); renderCtrl(); return; }
  var now = Date.now(), tc = t.dataset.cat, ts = t.dataset.s || null, tw = ent(tc, ts), tid = tw && tw.id;
  if (tid && now - lastTap.time < 350 && lastTap.cat === tc && lastTap.s === ts && lastTap.id === tid) {
    lastTap.time = 0;
    openLayerInTray(tc, ts);
    return;
  }
  lastTap = { time: now, cat: tc, s: ts, id: tid || "" };
  S.sel = tc;
  if (ts && ts !== S.side) { S.side = ts; renderClose(); }   // grabbing the other ear/hand switches the close-up to it
  mark(); renderCtrl();
  if ((tool === "erase" || tool === "brush" || tool === "warp") && tw) {
    pushUndo();
    paint = { c: tc, s: ts, el: t, mode: tool, _warpPrev: null };
    try { t.setPointerCapture(e.pointerId); } catch (x) {}
    showBrushCursor(e.clientX, e.clientY);
    if (tool === "warp") warpAt(tc, ts, t, e.clientX, e.clientY, null);
    else paintAt(tc, ts, t, e.clientX, e.clientY);
    return;
  }
  pushUndo();
  drag = { c:S.sel, s:ts, lx:e.clientX, ly:e.clientY };
  try { t.setPointerCapture(e.pointerId); } catch (x) {}
});
world.addEventListener("pointermove", function (e) {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (pinch) { if (pointers.size >= 2) movePinch(); return; }
  if (tool !== "move" && S.sel) showBrushCursor(e.clientX, e.clientY);
  else if (!paint) hideBrushCursor();
  if (paint) {
    if (paint.mode === "warp") warpAt(paint.c, paint.s, paint.el, e.clientX, e.clientY, paint._warpPrev);
    else paintAt(paint.c, paint.s, paint.el, e.clientX, e.clientY);
    return;
  }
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
function endDrag(e) {
  if (e && e.pointerId != null) pointers.delete(e.pointerId);
  if (pinch) {
    if (pointers.size < 2) { pinch = null; }
    return;
  }
  if (paint) {
    if (paint.mode === "warp") {
      if (warpRAF) { cancelAnimationFrame(warpRAF); warpRAF = 0; }
      warpToDataURL(paint.c, paint.s);
    } else {
      if (paintRAF) { cancelAnimationFrame(paintRAF); paintRAF = 0; }
      maskToDataURL(paint.c, paint.s);
    }
    paint = null;
    save();
    hideBrushCursor();
    return;
  }
  if (drag) { drag = null; save(); }
}
world.addEventListener("pointerup", endDrag);
world.addEventListener("pointercancel", endDrag);
world.addEventListener("pointerleave", function(){ if (!paint) hideBrushCursor(); });

/* ----- undo / redo shortcuts ----- */
window.addEventListener("keydown", function (e) {
  var tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;
  var k = (e.key || "").toLowerCase();
  if ((e.ctrlKey || e.metaKey) && !e.altKey && k === "z") {
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
  } else if ((e.ctrlKey || e.metaKey) && !e.altKey && k === "y") {
    e.preventDefault();
    redo();
  }
});

/* ----- nudge selected item with arrow keys / resize with +/- ----- */
window.addEventListener("keydown", function (e) {
  if (!S.sel) return;
  var tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;
  var s = (def(S.sel) && def(S.sel).close) ? S.side : null;
  var w = ent(S.sel, s); if (!w) return;

  if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
    e.preventDefault();
    if (!keyGesture) { pushUndo(); keyGesture = true; }
    var delta = (e.key === "-" || e.key === "_") ? -0.5 : 0.5;
    w.w = Math.min(130, Math.max(3, +(w.w + delta).toFixed(2)));
    if ($("#rS")) $("#rS").value = w.w;
    relayer(S.sel);
    return;
  }

  if (e.key === "[" || e.key === "]") {
    e.preventDefault();
    if (!keyGesture) { pushUndo(); keyGesture = true; }
    var turnDelta = e.key === "[" ? -2 : 2;
    w.r = Math.min(180, Math.max(-180, w.r + turnDelta));
    if ($("#rR")) $("#rR").value = w.r;
    relayer(S.sel);
    return;
  }

  var dx = 0, dy = 0, step = 0.35;
  if (e.key === "ArrowLeft") dx = -step;
  else if (e.key === "ArrowRight") dx = step;
  else if (e.key === "ArrowUp") dy = -step;
  else if (e.key === "ArrowDown") dy = step;
  else return;
  e.preventDefault();
  if (!keyGesture) { pushUndo(); keyGesture = true; }
  if (s) {
    var part = def(S.sel).close, g = reg(part, s);
    w.x += dx / (g.w / 100); w.y += dy / (regH(part, s) / 100);
  } else { w.x += dx; w.y += dy; }
  relayer(S.sel);
});
window.addEventListener("keyup", function (e) {
  if (!S.sel) return;
  var keys = ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-","_","[","]"];
  if (keys.indexOf(e.key) === -1) return;
  var tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;
  keyGesture = false;
  save();
});
var lastOpenLayerAt = 0;
function openLayerInTray(c, s) {
  var now = Date.now();
  if (now - lastOpenLayerAt < 400) return;
  lastOpenLayerAt = now;
  var w = ent(c, s);
  if (!w) return;
  if (paint) { if (paintRAF){ cancelAnimationFrame(paintRAF); paintRAF=0; } if (warpRAF){ cancelAnimationFrame(warpRAF); warpRAF=0; } paint=null; }
  drag = null; sdrag = null;
  var wasFit = S.fit; S.fit = false; if (wasFit) build();
  S.cat = c; S.mode = "items"; S.favOnly = false; S.sel = c;
  if (s && s !== S.side) S.side = s;
  cam(def(c).c);
  refresh();
  var grid = $("#grid");
  grid.style.transition = "none";
  grid.style.opacity = "0";
  requestAnimationFrame(function () {
    grid.style.transition = "opacity .25s ease";
    grid.style.opacity = "1";
  });
  setTimeout(function () {
    var card = $("#grid .card[data-id=\"" + w.id + "\"]");
    if (card) { card.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }, 320);
}
world.addEventListener("dblclick", function (e) {
  var t = e.target.closest(".layer");
  if (!t) return;
  openLayerInTray(t.dataset.cat, t.dataset.s || null);
});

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
      pushUndo();
      S.items.push({ id:"i" + Date.now() + Math.random().toString(36).slice(2, 6), cat:cat, name:f.name, src:u });
      save(); renderGrid();
    });
  });
  e.target.value = "";
};
function randomizeAll() {
  var items = all();
  if (!items.length) { toast("Add some items first, then randomize."); return; }
  pushUndo();
  S.worn = {};
  CATS.forEach(function(c){
    var list = items.filter(function(i){ return i.cat === c.k; });
    if (!list.length) return;
    var chance = (RANDOM_CHANCE[c.k] == null) ? 1 : RANDOM_CHANCE[c.k];
    if (Math.random() > chance) return;
    var it = list[Math.floor(Math.random() * list.length)], d = c.d;
    if (c.close) S.worn[c.k] = { L:mk(it.id, c.cd, false), R:mk(it.id, c.cd, true) };
    else S.worn[c.k] = { id:it.id, x:d.x, y:d.y, w:d.w, r:0, f:false, t:(c.k === "top" && Math.random() < RANDOM_TUCK_CHANCE) ? TUCK_DEFAULT : 0 };
  });
  S.sel = null;
  save(); build(); refresh();
}
$("#bRandAll").onclick = randomizeAll;
// (kept for compatibility if triggered elsewhere)
$("#fModel").onchange = function (e) {
  var f = e.target.files[0]; if (!f) return;
  shrink(f, MODEL_IMAGE_MAX_PX, function (u) {
    pushUndo();
    var p = { id:"p"+Date.now()+Math.random().toString(36).slice(2,6), name:(f.name||"Pose").replace(/\.[^.]+$/,""), src:u };
    S.poses.push(p);
    S.poseId = p.id;
    S.model = u;
    save(); build(); renderPoses();
  });
  e.target.value = "";
};

/* ----- poses ----- */
function renderPoses() {
  var list = $("#posesList");
  if (!list) return;
  list.innerHTML = "";
  if (!S.poses.length) {
    var empty = document.createElement("p");
    empty.className = "hint";
    empty.style.padding = "8px 4px";
    empty.textContent = "No poses yet. Upload pose photos to switch between them.";
    list.appendChild(empty);
    return;
  }
  S.poses.forEach(function(p){
    var card = document.createElement("div");
    card.className = "pose" + (S.poseId === p.id ? " on" : "");
    card.dataset.pose = p.id;
    card.tabIndex = 0;
    card.setAttribute("role","button");
    var img = document.createElement("img");
    img.src = p.src; img.alt = p.name || "Pose"; img.draggable = false;
    var x = document.createElement("button");
    x.className = "x"; x.dataset.delpose = p.id; x.type = "button"; x.title = "Remove pose"; x.setAttribute("aria-label","Remove pose"); x.textContent = "×";
    var name = document.createElement("div");
    name.className = "pose-name"; name.textContent = p.name || "Pose";
    card.appendChild(img); card.appendChild(x); card.appendChild(name);
    list.appendChild(card);
  });
}
$("#bPoseAdd").onclick = function(){ $("#fPose").click(); };
$("#fPose").onchange = function(e){
  var files = Array.prototype.slice.call(e.target.files || []);
  if (!files.length) return;
  files.forEach(function(f){
    shrink(f, MODEL_IMAGE_MAX_PX, function(u){
      pushUndo();
      var p = { id:"p"+Date.now()+Math.random().toString(36).slice(2,6), name:f.name.replace(/\.[^.]+$/,""), src:u };
      S.poses.push(p);
      S.poseId = p.id;
      S.model = u;
      save(); build(); renderPoses();
    });
  });
  e.target.value = "";
};
$("#posesList").onclick = function(e){
  var del = e.target.closest("[data-delpose]");
  if (del) {
    pushUndo();
    var id = del.dataset.delpose;
    S.poses = S.poses.filter(function(p){ return p.id !== id; });
    if (S.poseId === id) {
      var next = S.poses[0];
      S.poseId = next ? next.id : null;
      S.model = next ? next.src : null;
    }
    save(); build(); renderPoses();
    return;
  }
  var card = e.target.closest("[data-pose]");
  if (!card) return;
  var p = S.poses.find(function(x){ return x.id === card.dataset.pose; });
  if (!p) return;
  pushUndo();
  S.poseId = p.id;
  S.model = p.src;
  save(); build(); renderPoses();
};

/* ----- backup export / import ----- */
function downloadBlob(blob, name) {
  var a = document.createElement("a");
  var url = URL.createObjectURL(blob);
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
}
function idbClear() {
  return db().then(function (d) {
    return new Promise(function (res, rej) {
      var t = d.transaction("photos", "readwrite");
      t.objectStore("photos").clear();
      t.oncomplete = res; t.onerror = function () { rej(t.error); };
    });
  }).catch(function(){});
}
function savePhotosAll() {
  return idbClear().then(function(){
    var keys = Object.keys(P);
    return Promise.all(keys.map(function(k){ return idbSet(k, P[k]); }));
  }).catch(function(){});
}
function exportBackup() {
  var data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { items:S.items, worn:S.worn, looks:S.looks, model:S.model, regions:S.regions, favs:S.favs, poses:S.poses, poseId:S.poseId },
    photos: P
  };
  downloadBlob(new Blob([JSON.stringify(data)], { type: "application/json" }), "wds-wardrobe-backup.json");
  toast("Backup exported.");
}
function importBackup(file) {
  var fr = new FileReader();
  fr.onload = function () {
    try {
      var d = JSON.parse(fr.result);
      var payload = d.data || d;
      if (!payload || typeof payload !== "object") throw new Error("bad");
      pushUndo();
      S.items = payload.items || [];
      S.worn = payload.worn || {};
      S.looks = payload.looks || [];
      S.model = payload.model || null;
      S.regions = payload.regions || {};
      S.favs = payload.favs || {};
      S.poses = payload.poses || [];
      S.poseId = payload.poseId || null;
      S.sel = null;
      P = {}; AR = {};
      var photos = d.photos || payload.photos || {};
      Object.keys(photos).forEach(function(k){ if (photos[k]) { P[k] = photos[k]; measure(k, photos[k]); } });
      savePhotosAll();
      masks = {};
      warps = {};
      save(); build(); refresh();
      toast("Backup imported.");
    } catch (e) {
      toast("Could not import that backup file.");
    }
  };
  fr.readAsText(file);
}
$("#bExport").onclick = exportBackup;
$("#bImport").onclick = function () { $("#fImport").click(); };
$("#fImport").onchange = function (e) {
  var f = e.target.files[0]; if (!f) return;
  importBackup(f);
  e.target.value = "";
};

/* ----- export outfit as a photo ----- */
function loadImg(src) {
  return new Promise(function (res) {
    if (!src) { res(null); return; }
    var im = new Image();
    im.onload = function(){ res(im); };
    im.onerror = function(){ res(null); };
    im.src = src;
  });
}
function drawContain(ctx, img, x,y,w,h) {
  var ir = img.naturalWidth / img.naturalHeight;
  var br = w / h;
  var dw, dh, dx, dy;
  if (ir > br) { dw = w; dh = w / ir; dx = x; dy = y + (h-dh)/2; }
  else { dh = h; dw = h * ir; dx = x + (w-dw)/2; dy = y; }
  ctx.drawImage(img, dx, dy, dw, dh);
}
async function exportOutfitPhoto() {
  var W = 1200, H = Math.round(W / WORLD_ASPECT);
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var ctx = cv.getContext("2d");
  var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#d7d6d2';
  var floor = getComputedStyle(document.documentElement).getPropertyValue('--floor').trim() || '#848484';
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
  // floor shadow
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.ellipse(W*0.5, H*0.97, W*0.42, H*0.03, 0, 0, Math.PI*2);
  ctx.fill();
  // model
  var modelImg = await loadImg(S.model || "assets/default_pose.png");
  if (modelImg) drawContain(ctx, modelImg, 0, 0, W, H);

  var drawables = [];
  Object.keys(S.worn).forEach(function (c, ci) {
    var d = def(c); if (!d) return;
    sides(c).forEach(function (s, si) {
      var w = ent(c,s), it = w && find(w.id);
      if (!w || !it) return;
      var z = (s == null && c === "top" && w.t > 0) ? 15 : ((w.z != null) ? w.z : d.d.z);
      drawables.push({ c:c, s:s, w:w, it:it, z:z, order: ci*10+si });
    });
  });
  drawables.sort(function(a,b){ return a.z - b.z || a.order - b.order; });

  for (var i=0;i<drawables.length;i++) {
    var d0 = drawables[i], w = d0.w, it = d0.it;
    var img = await loadImg(w.warpSrc || it.src);
    if (!img) continue;
    var pos = d0.s ? toWorld(d0.c, d0.s, w) : { x:w.x, y:w.y, w:w.w };
    var dw = pos.w/100 * W;
    var dh = dw * (img.naturalHeight / img.naturalWidth);
    var dx = pos.x/100 * W;
    var dy = pos.y/100 * H;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate((w.r||0) * Math.PI/180);
    ctx.scale(w.f ? -1 : 1, 1);
    if (!d0.s && d0.c === "top" && w.t > 0) {
      var clipH = dh * (1 - w.t/100);
      ctx.beginPath();
      ctx.rect(-dw/2, -dh/2, dw, clipH);
      ctx.clip();
    }
    if (w.mask) {
      var maskImg = await loadImg(w.mask);
      if (maskImg) {
        var off = document.createElement("canvas");
        off.width = Math.max(1, Math.round(dw));
        off.height = Math.max(1, Math.round(dh));
        var octx = off.getContext("2d");
        octx.drawImage(img, 0, 0, off.width, off.height);
        octx.globalCompositeOperation = "destination-in";
        octx.drawImage(maskImg, 0, 0, off.width, off.height);
        ctx.drawImage(off, -dw/2, -dh/2, dw, dh);
        ctx.restore();
        continue;
      }
    }
    ctx.drawImage(img, -dw/2, -dh/2, dw, dh);
    ctx.restore();
  }

  cv.toBlob(function(blob){
    if (!blob) { toast("Could not save photo."); return; }
    downloadBlob(blob, "wds-outfit.png");
    toast("Outfit photo saved.");
  }, "image/png");
}
$("#bPhoto").onclick = function () { exportOutfitPhoto().catch(function(){ toast("Could not save photo."); }); };

/* ----- start ----- */
buildArc(); build(); cam(null); refresh(); loadPhotos();
