import { B } from '../../html/helpers'
import type { CssLesson } from '../types'
import { near, num, parseRgb, sameColor } from '../cssRun'

const alpha = (v: string) => parseRgb(v)?.[3] ?? 0
const isWhite = (v: string) => { const c = parseRgb(v); return !!c && c[0] > 250 && c[1] > 250 && c[2] > 250 }

export const C1: CssLesson = {
  id: 'css-basics', level: 'Beginner', minutes: 20, prerequisites: [],
  title: B('Introduction to CSS and Syntax', 'CSS ka Introduction aur Syntax'),
  summary: B('What CSS does, how a rule is written, three ways to add CSS, and how the browser turns rules into a styled page.', 'CSS kya karta hai, rule kaise likhte hain, CSS jodne ke teen tarike, aur browser rules ko styled page mein kaise badalta hai.'),
  objectives: [
    B('Explain what CSS is and how it relates to HTML', 'Batao CSS kya hai aur HTML se kaise juda hai'),
    B('Write a rule with a selector, properties and values', 'Selector, properties aur values wala rule likho'),
    B('Add CSS with an external file, a style element and inline style', 'External file, style element aur inline style se CSS jodo'),
    B('Describe how the browser applies styles', 'Batao browser styles kaise lagata hai'),
  ],
  theory: {
    sections: [
      { title: B('What CSS does', 'CSS kya karta hai'),
        body: B('CSS (Cascading Style Sheets) describes how HTML elements look: colours, spacing, fonts and layout. HTML says what the content is; CSS says how it is presented. Keeping them separate lets one stylesheet restyle a whole site.', 'CSS (Cascading Style Sheets) batata hai HTML elements kaise dikhenge: colours, spacing, fonts aur layout. HTML batata hai content kya hai; CSS batata hai wo kaise dikhega. Dono alag rakhne se ek stylesheet poori site ka look badal sakti hai.') },
      { title: B('Anatomy of a rule', 'Rule ki anatomy'),
        body: B('A rule has a selector (which elements), then a block of declarations. Each declaration is a property, a colon, a value and a semicolon. A missing semicolon or colon makes the browser skip that declaration.', 'Rule mein selector (kaun se elements) aur declarations ka block hota hai. Har declaration property, colon, value aur semicolon se bana hota hai. Semicolon ya colon chhoot jaye to browser wo declaration chhod deta hai.'),
        code: { lang: 'css', code: 'h1 {\n  color: navy;        /* property: value; */\n  font-size: 2rem;\n}' } },
      { title: B('Three ways to add CSS', 'CSS jodne ke teen tarike'),
        body: B('Prefer an external stylesheet: <link rel="stylesheet" href="styles.css">. A style element is fine for small pages and demos. The style attribute (inline) styles a single element and has very high priority, so use it sparingly.', 'External stylesheet behtar hai: <link rel="stylesheet" href="styles.css">. Chhote pages aur demos ke liye style element theek hai. style attribute (inline) ek hi element ko style karta hai aur uski priority bahut zyada hoti hai, isliye kam use karo.'),
        code: { lang: 'html', code: '<link rel="stylesheet" href="styles.css">\n<style> p { color: teal; } </style>\n<p style="color: crimson">Inline</p>' } },
      { title: B('How the browser applies CSS', 'Browser CSS kaise lagata hai'),
        body: B('The browser parses CSS into a CSSOM, matches each rule to elements, resolves conflicts (the cascade), computes final values, then lays out and paints. The computed values are what DevTools shows in the Computed panel.', 'Browser CSS ko parse karke CSSOM banata hai, har rule ko elements se match karta hai, conflicts suljhata hai (cascade), final values nikalta hai, phir layout aur paint karta hai. DevTools ke Computed panel mein yahi computed values dikhti hain.') },
    ],
    terms: [
      { term: 'Selector', en: 'The part of a rule that picks which elements it applies to.', hi: 'Rule ka wo hissa jo batata hai ye kin elements par lagega.' },
      { term: 'Declaration', en: 'One property: value pair.', hi: 'Ek property: value jodi.' },
      { term: 'CSSOM', en: 'The browser\'s object model of your stylesheets.', hi: 'Aapki stylesheets ka browser ka object model.' },
      { term: 'Computed value', en: 'The final value the browser uses for a property on an element.', hi: 'Element ki property ke liye browser ki final value.' },
    ],
    mistakes: [
      { problem: B('Missing semicolon between declarations', 'Declarations ke beech semicolon bhool jana'), fix: B('End every declaration with a semicolon.', 'Har declaration ko semicolon se band karo.') },
      { problem: B('Misspelled property or value', 'Property ya value ki spelling galat'), fix: B('The browser ignores unknown declarations silently. Check spelling in DevTools.', 'Browser unknown declarations ko chupchap ignore karta hai. DevTools mein spelling check karo.') },
      { problem: B('Styling everything with inline style', 'Sab kuch inline style se karna'), fix: B('Use classes in a stylesheet so styles are reusable and overridable.', 'Stylesheet mein classes use karo taaki styles reuse aur override ho sakein.') },
    ],
    practices: [
      B('Keep CSS in an external stylesheet and reuse classes.', 'CSS ko external stylesheet mein rakho aur classes reuse karo.'),
      B('Use rem or relative units for text so users can scale it.', 'Text ke liye rem ya relative units use karo taaki users scale kar sakein.'),
    ],
    notes: [
      { label: 'Performance', text: B('Large render-blocking stylesheets delay first paint. Ship only the CSS a page needs.', 'Bade render-blocking stylesheets first paint ko der se laate hain. Page ko sirf zaruri CSS do.') },
      { label: 'Accessibility', text: B('Never remove the focus outline without a visible replacement.', 'Focus outline ko bina visible replacement ke mat hatao.') },
    ],
  },
  visual: {
    kind: 'process', demoHtml: '<h1>Hello CSS</h1>\n<p class="lead">Styled by a rule.</p>', demoCss: 'h1 { color: navy; }\n.lead { color: teal; font-size: 1.25rem; }',
    caption: B('Follow one rule from your stylesheet to pixels, then click an element to inspect its computed values.', 'Ek rule ko stylesheet se pixels tak follow karo, phir element par click karke computed values dekho.'),
    inspect: ['color', 'font-size', 'font-family', 'display'],
    scene: {
      id: 'css-pipeline', title: 'From CSS text to pixels', mode: 'oneway', caption: B('How a browser applies a stylesheet.', 'Browser stylesheet kaise lagata hai.'),
      nodes: [
        { id: 'parse', title: 'Parse CSS', color: '#60a5fa', purpose: B('CSS text becomes rules in the CSSOM.', 'CSS text CSSOM ke rules banta hai.'), working: B('The parser reads selectors and declarations. Invalid declarations are dropped; the rest of the rule still works.', 'Parser selectors aur declarations padhta hai. Galat declarations hat jati hain; baaki rule chalta rehta hai.'), fails: B('A typo in a property name is silently ignored: the style simply does not apply.', 'Property ke naam mein typo chupchap ignore ho jata hai: style lagti hi nahi.'), code: 'h1 { colour: navy; }  /* unknown property */', lang: 'css' },
        { id: 'match', title: 'Match selectors', color: '#a78bfa', purpose: B('Each rule is matched to DOM elements.', 'Har rule DOM elements se match hota hai.'), working: B('For every element the browser collects all rules whose selector matches it. The DOM and CSSOM meet here.', 'Har element ke liye browser wo saare rules jodta hai jinka selector match kare. Yahin DOM aur CSSOM milte hain.'), fails: B('A selector that matches nothing does nothing, with no error.', 'Jo selector kisi se match nahi karta wo kuch nahi karta, koi error nahi aata.'), code: 'document.querySelectorAll("h1")', lang: 'javascript' },
        { id: 'cascade', title: 'Cascade', color: '#34d399', purpose: B('Conflicts are resolved to one winner per property.', 'Conflicts suljhakar har property ka ek winner banta hai.'), working: B('Importance, specificity and source order decide which declaration wins. Inherited values fill in what no rule set.', 'Importance, specificity aur source order tay karte hain kaun si declaration jeetegi. Inherited values wo bharti hain jo kisi rule ne set nahi kiya.'), fails: B('A rule you expected to apply loses to a more specific one.', 'Jo rule aap chahte the wo zyada specific rule se haar jata hai.'), code: '#a .b { color: red }  /* beats .b { color: blue } */', lang: 'css' },
        { id: 'compute', title: 'Computed values', color: '#f59e0b', purpose: B('Relative values become absolute.', 'Relative values absolute banti hain.'), working: B('em, rem, % and keywords are resolved, for example 2rem becomes 32px.', 'em, rem, % aur keywords resolve hote hain, jaise 2rem se 32px.'), fails: B('Unexpected sizes usually come from a different parent font-size than you assumed.', 'Unexpected sizes aksar parent ke alag font-size se aati hain.'), code: 'getComputedStyle(h1).fontSize // "32px"', lang: 'javascript' },
        { id: 'layout', title: 'Layout', color: '#fb7185', purpose: B('Each box gets a size and position.', 'Har box ko size aur position milti hai.'), working: B('The box model, display type and positioning decide where boxes go.', 'Box model, display type aur positioning tay karte hain boxes kahan jayenge.'), fails: B('Overlapping or overflowing boxes come from sizes and positioning rules interacting.', 'Overlap ya overflow sizes aur positioning rules ke takrane se aata hai.'), code: 'el.getBoundingClientRect()', lang: 'javascript' },
        { id: 'paint', title: 'Paint', color: '#facc15', purpose: B('Boxes are drawn as pixels.', 'Boxes pixels ki tarah draw hote hain.'), working: B('Backgrounds, borders and text are painted; transforms and opacity may be composited on the GPU.', 'Backgrounds, borders aur text paint hote hain; transforms aur opacity GPU par composite ho sakte hain.'), fails: B('Heavy shadows and filters can make painting slow.', 'Bhaari shadows aur filters painting slow kar sakte hain.'), code: 'box-shadow: 0 10px 40px #0004;', lang: 'css' },
      ],
    },
  },
  showMe: {
    steps: [
      { title: B('Write your first rule', 'Pehla rule likho'), doIt: B('Select the h1 and change its colour.', 'h1 chuno aur uska colour badlo.'), html: '<h1>Fruit Shop</h1>', css: 'h1 {\n  color: crimson;\n}', expected: B('The heading turns crimson red.', 'Heading crimson red ho jata hai.') },
      { title: B('Use a class', 'Class use karo'), doIt: B('A class selector starts with a dot and can be reused on many elements.', 'Class selector dot se shuru hota hai aur kai elements par reuse hota hai.'), html: '<p class="tag">Fresh</p>\n<p class="tag">Organic</p>\n<p>Plain</p>', css: '.tag {\n  background: gold;\n  padding: 4px 10px;\n  display: inline-block;\n}', expected: B('Only the two tagged paragraphs get a gold background.', 'Sirf do tagged paragraphs ka background gold hota hai.') },
      { title: B('Break it with a typo', 'Typo se tod ke dekho'), doIt: B('Misspell the property name and see nothing happen.', 'Property ka naam galat likho aur dekho kuch nahi hota.'), html: '<h1>Still black</h1>', css: 'h1 {\n  colour: crimson;\n}', expected: B('The heading stays black: the browser ignored the unknown property.', 'Heading black hi rehta hai: browser ne unknown property ignore ki.') },
    ],
    troubleshooting: [
      { problem: B('My CSS has no effect', 'Meri CSS ka koi effect nahi'), fix: B('Check the selector matches, the property is spelled correctly, and a more specific rule is not overriding it.', 'Dekho selector match karta hai, property ki spelling sahi hai, aur koi zyada specific rule override to nahi kar raha.') },
      { problem: B('Only the first declaration works', 'Sirf pehli declaration chal rahi hai'), fix: B('A missing semicolon after it merged the next line into an invalid value.', 'Uske baad semicolon na hone se agli line galat value ban gayi.') },
    ],
  },
  practice: {
    task: B('Style the card with your own CSS: the .card gets a non-white background, at least 16px padding on every side and a border radius of at least 8px; the h1 and the p inside it must have different text colours; and the p needs a line-height of at least 1.4 times its font size.', 'Card ko apni CSS se style karo: .card ka background white nahi ho, har taraf kam se kam 16px padding aur kam se kam 8px border radius; andar ke h1 aur p ke text colours alag hon; aur p ka line-height uske font size ka kam se kam 1.4 guna ho.'),
    starterHtml: '<article class="card">\n  <h1>Fruit Shop</h1>\n  <p>Fresh fruit delivered daily.</p>\n</article>',
    starterCss: '/* write your CSS here */\n',
    solutionHtml: '<article class="card">\n  <h1>Fruit Shop</h1>\n  <p>Fresh fruit delivered daily.</p>\n</article>',
    solutionCss: '.card {\n  background: #eef2ff;\n  padding: 24px;\n  border-radius: 12px;\n  font-family: sans-serif;\n}\n.card h1 { color: #1e3a8a; }\n.card p { color: #334155; line-height: 1.6; }',
    checks: [
      { id: 'bg', label: B('.card has a visible, non-white background', '.card ka background dikhta hai aur white nahi'), hint: B('background: #eef2ff;', 'background: #eef2ff;'), test: (c) => { const v = c.cs('.card', 'background-color'); return alpha(v) > 0 && !isWhite(v) } },
      { id: 'padding', label: B('.card has at least 16px padding on all four sides', '.card par chaaron taraf kam se kam 16px padding'), hint: B('padding: 24px;', 'padding: 24px;'), test: (c) => ['top', 'right', 'bottom', 'left'].every((s) => num(c.cs('.card', `padding-${s}`)) >= 16) },
      { id: 'radius', label: B('.card has border-radius of at least 8px', '.card ka border-radius kam se kam 8px'), hint: B('border-radius: 12px;', 'border-radius: 12px;'), test: (c) => num(c.cs('.card', 'border-top-left-radius')) >= 8 },
      { id: 'colors', label: B('The h1 and the p have different text colours', 'h1 aur p ke text colours alag hain'), hint: B('.card h1 { color: navy; } .card p { color: slategray; }', '.card h1 { color: navy; } .card p { color: slategray; }'), test: (c) => !sameColor(c.cs('.card h1', 'color'), c.cs('.card p', 'color')) },
      { id: 'leading', label: B('The p line-height is at least 1.4 x its font size', 'p ka line-height uske font size ka kam se kam 1.4 guna'), hint: B('line-height: 1.6;', 'line-height: 1.6;'), test: (c) => { const lh = num(c.cs('.card p', 'line-height')), fs = num(c.cs('.card p', 'font-size')); return lh / fs >= 1.4 } },
    ],
  },
  quiz: [
    { q: B('Which part of a CSS rule chooses the elements?', 'CSS rule ka kaun sa hissa elements chunta hai?'), options: [B('The selector', 'Selector'), B('The value', 'Value'), B('The semicolon', 'Semicolon'), B('The comment', 'Comment')], answer: 0, why: B('The selector comes before the braces.', 'Selector braces se pehle aata hai.') },
    { q: B('What happens when you misspell a property name?', 'Property ka naam galat likhne par kya hota hai?'), options: [B('The browser shows an error', 'Browser error dikhata hai'), B('The declaration is ignored silently', 'Declaration chupchap ignore hoti hai'), B('The page crashes', 'Page crash hota hai'), B('It is auto-corrected', 'Apne aap sahi ho jata hai')], answer: 1, why: B('CSS is forgiving: unknown declarations are dropped.', 'CSS forgiving hai: unknown declarations hata di jati hain.') },
    { q: B('Which way of adding CSS is generally best for a real site?', 'Asli site ke liye CSS jodne ka kaun sa tarika aam taur par best hai?'), options: [B('Inline style on every element', 'Har element par inline style'), B('An external stylesheet with reusable classes', 'Reusable classes wali external stylesheet'), B('Only style attributes', 'Sirf style attributes'), B('JavaScript only', 'Sirf JavaScript')], answer: 1, why: B('External CSS is cached, reusable and easy to override.', 'External CSS cache hoti hai, reuse hoti hai aur override karna aasaan hai.') },
    { q: B('What is a computed value?', 'Computed value kya hai?'), options: [B('The value you typed', 'Jo value aapne likhi'), B('The final value the browser uses after cascade and resolving units', 'Cascade aur units resolve hone ke baad browser ki final value'), B('A JavaScript variable', 'JavaScript variable'), B('A comment', 'Comment')], answer: 1, why: B('For example 2rem computes to 32px.', 'Jaise 2rem compute hokar 32px hota hai.') },
  ],
}

