import { B } from '../../html/helpers'
import { contrastRatio } from '../cssLogic'
import { effectiveBg, near, num, parseRgb, styleRules, withForcedFocus } from '../cssRun'
import type { CssFixture, CssLesson } from '../types'
import { addCss, cssRep, htmlRep, setCss } from './fixtures1'

const THUMB = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%2393c5fd%22/%3E%3C/svg%3E'

export const C13: CssLesson = {
  id: 'modern-css', level: 'Advanced', minutes: 40, prerequisites: ['responsive', 'css-variables'],
  title: B('Modern CSS Features', 'Modern CSS Features'),
  summary: B('Fluid type with clamp(), aspect-ratio, the :has() parent selector and container queries that respond to the size of a component instead of the whole page.', 'clamp() se fluid type, aspect-ratio, :has() parent selector aur container queries jo poore page ki jagah component ke size par react karti hain.'),
  objectives: [
    B('Size text fluidly with clamp()', 'clamp() se text ko fluid size do'),
    B('Keep media a fixed shape with aspect-ratio', 'aspect-ratio se media ka shape fixed rakho'),
    B('Style a parent from its child with :has()', ':has() se child ke hisaab se parent ko style karo'),
    B('Build components with container queries', 'Container queries se components banao'),
  ],
  theory: {
    sections: [
      { title: B('Fluid values with clamp()', 'clamp() se fluid values'),
        body: B('clamp(min, preferred, max) returns the preferred value but never less than min or more than max. With a viewport unit in the middle, text grows smoothly with the screen inside safe limits and needs no breakpoints: font-size: clamp(1.5rem, 1rem + 3vw, 3rem).', 'clamp(min, preferred, max) preferred value deta hai par min se kam ya max se zyada nahi. Beech mein viewport unit ho to text screen ke saath safe limits ke andar smoothly badhta hai aur breakpoints nahi chahiye: font-size: clamp(1.5rem, 1rem + 3vw, 3rem).'),
        code: { lang: 'css', code: '.title { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); }' } },
      { title: B('aspect-ratio and logical properties', 'aspect-ratio aur logical properties'),
        body: B('aspect-ratio: 16 / 9 keeps an element in that shape at any width, which reserves space before images load and avoids layout shift. Logical properties such as margin-inline, padding-block and inset follow the writing direction instead of left and right, so layouts work in right-to-left languages too.', 'aspect-ratio: 16 / 9 element ko kisi bhi width par usi shape mein rakhta hai, isse images load hone se pehle jagah reserve hoti hai aur layout shift nahi hota. margin-inline, padding-block aur inset jaise logical properties left aur right ki jagah writing direction follow karte hain, isliye layouts right-to-left bhashaon mein bhi chalte hain.'),
        code: { lang: 'css', code: '.thumb { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }' } },
      { title: B(':has() and container queries', ':has() aur container queries'),
        body: B(':has() selects an element based on what it contains: label:has(input:checked) styles the label when its checkbox is checked, which used to need JavaScript. A container query lets a component respond to the width of its container: give the parent container-type: inline-size, then @container (min-width: 500px) { ... }. Components become reusable in a narrow sidebar and a wide column without page-level media queries.', ':has() element ko uske andar ke content ke hisaab se chunta hai: label:has(input:checked) checkbox checked hone par label ko style karta hai, jiske liye pehle JavaScript chahiye tha. Container query component ko uske container ki width par react karne deti hai: parent ko container-type: inline-size do, phir @container (min-width: 500px) { ... }. Components narrow sidebar aur wide column dono mein reusable ho jate hain bina page-level media queries ke.'),
        code: { lang: 'css', code: '.wrap { container-type: inline-size; }\n@container (min-width: 500px) { .card { grid-template-columns: 200px 1fr; } }\n.field:has(input:checked) { background: #dcfce7; }' } },
    ],
    terms: [
      { term: 'clamp()', en: 'A function that limits a value between a minimum and a maximum.', hi: 'Function jo value ko minimum aur maximum ke beech rakhta hai.' },
      { term: 'Container query', en: 'A rule that depends on the size of a container, not the viewport.', hi: 'Rule jo viewport ki nahi, container ke size par nirbhar hai.' },
      { term: ':has()', en: 'The relational pseudo-class that matches by descendants.', hi: 'Relational pseudo-class jo descendants ke hisaab se match karta hai.' },
      { term: 'Layout shift', en: 'Content jumping as late resources load.', hi: 'Late resources load hone par content ka jump karna.' },
    ],
    mistakes: [
      { problem: B('clamp() with mixed bad units', 'clamp() mein galat mixed units'), fix: B('Mix rem with vw, not px with vw, so user text size still counts.', 'rem ko vw ke saath milao, px ko nahi, taaki user text size gine jaye.') },
      { problem: B('A container query with no container', 'Container ke bina container query'), fix: B('An ancestor needs container-type: inline-size or the query never matches.', 'Kisi ancestor par container-type: inline-size hona chahiye warna query kabhi match nahi karti.') },
      { problem: B('Using brand-new features without a fallback', 'Bina fallback ke bilkul naye features use karna'), fix: B('Check support on MDN and write a safe default first.', 'MDN par support dekho aur pehle safe default likho.') },
    ],
    practices: [B('Provide a sensible base style, then enhance with newer features.', 'Pehle sensible base style do, phir naye features se behtar karo.'), B('Prefer container queries for reusable components and media queries for page layout.', 'Reusable components ke liye container queries aur page layout ke liye media queries chuno.')],
    notes: [{ label: 'Performance', text: B('aspect-ratio and explicit sizes reduce layout shift, a Core Web Vitals metric.', 'aspect-ratio aur explicit sizes layout shift kam karte hain, jo Core Web Vitals metric hai.') }, { label: 'Browser support', text: B('These features are in current major browsers, but check the MDN compatibility tables for the versions you must support.', 'Ye features current major browsers mein hain, par jin versions ko support karna hai unke liye MDN compatibility tables dekho.') }],
  },
  visual: {
    kind: 'inspector', demoHtml: '<h1 class="title">Fluid heading</h1>\n<div class="wrap"><article class="card"><img class="thumb" alt="" src="' + THUMB + '"><div class="body"><h3>Card title</h3><p>Card text.</p></div></article></div>', demoCss: '.title { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); }\n.wrap { container-type: inline-size; }\n.card { display: grid; gap: 12px; background: #f1f5f9; padding: 12px; }\n.thumb { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; }\n@container (min-width: 500px) { .card { grid-template-columns: 200px 1fr; align-items: start; } }',
    caption: B('Click the heading or the image and read the computed size and aspect ratio. Resize the viewport in the practical tab to watch clamp() and the container query respond.', 'Heading ya image par click karke computed size aur aspect ratio padho. clamp() aur container query ko react karte dekhne ke liye practical tab mein viewport resize karo.'),
    inspect: ['font-size', 'aspect-ratio', 'display', 'container-type', 'grid-template-columns', 'object-fit'],
  },
  showMe: {
    steps: [
      { title: B('Fluid text with clamp()', 'clamp() se fluid text'), doIt: B('Use the viewport slider in the practical tab: the heading grows then stops.', 'Practical tab ka viewport slider use karo: heading badhta hai phir ruk jata hai.'), html: '<h1 class="t">Fluid heading</h1>', css: '.t { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); }', expected: B('The heading is 24px minimum, 48px maximum and scales in between.', 'Heading minimum 24px, maximum 48px hai aur beech mein scale hota hai.') },
      { title: B('A fixed shape', 'Fixed shape'), doIt: B('aspect-ratio keeps the box 16:9.', 'aspect-ratio box ko 16:9 rakhta hai.'), html: '<div class="v">16:9</div>', css: '.v { width: 100%; aspect-ratio: 16 / 9; background: #bfdbfe; display: grid; place-items: center; }', expected: B('A wide box whose height follows its width.', 'Chauda box jiski height width ke saath badalti hai.') },
      { title: B('Style a parent with :has()', ':has() se parent style karo'), doIt: B('Tick the checkbox: the whole label changes.', 'Checkbox tick karo: poora label badal jata hai.'), html: '<label class="f"><input type="checkbox"> Subscribe</label>', css: '.f { display: block; padding: 12px; border: 1px solid #94a3b8; }\n.f:has(input:checked) { background: #dcfce7; border-color: #16a34a; }', expected: B('The label turns green when the box is ticked. No JavaScript.', 'Box tick hone par label hara ho jata hai. JavaScript nahi.') },
    ],
    troubleshooting: [
      { problem: B('My container query never applies', 'Meri container query kabhi lagti nahi'), fix: B('No ancestor has container-type: inline-size.', 'Kisi ancestor par container-type: inline-size nahi hai.') },
      { problem: B(':has() does nothing', ':has() kuch nahi karta'), fix: B('Check the inner selector and your target browser version.', 'Andar ka selector aur apna target browser version check karo.') },
    ],
  },
  practice: {
    task: B('Modernise the page: the .title font-size must be fluid and clamped between 24px and 48px (about 28px at a 400px viewport, growing with width, never above 48px by 1500px); the .thumb must stay 16:9 at any width; the .field label must change its background when its checkbox is checked (no JavaScript); and the .card must stack its image and text when its CONTAINER (.wrap) is narrow (300px) and put them side by side when the container is wide (700px) while the viewport stays the same.', 'Page ko modern banao: .title ka font-size fluid ho aur 24px se 48px ke beech clamp ho (400px viewport par lagbhag 28px, width ke saath badhe, 1500px tak 48px se upar kabhi nahi); .thumb kisi bhi width par 16:9 rahe; .field label ka background checkbox checked hone par badle (JavaScript nahi); aur .card ki image aur text tab stack hon jab uska CONTAINER (.wrap) narrow (300px) ho aur tab side by side hon jab container wide (700px) ho jabki viewport wahi rahe.'),
    starterHtml: `<h1 class="title">Fluid heading</h1>\n<div class="wrap">\n  <article class="card">\n    <img class="thumb" src="${THUMB}" alt="">\n    <div class="body">\n      <h3>Card title</h3>\n      <p>Card text that explains the card.</p>\n    </div>\n  </article>\n</div>\n<label class="field"><input type="checkbox"> Subscribe</label>`,
    starterCss: '.card { background: #f1f5f9; padding: 12px; }\n.thumb { display: block; }\n.field { display: block; padding: 8px; }\n',
    solutionHtml: `<h1 class="title">Fluid heading</h1>\n<div class="wrap">\n  <article class="card">\n    <img class="thumb" src="${THUMB}" alt="">\n    <div class="body">\n      <h3>Card title</h3>\n      <p>Card text that explains the card.</p>\n    </div>\n  </article>\n</div>\n<label class="field"><input type="checkbox"> Subscribe</label>`,
    solutionCss: '.title { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); }\n.wrap { container-type: inline-size; }\n.card { display: grid; gap: 12px; background: #f1f5f9; padding: 12px; }\n@container (min-width: 500px) {\n  .card { grid-template-columns: 200px 1fr; align-items: start; }\n}\n.thumb { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }\n.field { display: block; padding: 8px; }\n.field:has(input:checked) { background: #dcfce7; }',
    checks: [
      { id: 'fluid-type', label: B('The title is fluid: 24px minimum, 48px maximum, growing between', 'Title fluid hai: minimum 24px, maximum 48px, beech mein badhta hai'), hint: B('font-size: clamp(1.5rem, 1rem + 3vw, 3rem);', 'font-size: clamp(1.5rem, 1rem + 3vw, 3rem);'), test: (c) => { const s = (w: number) => c.at(w, () => num(c.cs('.title', 'font-size'))); const a = s(400), b = s(1000), d = s(1500); return a >= 23.5 && d <= 48.5 && a < b && b <= d + 0.01 } },
      { id: 'aspect', label: B('The thumbnail is 16:9 at 800px and at 400px', 'Thumbnail 800px aur 400px dono par 16:9 hai'), hint: B('aspect-ratio: 16 / 9; width: 100%;', 'aspect-ratio: 16 / 9; width: 100%;'), test: (c) => { const ratio = () => { const r = c.rect('.thumb'); return r && r.height ? r.width / r.height : 0 }; return near(ratio(), 16 / 9, 0.02) && c.at(400, () => near(ratio(), 16 / 9, 0.02)) } },
      { id: 'has', label: B('Checking the checkbox changes the label background (:has)', 'Checkbox check karne par label ka background badalta hai (:has)'), hint: B('.field:has(input:checked) { background: …; }', '.field:has(input:checked) { background: …; }'), test: (c) => { const input = c.$('.field input') as HTMLInputElement | null; if (!input) return false; const before = c.cs('.field', 'background-color'); input.checked = true; const after = c.cs('.field', 'background-color'); input.checked = false; return before !== after } },
      { id: 'container', label: B('The card stacks in a 300px container and goes side by side in a 700px one', 'Card 300px container mein stack hota hai aur 700px mein side by side'), hint: B('.wrap { container-type: inline-size; } @container (min-width: 500px) { … }', '.wrap { container-type: inline-size; } @container (min-width: 500px) { … }'), test: (c) => { const wrap = c.$('.wrap') as HTMLElement | null, t = c.$('.thumb'), b = c.$('.body'); if (!wrap || !t || !b) return false; const at = (w: number) => { wrap.style.width = `${w}px`; return { tr: t.getBoundingClientRect(), br: b.getBoundingClientRect() } }; const n = at(300), w = at(700); wrap.style.width = ''; return n.br.top >= n.tr.bottom - 1 && w.br.left >= w.tr.right - 1 && Math.abs(w.br.top - w.tr.top) < 40 } },
    ],
  },
  quiz: [
    { q: B('What does clamp(24px, 4vw, 48px) return at a very wide viewport?', 'Bahut wide viewport par clamp(24px, 4vw, 48px) kya deta hai?'), options: [B('48px', '48px'), B('24px', '24px'), B('4vw always', 'Hamesha 4vw'), B('0', '0')], answer: 0, why: B('The preferred value is capped by the maximum.', 'Preferred value maximum se cap hoti hai.') },
    { q: B('What must exist for @container (min-width: 500px) to match?', '@container (min-width: 500px) match karne ke liye kya hona chahiye?'), options: [B('An ancestor with container-type', 'container-type wala ancestor'), B('A media query', 'Media query'), B('A class named container', 'container naam ki class'), B('JavaScript', 'JavaScript')], answer: 0, why: B('The query measures the nearest container ancestor.', 'Query sabse paas ke container ancestor ko naapti hai.') },
    { q: B('What does label:has(input:checked) select?', 'label:has(input:checked) kise chunta hai?'), options: [B('A label that contains a checked input', 'Wo label jisme checked input ho'), B('The input', 'Input'), B('Every label', 'Har label'), B('Nothing', 'Kuch nahi')], answer: 0, why: B(':has() matches an element by what it contains.', ':has() element ko uske content se match karta hai.') },
    { q: B('Why use aspect-ratio on images?', 'Images par aspect-ratio kyon lagate hain?'), options: [B('It reserves space and avoids layout shift', 'Jagah reserve karta hai aur layout shift rokta hai'), B('It makes images load faster', 'Images tez load hoti hain'), B('It adds borders', 'Borders jodta hai'), B('It changes colours', 'Colours badalta hai')], answer: 0, why: B('The browser knows the shape before the image arrives.', 'Image aane se pehle hi browser ko shape pata hota hai.') },
  ],
}

