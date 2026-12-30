// qevora's pixel art. Every picture on the site is one of these maps: one character per pixel, '.' is clear.
// The page builder turns them into inline SVG (svg()), the browser scripts draw them on canvas (paint()).
export const PAL = {
  k: '#1A0F08', l: '#FFB35C', g: '#FF7A14', d: '#D14E00', f: '#8A2E00', j: '#3D1503',
  v: '#7059EC', u: '#B3A0FB', p: '#FF74AE', r: '#D8386F', s: '#9BDCFA', b: '#3E98F2',
  w: '#FFFFFF', o: '#FF6A00', h: '#FF9C38', e: '#D04C00', c: '#FCF1DF', t: '#C98B5A',
  n: '#5A3A2E', y: '#FFC83D', a: '#BBA898', m: '#6E5A4C', q: '#FFF5EC', i: '#150A04',
  x: '#8EDB7C', z: '#3FAE49',
};

// The qevora ball: the logo's orange ball with its highlight, on a 16 x 16 grid, plus eyes.
const SHINE = ['3,6', '3,5', '4,5', '4,4', '4,3', '5,4', '5,3', '6,3', '6,2', '7,2', '7,3', '8,2'];
function ballMap({ blink = false, look = 0, happy = false, squash = 0 } = {}) {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    let row = '';
    for (let x = 0; x < 16; x++) {
      if (Math.hypot(x - 7.5, y - 7.5) >= 8.15) { row += '.'; continue; }
      const k = (x - 7.5) * 0.55 + (y - 7.5) * 0.85;
      let c = k < -4.6 ? 'h' : k > 4.4 ? 'e' : 'o';
      if (SHINE.includes(`${x},${y}`)) c = 'q';
      for (const ex of happy ? [7, 12] : [8 + look, 12 + look]) {
        const dx = x - ex;
        if (happy) { if ((y === 7 && (dx === 0 || dx === 1)) || (y === 8 && (dx === -1 || dx === 2))) c = 'i'; }
        else if (blink) { if (y === 8 && dx >= 0 && dx < 2) c = 'i'; }
        else if (y >= 6 && y < 10 && dx >= 0 && dx < 2) c = 'i';
      }
      row += c;
    }
    rows.push(row);
  }
  if (squash) { rows.splice(3, 1); rows.splice(11, 1); rows.unshift('................', '................'); }
  return rows;
}

// A cookie with a bite out of it, for the notice that says there are none.
function cookieMap() {
  const chips = ['4,4', '5,4', '4,5', '8,6', '9,6', '9,7', '3,9', '4,9', '7,11', '8,11', '8,12', '12,10', '11,10', '7,2'];
  return Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    if (Math.hypot(x - 7.5, y - 7.5) >= 8.15 || Math.hypot(x - 14, y - 1.5) < 4.6 || Math.hypot(x - 15.5, y - 6.5) < 2.4) return '.';
    if (chips.includes(`${x},${y}`)) return 'j';
    const k = (x - 7.5) * 0.55 + (y - 7.5) * 0.85;
    return k < -4.6 ? 'l' : k > 4.4 ? 'n' : 't';
  }).join(''));
}