export const C2: CssLesson = {
  id: 'selectors-specificity', level: 'Beginner', minutes: 30, prerequisites: ['css-basics'],
  title: B('Selectors and Specificity', 'Selectors aur Specificity'),
  summary: B('Pick elements precisely with type, class, id, attribute, combinator and pseudo-class selectors, and calculate which rule is stronger.', 'Type, class, id, attribute, combinator aur pseudo-class selectors se elements ko sahi chuno, aur hisaab lagao kaun sa rule zyada strong hai.'),
  objectives: [
    B('Use type, class, id and attribute selectors', 'Type, class, id aur attribute selectors use karo'),
    B('Combine selectors with descendant, child and sibling combinators', 'Descendant, child aur sibling combinators se selectors jodo'),
    B('Select by position with :first-child and :nth-child', ':first-child aur :nth-child se position ke hisaab se chuno'),
    B('Calculate specificity and win a conflict without !important', 'Specificity nikalo aur !important ke bina conflict jeeto'),
  ],
  theory: {
    sections: [
      { title: B('Basic selectors', 'Basic selectors'),
        body: B('A type selector (p) matches an element name, a class selector (.note) matches class="note", an id selector (#menu) matches one unique id, and an attribute selector ([href^="https"]) matches attributes. The universal selector * matches everything.', 'Type selector (p) element ka naam match karta hai, class selector (.note) class="note" match karta hai, id selector (#menu) ek unique id match karta hai, aur attribute selector ([href^="https"]) attributes match karta hai. Universal selector * sab kuch match karta hai.'),
        code: { lang: 'css', code: 'p { }            /* type */\n.note { }        /* class */\n#menu { }        /* id */\na[href^="https"] { }  /* attribute */' } },
      { title: B('Combinators', 'Combinators'),
        body: B('A space is the descendant combinator (nav a), > is the direct child (ul > li), + the next sibling (h2 + p) and ~ any later sibling. Combining class and type without a space (a.active) means the same element has both.', 'Space descendant combinator hai (nav a), > direct child (ul > li), + agla sibling (h2 + p) aur ~ koi bhi baad ka sibling. Class aur type ko bina space ke jodna (a.active) matlab ek hi element mein dono hain.') },
      { title: B('Pseudo-classes by position and state', 'Position aur state ke pseudo-classes'),
        body: B(':first-child, :last-child and :nth-child(2n) select by position; :hover, :focus and :checked select by state. :not(.x) excludes. They add the weight of a class to specificity.', ':first-child, :last-child aur :nth-child(2n) position se chunte hain; :hover, :focus aur :checked state se. :not(.x) bahar rakhta hai. Ye specificity mein class ka weight jodte hain.'),
        code: { lang: 'css', code: 'li:first-child { font-weight: 700; }\nli:nth-child(even) { background: #eee; }\na:not(.active):hover { text-decoration: underline; }' } },
      { title: B('Specificity', 'Specificity'),
        body: B('When two rules set the same property, the more specific selector wins. Specificity is counted as (ids, classes/attributes/pseudo-classes, types). #menu .link is (1,1,0) and beats .link.active (0,2,0) because one id outweighs any number of classes. Equal specificity: the later rule wins. Raise specificity by making the selector more precise, not with !important.', 'Do rules same property set karein to zyada specific selector jeetta hai. Specificity (ids, classes/attributes/pseudo-classes, types) ke roop mein gini jati hai. #menu .link (1,1,0) hai aur .link.active (0,2,0) se jeetta hai kyunki ek id kitni bhi classes se bhaari hai. Barabar specificity par baad wala rule jeetta hai. Specificity badhane ke liye selector ko precise banao, !important se nahi.') },
    ],
    terms: [
      { term: 'Combinator', en: 'A symbol that relates two selectors (space, >, +, ~).', hi: 'Do selectors ko jodne wala symbol (space, >, +, ~).' },
      { term: 'Specificity', en: 'The weight that decides which selector wins a conflict.', hi: 'Wo weight jo conflict mein selector ka winner tay karta hai.' },
      { term: 'Pseudo-class', en: 'A selector for a state or position, starting with a colon.', hi: 'State ya position ka selector jo colon se shuru hota hai.' },
    ],
    mistakes: [
      { problem: B('Fixing conflicts with !important', 'Conflicts ko !important se theek karna'), fix: B('It escalates the problem. Make the selector more specific instead.', 'Isse problem badhti hai. Selector ko zyada specific banao.') },
      { problem: B('Over-qualified selectors like div.box ul li a', 'div.box ul li a jaise lambe selectors'), fix: B('Keep selectors short; prefer one class.', 'Selectors chhote rakho; ek class ko tarjeeh do.') },
      { problem: B('Using ids for styling', 'Styling ke liye id use karna'), fix: B('Ids are hard to override. Use classes and keep ids for anchors and scripts.', 'Ids override karna mushkil hai. Classes use karo aur ids ko anchors aur scripts ke liye rakho.') },
    ],
    practices: [
      B('Style with single classes and keep specificity low and flat.', 'Single classes se style karo aur specificity kam aur flat rakho.'),
      B('Check the winning rule in DevTools instead of guessing.', 'Andaza lagane ki jagah DevTools mein winning rule dekho.'),
    ],
    notes: [
      { label: 'Performance', text: B('Selector matching is fast in modern browsers; readability and low specificity matter far more than micro-optimising selectors.', 'Modern browsers mein selector matching tez hai; readability aur kam specificity micro-optimisation se kahin zyada important hain.') },
    ],
  },
  visual: {
    kind: 'selector', demoHtml: '<nav id="menu">\n  <a class="link" href="#">Home</a>\n  <a class="link active" href="#">Shop</a>\n  <a class="link" href="#">About</a>\n</nav>\n<ul class="list">\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n</ul>', demoCss: '',
    caption: B('Type a selector and watch the browser\'s own selector engine highlight the matching elements. The specificity is calculated too.', 'Selector likho aur dekho browser ka apna selector engine matching elements ko highlight karta hai. Specificity bhi nikalti hai.'),
  },
  showMe: {
    steps: [
      { title: B('Select by class', 'Class se chuno'), doIt: B('Style every link with one class selector.', 'Ek class selector se har link ko style karo.'), html: '<a class="link" href="#">Home</a> <a class="link" href="#">Shop</a>', css: '.link { color: purple; }', expected: B('Both links are purple.', 'Dono links purple hain.') },
      { title: B('Select by position', 'Position se chuno'), doIt: B('Use :nth-child(even) to stripe a list.', ':nth-child(even) se list ko stripes do.'), html: '<ul><li>One</li><li>Two</li><li>Three</li><li>Four</li></ul>', css: 'li:nth-child(even) { background: #e2e8f0; }', expected: B('Items 2 and 4 have a grey background.', 'Items 2 aur 4 ka background grey hai.') },
      { title: B('See specificity win', 'Specificity ko jeette dekho'), doIt: B('The id rule beats the later class rule.', 'Id wala rule baad wale class rule ko harata hai.'), html: '<p id="a" class="b">Which colour?</p>', css: '#a { color: crimson; }\n.b { color: teal; }', expected: B('The text is crimson because (1,0,0) beats (0,1,0), even though .b comes later.', 'Text crimson hai kyunki (1,0,0), (0,1,0) ko harata hai, chahe .b baad mein ho.') },
    ],
    troubleshooting: [
      { problem: B('My class rule is ignored', 'Meri class rule ignore ho rahi hai'), fix: B('A rule with a higher specificity (often an id or a longer selector) is winning.', 'Zyada specificity wala rule (aksar id ya lamba selector) jeet raha hai.') },
      { problem: B('li:nth-child(2) selects the wrong item', 'li:nth-child(2) galat item chun raha hai'), fix: B('Counting starts at 1 and counts all siblings, not just li.', 'Ginti 1 se shuru hoti hai aur sab siblings gine jate hain, sirf li nahi.') },
    ],
  },
  practice: {
    task: B('A rule #menu .link { color: gray } already exists. Without using !important: make the .active link crimson-red and bold (while the other links stay gray); make the first list item green; and give only the even list items a background colour.', '#menu .link { color: gray } rule pehle se hai. !important ke bina: .active link ko crimson-red aur bold karo (baaki links gray rahein); list ka pehla item green karo; aur sirf even list items ko background colour do.'),
    starterHtml: '<nav id="menu">\n  <a class="link" href="#">Home</a>\n  <a class="link active" href="#">Shop</a>\n  <a class="link" href="#">About</a>\n</nav>\n<ul class="list">\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n  <li>Four</li>\n</ul>',
    starterCss: '#menu .link { color: gray; }\n',
    solutionHtml: '<nav id="menu">\n  <a class="link" href="#">Home</a>\n  <a class="link active" href="#">Shop</a>\n  <a class="link" href="#">About</a>\n</nav>\n<ul class="list">\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n  <li>Four</li>\n</ul>',
    solutionCss: '#menu .link { color: gray; }\n#menu .link.active { color: crimson; font-weight: 700; }\n.list li:first-child { color: green; }\n.list li:nth-child(even) { background: #e2e8f0; }',
    checks: [
      { id: 'active-red', label: B('The .active link is red', '.active link red hai'), hint: B('Your selector must be at least as specific as #menu .link, e.g. #menu .link.active', 'Aapka selector kam se kam #menu .link jitna specific ho, jaise #menu .link.active'), test: (c) => { const v = parseRgb(c.cs('.link.active', 'color')); return !!v && v[0] > 180 && v[1] < 80 && v[2] < 80 } },
      { id: 'active-bold', label: B('The .active link is bold (700+)', '.active link bold (700+) hai'), hint: B('font-weight: 700;', 'font-weight: 700;'), test: (c) => num(c.cs('.link.active', 'font-weight')) >= 700 },
      { id: 'others-gray', label: B('The other links are still gray', 'Baaki links abhi bhi gray hain'), hint: B('Keep the original #menu .link rule.', 'Original #menu .link rule rakho.'), test: (c) => { const els = c.$$('.link:not(.active)'); return els.length >= 2 && els.every((e) => sameColor(c.cs(e, 'color'), 'rgb(128, 128, 128)')) } },
      { id: 'no-important', label: B('No declaration uses !important', 'Kisi declaration mein !important nahi'), hint: B('Raise specificity with a more precise selector instead.', 'Iski jagah zyada precise selector se specificity badhao.'), test: (c) => {
        const rules = [...c.doc.styleSheets].flatMap((s) => [...s.cssRules]) as CSSStyleRule[]
        return !rules.some((r) => r.style && [...r.style].some((p) => r.style.getPropertyPriority(p) === 'important'))
      } },
      { id: 'first', label: B('The first list item is green', 'List ka pehla item green hai'), hint: B('.list li:first-child { color: green; }', '.list li:first-child { color: green; }'), test: (c) => { const v = parseRgb(c.cs('.list li:first-child', 'color')); return !!v && v[1] > v[0] + 30 && v[1] > v[2] + 30 } },
      { id: 'even', label: B('Only even list items have a background', 'Sirf even list items ka background hai'), hint: B('.list li:nth-child(even) { background: #e2e8f0; }', '.list li:nth-child(even) { background: #e2e8f0; }'), test: (c) => { const li = c.$$('.list li'); return li.length >= 4 && li.every((e, i) => (alpha(c.cs(e, 'background-color')) > 0) === (i % 2 === 1)) } },
    ],
  },
  quiz: [
    { q: B('Which selector has the highest specificity?', 'Kis selector ki specificity sabse zyada hai?'), options: [B('.a.b.c', '.a.b.c'), B('#x', '#x'), B('div p span', 'div p span'), B('a:hover', 'a:hover')], answer: 1, why: B('One id (1,0,0) outweighs any number of classes (0,3,0).', 'Ek id (1,0,0) kitni bhi classes (0,3,0) se bhaari hai.') },
    { q: B('What does ul > li select?', 'ul > li kya chunta hai?'), options: [B('Any li inside ul at any depth', 'ul ke andar kisi bhi depth ka li'), B('li elements that are direct children of ul', 'ul ke direct children li elements'), B('The ul after an li', 'li ke baad ka ul'), B('All siblings of ul', 'ul ke sab siblings')], answer: 1, why: B('> is the child combinator.', '> child combinator hai.') },
    { q: B('Two rules have equal specificity. Which wins?', 'Do rules ki specificity barabar hai. Kaun jeetta hai?'), options: [B('The earlier one', 'Pehla wala'), B('The later one', 'Baad wala'), B('The longer one', 'Lamba wala'), B('Neither', 'Koi nahi')], answer: 1, why: B('Source order is the final tie-breaker.', 'Source order aakhri tie-breaker hai.') },
    { q: B('How should you usually win a specificity conflict?', 'Specificity conflict aam taur par kaise jeetna chahiye?'), options: [B('Add !important', '!important lagao'), B('Use a more precise selector', 'Zyada precise selector use karo'), B('Repeat the rule', 'Rule repeat karo'), B('Use inline styles everywhere', 'Har jagah inline styles')], answer: 1, why: B('!important makes later overrides harder.', '!important se baad mein override karna mushkil hota hai.') },
  ],
}

