import { B } from '../../html/helpers'
import { near, num, textRect } from '../cssRun'
import type { CssFixture, CssLesson } from '../types'
import { addCss, cssRep, setCss } from './fixtures1'

// 800x200 banner used by the responsive lesson (no network needed).
const BANNER = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22200%22%3E%3Crect width=%22800%22 height=%22200%22 fill=%22%2393c5fd%22/%3E%3C/svg%3E'
const tracks = (v: string) => v.split(/\s+/).filter((x) => x.endsWith('px')).map(parseFloat)
const px = (v: string) => num(v)

export const C7: CssLesson = {
  id: 'flexbox', level: 'Intermediate', minutes: 40, prerequisites: ['display-positioning'], roadmapTopic: 'Flexbox & Grid',
  title: B('Flexbox', 'Flexbox'),
  summary: B('One-dimensional layout: main and cross axes, justify-content, align-items, gap, wrapping and growing items.', 'Ek-dimensional layout: main aur cross axes, justify-content, align-items, gap, wrapping aur growing items.'),
  objectives: [
    B('Turn a container into a flex container', 'Container ko flex container banao'),
    B('Explain the main axis and the cross axis', 'Main axis aur cross axis samjhao'),
    B('Align and space items with justify-content, align-items and gap', 'justify-content, align-items aur gap se items align aur space karo'),
    B('Let items wrap and grow', 'Items ko wrap aur grow karne do'),
  ],
  theory: {
    sections: [
      { title: B('Flex container and axes', 'Flex container aur axes'),
        body: B('display: flex makes the children flex items laid out along the main axis (a row by default). The cross axis is perpendicular. flex-direction: column swaps the axes: then justify-content works vertically.', 'display: flex children ko flex items banata hai jo main axis (default mein row) ke saath lagte hain. Cross axis uske perpendicular hoti hai. flex-direction: column axes badal deta hai: tab justify-content vertical kaam karta hai.'),
        code: { lang: 'css', code: '.bar {\n  display: flex;\n  flex-direction: row;   /* main axis: left to right */\n}' } },
      { title: B('Aligning and spacing', 'Align aur space karna'),
        body: B('justify-content distributes free space along the main axis (flex-start, center, space-between). align-items aligns items on the cross axis (stretch is the default, center, flex-start). gap puts a fixed space between items without outer margins. An auto margin on one item (margin-right: auto) pushes it away from its neighbours.', 'justify-content main axis par free space baanta hai (flex-start, center, space-between). align-items cross axis par items align karta hai (default stretch, center, flex-start). gap items ke beech fixed jagah deta hai bina bahar ke margins ke. Ek item par auto margin (margin-right: auto) use apne padosiyon se door dhakel deta hai.'),
        code: { lang: 'css', code: '.bar { display: flex; align-items: center; gap: 16px; }\n.bar .logo { margin-right: auto; }' } },
      { title: B('Wrapping, growing and shrinking', 'Wrapping, growing aur shrinking'),
        body: B('By default items stay on one line and shrink. flex-wrap: wrap lets them flow onto new lines instead of overflowing. flex: 1 makes an item grow to share free space equally; flex-basis sets its starting size; flex-shrink controls whether it may get smaller. Items cannot shrink below their minimum content size, which is why long unbreakable text overflows.', 'Default mein items ek line par rehte hain aur shrink hote hain. flex-wrap: wrap unhe overflow ki jagah nayi lines par jaane deta hai. flex: 1 item ko free space barabar baantne ke liye grow karata hai; flex-basis shuruati size deta hai; flex-shrink tay karta hai wo chhota ho sakta hai ya nahi. Items apne minimum content size se chhote nahi ho sakte, isliye lamba na tootne wala text overflow karta hai.') },
    ],
    terms: [
      { term: 'Main axis', en: 'The direction items are laid out in.', hi: 'Wo disha jisme items lagte hain.' },
      { term: 'Cross axis', en: 'The axis perpendicular to the main axis.', hi: 'Main axis ke perpendicular axis.' },
      { term: 'Free space', en: 'Container size minus the items\' sizes.', hi: 'Container ke size mein se items ke sizes ghatane par bacha.' },
      { term: 'gap', en: 'Space between flex items.', hi: 'Flex items ke beech ki jagah.' },
    ],
    mistakes: [
      { problem: B('align-items seems to do nothing', 'align-items kuch karta hua nahi dikhta'), fix: B('With auto height the container is only as tall as its items, so there is no free cross space. Give it a height.', 'Auto height mein container items jitna hi ooncha hota hai, cross space nahi bachta. Use height do.') },
      { problem: B('Using margins instead of gap', 'gap ki jagah margins use karna'), fix: B('gap is simpler and has no extra space at the ends.', 'gap aasaan hai aur ends par extra jagah nahi deta.') },
      { problem: B('Forgetting flex-wrap on small screens', 'Chhoti screens par flex-wrap bhool jana'), fix: B('Add flex-wrap: wrap so items drop to a new line.', 'flex-wrap: wrap lagao taaki items nayi line par aa jayein.') },
    ],
    practices: [B('Use flex for one-dimensional rows or columns; use grid for two dimensions.', 'Ek-dimensional rows ya columns ke liye flex; do-dimension ke liye grid.'), B('Prefer gap and auto margins over fixed margins.', 'Fixed margins ki jagah gap aur auto margins chuno.')],
    notes: [{ label: 'Accessibility', text: B('Flex can reorder items visually (order, row-reverse) without changing reading order: keep them in sync.', 'Flex items ko visually reorder kar sakta hai (order, row-reverse) par reading order nahi badalta: dono ko sync rakho.') }],
  },
  visual: {
    kind: 'flex', demoHtml: '<div class="box"><div class="i">1</div><div class="i">2</div><div class="i">3</div><div class="i">4</div></div>', demoCss: '',
    caption: B('Turn flex properties on one by one. Arrows show the main and cross axes; measured numbers come from the real layout, and failure notes explain when a property seems to do nothing.', 'Flex properties ek ek karke on karo. Arrows main aur cross axes dikhate hain; measured numbers asli layout se aate hain, aur failure notes batate hain property kab kuch nahi karti.'),
  },
  showMe: {
    steps: [
      { title: B('Make a row', 'Row banao'), doIt: B('One declaration turns children into a row.', 'Ek declaration children ko row bana deti hai.'), html: '<div class="row"><span>A</span><span>B</span><span>C</span></div>', css: '.row { display: flex; gap: 12px; }\n.row span { background: #bfdbfe; padding: 12px 20px; }', expected: B('Three boxes side by side with 12px between them.', 'Teen boxes side by side, beech mein 12px.') },
      { title: B('Space and align', 'Space aur align karo'), doIt: B('space-between pushes the ends apart; align-items centres vertically.', 'space-between ends ko door karta hai; align-items vertical center karta hai.'), html: '<div class="row"><span>A</span><span class="tall">B</span><span>C</span></div>', css: '.row { display: flex; justify-content: space-between; align-items: center; height: 120px; background: #f1f5f9; }\n.row span { background: #bbf7d0; padding: 12px 20px; }\n.tall { padding: 36px 20px !important; }', expected: B('A and C are at the ends; all boxes share the vertical centre.', 'A aur C ends par hain; sab boxes ka vertical center ek hai.') },
      { title: B('Let items wrap', 'Items ko wrap karne do'), doIt: B('Narrow the preview: items drop to new lines.', 'Preview ko patla karo: items nayi lines par aate hain.'), html: '<div class="row"><span>One</span><span>Two</span><span>Three</span><span>Four</span><span>Five</span></div>', css: '.row { display: flex; flex-wrap: wrap; gap: 8px; }\n.row span { background: #fde68a; padding: 12px 40px; white-space: nowrap; }', expected: B('On a narrow viewport the row becomes two or three lines instead of scrolling sideways.', 'Patle viewport par row side mein scroll hone ki jagah do ya teen lines ban jati hai.') },
    ],
    troubleshooting: [
      { problem: B('My items will not wrap', 'Mere items wrap nahi ho rahe'), fix: B('flex-wrap defaults to nowrap. Add flex-wrap: wrap.', 'flex-wrap default nowrap hota hai. flex-wrap: wrap lagao.') },
      { problem: B('justify-content moves things vertically', 'justify-content cheezein vertically hila raha hai'), fix: B('You switched to flex-direction: column, so the main axis is vertical.', 'Aapne flex-direction: column kiya hai, isliye main axis vertical hai.') },
    ],
  },
  practice: {
    task: B('Turn .bar into a navigation bar with flexbox: the four links in one row; the text of every link vertically centred in the bar; the logo at the far left and the other three links pushed to the far right; exactly 16px between the three right-hand links; and at a 300px-wide viewport the links must wrap onto new lines instead of overflowing sideways.', '.bar ko flexbox se navigation bar banao: chaaron links ek row mein; har link ka text bar mein vertically center; logo ekdum left aur baaki teen links ekdum right; teen right-wale links ke beech ekdum 16px; aur 300px chaude viewport par links side mein overflow hone ki jagah nayi lines par aayein.'),
    starterHtml: '<nav class="bar">\n  <a class="logo" href="#">Shop</a>\n  <a href="#">Home</a>\n  <a href="#">Deals &amp; Offers</a>\n  <a href="#">Your Cart</a>\n</nav>',
    starterCss: '.bar { background: #0f172a; padding: 16px; }\n.bar a { color: #fff; text-decoration: none; white-space: nowrap; }\n.logo { font-size: 24px; font-weight: 700; }\n',
    solutionHtml: '<nav class="bar">\n  <a class="logo" href="#">Shop</a>\n  <a href="#">Home</a>\n  <a href="#">Deals &amp; Offers</a>\n  <a href="#">Your Cart</a>\n</nav>',
    solutionCss: '.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; min-height: 80px; background: #0f172a; padding: 16px; }\n.bar a { color: #fff; text-decoration: none; white-space: nowrap; }\n.logo { font-size: 24px; font-weight: 700; margin-right: auto; }',
    checks: [
      { id: 'flex', label: B('.bar is a flex container', '.bar flex container hai'), hint: B('display: flex;', 'display: flex;'), test: (c) => c.cs('.bar', 'display').includes('flex') },
      { id: 'row', label: B('All four links are in one row', 'Chaaron links ek row mein hain'), hint: B('Flex items sit in a row by default.', 'Flex items default mein row mein hote hain.'), test: (c) => { const r = c.$$('.bar a').map((a) => a.getBoundingClientRect()); const cy = r.map((x) => x.top + x.height / 2); return r.length === 4 && Math.max(...cy) - Math.min(...cy) < 2 && r.every((x, i) => i === 0 || x.left >= r[i - 1].right - 1) } },
      { id: 'centered', label: B('The text of every link is vertically centred in the bar', 'Har link ka text bar mein vertically center hai'), hint: B('align-items: center; and a min-height on the bar.', 'align-items: center; aur bar par min-height.'), test: (c) => { const bar = c.rect('.bar'); return !!bar && c.$$('.bar a').every((a) => { const t = textRect(c, a); return !!t && Math.abs(t.top + t.height / 2 - (bar.top + bar.height / 2)) <= 4 }) } },
      { id: 'logo-left', label: B('The logo is at the far left', 'Logo ekdum left mein hai'), hint: B('It starts at the bar\'s left padding edge.', 'Wo bar ke left padding edge se shuru hota hai.'), test: (c) => { const bar = c.rect('.bar'), logo = c.rect('.logo'); return !!bar && !!logo && near(logo.left, bar.left + px(c.cs('.bar', 'padding-left')), 1) } },
      { id: 'links-right', label: B('The other links are pushed to the far right', 'Baaki links ekdum right mein dhakel diye gaye hain'), hint: B('.logo { margin-right: auto; }', '.logo { margin-right: auto; }'), test: (c) => { const bar = c.rect('.bar'), last = c.$$('.bar a').at(-1)?.getBoundingClientRect(); return !!bar && !!last && near(last.right, bar.right - px(c.cs('.bar', 'padding-right')), 1) } },
      { id: 'gap', label: B('Exactly 16px between the three right-hand links', 'Teen right-wale links ke beech ekdum 16px'), hint: B('gap: 16px;', 'gap: 16px;'), test: (c) => { const r = c.$$('.bar a').slice(1).map((a) => a.getBoundingClientRect()); return r.length === 3 && near(r[1].left - r[0].right, 16, 1) && near(r[2].left - r[1].right, 16, 1) } },
      { id: 'wrap', label: B('At a 300px viewport the bar does not overflow sideways', '300px viewport par bar side mein overflow nahi karta'), hint: B('flex-wrap: wrap;', 'flex-wrap: wrap;'), test: (c) => c.at(300, () => { const bar = c.$('.bar') as HTMLElement; return !!bar && bar.scrollWidth <= bar.clientWidth + 1 }) },
    ],
  },
  quiz: [
    { q: B('Which property aligns flex items along the cross axis?', 'Kaun si property flex items ko cross axis par align karti hai?'), options: [B('justify-content', 'justify-content'), B('align-items', 'align-items'), B('flex-wrap', 'flex-wrap'), B('gap', 'gap')], answer: 1, why: B('justify-content works on the main axis, align-items on the cross axis.', 'justify-content main axis par, align-items cross axis par kaam karta hai.') },
    { q: B('What does flex-direction: column change?', 'flex-direction: column kya badalta hai?'), options: [B('It swaps the main and cross axes', 'Main aur cross axes badal deta hai'), B('It removes the gap', 'gap hata deta hai'), B('It disables wrapping', 'Wrapping band karta hai'), B('Nothing', 'Kuch nahi')], answer: 0, why: B('The main axis becomes vertical, so justify-content works vertically.', 'Main axis vertical ho jati hai, isliye justify-content vertical kaam karta hai.') },
    { q: B('How do you push one item to the far end of a flex row?', 'Flex row mein ek item ko ekdum end tak kaise dhakelte hain?'), options: [B('margin-left: auto on it', 'Us par margin-left: auto'), B('float: right', 'float: right'), B('position: fixed', 'position: fixed'), B('display: none', 'display: none')], answer: 0, why: B('Auto margins absorb the free space on that side.', 'Auto margins us taraf ki free space absorb kar lete hain.') },
    { q: B('Items overflow a narrow flex container. What is the usual fix?', 'Items patle flex container se overflow karte hain. Aam fix kya hai?'), options: [B('flex-wrap: wrap', 'flex-wrap: wrap'), B('overflow: scroll everywhere', 'Har jagah overflow: scroll'), B('Delete the items', 'Items hata do'), B('Use position: absolute', 'position: absolute use karo')], answer: 0, why: B('Wrapping lets items flow to a new line.', 'Wrapping se items nayi line par aa jate hain.') },
  ],
}