export const SPRITES = {
  cookie: cookieMap(),
  ball: ballMap(), blink: ballMap({ blink: true }), happy: ballMap({ happy: true }),
  left: ballMap({ look: -4 }), squash: ballMap({ squash: 1, blink: true }),
  // A rust hill for the ball to sit in and duck behind.
  hill: [
    '.........ffffff.........',
    '......fffhffffffdf......',
    '....ffffffffdffffffff...',
    '...fhfffdfffffffhffdff..',
    '.fffffffffffhffffffffdf.',
    'ffdfffhfffffffffdfffffdd',
    'dfffffffffdfffffffffddfd'],
  lab: [
    '.......ee.......', '......eeee......', '.....eeheee.....', '....eehhheee....', '...eehhhhheee...',
    '..eehhhhhhheee..', '.eeffffffffffee.', 'ee.ffyyffyyff.ee', '...ffyyffyyff...', '...ffffffffff...',
    '...ffffyyffff...', '...ffffyyffff...', '...ffffyyffff...'],
  // Product cards
  book: [
    '................', '.vvvvv....vvvvv.', 'vvwwwvv..vvwwwvv', 'vwwwwwwvvwwwwwwv', 'vwaaaawwwwaaaawv', 'vwwwwwwuuwwwwwwv',
    'vwaaaawuuwaaaawv', 'vwwwwwwuuwwwwwwv', 'vwaaawwuuwaaawwv', 'vwwwwwwuuwwwwwwv', 'vvwwwwwuuwwwwwvv', '.vvvvwwuuwwvvvv.',
    '.....vvvvvv.....', '................'],
  sign: [
    '.......nn.......', '.......nn.......', '..ggggggggggg...', '..gwwgwwwgwwgg..', '..gggggggggggggg', '..gwwwgwwgwwgg..',
    '..ggggggggggg...', '.......nn.......', '...ppppppppppp..', '..ppwwpwwwpwwp..', 'pppppppppppppp..', '..ppwwwpwwpwwp..',
    '...ppppppppppp..', '.......nn.......', '.......nn.......', '......dnnd......'],
  flower: [
    '.....ppp.ppp....', '....pprpppprp...', '....ppppyppppp..', '.....ppyyypp....', '....ppppyppppp..', '....pprpppprp...',
    '.....pppgppp....', '........g.......', '..dd....g...dd..', '..gdd...g..ddg..', '...gdd..g.ddg...', '....gdd.gddg....',
    '......ddgd......', '........g.......', '........g.......', '......ddddd.....'],
  lock: [
    '................', '.....kkkkkk.....', '....kkkkkkkk....', '....kk....kk....', '....kk....kk....', '....kk....kk....',
    '..vvvvvvvvvvvv..', '..vyyyyyyyyyyv..', '..vyyyykkyyyyv..', '..vyyykkkkyyyv..', '..vyyyykkyyyyv..', '..vyyyykkyyyyv..',
    '..vyyyyyyyyyyv..', '..vvvvvvvvvvvv..', '................'],
  // Research fields
  shield: [
    '..vvvvvvvvvvvv..', '..vuuuuuvvvvvv..', '..vuuuuuvvvvvv..', '..vuuuuuvvvvvv..', '..vuuuuuvvvvvv..', '..vvvvvvuuuuuv..',
    '..vvvvvvuuuuuv..', '..vvvvvvuuuuuv..', '...vvvvvuuuuv...', '....vvvvuuuv....', '.....vvvuuv.....', '......vvvv......', '.......vv.......'],
  missiles: [
    '...........oo...........', '..........ohoo..........', '..........vuvv..........',
    '..........wwww..........', '...oo.....vuvv.....oo...', '..ohoo....vuvv....ohoo..',
    '..vuvv...vvuvvv...vuvv..', '..wwww...v.kk.v...wwww..', '..vuvv.....yy.....vuvv..',
    '..vuvv....gyyg....vuvv..', '.vvuvvv....gg....vvuvvv.', '.v.kk.v...wwww...v.kk.v.',
    '...yy....wwwwww....yy...', '..gyyg....wwwa....gyyg..', '...gg....wwwwww....gg...',
    '..www....wwwwwa....www..', '.wwwww..wwwwwwww..wwwww.', '.wwwwawwwwwwwwwwwwawwww.',
    'wwwwwwwwwawwwwawwwwwwwww', 'wwwawwwwwwwwwwwwwwwwawww', '.aaa.aaaa.aaaa.aaaa.aaa.'],
  plane: [
    '.......bb.......', '......bssb......', '......bwwb......', '......bssb......', '.....bbssbb.....', '....bbbssbbb....',
    '..bbbbbssbbbbb..', '.bbbbbbssbbbbbb.', 'bbbsbbbssbbbsbbb', 'bb....bssb....bb', '......bssb......', '.....bbssbb.....',
    '....bbbssbbb....', '....pp.bb.pp....'],
  flow: [
    '................', '..bbbbbb....bb..', '.bb....bb..bb...', '........bbbb....', '................', '..ssssssssss....',
    '.ss........ss...', '............ssss', '................', '..vvvvvv....vv..', '.vv....vv..vv...', '........vvvv....', '................'],
  ship: [
    '.......n........', '.......npp......', '.......nppp.....', '....wwwnwww.....', '....wwwnwwww....', '....wwwnwwww....',
    '...wwwwnwwwww...', '.......n........', '.nnnnnnnnnnnnnn.', '.tttttttttttttt.', '..tttttttttttt..', '...tttttttttt...',
    'bbsbbbsbbbsbbbsb', 'bbbbbbbbbbbbbbbb'],
  brain: [
    '....pppp.ppp....', '..pppprpppprpp..', '.pprpppprpppppp.', '.pppprppprpprpp.', 'pprpppprppprpppp', 'pppprppprpppprpp',
    'prpppprpprpppppp', 'ppprppppprpprppp', '.ppppprppprppppp', '.pprpppprpppprp.', '..ppprppppppp...', '....ppp..rrr....', '..........rr....'],
  tower: [
    '.......kk.......', '.......gg.......', '......dggd......', '......dggd......', '.....ddggdd.....', '.....dggggd.....',
    '....ddllggdd....', '....dggggggd....', '....dggllggd....', '...ddggggggdd...', '...dgllggllgd...', '...dggggggggd...',
    '..ddgllggllgdd..', '..dggggggggggd..', '..dgggkkkkgggd..', '.kkkkkkkkkkkkkk.'],
  network: [
    '......gggg......', '.....gllggg.....', '.....glgggg.....', '.....gggggg.....', '......gggg......', '.....t....t.....', '....t......t....', '...t........t...', '.vvvv......bbbb.', 'vuuvvv....bssbbb', 'vuvvvvttttbsbbbb', 'vvvvvv....bbbbbb', '.vvvv......bbbb.'],
  neural: [
    '......lgg.......', '......ggg.......', '......ggg.......', '....tt...tt.....', '...t.......t....', 'uvv...lgg...sbb.', 'vvvtttgggtttbbb.', 'vvv...ggg...bbb.', '...t.......t....', '....tt...tt.....', '......lgg.......', '......ggg.......', '......ggg.......'],
  people: [
    '......gggg......', '.....gllggg.....', '.....glgggg.....', '.vvv.gggggg.bbb.', 'vuuvv.gggg.bssbb', 'vuvvv......bsbbb', 'vvvvv.gggg.bbbbb', '.vvv.gggggg.bbb.', '....gglggggg....', '.vvvgglgggggbbb.', 'vvvvggggggggbbbb', 'vvvvggggggggbbbb', 'vvvvggggggggbbbb'],
  flask: [
    '.....kkkkkk.....', '.....kwwwwk.....', '......kwwk......', '......kwwk......', '......kwwk......', '.....kwwwwk.....',
    '.....kwwwwk.....', '....kwwwwwwk....', '....kggggggk....', '...kgglgggggk...', '..kgggggglgggk..', '..kglggggggggk..',
    '.kgggggglgggggk.', '.kggggggggggggk.', '..kkkkkkkkkkkk..'],
  bars: [
    '.............yy.', '............yyyy', '.............yy.', '.........dd.....', '.........gg..gg.', '.........gg..gg.',
    '.....dd..gg..gg.', '.....gg..gg..gg.', '.....gg..gg..gg.', '.dd..gg..gg..gg.', '.gg..gg..gg..gg.', '.gg..gg..gg..gg.', '.gg..gg..gg..gg.', 'kkkkkkkkkkkkkkkk'],
  // Treasure and stickers
  bone: ['.ww.......ww....', 'wwww.....wwww...', 'wwwwwwwwwwwww...', '.wwwwwwwwwww....', 'wwwwwwwwwwwww...', 'wwww.....wwww...', '.aa.......aa....'],
  key: ['..yyyy..........', '.yy..yy.........', 'yy....yyyyyyyyy.', 'yy....yyyyyyyyy.', '.yy..yy...yy.yy.', '..yyyy....yy.yy.'],
  chest: ['..tttttttttttt..', '.tnttttttttttnt.', '.tntttttttttttnt', '.nnnnnnyynnnnnn.', '.tttttyyyytttttt', '.tntttykkyttttnt', '.tnttttyytttttnt', '.tnttttttttttnt.', '.nnnnnnnnnnnnnn.'],
  boot: ['..nnnnn.........', '..nttt n........'.replace(' ', 't'), '..ntttn.........', '..ntttn.........', '..ntttnn........', '..nttttnnnn.....', '..nttttttttnn...', '..nnnnnnnnnnn...', '..kk..kkkkkkk...'],
  worm: ['.........ppp....', '........pkpkp...', '........ppppp...', '.ppp....ppp.....', 'ppppp..ppp......', 'pp.ppppppp......', 'pp..ppppp.......'],
  gem: ['...sssssssss....', '..swwsssssbbs...', '.swwssssssbbbs..', 'sssssssssssssss.', '.bssssssssssbb..', '..bbssssssbbb...', '...bbssssbbb....', '....bbssbbb.....', '.....bbbbb......', '......bbb.......', '.......b........'],
  floppy: ['vvvvvvvvvvvvvv..', 'vvvaaaaaaavvvvv.', 'vvvaaaakaavvvvvv', 'vvvaaaakaavvvvvv', 'vvvaaaaaaavvvvvv', 'vvvvvvvvvvvvvvvv', 'vvwwwwwwwwwwwwvv', 'vvwaaaaaaaaaawvv', 'vvwwwwwwwwwwwwvv', 'vvwaaaaaaawwwwvv', 'vvwwwwwwwwwwwwvv', 'vvwwwwwwwwwwwwvv'],
  bug: ['....k......k....', '.....k....k.....', '.....kkkkkk.....', 'k...kkkkkkkk...k', '.k.dggggggggd.k.', '..kgggkggkgggk..', '...ggggggggg....', 'kkkggkggggkggkkk', '...gggggggggg...', '..kggggkkggggk..', '.k.dggggggggd.k.', 'k...ddddddd....k'],
  term: ['kkkkkkkkkkkkkkkk', 'kgkykpkkkkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkgkkkkkkkkkkkkk', 'kkkgkkkkkkkkkkkk', 'kkkkgkkkkkkkkkkk', 'kkkgkkkkkkkkkkkk', 'kkgkkkwwwwkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkgggggggkkkkkkk', 'kkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkk'],
  scope: [
    '........kkk.....', '.......kvvk.....', '......kvvk......', '.....kvvk.......', '....kvvkkk......', '....kvk..kk.....',
    '....kk....kk....', '...........kk...', '..ssssss...kk...', '..kkkkkk...kk...', '....kk....kk....', '...kkkkkkkkk....', '..kkkkkkkkkkkk..'],
  atomoly: ['..................d....r..', '.wwwwwwwwww........d....r.', 'wwkkkkwwkkkkk..o....d....r', 'wwkwkkwkkssskk..o...d....r', 'ccccccckswwssk..o...d....r', 'ccccccckkssskk..o...d....r', 'aaaaaaaakkkkk..o....d....r', 'kkkkkkkkkkkkkk.....d....r.', '.nnnnn...nnnn.....d....r..', 'nwwnwwn...nwwn............', 'nnoooon...nnnn............', 'nwohoon...nwwn............', 'nnoodon...nnnn............', '.nnnnn...nnnn.............', '..nnnnnnnnnn..............'],
  capsules: ['......zz........gg.', '.....zxzz......glgg', '.gg..zxzz..vv..glgg', 'glgg.zxzz.vuvv.glgg', 'glgg.zzzz.vuvv.gggg', 'glgg.zzzz.vuvv.gggg', 'gggg.bbbb.vvvv.wwwa', 'gggg.bsbb.vvvv.wwwa', 'wwwa.bsbb.wwwa.wwwa', 'wwwa.bsbb.wwwa.wwwa', 'wwwa.bbbb.wwwa.wwwa', 'wwwa.bbbb.wwwa.wwwa', 'wwwa..bb..wwwa..aa.', 'wwwa......wwwa.....', '.aa........aa......'],
  gauge: ['.................', '......yyggg......', '....yyyyggllg....', '...yyyyygggggg...', '..byyyyygggggrr..', '.bbbyy.....grrrr.', '.bsbb......krrpr.', 'bsbb......kk.rprr', 'bsbb.....kk..rrrr', 'bbbb...kkk...rrrr', 'bbbb...klk...rrrr', '.......kkk.......', '.................'],
  ripple: ['.....yyyyyyy.....', '...yy.......yy...', '..yy..hhhhh..yy..', '.yy.hh.....hh.yy.', '.y.h..ggggg..h.y.', 'y..h.g.....g.h..y', 'y.h.g..ooo..g.h.y', 'y.h.g.ooooo.g.h.y', 'y.h.g.ooooo.g.h.y', 'y.h.g.ooooo.g.h.y', 'y.h.g..ooo..g.h.y', 'y..h.g.....g.h..y', '.y.h..ggggg..h.y.', '.yy.hh.....hh.yy.', '..yy..hhhhh..yy..', '...yy.......yy...', '.....yyyyyyy.....'],
  paper: ['.wwwwwwwwww.....', '.wwwwwwwwwwa....', '.wkkkkwwwwwaa...', '.wwwwwwwwwwwww..', '.waaaaaaaaaaw...', '.wwwwwwwwwwww...', '.waaaaaaaaaaw...', '.wggwwppwwbbw...', '.wggwwppwwbbw...', '.wggwwppwwbbw...', '.wwwwwwwwwwww...', '.waaaaaaaaaaw...', '.wwwwwwwwwwww...'],
  chip: ['..k.k.k.k.k.k...', '.kkkkkkkkkkkkk..', 'kkhhhhhhhhhhhkk.', '.kheeeeeeeeehk..', 'kkheooooooehhkk.', '.kheoqqoooehhk..', 'kkheoqqoooehhkk.', '.kheoooooo ehhk..'.replace(' ', ''), 'kkheooooooehhkk.', '.kheeeeeeeeehk..', 'kkhhhhhhhhhhhkk.', '.kkkkkkkkkkkkk..', '..k.k.k.k.k.k...'],
  seed: ['................', '................', '................', '................', '................', '................', '................', '................', '................', '................', '................', '................', '.......tt.......', '......tnnt......'],
  sprout: ['................', '................', '................', '................', '................', '................', '................', '................', '.....gg..gg.....', '....gggggggg....', '.....dgggdd.....', '.......gd.......', '.......gd.......', '.......gd.......'],
  leafy: ['................', '................', '................', '......ppp.......', '.....prppp......', '.....ppppr......', '......ppp.......', '..gg...g...gg...', '..ggg..g..ggg...', '...ggg.g.ggg....', '....gggggg......', '......ggd.......', '.......gd.......', '.......gd.......'],
  fire: [
    '.......y........', '..y....yy....y..', '..yy..yhy...yy..', '.yhy..yhhy.yhhy.', '.yhhyyhhhyyhhhy.', 'yhhhhhhophhhhohy',
    'yhoohhoopoohoohy', 'hhoorhooppoorohh', 'hoorrroppporroeh', 'hoorprrpppprrooh', '.oorppkppkprroo.', '.eorpppppppprre.', '..eerpkkkkprree.', '...eeerrrreee...'],
};