const goodFocus = (r: CSSStyleRule) => (r.style.outlineStyle !== '' && r.style.outlineStyle !== 'none' && parseFloat(r.style.outlineWidth) >= 2) || (r.style.boxShadow !== '' && r.style.boxShadow !== 'none')

export const C14: CssLesson = {
  id: 'accessibility-performance', level: 'Advanced', minutes: 40, prerequisites: ['pseudo-classes-elements', 'colors-typography', 'responsive'],
  title: B('Accessible and Fast CSS', 'Accessible aur Fast CSS'),
  summary: B('Contrast, visible focus, touch-target size, skip links and the CSS habits that keep pages fast and stable.', 'Contrast, dikhne wala focus, touch-target size, skip links aur wo CSS aadatein jo pages ko fast aur stable rakhti hain.'),
  objectives: [
    B('Meet colour contrast requirements', 'Colour contrast ki zarooratein poori karo'),
    B('Give keyboard users visible focus and a skip link', 'Keyboard users ko dikhne wala focus aur skip link do'),
    B('Size touch targets for fingers', 'Touch targets ko ungliyon ke hisaab se size do'),
    B('Avoid layout shift and wasted CSS', 'Layout shift aur bekar CSS se bacho'),
  ],
  theory: {
    sections: [
      { title: B('Contrast and colour', 'Contrast aur colour'),
        body: B('Text needs at least 4.5:1 contrast against its actual background (3:1 for large text). Do not use colour alone to show meaning, such as red for errors with no icon or text. Respect user preferences with @media (prefers-color-scheme) and (prefers-reduced-motion).', 'Text ko apne asli background se kam se kam 4.5:1 contrast chahiye (bade text ke liye 3:1). Meaning dikhane ke liye sirf colour mat use karo, jaise bina icon ya text ke errors ke liye laal. @media (prefers-color-scheme) aur (prefers-reduced-motion) se user preferences ka samman karo.') },
      { title: B('Focus, targets and skip links', 'Focus, targets aur skip links'),
        body: B('Keep a clear focus ring (at least 2px, high contrast). Make touch targets at least 44 by 44 CSS pixels so they are easy to hit. A skip link is the first focusable link; it can be hidden off-screen but must slide into view when focused so keyboard users can jump past the navigation.', 'Saaf focus ring rakho (kam se kam 2px, high contrast). Touch targets kam se kam 44 by 44 CSS pixels rakho taaki dabana aasaan ho. Skip link pehla focusable link hota hai; wo off-screen chhupa ho sakta hai par focus milne par view mein aana chahiye taaki keyboard users navigation ko chhod sakein.'),
        code: { lang: 'css', code: '.skip { position: absolute; top: -60px; }\n.skip:focus { top: 8px; }\n.cta { min-width: 44px; min-height: 44px; }\n.cta:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }' } },
      { title: B('Fast, stable CSS', 'Fast, stable CSS'),
        body: B('Reserve space for images (width and height attributes or aspect-ratio) so the page does not jump. Animate transform and opacity only. Ship only the CSS a page needs, avoid very deep selectors and large blocking stylesheets, and load fonts with font-display: swap. Layout shift, load speed and responsiveness are measured by Core Web Vitals.', 'Images ke liye jagah reserve karo (width aur height attributes ya aspect-ratio) taaki page jump na kare. Sirf transform aur opacity animate karo. Page ko sirf zaruri CSS do, bahut gehre selectors aur bade blocking stylesheets se bacho, aur fonts ko font-display: swap se load karo. Layout shift, load speed aur responsiveness Core Web Vitals se naape jate hain.') },
    ],
    terms: [
      { term: 'Touch target', en: 'The tappable area of a control.', hi: 'Control ka tap karne layak hissa.' },
      { term: 'Skip link', en: 'A link that lets keyboard users jump past repeated navigation.', hi: 'Link jo keyboard users ko baar baar aane wale navigation ko chhodne deta hai.' },
      { term: 'Layout shift', en: 'Unexpected movement of content while loading (CLS).', hi: 'Loading ke dauran content ka anapekshit hilna (CLS).' },
      { term: 'Core Web Vitals', en: 'Google\'s metrics for loading, interactivity and visual stability.', hi: 'Loading, interactivity aur visual stability ke Google ke metrics.' },
    ],
    mistakes: [
      { problem: B('Light grey text on white', 'Safed par halka grey text'), fix: B('Measure contrast; use the ratio, not your eyes.', 'Contrast naapo; aankhon ki jagah ratio use karo.') },
      { problem: B('outline: none on focus', 'Focus par outline: none'), fix: B('Replace it with a visible style.', 'Use dikhne wali style se badlo.') },
      { problem: B('Tiny tap targets', 'Bahut chhote tap targets'), fix: B('Use padding or min-height to reach 44px.', '44px tak pahunchne ke liye padding ya min-height use karo.') },
    ],
    practices: [B('Test with keyboard only, zoom to 200%, and a contrast checker.', 'Sirf keyboard se, 200% zoom par, aur contrast checker se test karo.'), B('Treat accessibility as part of the design, not a final pass.', 'Accessibility ko design ka hissa maano, aakhri pass nahi.')],
    notes: [{ label: 'Accessibility', text: B('Passing these checks is a good start, not a full audit: real assistive-technology testing is still needed.', 'Ye checks pass karna achhi shuruaat hai, poora audit nahi: asli assistive-technology testing phir bhi zaruri hai.') }, { label: 'Performance', text: B('Explicit image sizes protect the Cumulative Layout Shift score.', 'Explicit image sizes Cumulative Layout Shift score ko bachate hain.') }],
  },
  visual: {
    kind: 'inspector', demoHtml: '<p class="lead">Fresh fruit, delivered daily to your door.</p>\n<button class="cta">Buy now</button>', demoCss: '.lead { color: #9ca3af; background: #ffffff; font-size: 1.125rem; padding: 12px; }\n.cta { padding: 0 4px; font-size: 12px; }',
    caption: B('Click the paragraph: the lab computes its real WCAG contrast ratio from the browser\'s colours. Click the button to read its actual size against the 44px target.', 'Paragraph par click karo: lab browser ke colours se uska asli WCAG contrast ratio nikalta hai. Button par click karke 44px target ke mukable uska asli size padho.'),
    inspect: ['color', 'background-color', 'font-size', 'width', 'height', 'outline-style'],
  },
  showMe: {
    steps: [
      { title: B('Fix low contrast', 'Kam contrast theek karo'), doIt: B('Same layout, darker text.', 'Wahi layout, gehra text.'), html: '<p class="a">Hard to read</p>\n<p class="b">Easy to read</p>', css: 'p { background: #fff; padding: 8px; }\n.a { color: #b0b7c3; }\n.b { color: #1e293b; }', expected: B('The second line is clearly readable, the first barely.', 'Doosri line saaf padhne layak hai, pehli mushkil se.') },
      { title: B('A comfortable touch target', 'Aaramdayak touch target'), doIt: B('min-height makes it easy to tap.', 'min-height se dabana aasaan hota hai.'), html: '<button class="s">Small</button> <button class="l">Comfortable</button>', css: '.s { font-size: 12px; padding: 0 4px; }\n.l { min-width: 44px; min-height: 44px; padding: 0 16px; font-size: 1rem; }', expected: B('The second button is at least 44px tall.', 'Doosra button kam se kam 44px ooncha hai.') },
      { title: B('A skip link', 'Skip link'), doIt: B('Press Tab: the link slides into view.', 'Tab dabao: link view mein aata hai.'), html: '<a class="skip" href="#main">Skip to content</a>\n<main id="main"><p>Main content</p></main>', css: '.skip { position: absolute; left: 8px; top: -60px; background: #fde68a; padding: 8px 12px; }\n.skip:focus { top: 8px; }', expected: B('Hidden until it receives keyboard focus, then it appears at the top-left.', 'Keyboard focus milne tak chhupa rehta hai, phir top-left mein dikhta hai.') },
    ],
    troubleshooting: [
      { problem: B('My focus ring is clipped', 'Mera focus ring kat gaya'), fix: B('A parent with overflow: hidden clips it. Use outline-offset or remove the clipping.', 'overflow: hidden wala parent use kaat deta hai. outline-offset use karo ya clipping hatao.') },
      { problem: B('Contrast passes in light mode but fails in dark', 'Contrast light mode mein pass par dark mein fail'), fix: B('Check each theme separately.', 'Har theme ko alag check karo.') },
    ],
  },
  practice: {
    task: B('Make the page accessible: the .lead paragraph must have at least 4.5:1 contrast against its real background; both .cta and .menu must be at least 44 by 44px; both must show a visible keyboard focus ring (outline of 2px or more on :focus or :focus-visible) and no rule may remove outlines; the .skip link must be off-screen normally and slide into view when it receives focus; and the hero image must reserve its space with width and height attributes.', 'Page ko accessible banao: .lead paragraph ka asli background par kam se kam 4.5:1 contrast ho; .cta aur .menu dono kam se kam 44 by 44px hon; dono ka keyboard focus ring dikhe (:focus ya :focus-visible par 2px ya zyada outline) aur koi rule outline na hataye; .skip link normal mein off-screen ho aur focus milne par view mein aaye; aur hero image width aur height attributes se apni jagah reserve kare.'),
    starterHtml: `<a class="skip" href="#main">Skip to content</a>\n<header class="top"><button class="menu">Menu</button></header>\n<main id="main">\n  <p class="lead">Fresh fruit, delivered daily to your door.</p>\n  <button class="cta">Buy now</button>\n  <img class="hero" src="${THUMB}" alt="Fruit basket">\n</main>`,
    starterCss: '.lead { color: #9ca3af; background: #ffffff; font-size: 1.125rem; }\n.cta, .menu { padding: 0 4px; font-size: 12px; }\n.cta:focus, .menu:focus { outline: none; }\n.skip { position: absolute; left: 8px; top: 8px; }\n',
    solutionHtml: `<a class="skip" href="#main">Skip to content</a>\n<header class="top"><button class="menu">Menu</button></header>\n<main id="main">\n  <p class="lead">Fresh fruit, delivered daily to your door.</p>\n  <button class="cta">Buy now</button>\n  <img class="hero" src="${THUMB}" alt="Fruit basket" width="120" height="80">\n</main>`,
    solutionCss: '.skip { position: absolute; left: 8px; top: -60px; background: #fff; padding: 8px 12px; }\n.skip:focus { top: 8px; }\n.lead { color: #1e293b; background: #f8fafc; font-size: 1.125rem; }\n.cta, .menu { min-width: 44px; min-height: 44px; padding: 0 16px; font-size: 1rem; }\n.cta:focus-visible, .menu:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }',
    checks: [
      { id: 'contrast', label: B('.lead has at least 4.5:1 contrast on its real background', '.lead ka asli background par kam se kam 4.5:1 contrast hai'), hint: B('Darker text, or a darker/lighter background.', 'Gehra text, ya gehra/halka background.'), test: (c) => { const fg = parseRgb(c.cs('.lead', 'color')); const bg = effectiveBg(c, '.lead'); return !!fg && contrastRatio([fg[0], fg[1], fg[2]], [bg[0], bg[1], bg[2]]) >= 4.5 } },
      { id: 'target', label: B('.cta and .menu are at least 44 x 44px', '.cta aur .menu kam se kam 44 x 44px hain'), hint: B('min-width: 44px; min-height: 44px;', 'min-width: 44px; min-height: 44px;'), test: (c) => ['.cta', '.menu'].every((s) => { const r = c.rect(s); return !!r && r.width >= 44 && r.height >= 44 }) },
      { id: 'focus-ring', label: B('.cta and .menu show a visible focus ring and no outline is removed', '.cta aur .menu ka focus ring dikhta hai aur koi outline hataya nahi gaya'), hint: B('.cta:focus-visible, .menu:focus-visible { outline: 3px solid …; }', '.cta:focus-visible, .menu:focus-visible { outline: 3px solid …; }'), test: (c) => { const rs = styleRules(c).filter((r) => /:focus/.test(r.selectorText)); const covers = (cls: string) => rs.some((r) => r.selectorText.split(',').some((s) => s.includes(cls) && /:focus/.test(s)) && goodFocus(r)); const removed = rs.some((r) => (r.style.outlineStyle === 'none' || r.style.outlineWidth === '0px') && !r.style.boxShadow); return covers('.cta') && covers('.menu') && !removed } },
      { id: 'skip', label: B('The skip link is off-screen until it receives focus', 'Skip link focus milne tak off-screen rehta hai'), hint: B('.skip { top: -60px; } .skip:focus { top: 8px; }  (the check applies your :focus rules to the link, because the preview frame itself is not focused)', '.skip { top: -60px; } .skip:focus { top: 8px; }  (check aapke :focus rules ko link par lagakar dekhta hai, kyunki preview frame khud focused nahi hota)'), test: (c) => { const el = c.$('.skip') as HTMLElement | null; if (!el) return false; const hidden = () => { const r = el.getBoundingClientRect(); return r.bottom <= 0 || r.right <= 0 || (r.width <= 1 && r.height <= 1) }; const wasHidden = hidden(); const shown = withForcedFocus(c, el, () => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.width > 1 && r.height > 1 }); return wasHidden && shown } },
      { id: 'img-dim', label: B('The hero image reserves its space (width and height, or aspect-ratio)', 'Hero image apni jagah reserve karti hai (width aur height, ya aspect-ratio)'), hint: B('<img width="120" height="80" …>', '<img width="120" height="80" …>'), test: (c) => { const i = c.$('.hero'); return !!i && ((num(i.getAttribute('width') ?? '') > 0 && num(i.getAttribute('height') ?? '') > 0) || c.cs(i, 'aspect-ratio') !== 'auto') } },
    ],
  },
  quiz: [
    { q: B('What is the AA contrast ratio for normal text?', 'Normal text ke liye AA contrast ratio kitna hai?'), options: [B('4.5:1', '4.5:1'), B('2:1', '2:1'), B('3:1 always', 'Hamesha 3:1'), B('1:1', '1:1')], answer: 0, why: B('3:1 is for large text only.', '3:1 sirf bade text ke liye hai.') },
    { q: B('How big should a touch target be?', 'Touch target kitna bada hona chahiye?'), options: [B('At least about 44 by 44 CSS px', 'Kam se kam lagbhag 44 by 44 CSS px'), B('10 by 10 px', '10 by 10 px'), B('As small as possible', 'Jitna ho sake chhota'), B('Exactly 1em', 'Ekdum 1em')], answer: 0, why: B('Large enough for a fingertip.', 'Ungli ke liye kaafi bada.') },
    { q: B('What does a skip link do?', 'Skip link kya karta hai?'), options: [B('Lets keyboard users jump past repeated navigation', 'Keyboard users ko baar baar aane wale navigation ko chhodne deta hai'), B('Skips an animation', 'Animation chhodta hai'), B('Skips loading CSS', 'CSS loading chhodta hai'), B('Opens a new tab', 'Naya tab kholta hai')], answer: 0, why: B('It is shown when focused so keyboard users can reach main content quickly.', 'Focus milne par dikhta hai taaki keyboard users jaldi main content tak pahunch sakein.') },
    { q: B('How do explicit image dimensions help performance?', 'Explicit image dimensions performance mein kaise madad karti hain?'), options: [B('They prevent layout shift while the image loads', 'Image load hote waqt layout shift rokti hain'), B('They compress the image', 'Image compress karti hain'), B('They cache CSS', 'CSS cache karti hain'), B('They remove alt text', 'alt text hatati hain')], answer: 0, why: B('The browser reserves the right amount of space immediately.', 'Browser turant sahi jagah reserve kar leta hai.') },
  ],
}