export const C8: CssLesson = {
  id: 'grid', level: 'Intermediate', minutes: 40, prerequisites: ['flexbox'], roadmapTopic: 'Flexbox & Grid',
  title: B('CSS Grid', 'CSS Grid'),
  summary: B('Two-dimensional layout: tracks, fr units, repeat(), gap, spanning items and responsive grids.', 'Do-dimensional layout: tracks, fr units, repeat(), gap, spanning items aur responsive grids.'),
  objectives: [
    B('Define columns and rows with grid-template-columns', 'grid-template-columns se columns aur rows define karo'),
    B('Use fr units, repeat() and minmax()', 'fr units, repeat() aur minmax() use karo'),
    B('Place and span items', 'Items ko place aur span karo'),
    B('Make a grid responsive', 'Grid ko responsive banao'),
  ],
  theory: {
    sections: [
      { title: B('Tracks and the fr unit', 'Tracks aur fr unit'),
        body: B('display: grid with grid-template-columns defines column tracks. 1fr means one share of the free space, so repeat(3, 1fr) makes three equal columns. Items fill the cells automatically in order; rows are created as needed. gap sets the space between tracks.', 'grid-template-columns ke saath display: grid column tracks define karta hai. 1fr matlab free space ka ek hissa, isliye repeat(3, 1fr) teen barabar columns banata hai. Items cells ko order mein apne aap bharte hain; rows zarurat ke hisaab se banti hain. gap tracks ke beech jagah deta hai.'),
        code: { lang: 'css', code: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}' } },
      { title: B('Placing and spanning', 'Place aur span karna'),
        body: B('grid-column: span 2 makes an item cover two columns; grid-column: 1 / 3 places it from line 1 to line 3. Lines are numbered from 1. Items can also be placed by name with grid-template-areas. If a spanned item needs more columns than exist, the browser creates implicit tracks.', 'grid-column: span 2 item ko do columns mein failata hai; grid-column: 1 / 3 use line 1 se line 3 tak rakhta hai. Lines 1 se ginti hoti hain. grid-template-areas se items ko naam se bhi rakh sakte hain. Span kiye item ko zyada columns chahiye jo hain nahi, to browser implicit tracks bana leta hai.') },
      { title: B('Responsive grids', 'Responsive grids'),
        body: B('repeat(auto-fit, minmax(160px, 1fr)) creates as many columns as fit, each at least 160px, with no media queries. Or change grid-template-columns inside a media query. Remember to reset spans on narrow screens, otherwise a span 2 item forces an extra column.', 'repeat(auto-fit, minmax(160px, 1fr)) jitne columns fit hon utne banata hai, har ek kam se kam 160px, bina media queries ke. Ya media query ke andar grid-template-columns badlo. Narrow screens par spans reset karna mat bhoolo, warna span 2 wala item extra column bana deta hai.'),
        code: { lang: 'css', code: '@media (max-width: 500px) {\n  .gallery { grid-template-columns: 1fr; }\n  .tile.wide { grid-column: auto; }\n}' } },
    ],
    terms: [
      { term: 'Track', en: 'A grid row or column.', hi: 'Grid ki row ya column.' },
      { term: 'fr', en: 'A fraction of the free space in the grid.', hi: 'Grid ki free space ka ek hissa.' },
      { term: 'Implicit track', en: 'A row or column the browser adds because items need it.', hi: 'Row ya column jo browser items ki zarurat se jodta hai.' },
      { term: 'Line', en: 'The numbered boundary between tracks.', hi: 'Tracks ke beech ki numbered seema.' },
    ],
    mistakes: [
      { problem: B('A spanned item creates a stray column on mobile', 'Mobile par spanned item extra column bana deta hai'), fix: B('Reset grid-column to auto in the narrow media query.', 'Narrow media query mein grid-column ko auto kar do.') },
      { problem: B('Using % widths and margins for columns', 'Columns ke liye % widths aur margins'), fix: B('Use fr, repeat() and gap instead.', 'Iski jagah fr, repeat() aur gap use karo.') },
      { problem: B('Using grid for a simple one-direction list', 'Simple ek-disha ki list ke liye grid'), fix: B('Flexbox is lighter for one dimension.', 'Ek dimension ke liye flexbox halka hai.') },
    ],
    practices: [B('Use gap, fr and minmax for flexible grids.', 'Flexible grids ke liye gap, fr aur minmax use karo.'), B('Combine grid for page layout with flex for components.', 'Page layout ke liye grid aur components ke liye flex milao.')],
    notes: [{ label: 'Performance', text: B('Grid layout is efficient; avoid huge numbers of nested grids on one page.', 'Grid layout efficient hai; ek page par bahut zyada nested grids se bacho.') }],
  },
  visual: {
    kind: 'grid', demoHtml: '<div class="g"><div class="c wide">1</div><div class="c">2</div><div class="c">3</div><div class="c">4</div><div class="c">5</div><div class="c">6</div></div>', demoCss: '',
    caption: B('Change tracks, gap and spans. Dashed lines are drawn from the browser\'s real resolved track sizes, and notes explain what the numbers mean.', 'Tracks, gap aur spans badlo. Dashed lines browser ke asli resolved track sizes se bani hain, aur notes batate hain numbers ka matlab kya hai.'),
  },
  showMe: {
    steps: [
      { title: B('Three equal columns', 'Teen barabar columns'), doIt: B('repeat(3, 1fr) shares the width equally.', 'repeat(3, 1fr) width barabar baanta hai.'), html: '<div class="g"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div></div>', css: '.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n.g div { background: #bfdbfe; padding: 16px; }', expected: B('Three columns; the fourth item starts a second row.', 'Teen columns; chautha item doosri row shuru karta hai.') },
      { title: B('Span two columns', 'Do columns span karo'), doIt: B('The first item covers two tracks.', 'Pehla item do tracks cover karta hai.'), html: '<div class="g"><div class="w">1</div><div>2</div><div>3</div><div>4</div></div>', css: '.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n.g div { background: #bbf7d0; padding: 16px; }\n.w { grid-column: span 2; background: #86efac !important; }', expected: B('Item 1 is twice as wide as item 3.', 'Item 1, item 3 se doguna chauda hai.') },
      { title: B('A grid with no media queries', 'Bina media queries ke grid'), doIt: B('auto-fit and minmax add or remove columns as the width changes.', 'auto-fit aur minmax width ke saath columns badhate ghatate hain.'), html: '<div class="g"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div><div>6</div></div>', css: '.g { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }\n.g div { background: #fde68a; padding: 16px; }', expected: B('Resize the preview: the number of columns changes by itself.', 'Preview resize karo: columns ki sankhya apne aap badalti hai.') },
    ],
    troubleshooting: [
      { problem: B('My grid has an unexpected extra column', 'Mere grid mein ek anapekshit extra column hai'), fix: B('An item spans more columns than exist. Reset the span or add tracks.', 'Koi item maujood columns se zyada span kar raha hai. Span reset karo ya tracks badhao.') },
      { problem: B('Columns are not equal', 'Columns barabar nahi hain'), fix: B('Long content stretches a 1fr track. Use minmax(0, 1fr).', 'Lamba content 1fr track ko kheench deta hai. minmax(0, 1fr) use karo.') },
    ],
  },
  practice: {
    task: B('Build the gallery: .gallery is a grid with three equal columns and a 12px gap (rows and columns); the .wide tile spans exactly two columns; and on a viewport of 500px or less (test at 400px) the grid has a single column and .wide no longer creates an extra column.', 'Gallery banao: .gallery teen barabar columns aur 12px gap (rows aur columns) wala grid ho; .wide tile ekdum do columns span kare; aur 500px ya kam viewport par (400px par test) grid mein ek hi column ho aur .wide extra column na banaye.'),
    starterHtml: '<div class="gallery">\n  <div class="tile wide">1</div>\n  <div class="tile">2</div>\n  <div class="tile">3</div>\n  <div class="tile">4</div>\n  <div class="tile">5</div>\n  <div class="tile">6</div>\n</div>',
    starterCss: '.tile { background: #bfdbfe; padding: 20px; }\n',
    solutionHtml: '<div class="gallery">\n  <div class="tile wide">1</div>\n  <div class="tile">2</div>\n  <div class="tile">3</div>\n  <div class="tile">4</div>\n  <div class="tile">5</div>\n  <div class="tile">6</div>\n</div>',
    solutionCss: '.gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\n.tile { background: #bfdbfe; padding: 20px; }\n.tile.wide { grid-column: span 2; }\n@media (max-width: 500px) {\n  .gallery { grid-template-columns: 1fr; }\n  .tile.wide { grid-column: auto; }\n}',
    checks: [
      { id: 'grid', label: B('.gallery is a grid container', '.gallery grid container hai'), hint: B('display: grid;', 'display: grid;'), test: (c) => c.cs('.gallery', 'display') === 'grid' },
      { id: 'columns', label: B('Three equal columns', 'Teen barabar columns'), hint: B('grid-template-columns: repeat(3, 1fr);', 'grid-template-columns: repeat(3, 1fr);'), test: (c) => { const t = tracks(c.cs('.gallery', 'grid-template-columns')); return t.length === 3 && Math.max(...t) - Math.min(...t) < 1 } },
      { id: 'gap', label: B('A 12px gap between rows and columns', 'Rows aur columns ke beech 12px gap'), hint: B('gap: 12px;', 'gap: 12px;'), test: (c) => px(c.cs('.gallery', 'column-gap')) === 12 && px(c.cs('.gallery', 'row-gap')) === 12 },
      { id: 'span', label: B('The .wide tile spans exactly two columns', '.wide tile ekdum do columns span karta hai'), hint: B('.tile.wide { grid-column: span 2; }', '.tile.wide { grid-column: span 2; }'), test: (c) => { const t = tracks(c.cs('.gallery', 'grid-template-columns')); const w = c.rect('.tile.wide'); return t.length === 3 && !!w && near(w.width, t[0] + t[1] + 12, 1) } },
      { id: 'narrow', label: B('At 400px: a single column and no stray extra column', '400px par: ek hi column aur koi extra column nahi'), hint: B('@media (max-width: 500px) { grid-template-columns: 1fr; .wide { grid-column: auto; } }', '@media (max-width: 500px) { grid-template-columns: 1fr; .wide { grid-column: auto; } }'), test: (c) => c.at(400, () => { const t = tracks(c.cs('.gallery', 'grid-template-columns')); const g = c.rect('.gallery'); return t.length === 1 && !!g && c.$$('.tile').every((e) => e.getBoundingClientRect().right <= g.right + 1) }) },
    ],
  },
  quiz: [
    { q: B('What does repeat(3, 1fr) create?', 'repeat(3, 1fr) kya banata hai?'), options: [B('Three equal flexible columns', 'Teen barabar flexible columns'), B('Three 1px columns', 'Teen 1px columns'), B('One column three times tall', 'Ek column teen guna ooncha'), B('Three rows', 'Teen rows')], answer: 0, why: B('fr shares the free space; three 1fr tracks are equal.', 'fr free space baanta hai; teen 1fr tracks barabar hote hain.') },
    { q: B('What does grid-column: span 2 do?', 'grid-column: span 2 kya karta hai?'), options: [B('The item covers two column tracks', 'Item do column tracks cover karta hai'), B('Doubles the gap', 'gap doguna karta hai'), B('Adds two rows', 'Do rows jodta hai'), B('Hides the item', 'Item chhupata hai')], answer: 0, why: B('The item starts where it fits and extends over two tracks.', 'Item jahan fit ho wahan shuru hokar do tracks tak failta hai.') },
    { q: B('On mobile a span 2 item makes an extra column in a 1-column grid. Why?', '1-column grid mein span 2 item extra column kyon banata hai?'), options: [B('It needs two tracks, so the browser adds an implicit one', 'Use do tracks chahiye, isliye browser implicit track jodta hai'), B('Grid is broken', 'Grid toota hai'), B('fr is invalid', 'fr galat hai'), B('Gap is too big', 'gap bahut bada hai')], answer: 0, why: B('Reset the span in the mobile media query.', 'Mobile media query mein span reset karo.') },
    { q: B('Which is better for a two-dimensional page layout?', 'Do-dimensional page layout ke liye kaun behtar hai?'), options: [B('Grid', 'Grid'), B('Floats', 'Floats'), B('Tables', 'Tables'), B('<br> tags', '<br> tags')], answer: 0, why: B('Grid controls rows and columns together.', 'Grid rows aur columns ko saath control karta hai.') },
  ],
}

export const C9: CssLesson = {
  id: 'responsive', level: 'Intermediate', minutes: 35, prerequisites: ['grid'], roadmapTopic: 'Responsive Design',
  title: B('Responsive Design and Media Queries', 'Responsive Design aur Media Queries'),
  summary: B('Make one page work from a 320px phone to a wide desktop: the viewport meta tag, fluid images, mobile-first CSS and breakpoints.', 'Ek page ko 320px phone se wide desktop tak chalao: viewport meta tag, fluid images, mobile-first CSS aur breakpoints.'),
  objectives: [
    B('Explain the viewport meta tag', 'viewport meta tag samjhao'),
    B('Make images and layouts fluid', 'Images aur layouts ko fluid banao'),
    B('Write mobile-first media queries', 'Mobile-first media queries likho'),
    B('Test at several viewport widths', 'Kai viewport widths par test karo'),
  ],
  theory: {
    sections: [
      { title: B('The viewport and fluid content', 'Viewport aur fluid content'),
        body: B('Without <meta name="viewport" content="width=device-width, initial-scale=1"> phones render a zoomed-out desktop layout. Make content fluid: img { max-width: 100%; height: auto } stops images overflowing, and widths in %, fr or rem adapt better than fixed px.', '<meta name="viewport" content="width=device-width, initial-scale=1"> ke bina phones zoomed-out desktop layout dikhate hain. Content ko fluid banao: img { max-width: 100%; height: auto } images ko overflow se rokta hai, aur %, fr ya rem mein widths fixed px se behtar adapt hoti hain.'),
        code: { lang: 'css', code: 'img { max-width: 100%; height: auto; }' } },
      { title: B('Mobile-first media queries', 'Mobile-first media queries'),
        body: B('Write the small-screen styles first with no query, then add min-width queries that enhance the layout as space grows. This usually needs less CSS and fewer overrides than starting with desktop and undoing it. Breakpoints should follow where your content breaks, not specific devices.', 'Pehle chhoti screen ki styles bina query ke likho, phir min-width queries jodo jo jagah badhne par layout behtar karti hain. Ye aksar desktop se shuru karke undo karne se kam CSS aur kam overrides leta hai. Breakpoints wahan hone chahiye jahan content tootta hai, specific devices par nahi.'),
        code: { lang: 'css', code: '.cards { display: grid; gap: 12px; }\n@media (min-width: 700px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}' } },
      { title: B('Testing responsive pages', 'Responsive pages test karna'),
        body: B('Resize the viewport, test at 320px (smallest common) and wide screens, and look for horizontal scrolling, which usually means something has a fixed width larger than the screen. The viewport slider in this lab resizes a real iframe, so media queries respond exactly like a real browser window.', 'Viewport resize karo, 320px (sabse chhota common) aur wide screens par test karo, aur horizontal scrolling dhundo, jiska matlab aksar kisi ki fixed width screen se badi hai. Is lab ka viewport slider asli iframe resize karta hai, isliye media queries bilkul asli browser window jaise react karti hain.') },
    ],
    terms: [
      { term: 'Viewport', en: 'The visible area of the page in the browser.', hi: 'Browser mein page ka dikhne wala hissa.' },
      { term: 'Breakpoint', en: 'A width where the layout changes.', hi: 'Wo width jahan layout badalta hai.' },
      { term: 'Mobile-first', en: 'Base styles for small screens, enhanced with min-width queries.', hi: 'Chhoti screens ki base styles, min-width queries se behtar.' },
      { term: 'Fluid', en: 'Sized in relative units so it stretches with the space.', hi: 'Relative units mein size jo jagah ke saath failta hai.' },
    ],
    mistakes: [
      { problem: B('Fixed pixel widths on containers', 'Containers par fixed pixel widths'), fix: B('Use max-width and percentages.', 'max-width aur percentages use karo.') },
      { problem: B('Hiding content on mobile instead of adapting it', 'Content adapt karne ki jagah mobile par chhupana'), fix: B('Reflow it; do not remove important content.', 'Use reflow karo; zaruri content mat hatao.') },
      { problem: B('Breakpoints tied to device names', 'Device names se bandhe breakpoints'), fix: B('Choose them from your own content.', 'Apne content se chuno.') },
    ],
    practices: [B('Start mobile-first and add min-width breakpoints.', 'Mobile-first shuru karo aur min-width breakpoints jodo.'), B('Test with real devices as well as a resized window.', 'Resize ki hui window ke saath asli devices par bhi test karo.')],
    notes: [{ label: 'Accessibility', text: B('Do not disable zoom (user-scalable=no). Users who need larger text rely on it.', 'Zoom band mat karo (user-scalable=no). Bade text chahne wale users isi par nirbhar hain.') }],
  },
  visual: {
    kind: 'responsive', demoHtml: '<header class="top"><h1>Shop</h1></header>\n<section class="cards"><article class="card">One</article><article class="card">Two</article><article class="card">Three</article></section>', demoCss: '.top { background: #1e293b; color: #fff; padding: 12px; }\n.cards { display: grid; gap: 10px; padding: 10px; }\n.card { background: #bae6fd; padding: 20px; }\n@media (min-width: 600px) { .cards { grid-template-columns: repeat(2, 1fr); } }\n@media (min-width: 900px) { .cards { grid-template-columns: repeat(3, 1fr); } .top { font-size: 1.5rem; } }',
    caption: B('Drag the viewport width. The iframe really resizes, so the media queries from the stylesheet switch on and off. The active ones are listed from the browser itself.', 'Viewport width drag karo. Iframe asli mein resize hota hai, isliye stylesheet ki media queries on off hoti hain. Active wali queries browser se hi list hoti hain.'),
  },
  showMe: {
    steps: [
      { title: B('A fluid image', 'Fluid image'), doIt: B('Without max-width the 800px image would overflow a small viewport.', 'max-width ke bina 800px image chhote viewport par overflow karti.'), html: `<img src="${BANNER}" alt="Banner" width="800" height="200">`, css: 'img { max-width: 100%; height: auto; }', expected: B('The image shrinks to the available width.', 'Image available width tak chhoti ho jati hai.') },
      { title: B('Mobile-first columns', 'Mobile-first columns'), doIt: B('One column by default, three from 700px.', 'Default mein ek column, 700px se teen.'), html: '<div class="cards"><div>One</div><div>Two</div><div>Three</div></div>', css: '.cards { display: grid; gap: 10px; }\n.cards div { background: #bbf7d0; padding: 16px; }\n@media (min-width: 700px) { .cards { grid-template-columns: repeat(3, 1fr); } }', expected: B('Use the viewport slider: below 700px the boxes stack, above it they sit in a row.', 'Viewport slider use karo: 700px se neeche boxes stack hote hain, upar row mein aate hain.') },
      { title: B('Spot horizontal overflow', 'Horizontal overflow pakdo'), doIt: B('A fixed 900px box forces sideways scrolling on a phone.', 'Fixed 900px ka box phone par side mein scroll karata hai.'), html: '<div class="wide">Fixed 900px</div>', css: '.wide { width: 900px; background: #fecaca; padding: 12px; }', expected: B('Narrow the viewport: a horizontal scrollbar appears. Fix it with max-width: 100%.', 'Viewport patla karo: horizontal scrollbar aata hai. max-width: 100% se theek karo.') },
    ],
    troubleshooting: [
      { problem: B('My media query never fires', 'Meri media query kabhi nahi chalti'), fix: B('Check the condition, the units and that it comes after the base rule it overrides.', 'Condition, units dekho aur ye ki wo us base rule ke baad aati hai jise override karti hai.') },
      { problem: B('The page is zoomed out on phones', 'Phones par page zoomed out hai'), fix: B('Add the viewport meta tag.', 'viewport meta tag jodo.') },
    ],
  },
  practice: {
    task: B('Make the page responsive, mobile-first: the hero image never overflows (test at 320px); at 400px the three .card elements are stacked in one full-width column; at 900px they sit in one row; there is no horizontal scrolling at 320px or 1000px; and the layout change must be written as a mobile-first min-width media query.', 'Page ko responsive banao, mobile-first: hero image kabhi overflow na kare (320px par test); 400px par teeno .card ek full-width column mein stacked hon; 900px par ek row mein hon; 320px ya 1000px par horizontal scrolling na ho; aur layout badalna mobile-first min-width media query se likha ho.'),
    starterHtml: `<header class="top"><h1>Shop</h1></header>\n<img class="hero" src="${BANNER}" alt="Banner" width="800" height="200">\n<section class="cards">\n  <article class="card">One</article>\n  <article class="card">Two</article>\n  <article class="card">Three</article>\n</section>`,
    starterCss: '.card { background: #e0f2fe; padding: 16px; }\n',
    solutionHtml: `<header class="top"><h1>Shop</h1></header>\n<img class="hero" src="${BANNER}" alt="Banner" width="800" height="200">\n<section class="cards">\n  <article class="card">One</article>\n  <article class="card">Two</article>\n  <article class="card">Three</article>\n</section>`,
    solutionCss: 'img { max-width: 100%; height: auto; }\n.cards { display: grid; gap: 12px; }\n.card { background: #e0f2fe; padding: 16px; }\n@media (min-width: 700px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}',
    checks: [
      { id: 'fluid-img', label: B('At 320px the hero image fits inside the viewport', '320px par hero image viewport ke andar fit hoti hai'), hint: B('img { max-width: 100%; height: auto; }', 'img { max-width: 100%; height: auto; }'), test: (c) => c.at(320, () => { const r = c.rect('.hero'); return !!r && r.right <= 320 + 0.5 }) },
      { id: 'no-scroll', label: B('No horizontal scrolling at 320px or 1000px', '320px ya 1000px par horizontal scrolling nahi'), hint: B('Nothing may be wider than the viewport.', 'Kuch bhi viewport se chauda nahi hona chahiye.'), test: (c) => [320, 1000].every((w) => c.at(w, () => c.doc.documentElement.scrollWidth <= w + 1)) },
      { id: 'mobile-stack', label: B('At 400px the cards are stacked, each filling the width', '400px par cards stacked hain aur har ek poori width leta hai'), hint: B('One column by default.', 'Default mein ek column.'), test: (c) => c.at(400, () => { const r = c.$$('.card').map((e) => e.getBoundingClientRect()); const box = c.rect('.cards'); return r.length === 3 && !!box && r.every((x, i) => (i === 0 || x.top >= r[i - 1].bottom - 1) && near(x.left, r[0].left, 1) && x.width >= box.width * 0.9) }) },
      { id: 'desktop-row', label: B('At 900px the three cards are in one row', '900px par teeno cards ek row mein hain'), hint: B('@media (min-width: 700px) { grid-template-columns: repeat(3, 1fr); }', '@media (min-width: 700px) { grid-template-columns: repeat(3, 1fr); }'), test: (c) => c.at(900, () => { const r = c.$$('.card').map((e) => e.getBoundingClientRect()); return r.length === 3 && r.every((x, i) => near(x.top, r[0].top, 1) && (i === 0 || x.left > r[i - 1].left)) }) },
      { id: 'mobile-first', label: B('The layout change uses a min-width media query', 'Layout badlav min-width media query use karta hai'), hint: B('Use @media (min-width: …), not max-width.', '@media (min-width: …) use karo, max-width nahi.'), test: (c) => c.rules().some((r) => 'media' in r && /min-width/.test((r as CSSMediaRule).media.mediaText)) },
    ],
  },
  quiz: [
    { q: B('What does mobile-first mean?', 'Mobile-first ka matlab kya hai?'), options: [B('Base styles for small screens, enhanced with min-width queries', 'Chhoti screens ki base styles, min-width queries se behtar'), B('Only support phones', 'Sirf phones support karo'), B('Hide desktop content', 'Desktop content chhupao'), B('Use max-width only', 'Sirf max-width use karo')], answer: 0, why: B('You add complexity as space grows.', 'Jagah badhne par complexity jodte hain.') },
    { q: B('Which rule stops images overflowing their container?', 'Kaun sa rule images ko container se overflow hone se rokta hai?'), options: [B('img { max-width: 100%; height: auto; }', 'img { max-width: 100%; height: auto; }'), B('img { width: 1000px; }', 'img { width: 1000px; }'), B('img { float: left; }', 'img { float: left; }'), B('img { display: none; }', 'img { display: none; }')], answer: 0, why: B('The image can shrink but never exceeds its container.', 'Image chhoti ho sakti hai par container se badi nahi hoti.') },
    { q: B('Why choose breakpoints from your content?', 'Breakpoints apne content se kyon chunte hain?'), options: [B('Devices change constantly; content breaks are what matter', 'Devices badalte rehte hain; content ka tootna important hai'), B('It is a browser rule', 'Ye browser ka rule hai'), B('It is faster', 'Ye tez hai'), B('It is required by HTML', 'HTML ko zaruri hai')], answer: 0, why: B('A layout should change where it stops looking good.', 'Layout wahan badalna chahiye jahan wo achha dikhna band karta hai.') },
    { q: B('What does the viewport meta tag do on phones?', 'Phones par viewport meta tag kya karta hai?'), options: [B('Makes the page use the device width instead of a zoomed-out desktop width', 'Page ko zoomed-out desktop width ki jagah device width use karwata hai'), B('Speeds up loading', 'Loading tez karta hai'), B('Blocks zoom', 'Zoom rokta hai'), B('Adds a menu', 'Menu jodta hai')], answer: 0, why: B('Without it phones lay the page out at about 980px wide.', 'Iske bina phones page ko lagbhag 980px chauda layout karte hain.') },
  ],
}

export const F3: Record<string, CssFixture> = {
  flexbox: {
    alternatives: [
      { name: 'margin-based gap, auto margin on second link', apply: setCss('.bar { display: flex; flex-wrap: wrap; align-items: center; min-height: 80px; background: #0f172a; padding: 16px; }\n.bar a { color: #fff; text-decoration: none; white-space: nowrap; }\n.bar a + a { margin-left: 16px; }\n.logo { font-size: 24px; font-weight: 700; }\n.bar a:nth-child(2) { margin-left: auto; }') },
      { name: 'inline-flex, rem gap and row-gap', apply: setCss('.bar { display: flex; flex-flow: row wrap; align-items: center; gap: 8px 1rem; height: 90px; background: #0f172a; padding: 16px; box-sizing: border-box; }\n.bar a { color: #fff; text-decoration: none; white-space: nowrap; }\n.logo { font-size: 24px; font-weight: 700; margin-right: auto; }') },
    ],
    mutations: [
      { name: 'not flex', apply: cssRep('display: flex; ', ''), breaks: ['flex'] },
      { name: 'no auto margin', apply: cssRep(' margin-right: auto;', ''), breaks: ['links-right'] },
      { name: 'no vertical centring', apply: cssRep(' align-items: center;', ''), breaks: ['centered'] },
      { name: 'no gap', apply: cssRep('gap: 16px;', 'gap: 0;'), breaks: ['gap'] },
      { name: 'gap 24px', apply: cssRep('gap: 16px;', 'gap: 24px;'), breaks: ['gap'] },
      { name: 'no wrapping', apply: cssRep(' flex-wrap: wrap;', ''), breaks: ['wrap'] },
      { name: 'logo reordered after the first link', apply: addCss('.logo { order: 1; }'), breaks: ['logo-left'] },
      { name: 'column direction', apply: addCss('.bar { flex-direction: column; align-items: flex-start; }'), breaks: ['row', 'links-right'] },
    ],
  },
  grid: {
    alternatives: [
      { name: 'explicit lines, 1fr 1fr 1fr', apply: setCss('.gallery { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px 12px; }\n.tile { background: #bfdbfe; padding: 20px; }\n.tile.wide { grid-column: 1 / span 2; }\n@media (max-width: 480px) {\n  .gallery { grid-template-columns: 1fr; }\n  .tile.wide { grid-column: 1; }\n}') },
      { name: 'minmax(0, 1fr) and row/column gap', apply: setCss('.gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 12px; row-gap: 12px; }\n.tile { background: #c7d2fe; padding: 20px; }\n.tile.wide { grid-column: span 2; }\n@media (max-width: 500px) { .gallery { grid-template-columns: minmax(0, 1fr); } .tile.wide { grid-column: auto; } }') },
    ],
    mutations: [
      { name: 'two columns', apply: cssRep('repeat(3, 1fr)', 'repeat(2, 1fr)'), breaks: ['columns', 'span'] },
      { name: 'unequal columns', apply: cssRep('repeat(3, 1fr)', '1fr 2fr 1fr'), breaks: ['columns'] },
      { name: 'no gap', apply: cssRep('gap: 12px;', 'gap: 0;'), breaks: ['gap'] },
      { name: 'only column gap', apply: cssRep('gap: 12px;', 'column-gap: 12px;'), breaks: ['gap'] },
      { name: 'wide does not span', apply: cssRep('grid-column: span 2;', 'grid-column: auto;'), breaks: ['span'] },
      { name: 'no mobile query', apply: cssRep(/@media[\s\S]*$/, ''), breaks: ['narrow'] },
      { name: 'mobile query forgets to reset the span', apply: cssRep('  .tile.wide { grid-column: auto; }\n', ''), breaks: ['narrow'] },
      { name: 'not a grid', apply: cssRep('display: grid; ', ''), breaks: ['grid', 'columns'] },
    ],
  },
  responsive: {
    alternatives: [
      { name: 'flex version with em breakpoint', apply: setCss('.hero { max-width: 100%; height: auto; }\n.cards { display: flex; flex-direction: column; gap: 12px; }\n.card { background: #e0f2fe; padding: 16px; }\n@media (min-width: 45em) { .cards { flex-direction: row; } .card { flex: 1; } }') },
      { name: 'auto-fit grid plus min-width query', apply: setCss('img { max-width: 100%; height: auto; display: block; }\n.cards { display: grid; gap: 8px; }\n.card { background: #fef3c7; padding: 16px; }\n@media (min-width: 600px) { .cards { grid-template-columns: repeat(3, minmax(0, 1fr)); } }') },
    ],
    mutations: [
      { name: 'image not fluid', apply: cssRep('img { max-width: 100%; height: auto; }\n', ''), breaks: ['fluid-img', 'no-scroll'] },
      { name: 'no breakpoint', apply: cssRep(/@media[\s\S]*$/, ''), breaks: ['desktop-row', 'mobile-first'] },
      { name: 'desktop-first max-width query', apply: setCss('img { max-width: 100%; height: auto; }\n.cards { display: grid; gap: 12px; grid-template-columns: repeat(3, 1fr); }\n.card { background: #e0f2fe; padding: 16px; }\n@media (max-width: 699px) { .cards { grid-template-columns: 1fr; } }'), breaks: ['mobile-first'] },
      { name: 'always three columns', apply: setCss('img { max-width: 100%; height: auto; }\n.cards { display: grid; gap: 12px; grid-template-columns: repeat(3, 1fr); }\n.card { background: #e0f2fe; padding: 16px; }\n@media (min-width: 700px) { .cards { gap: 20px; } }'), breaks: ['mobile-stack'] },
      { name: 'fixed width card row', apply: addCss('.cards { min-width: 1100px; }'), breaks: ['no-scroll'] },
      { name: 'breakpoint too high for 900px', apply: cssRep('min-width: 700px', 'min-width: 1200px'), breaks: ['desktop-row'] },
    ],
  },
}
void textRect