const normalized = name => {
  const rows = SPRITES[name];
  if (!rows) throw new Error(`No sprite called ${name}`);
  const w = Math.max(...rows.map(r => r.length));
  return { rows, w, h: rows.length };
};

// Runs of the same colour, so a sprite is a few dozen rectangles rather than hundreds.
function runs(rows) {
  const out = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x]; let n = 1;
      while (row[x + n] === c) n++;
      if (c !== '.' && c !== ' ') out.push([c, x, y, n]);
      x += n;
    }
  });
  return out;
}

// Inline SVG markup. outline adds a white sticker border; mono draws every pixel in currentColor.
export function svg(name, { cls = 'px', outline = false, mono = '', flip = false } = {}) {
  const { rows, w, h } = normalized(name);
  const pad = outline ? 1 : 0;
  const byColour = {};
  for (const [c, x, y, n] of runs(rows)) (byColour[c] ||= []).push(`M${x} ${y}h${n}v1h${-n}z`);
  let border = '';
  if (outline) {
    const filled = new Set();
    runs(rows).forEach(([, x, y, n]) => { for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) filled.add(`${x + i + a},${y + b}`); });
    border = `<path fill="#fff" d="${[...filled].map(p => { const [x, y] = p.split(','); return `M${x} ${y}h1v1h-1z`; }).join('')}"/>`;
  }
  const paths = Object.entries(byColour).map(([c, d]) => `<path fill="${mono ? 'currentColor' : PAL[c]}" d="${d.join('')}"/>`).join('');
  const body = flip ? `<g transform="translate(${w} 0) scale(-1 1)">${border}${paths}</g>` : border + paths;
  return `<svg class="${cls}" viewBox="${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${body}</svg>`;
}