export const C3: CssLesson = {
  id: 'cascade-inheritance', level: 'Beginner', minutes: 25, prerequisites: ['selectors-specificity'],
  title: B('The Cascade and Inheritance', 'Cascade aur Inheritance'),
  summary: B('How the browser picks one value when rules conflict, and how some properties flow down to children for free.', 'Rules ke conflict mein browser ek value kaise chunta hai, aur kuch properties bachchon tak free mein kaise pahunchti hain.'),
  objectives: [
    B('Explain the order the cascade uses to pick a winner', 'Batao cascade winner chunne ke liye kya order use karta hai'),
    B('Tell inherited properties from non-inherited ones', 'Inherited aur non-inherited properties mein farak batao'),
    B('Use inherit, currentColor and initial', 'inherit, currentColor aur initial use karo'),
    B('Set text styles once on a parent', 'Text styles ek baar parent par set karo'),
  ],
  theory: {
    sections: [
      { title: B('How the cascade decides', 'Cascade kaise tay karta hai'),
        body: B('For each property the browser looks at every declaration that applies. Order of comparison: origin and importance (browser defaults, then your styles, then !important), then specificity, then source order. Your author styles beat the browser defaults.', 'Har property ke liye browser lagne wali saari declarations dekhta hai. Comparison ka order: origin aur importance (browser defaults, phir aapki styles, phir !important), phir specificity, phir source order. Aapki author styles browser defaults ko harati hain.') },
      { title: B('Inheritance', 'Inheritance'),
        body: B('Some properties are inherited by child elements when nothing else is set: colour, font-family, font-size, line-height, text-align, visibility. Others are not: margin, padding, border, background, width. Inheritance lets you set text styles once on a parent.', 'Kuch properties child elements ko mil jati hain jab kuch aur set na ho: colour, font-family, font-size, line-height, text-align, visibility. Baaki nahi milti: margin, padding, border, background, width. Inheritance se text styles ek baar parent par set ho jati hain.'),
        code: { lang: 'css', code: '.post { color: #14532d; font-size: 18px; line-height: 1.6; }\n/* every p, strong, em inside inherits these */' } },
      { title: B('Controlling inheritance', 'Inheritance ko control karna'),
        body: B('inherit forces a property to take its parent\'s value; initial resets it to the CSS default; unset acts like inherit for inherited properties and initial otherwise. currentColor uses the element\'s own text colour, handy for borders and icons. Links have a browser default colour, so a link does not inherit colour until you ask: a { color: inherit }.', 'inherit property ko parent ki value leta hai; initial CSS default par reset karta hai; unset inherited properties ke liye inherit jaisa aur baaki ke liye initial jaisa kaam karta hai. currentColor element ka apna text colour use karta hai, borders aur icons ke liye kaam ka. Links ka browser default colour hota hai, isliye link tab tak colour inherit nahi karta jab tak aap na kahein: a { color: inherit }.') },
    ],
    terms: [
      { term: 'Cascade', en: 'The algorithm that resolves conflicting declarations.', hi: 'Conflicting declarations suljhane wala algorithm.' },
      { term: 'Inheritance', en: 'A property value passed from parent to child.', hi: 'Parent se child ko pahunchne wali property value.' },
      { term: 'User-agent stylesheet', en: 'The browser\'s built-in default styles.', hi: 'Browser ki built-in default styles.' },
      { term: 'currentColor', en: 'A keyword for the element\'s own computed colour.', hi: 'Element ke apne computed colour ka keyword.' },
    ],
    mistakes: [
      { problem: B('Expecting padding or border to be inherited', 'Padding ya border ke inherit hone ki ummeed'), fix: B('Only some properties inherit; use inherit explicitly when needed.', 'Sirf kuch properties inherit hoti hain; zarurat ho to inherit explicitly likho.') },
      { problem: B('Repeating the same font settings on every element', 'Har element par wahi font settings repeat karna'), fix: B('Set them once on body or a wrapper and let them inherit.', 'Unhe body ya wrapper par ek baar set karo aur inherit hone do.') },
      { problem: B('Forgetting that links have their own colour', 'Bhool jana ki links ka apna colour hota hai'), fix: B('Use a { color: inherit } or set a link colour yourself.', 'a { color: inherit } use karo ya link ka colour khud set karo.') },
    ],
    practices: [
      B('Set typography on a high-level container and override only where needed.', 'Typography ko upar ke container par set karo aur sirf zarurat par override karo.'),
      B('Use DevTools "Computed" and the Styles pane to see which rule won and what was inherited.', 'DevTools ka "Computed" aur Styles pane dekho ki kaun sa rule jeeta aur kya inherit hua.'),
    ],
    notes: [
      { label: 'Accessibility', text: B('Inheriting font-size in relative units lets users scale text with browser settings.', 'Font-size ko relative units mein inherit karne se users browser settings se text scale kar sakte hain.') },
    ],
  },
  visual: {
    kind: 'cascade', demoHtml: '<p id="x" class="note">Which colour wins?</p>', demoCss: '',
    caption: B('Edit three competing rules. The browser decides for real, and the steps show importance, then specificity, then order.', 'Teen competing rules edit karo. Browser asli mein tay karta hai, aur steps importance, phir specificity, phir order dikhate hain.'),
  },
  showMe: {
    steps: [
      { title: B('Set text once on the parent', 'Parent par text ek baar set karo'), doIt: B('Only .post has colour and size; the paragraph inherits.', 'Sirf .post ka colour aur size hai; paragraph inherit karta hai.'), html: '<div class="post"><p>Inherited colour and size.</p></div>', css: '.post { color: seagreen; font-size: 20px; }', expected: B('The paragraph is green and 20px with no rule of its own.', 'Paragraph green aur 20px hai, uska apna koi rule nahi.') },
      { title: B('Links do not inherit colour', 'Links colour inherit nahi karte'), doIt: B('The link keeps the browser blue until you use inherit.', 'Link browser ka blue rakhta hai jab tak aap inherit na likhein.'), html: '<p class="post">Read <a href="#">this link</a> and <a class="same" href="#">this one</a>.</p>', css: '.post { color: seagreen; }\n.post .same { color: inherit; }', expected: B('The first link is default blue, the second matches the text.', 'Pehla link default blue hai, doosra text jaisa hai.') },
      { title: B('Padding is not inherited', 'Padding inherit nahi hota'), doIt: B('The inner box has no padding even though the outer has.', 'Outer ka padding hai par inner box ka nahi.'), html: '<div class="outer"><div class="inner">inner</div></div>', css: '.outer { padding: 24px; background: #fde68a; }\n.inner { background: #bfdbfe; }', expected: B('The blue box sits inside yellow padding; it did not copy it.', 'Neela box peele padding ke andar hai; usne padding copy nahi kiya.') },
    ],
    troubleshooting: [
      { problem: B('A child ignores my parent\'s colour', 'Child mere parent ka colour ignore karta hai'), fix: B('A rule on the child (or the browser default for links and headings) wins over inheritance. Inheritance is the weakest source.', 'Child ka rule (ya links aur headings ka browser default) inheritance se jeet jata hai. Inheritance sabse kamzor source hai.') },
      { problem: B('I do not know which rule won', 'Mujhe nahi pata kaun sa rule jeeta'), fix: B('Click the element in the preview and read its computed values, then compare selectors using the cascade lab in the 3D WORKING tab.', 'Preview mein element par click karke computed values padho, phir 3D WORKING tab ki cascade lab se selectors compare karo.') },
    ],
  },
  practice: {
    task: B('Set the text styles ONCE on .post: a colour other than black, a font-size of at least 18px and a line-height of at least 1.5 times the font size. The paragraph and the strong inside it must inherit them. Make the link in the paragraph use the same colour, and give .note its own different colour.', 'Text styles .post par SIRF EK BAAR set karo: black ke alawa colour, kam se kam 18px font-size aur font-size ka kam se kam 1.5 guna line-height. Paragraph aur uske andar ka strong unhe inherit karein. Paragraph ke link ko wahi colour do, aur .note ko apna alag colour do.'),
    starterHtml: '<article class="post">\n  <h2>Title</h2>\n  <p>Intro <strong>bold</strong> and <a href="#">a link</a>.</p>\n  <p class="note">Note text</p>\n</article>',
    starterCss: '/* set the text styles once on .post */\n',
    solutionHtml: '<article class="post">\n  <h2>Title</h2>\n  <p>Intro <strong>bold</strong> and <a href="#">a link</a>.</p>\n  <p class="note">Note text</p>\n</article>',
    solutionCss: '.post { color: #14532d; font-size: 18px; line-height: 1.6; font-family: sans-serif; }\n.post a { color: inherit; }\n.post .note { color: #9a3412; }',
    checks: [
      { id: 'color', label: B('.post has a non-black colour and p and strong inherit it', '.post ka colour black nahi hai aur p aur strong use inherit karte hain'), hint: B('.post { color: #14532d; }', '.post { color: #14532d; }'), test: (c) => { const post = c.cs('.post', 'color'); return !sameColor(post, 'rgb(0, 0, 0)') && sameColor(c.cs('.post > p:first-of-type', 'color'), post) && sameColor(c.cs('.post strong', 'color'), post) } },
      { id: 'size', label: B('.post font-size is 18px+ and p and strong inherit it', '.post ka font-size 18px+ hai aur p aur strong inherit karte hain'), hint: B('.post { font-size: 18px; }', '.post { font-size: 18px; }'), test: (c) => { const fs = num(c.cs('.post', 'font-size')); return fs >= 18 && near(num(c.cs('.post > p:first-of-type', 'font-size')), fs, 0.5) && near(num(c.cs('.post strong', 'font-size')), fs, 0.5) } },
      { id: 'leading', label: B('Paragraph line-height is at least 1.5 x font size', 'Paragraph ka line-height font size ka kam se kam 1.5 guna'), hint: B('line-height: 1.6;', 'line-height: 1.6;'), test: (c) => num(c.cs('.post > p:first-of-type', 'line-height')) / num(c.cs('.post > p:first-of-type', 'font-size')) >= 1.5 },
      { id: 'link', label: B('The link has the same colour as the text', 'Link ka colour text jaisa hai'), hint: B('.post a { color: inherit; }', '.post a { color: inherit; }'), test: (c) => sameColor(c.cs('.post a', 'color'), c.cs('.post', 'color')) },
      { id: 'note', label: B('.note has its own different colour', '.note ka apna alag colour hai'), hint: B('.post .note { color: #9a3412; }', '.post .note { color: #9a3412; }'), test: (c) => !sameColor(c.cs('.note', 'color'), c.cs('.post', 'color')) },
    ],
  },
  quiz: [
    { q: B('Which property is inherited by default?', 'Kaun si property default mein inherit hoti hai?'), options: [B('color', 'color'), B('margin', 'margin'), B('border', 'border'), B('background', 'background')], answer: 0, why: B('Text properties such as color and font-size inherit; box properties do not.', 'color aur font-size jaisi text properties inherit hoti hain; box properties nahi.') },
    { q: B('Which is the weakest source of a value?', 'Value ka sabse kamzor source kaun sa hai?'), options: [B('An id selector', 'Id selector'), B('Inheritance', 'Inheritance'), B('Inline style', 'Inline style'), B('!important', '!important')], answer: 1, why: B('Any rule that targets the element directly beats an inherited value.', 'Element ko seedha target karne wala koi bhi rule inherited value ko harata hai.') },
    { q: B('What does color: inherit do on a link?', 'Link par color: inherit kya karta hai?'), options: [B('Makes it blue', 'Neela karta hai'), B('Takes its parent\'s text colour', 'Parent ka text colour leta hai'), B('Removes the colour', 'Colour hata deta hai'), B('Makes it black', 'Black karta hai')], answer: 1, why: B('It overrides the browser\'s default link colour with the parent\'s.', 'Ye browser ke default link colour ko parent ke colour se override karta hai.') },
    { q: B('Why set font-size once on a parent?', 'Font-size parent par ek baar kyon set karte hain?'), options: [B('Children inherit it, so you avoid repetition', 'Children inherit karte hain, repetition bachti hai'), B('It makes the page faster', 'Page tez hota hai'), B('It is required by HTML', 'HTML ko chahiye'), B('It stops scrolling', 'Scrolling rokta hai')], answer: 0, why: B('Inheritance keeps CSS short and consistent.', 'Inheritance se CSS chhoti aur consistent rehti hai.') },
  ],
}