export const F5: Record<string, CssFixture> = {
  'modern-css': {
    alternatives: [
      { name: 'px clamp, decimal ratio, flex container card', apply: setCss('.title { font-size: clamp(24px, calc(16px + 3vw), 48px); }\n.wrap { container-type: inline-size; }\n.card { display: flex; flex-direction: column; gap: 12px; background: #f1f5f9; padding: 12px; }\n@container (min-width: 480px) { .card { flex-direction: row; align-items: flex-start; } .thumb { width: 180px; flex: none; } .body { flex: 1; } }\n.thumb { display: block; width: 100%; aspect-ratio: 1.7778; object-fit: cover; }\n.field { display: block; padding: 8px; }\n.field:has(:checked) { background: #fef9c3; }') },
    ],
    mutations: [
      { name: 'fixed font size', apply: cssRep('font-size: clamp(1.5rem, 1rem + 3vw, 3rem);', 'font-size: 2rem;'), breaks: ['fluid-type'] },
      { name: 'no maximum', apply: cssRep('clamp(1.5rem, 1rem + 3vw, 3rem)', 'calc(1rem + 3vw)'), breaks: ['fluid-type'] },
      { name: 'minimum too small', apply: cssRep('clamp(1.5rem, 1rem + 3vw, 3rem)', 'clamp(1rem, 0.2rem + 1vw, 3rem)'), breaks: ['fluid-type'] },
      { name: 'no aspect ratio', apply: cssRep(' aspect-ratio: 16 / 9;', ''), breaks: ['aspect'] },
      { name: 'square thumbnail', apply: cssRep('aspect-ratio: 16 / 9', 'aspect-ratio: 1 / 1'), breaks: ['aspect'] },
      { name: 'no :has rule', apply: cssRep('.field:has(input:checked) { background: #dcfce7; }', ''), breaks: ['has'] },
      { name: ':has watches the wrong state', apply: cssRep(':has(input:checked)', ':has(input:disabled)'), breaks: ['has'] },
      { name: 'media query instead of container query', apply: cssRep('@container (min-width: 500px)', '@media (min-width: 500px)'), breaks: ['container'] },
      { name: 'no container-type', apply: cssRep('.wrap { container-type: inline-size; }\n', ''), breaks: ['container'] },
    ],
  },
  'accessibility-performance': {
    alternatives: [
      { name: 'dark lead, :focus rings, fixed size buttons and clipped skip link', apply: setCss('.skip { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n.skip:focus { width: auto; height: auto; clip: auto; background: #fff; padding: 8px 12px; left: 8px; top: 8px; }\n.lead { color: #ffffff; background: #0f172a; font-size: 1.125rem; }\n.cta, .menu { padding: 14px 20px; font-size: 1rem; line-height: 1.2; }\n.cta:focus, .menu:focus { outline: 3px solid #2563eb; outline-offset: 2px; }') },
    ],
    mutations: [
      { name: 'low contrast', apply: cssRep('color: #1e293b; background: #f8fafc;', 'color: #94a3b8; background: #ffffff;'), breaks: ['contrast'] },
      { name: 'small targets', apply: cssRep(' min-width: 44px; min-height: 44px;', ''), breaks: ['target'] },
      { name: 'outline removed', apply: cssRep('outline: 3px solid #f59e0b; outline-offset: 2px;', 'outline: none;'), breaks: ['focus-ring'] },
      { name: 'no focus styles', apply: cssRep(/\.cta:focus-visible[^\n]*$/, ''), breaks: ['focus-ring'] },
      { name: 'only the cta has a ring', apply: cssRep('.cta:focus-visible, .menu:focus-visible', '.cta:focus-visible'), breaks: ['focus-ring'] },
      { name: 'outline removed on another element', apply: addCss('a:focus { outline: none; }'), breaks: ['focus-ring'] },
      { name: 'skip link always visible', apply: cssRep('top: -60px;', 'top: 8px;'), breaks: ['skip'] },
      { name: 'skip link never appears', apply: cssRep('.skip:focus { top: 8px; }\n', ''), breaks: ['skip'] },
      { name: 'image without dimensions', apply: (s) => htmlRep(' width="120" height="80"', '')(s), breaks: ['img-dim'] },
    ],
  },
}