// Draws a sprite on a 2D canvas with its top left at x, y; s is the size of one pixel.
export function paint(ctx, name, x, y, s, { mono = '', flip = false, rowsShown = 99, edge = '' } = {}) {
  // A one-pixel edge keeps the orange ball readable on orange.
  if (edge) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) paint(ctx, name, x + i * s, y + j * s, s, { mono: edge, flip, rowsShown });
  const { rows, w } = normalized(name);
  for (const [c, px, py, n] of runs(rows)) {
    if (py >= rowsShown) continue;
    ctx.fillStyle = mono || PAL[c];
    ctx.fillRect(Math.round(x + (flip ? w - px - n : px) * s), Math.round(y + py * s), Math.ceil(n * s), Math.ceil(s));
  }
}
export const size = name => { const { w, h } = normalized(name); return { w, h }; };

// The ball as one big silhouette, for the footer and the 404: body in currentColor, eyes and shine cut out.
export function silhouette(cls) {
  let d = '';
  ballMap().forEach((row, y) => { for (let x = 0; x < 16;) { if (row[x] === '.' || row[x] === 'i' || row[x] === 'q') { x++; continue; } let n = 1; while (x + n < 16 && !'.iq'.includes(row[x + n])) n++; d += `M${x} ${y}h${n}v1h${-n}z`; x += n; } });
  const shine = SHINE.map(p => { const [x, y] = p.split(','); return `M${x} ${y}h1v1h-1z`; }).join('');
  return `<svg class="${cls}" viewBox="0 0 16 14" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><path fill="currentColor" d="${d}"/><path class="sil-shine" fill="#FF6A00" d="${shine}"/></svg>`;
}
