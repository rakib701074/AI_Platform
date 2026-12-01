import { B } from '../../html/helpers'
import { num, sameColor, toRgb, styleRules, resolvePx, ruleText } from '../cssRun'
import type { CssCtx, CssFixture, CssLesson } from '../types'
import { addCss, cssRep, setCss } from './fixtures1'

const secs = (v: string) => v.split(',').map((x) => parseFloat(x))
const kf = (c: CssCtx) => c.rules().filter((r): r is CSSKeyframesRule => r.constructor.name === 'CSSKeyframesRule' || 'keyText' in (r as object) === false && (r as CSSKeyframesRule).name !== undefined && (r as CSSRule).cssText.startsWith('@keyframes'))

export const C10: CssLesson = {
  id: 'transitions-animations', level: 'Intermediate', minutes: 35, prerequisites: ['display-positioning'],
  title: B('Transitions and Animations', 'Transitions aur Animations'),
  summary: B('Smooth state changes with transitions, repeating motion with keyframes, easing, and respecting reduced-motion preferences.', 'Transitions se smooth state changes, keyframes se repeating motion, easing, aur reduced-motion preferences ka samman.'),
  objectives: [
    B('Write a transition with property, duration and easing', 'Property, duration aur easing wala transition likho'),
    B('Create a keyframe animation', 'Keyframe animation banao'),
    B('Choose cheap properties to animate', 'Animate karne ke liye sasti properties chuno'),
    B('Honour prefers-reduced-motion', 'prefers-reduced-motion ka samman karo'),
  ],
  theory: {
    sections: [
      { title: B('Transitions', 'Transitions'),
        body: B('A transition animates a property from its old value to its new one when the value changes, for example on :hover. List the properties instead of using all: transition: background-color 200ms ease, transform 200ms ease. Around 100 to 300ms feels responsive. A property can only transition between values the browser can interpolate.', 'Transition property ko purani value se nayi value tak animate karta hai jab value badalti hai, jaise :hover par. all ki jagah properties likho: transition: background-color 200ms ease, transform 200ms ease. Lagbhag 100 se 300ms responsive lagta hai. Property sirf un values ke beech transition kar sakti hai jinke beech browser interpolate kar sake.'),
        code: { lang: 'css', code: '.btn { transition: background-color 200ms ease, transform 200ms ease; }\n.btn:hover { background-color: #1d4ed8; transform: translateY(-2px); }' } },
      { title: B('Keyframe animations', 'Keyframe animations'),
        body: B('@keyframes names a sequence of states; the animation property plays it: animation: spin 1s linear infinite. Use it for motion that runs on its own, such as spinners. animation-fill-mode, delay and direction control how it starts and ends.', '@keyframes states ke sequence ko naam deta hai; animation property use chalati hai: animation: spin 1s linear infinite. Aise motion ke liye use karo jo apne aap chale, jaise spinners. animation-fill-mode, delay aur direction tay karte hain wo kaise shuru aur khatam ho.'),
        code: { lang: 'css', code: '@keyframes spin { to { transform: rotate(360deg); } }\n.spinner { animation: spin 1s linear infinite; }' } },
      { title: B('Easing and performance', 'Easing aur performance'),
        body: B('Easing shapes speed over time: linear is constant, ease-in starts slow, ease-out ends slow, ease-in-out both. Animate transform and opacity: the browser can run them on the GPU without re-laying out the page. Animating width, height, top or margin forces layout every frame.', 'Easing time ke saath speed ka shape tay karta hai: linear constant hai, ease-in dheere shuru, ease-out dheere khatam, ease-in-out dono. transform aur opacity animate karo: browser unhe page ko dobara layout kiye bina GPU par chala sakta hai. width, height, top ya margin animate karne se har frame layout lagta hai.') },
      { title: B('Respect reduced motion', 'Reduced motion ka samman'),
        body: B('Some people get dizzy or distracted from motion. Wrap or override animations in @media (prefers-reduced-motion: reduce) to switch them off or make them gentle. This is an accessibility requirement for large or looping motion.', 'Kuch logon ko motion se chakkar ya distraction hota hai. Animations ko @media (prefers-reduced-motion: reduce) mein band ya halka karo. Bade ya looping motion ke liye ye accessibility ki zaroorat hai.'),
        code: { lang: 'css', code: '@media (prefers-reduced-motion: reduce) {\n  .spinner { animation: none; }\n}' } },
    ],
    terms: [
      { term: 'Interpolation', en: 'Computing the in-between values of an animation.', hi: 'Animation ke beech ki values nikalna.' },
      { term: 'Keyframe', en: 'A defined state at a point of an animation.', hi: 'Animation ke ek point par tay ki hui state.' },
      { term: 'Easing', en: 'How speed changes over the animation time.', hi: 'Animation ke time mein speed kaise badalti hai.' },
      { term: 'Compositing', en: 'Combining layers on the GPU, cheap for transform and opacity.', hi: 'GPU par layers jodna, transform aur opacity ke liye sasta.' },
    ],
    mistakes: [
      { problem: B('transition: all', 'transition: all'), fix: B('List only the properties you mean to animate.', 'Sirf wahi properties likho jo animate karni hain.') },
      { problem: B('Animating width, height or top', 'width, height ya top animate karna'), fix: B('Prefer transform: translate/scale and opacity.', 'transform: translate/scale aur opacity ko tarjeeh do.') },
      { problem: B('Long, looping motion with no way to stop it', 'Lambi looping motion jisko rokne ka tarika nahi'), fix: B('Respect prefers-reduced-motion and avoid autoplaying loops.', 'prefers-reduced-motion maano aur autoplay loops se bacho.') },
    ],
    practices: [B('Keep UI transitions between 100 and 300ms.', 'UI transitions 100 se 300ms ke beech rakho.'), B('Use motion to explain change, not to decorate.', 'Motion ko badlav samjhane ke liye use karo, sajawat ke liye nahi.')],
    notes: [{ label: 'Accessibility', text: B('prefers-reduced-motion is checked in this lesson\'s task because it affects real users.', 'Is lesson ke task mein prefers-reduced-motion check hota hai kyunki ye asli users ko prabhavit karta hai.') }, { label: 'Performance', text: B('Compositor-only animations (transform, opacity) stay smooth even when the main thread is busy.', 'Compositor-only animations (transform, opacity) main thread vyast hone par bhi smooth rehti hain.') }],
  },
  visual: {
    kind: 'animation', demoHtml: '<div class="stage"><div class="ball"></div></div>', demoCss: '',
    caption: B('Pick easing, duration and delay, then scrub the timeline. The curve is calculated and the real browser animation is driven to the same moment.', 'Easing, duration aur delay chuno, phir timeline scrub karo. Curve calculate hota hai aur asli browser animation usi moment par chalayi jati hai.'),
  },
  showMe: {
    steps: [
      { title: B('A hover transition', 'Hover transition'), doIt: B('Move the pointer over the button.', 'Pointer ko button par le jao.'), html: '<button class="b">Hover me</button>', css: '.b { background: #2563eb; color: #fff; border: 0; padding: 10px 18px; transition: background-color 200ms ease, transform 200ms ease; }\n.b:hover { background: #1d4ed8; transform: translateY(-3px); }', expected: B('The button smoothly darkens and lifts instead of jumping.', 'Button jump karne ki jagah smoothly gehra hota hai aur uthta hai.') },
      { title: B('A looping spinner', 'Looping spinner'), doIt: B('@keyframes plus animation.', '@keyframes aur animation.'), html: '<div class="s"></div>', css: '.s { width: 36px; height: 36px; border: 5px solid #cbd5e1; border-top-color: #2563eb; border-radius: 50%; animation: spin 1s linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }', expected: B('A circle spins forever.', 'Ek circle hamesha ghoomta hai.') },
      { title: B('Switch motion off for users who ask', 'Jo kahein unke liye motion band karo'), doIt: B('Turn on "reduce motion" in your OS to see the spinner stop.', 'Apne OS mein "reduce motion" on karo aur spinner ko rukte dekho.'), html: '<div class="s"></div>', css: '.s { width: 36px; height: 36px; border: 5px solid #cbd5e1; border-top-color: #2563eb; border-radius: 50%; animation: spin 1s linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }\n@media (prefers-reduced-motion: reduce) { .s { animation: none; } }', expected: B('Normally it spins; with reduced motion it stays still.', 'Normal mein ghoomta hai; reduced motion mein ruka rehta hai.') },
    ],
    troubleshooting: [
      { problem: B('My transition does not run', 'Mera transition nahi chal raha'), fix: B('The property must change between two values that can be interpolated; display: none to block and auto heights do not animate.', 'Property do aisi values ke beech badalni chahiye jo interpolate ho sakein; display: none se block aur auto height animate nahi hote.') },
      { problem: B('The animation stutters', 'Animation atakti hai'), fix: B('You may be animating a layout property. Switch to transform or opacity.', 'Shayad aap layout property animate kar rahe ho. transform ya opacity par jao.') },
    ],
  },
  practice: {
    task: B('Add motion to the page: .btn must transition background-color and transform (not "all"), each lasting 100 to 400ms, and have a :hover rule that changes both; .spinner must run a keyframe animation (a real @keyframes with at least two keyframes) that is infinite and lasts at least 0.5s, and it must be running now; and inside @media (prefers-reduced-motion: reduce) switch the motion off.', 'Page mein motion jodo: .btn background-color aur transform ko transition kare ("all" nahi), har ek 100 se 400ms ka, aur dono badalne wala :hover rule ho; .spinner asli @keyframes (kam se kam do keyframes) wali infinite animation chalaye jo kam se kam 0.5s ki ho, aur wo abhi chal rahi ho; aur @media (prefers-reduced-motion: reduce) ke andar motion band karo.'),
    starterHtml: '<button class="btn">Hover me</button>\n<div class="spinner"></div>',
    starterCss: '.btn { background-color: #2563eb; color: #fff; padding: 8px 16px; border: 0; }\n.spinner { width: 32px; height: 32px; margin: 16px; border: 4px solid #cbd5e1; border-top-color: #2563eb; border-radius: 50%; }\n',
    solutionHtml: '<button class="btn">Hover me</button>\n<div class="spinner"></div>',
    solutionCss: '.btn { background-color: #2563eb; color: #fff; padding: 8px 16px; border: 0; transition: background-color 200ms ease, transform 200ms ease; }\n.btn:hover { background-color: #1d4ed8; transform: translateY(-2px); }\n.spinner { width: 32px; height: 32px; margin: 16px; border: 4px solid #cbd5e1; border-top-color: #2563eb; border-radius: 50%; animation: spin 1s linear infinite; }\n@keyframes spin { to { transform: rotate(360deg); } }\n@media (prefers-reduced-motion: reduce) {\n  .spinner { animation: none; }\n  .btn { transition: none; }\n}',
    checks: [
      { id: 'transition', label: B('.btn transitions background-color and transform (not all), each 100 to 400ms', '.btn background-color aur transform transition karta hai (all nahi), har ek 100 se 400ms'), hint: B('transition: background-color 200ms ease, transform 200ms ease;', 'transition: background-color 200ms ease, transform 200ms ease;'), test: (c) => { const props = c.cs('.btn', 'transition-property').split(',').map((s) => s.trim()); const dur = secs(c.cs('.btn', 'transition-duration')); const i1 = props.indexOf('background-color'), i2 = props.indexOf('transform'); const d = (i: number) => dur[i % dur.length]; return !props.includes('all') && i1 >= 0 && i2 >= 0 && [d(i1), d(i2)].every((x) => x >= 0.1 && x <= 0.4) } },
      { id: 'hover-rule', label: B('A .btn:hover rule changes both background-color and transform', '.btn:hover rule background-color aur transform dono badalta hai'), hint: B('.btn:hover { background-color: …; transform: …; }', '.btn:hover { background-color: …; transform: …; }'), test: (c) => styleRules(c).some((r) => /\.btn:hover/.test(r.selectorText) && r.style.getPropertyValue('background-color') !== '' && r.style.getPropertyValue('transform') !== '') },
      { id: 'spin', label: B('.spinner uses a real @keyframes: infinite and at least 0.5s', '.spinner asli @keyframes use karta hai: infinite aur kam se kam 0.5s'), hint: B('animation: spin 1s linear infinite;', 'animation: spin 1s linear infinite;'), test: (c) => { const name = c.cs('.spinner', 'animation-name'); const k = c.rules().find((r) => r.cssText.startsWith('@keyframes') && (r as CSSKeyframesRule).name === name) as CSSKeyframesRule | undefined; return name !== 'none' && !!k && k.cssRules.length >= 1 && c.cs('.spinner', 'animation-iteration-count') === 'infinite' && secs(c.cs('.spinner', 'animation-duration'))[0] >= 0.5 } },
      { id: 'running', label: B('The spinner animation is running right now', 'Spinner animation abhi chal rahi hai'), hint: B('The animation name must match an existing @keyframes.', 'Animation ka naam maujood @keyframes se match hona chahiye.'), test: (c) => { const el = c.$('.spinner') as (Element & { getAnimations?: () => Animation[] }) | null; return !!el?.getAnimations && el.getAnimations().length >= 1 } },
      { id: 'reduced', label: B('prefers-reduced-motion: reduce switches the motion off', 'prefers-reduced-motion: reduce motion band karta hai'), hint: B('@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }', '@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }'), test: (c) => c.rules().some((r) => 'media' in r && /prefers-reduced-motion/.test((r as CSSMediaRule).media.mediaText) && [...(r as CSSMediaRule).cssRules].some((x) => /(animation|transition)[^;]*\bnone\b|animation-duration:\s*0|transition-duration:\s*0/.test(x.cssText))) },
    ],
  },
  quiz: [
    { q: B('Which properties are cheapest to animate?', 'Kaun si properties animate karne ke liye sabse sasti hain?'), options: [B('transform and opacity', 'transform aur opacity'), B('width and height', 'width aur height'), B('top and left', 'top aur left'), B('margin', 'margin')], answer: 0, why: B('They can be composited on the GPU without relayout.', 'Unhe bina relayout ke GPU par composite kiya ja sakta hai.') },
    { q: B('Why avoid transition: all?', 'transition: all se kyon bachein?'), options: [B('It animates things you did not intend and is slower', 'Ye wo bhi animate karta hai jo aapne nahi chaha aur slow hai'), B('It is invalid CSS', 'Ye invalid CSS hai'), B('It stops hover', 'Ye hover rokta hai'), B('It disables colour', 'Ye colour band karta hai')], answer: 0, why: B('List the exact properties instead.', 'Iski jagah exact properties likho.') },
    { q: B('What does prefers-reduced-motion: reduce target?', 'prefers-reduced-motion: reduce kise target karta hai?'), options: [B('Users who asked their system for less motion', 'Un users ko jinhone system se kam motion maanga'), B('Slow connections', 'Slow connections'), B('Small screens', 'Chhoti screens'), B('Print', 'Print')], answer: 0, why: B('It is an operating-system setting exposed to CSS.', 'Ye operating-system setting hai jo CSS ko milti hai.') },
    { q: B('What names a keyframe animation?', 'Keyframe animation ko naam kaun deta hai?'), options: [B('@keyframes name { … }', '@keyframes name { … }'), B('@media name', '@media name'), B('::before name', '::before name'), B('#name', '#name')], answer: 0, why: B('The animation property then refers to that name.', 'Phir animation property us naam ko refer karti hai.') },
  ],
}

export const C11: CssLesson = {
  id: 'pseudo-classes-elements', level: 'Intermediate', minutes: 30, prerequisites: ['selectors-specificity'],
  title: B('Pseudo-classes and Pseudo-elements', 'Pseudo-classes aur Pseudo-elements'),
  summary: B(':hover, :focus-visible, :nth-child and :not for states and position, and ::before, ::after, ::first-letter to style generated parts.', ':hover, :focus-visible, :nth-child aur :not state aur position ke liye, aur ::before, ::after, ::first-letter generated hisson ko style karne ke liye.'),
  objectives: [
    B('Style states with :hover, :focus-visible and :checked', ':hover, :focus-visible aur :checked se states style karo'),
    B('Select by position and exclude with :not', 'Position se chuno aur :not se bahar rakho'),
    B('Add generated content with ::before and ::after', '::before aur ::after se generated content jodo'),
    B('Give keyboard users a visible focus style', 'Keyboard users ko dikhne wali focus style do'),
  ],
  theory: {
    sections: [
      { title: B('Pseudo-classes: state and position', 'Pseudo-classes: state aur position'),
        body: B('A pseudo-class (one colon) selects an element in a certain state or position: :hover when the pointer is over it, :focus when it has keyboard focus, :focus-visible when the browser shows a focus ring, :checked, :disabled, :first-child, :last-child, :nth-child(2n), :not(.x).', 'Pseudo-class (ek colon) kisi element ko ek khaas state ya position mein chunta hai: :hover jab pointer upar ho, :focus jab keyboard focus ho, :focus-visible jab browser focus ring dikhaye, :checked, :disabled, :first-child, :last-child, :nth-child(2n), :not(.x).'),
        code: { lang: 'css', code: 'a:hover { text-decoration: underline; }\nli:not(:last-child) { border-bottom: 1px solid #ddd; }' } },
      { title: B('Pseudo-elements: generated parts', 'Pseudo-elements: generated parts'),
        body: B('A pseudo-element (two colons) styles a part of an element: ::before and ::after insert generated content (they need the content property), ::first-letter and ::first-line style text parts, ::placeholder and ::marker style form hints and list markers. The generated text is not in the DOM, so screen readers may or may not read it: never put essential information only there.', 'Pseudo-element (do colons) element ke ek hisse ko style karta hai: ::before aur ::after generated content jodte hain (content property chahiye), ::first-letter aur ::first-line text ke hisse, ::placeholder aur ::marker form hints aur list markers. Generated text DOM mein nahi hota, isliye screen reader use padhe ya na padhe: zaruri jankari sirf wahan mat rakho.'),
        code: { lang: 'css', code: '.price::before { content: "$"; }\n.btn::after { content: " →"; }' } },
      { title: B('Focus styles', 'Focus styles'),
        body: B('Keyboard users depend on a visible focus indicator. Never write outline: none without a replacement. :focus-visible shows the ring for keyboard focus and usually not for mouse clicks, so you can make it bold without annoying mouse users.', 'Keyboard users ko dikhne wala focus indicator chahiye. Replacement ke bina outline: none kabhi mat likho. :focus-visible keyboard focus par ring dikhata hai aur aam taur par mouse click par nahi, isliye ise bold bana sakte ho bina mouse users ko pareshan kiye.'),
        code: { lang: 'css', code: '.field:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }' } },
    ],
    terms: [
      { term: 'Pseudo-class', en: 'A keyword starting with : that selects a state or position.', hi: ': se shuru hone wala keyword jo state ya position chunta hai.' },
      { term: 'Pseudo-element', en: 'A keyword starting with :: that styles a part of an element.', hi: ':: se shuru hone wala keyword jo element ke hisse ko style karta hai.' },
      { term: ':focus-visible', en: 'Focus that the browser decides should show a ring, mainly keyboard focus.', hi: 'Wo focus jisme browser ring dikhana tay karta hai, mukhya roop se keyboard focus.' },
    ],
    mistakes: [
      { problem: B('::before without content', '::before bina content ke'), fix: B('Nothing renders unless content is set, even content: "".', 'content set kiye bina kuch render nahi hota, content: "" bhi chalega.') },
      { problem: B('Removing the focus outline', 'Focus outline hatana'), fix: B('Style :focus-visible instead of removing it.', 'Hatane ki jagah :focus-visible ko style karo.') },
      { problem: B('Hover-only information', 'Sirf hover par aane wali jankari'), fix: B('Touch and keyboard users cannot hover. Provide another way.', 'Touch aur keyboard users hover nahi kar sakte. Doosra tarika do.') },
    ],
    practices: [B('Give every interactive element hover, focus and active states.', 'Har interactive element ko hover, focus aur active states do.'), B('Use pseudo-elements for decoration, not essential content.', 'Pseudo-elements sajawat ke liye use karo, zaruri content ke liye nahi.')],
    notes: [{ label: 'Accessibility', text: B('A visible focus ring is a WCAG requirement (2.4.7). This lesson\'s task checks for it.', 'Dikhne wala focus ring WCAG ki zaroorat hai (2.4.7). Is lesson ka task use check karta hai.') }],
  },
  visual: {
    kind: 'selector', demoHtml: '<ul class="faq">\n  <li>First question</li>\n  <li>Second question</li>\n  <li>Third question</li>\n  <li>Fourth question</li>\n</ul>\n<p class="price">49.99</p>\n<a class="btn" href="#">Buy now</a>', demoCss: '',
    caption: B('Try :first-child, :last-child, :nth-child(2n), :not(:last-child) and see which elements the browser matches.', ':first-child, :last-child, :nth-child(2n), :not(:last-child) try karo aur dekho browser kin elements ko match karta hai.'),
  },
  showMe: {
    steps: [
      { title: B('Hover and focus states', 'Hover aur focus states'), doIt: B('Move over the link and press Tab to focus it.', 'Link par pointer le jao aur Tab dabake focus karo.'), html: '<a class="b" href="#">Click me</a>', css: '.b { display: inline-block; padding: 10px 16px; background: #2563eb; color: #fff; text-decoration: none; }\n.b:hover { background: #1d4ed8; }\n.b:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }', expected: B('The background darkens on hover; keyboard focus shows an amber ring.', 'Hover par background gehra hota hai; keyboard focus par amber ring dikhti hai.') },
      { title: B('Separators between items only', 'Sirf items ke beech lines'), doIt: B(':not(:last-child) skips the final item.', ':not(:last-child) aakhri item ko chhod deta hai.'), html: '<ul class="l"><li>One</li><li>Two</li><li>Three</li></ul>', css: '.l { list-style: none; padding: 0; }\n.l li { padding: 8px 0; }\n.l li:not(:last-child) { border-bottom: 1px solid #cbd5e1; }', expected: B('Lines appear between items but not under the last one.', 'Lines items ke beech aati hain par aakhri ke neeche nahi.') },
      { title: B('Generated content', 'Generated content'), doIt: B('::before adds a currency symbol without touching the HTML.', '::before HTML ko chhue bina currency symbol jodta hai.'), html: '<p class="price">49.99</p>', css: '.price::before { content: "$"; color: #16a34a; font-weight: 700; }', expected: B('The page shows $49.99; the HTML still contains only 49.99.', 'Page par $49.99 dikhta hai; HTML mein ab bhi sirf 49.99 hai.') },
    ],
    troubleshooting: [
      { problem: B('My ::before shows nothing', 'Mera ::before kuch nahi dikhata'), fix: B('Add the content property.', 'content property jodo.') },
      { problem: B(':focus-visible styles do not show when I click', 'Click karne par :focus-visible styles nahi dikhti'), fix: B('That is intended: it targets keyboard focus. Press Tab.', 'Ye intended hai: wo keyboard focus ko target karta hai. Tab dabao.') },
    ],
  },
  practice: {
    task: B('Style the page: .price shows a "$" before the number using ::before; .btn gets an arrow "→" after its text using ::after and a :hover rule that changes its background; the .faq list items have a 1px bottom border on every item EXCEPT the last; and .field has a clearly visible keyboard focus style (an outline of at least 2px on :focus or :focus-visible) without removing outlines.', 'Page ko style karo: .price number se pehle ::before se "$" dikhaye; .btn ke text ke baad ::after se arrow "→" aaye aur :hover rule uska background badle; .faq ke items par 1px bottom border ho sirf AAKHRI ko chhodkar; aur .field ka keyboard focus style saaf dikhe (:focus ya :focus-visible par kam se kam 2px outline) bina outlines hataye.'),
    starterHtml: '<a class="btn" href="#">Buy now</a>\n<ul class="faq">\n  <li>First question</li>\n  <li>Second question</li>\n  <li>Third question</li>\n</ul>\n<p class="price">49.99</p>\n<input class="field" type="text" placeholder="Your name">',
    starterCss: '.btn { display: inline-block; padding: 8px 14px; background: #2563eb; color: #fff; text-decoration: none; }\n.faq { list-style: none; padding: 0; }\n.faq li { padding: 8px 0; }\n',
    solutionHtml: '<a class="btn" href="#">Buy now</a>\n<ul class="faq">\n  <li>First question</li>\n  <li>Second question</li>\n  <li>Third question</li>\n</ul>\n<p class="price">49.99</p>\n<input class="field" type="text" placeholder="Your name">',
    solutionCss: '.btn { display: inline-block; padding: 8px 14px; background: #2563eb; color: #fff; text-decoration: none; }\n.btn:hover { background: #1d4ed8; }\n.btn::after { content: " →"; }\n.faq { list-style: none; padding: 0; }\n.faq li { padding: 8px 0; border-bottom: 1px solid #cbd5e1; }\n.faq li:last-child { border-bottom: 0; }\n.price::before { content: "$"; }\n.field:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }',
    checks: [
      { id: 'price', label: B('.price shows "$" before the number (::before)', '.price number se pehle "$" dikhata hai (::before)'), hint: B('.price::before { content: "$"; }', '.price::before { content: "$"; }'), test: (c) => c.cp('.price', '::before', 'content') === '"$"' },
      { id: 'arrow', label: B('.btn shows an arrow after its text (::after)', '.btn text ke baad arrow dikhata hai (::after)'), hint: B('.btn::after { content: " →"; }', '.btn::after { content: " →"; }'), test: (c) => c.cp('.btn', '::after', 'content').includes('→') },
      { id: 'hover', label: B('.btn:hover changes the background', '.btn:hover background badalta hai'), hint: B('.btn:hover { background: #1d4ed8; }', '.btn:hover { background: #1d4ed8; }'), test: (c) => styleRules(c).some((r) => /\.btn:hover/.test(r.selectorText) && (r.style.getPropertyValue('background-color') !== '' || r.style.getPropertyValue('background') !== '')) },
      { id: 'faq', label: B('Every faq item has a bottom border except the last', 'Aakhri ko chhodkar har faq item par bottom border hai'), hint: B('li:not(:last-child) { border-bottom: 1px solid; }', 'li:not(:last-child) { border-bottom: 1px solid; }'), test: (c) => { const li = c.$$('.faq li'); return li.length === 3 && li.every((e, i) => (num(c.cs(e, 'border-bottom-width')) >= 1 && c.cs(e, 'border-bottom-style') !== 'none') === (i < li.length - 1)) } },
      { id: 'focus', label: B('.field has a visible focus style (outline 2px+) and no outline is removed', '.field ka focus style dikhta hai (outline 2px+) aur koi outline hataya nahi gaya'), hint: B('.field:focus-visible { outline: 3px solid #f59e0b; }', '.field:focus-visible { outline: 3px solid #f59e0b; }'), test: (c) => { const rs = styleRules(c).filter((r) => /:focus/.test(r.selectorText)); const good = rs.some((r) => /\.field/.test(r.selectorText) && ((r.style.outlineStyle !== '' && r.style.outlineStyle !== 'none' && parseFloat(r.style.outlineWidth) >= 2) || (r.style.boxShadow !== '' && r.style.boxShadow !== 'none'))); const removed = rs.some((r) => (r.style.outlineStyle === 'none' || r.style.outlineWidth === '0px') && !r.style.boxShadow); return good && !removed } },
    ],
  },
  quiz: [
    { q: B('Which selector styles every item except the last?', 'Kaun sa selector aakhri ko chhodkar har item ko style karta hai?'), options: [B('li:not(:last-child)', 'li:not(:last-child)'), B('li:last-child', 'li:last-child'), B('li::last', 'li::last'), B('li > last', 'li > last')], answer: 0, why: B(':not() excludes what matches its argument.', ':not() apne argument se match hone wale ko bahar rakhta hai.') },
    { q: B('What must a ::before rule include to show anything?', '::before rule mein kuch dikhane ke liye kya hona chahiye?'), options: [B('The content property', 'content property'), B('display: flex', 'display: flex'), B('A class', 'Class'), B('A colon', 'Colon')], answer: 0, why: B('Without content the pseudo-element is not generated.', 'content ke bina pseudo-element banta hi nahi.') },
    { q: B('Why is outline: none without a replacement a problem?', 'Replacement ke bina outline: none problem kyon hai?'), options: [B('Keyboard users lose track of focus', 'Keyboard users focus ka pata kho dete hain'), B('It slows the page', 'Page slow hota hai'), B('It breaks hover', 'Hover tootta hai'), B('It is invalid', 'Ye invalid hai')], answer: 0, why: B('A visible focus indicator is required for keyboard navigation.', 'Keyboard navigation ke liye dikhne wala focus indicator zaruri hai.') },
    { q: B('How many colons does a pseudo-element use?', 'Pseudo-element kitne colons use karta hai?'), options: [B('Two (::before)', 'Do (::before)'), B('One', 'Ek'), B('Three', 'Teen'), B('None', 'Koi nahi')], answer: 0, why: B('Pseudo-classes use one, pseudo-elements two.', 'Pseudo-classes ek, pseudo-elements do use karte hain.') },
  ],
}

export const C12: CssLesson = {
  id: 'css-variables', level: 'Advanced', minutes: 30, prerequisites: ['cascade-inheritance'],
  title: B('CSS Variables (Custom Properties)', 'CSS Variables (Custom Properties)'),
  summary: B('Define values once with --name, reuse them with var(), scope them to themes, and provide fallbacks.', 'Values ek baar --name se define karo, var() se reuse karo, themes ke liye scope karo, aur fallbacks do.'),
  objectives: [
    B('Declare custom properties on :root', ':root par custom properties declare karo'),
    B('Use var() with a fallback', 'Fallback ke saath var() use karo'),
    B('Override variables in a scope to build a theme', 'Scope mein variables override karke theme banao'),
    B('Explain how custom properties inherit', 'Batao custom properties inherit kaise hoti hain'),
  ],
  theory: {
    sections: [
      { title: B('Declaring and using', 'Declare aur use karna'),
        body: B('A custom property starts with two dashes: --brand: #2563eb;. Read it with var(--brand). Declaring on :root makes it available everywhere. Unlike Sass variables, custom properties are live: they live in the browser, follow the cascade and can change at runtime.', 'Custom property do dashes se shuru hoti hai: --brand: #2563eb;. Use var(--brand) se padho. :root par declare karne se wo sab jagah milti hai. Sass variables ke ulat, custom properties live hain: browser mein rehti hain, cascade follow karti hain aur runtime par badal sakti hain.'),
        code: { lang: 'css', code: ':root { --brand: #2563eb; --space: 16px; }\n.btn { background: var(--brand); padding: var(--space); }' } },
      { title: B('Scoping and themes', 'Scoping aur themes'),
        body: B('Custom properties inherit. Redefine a variable on a selector and everything inside that selector uses the new value: that is how dark mode and per-component themes work, with no duplicated rules.', 'Custom properties inherit hoti hain. Kisi selector par variable dobara define karo aur uske andar sab nayi value use karta hai: dark mode aur per-component themes aise hi chalte hain, bina rules duplicate kiye.'),
        code: { lang: 'css', code: '[data-theme="dark"] { --brand: #60a5fa; --surface: #0f172a; }' } },
      { title: B('Fallbacks and invalid values', 'Fallbacks aur invalid values'),
        body: B('var(--x, fallback) uses the fallback when --x is not defined. If a variable is defined but gives an invalid value for the property, the property falls back to its inherited or initial value, which can be surprising. Variables can hold any value, not just colours: sizes, shadows, fonts.', 'var(--x, fallback) jab --x define nahi hota to fallback use karta hai. Agar variable define hai par property ke liye invalid value deta hai, to property inherited ya initial value par aa jati hai, jo chaunka sakta hai. Variables koi bhi value rakh sakte hain, sirf colours nahi: sizes, shadows, fonts.') },
    ],
    terms: [
      { term: 'Custom property', en: 'A property you name yourself, starting with --.', hi: 'Aapki apni naam wali property jo -- se shuru hoti hai.' },
      { term: 'var()', en: 'Reads a custom property, with an optional fallback.', hi: 'Custom property padhta hai, optional fallback ke saath.' },
      { term: 'Design token', en: 'A named value such as a colour or spacing step shared by the design.', hi: 'Design ke liye shared naam wali value, jaise colour ya spacing step.' },
    ],
    mistakes: [
      { problem: B('Copying the same colour in many rules', 'Wahi colour kai rules mein copy karna'), fix: B('Define it once as a variable.', 'Use ek baar variable ki tarah define karo.') },
      { problem: B('Defining variables below where they are used and expecting order to matter', 'Variables ko use ke neeche define karke order ki ummeed'), fix: B('Order does not matter, scope does: define them on an ancestor.', 'Order matter nahi karta, scope karta hai: unhe ancestor par define karo.') },
      { problem: B('Forgetting a fallback for optional variables', 'Optional variables ke liye fallback bhool jana'), fix: B('Write var(--x, default).', 'var(--x, default) likho.') },
    ],
    practices: [B('Name variables by purpose (--surface) rather than value (--white).', 'Variables ko value (--white) ki jagah purpose (--surface) se naam do.'), B('Keep a small set of tokens for colours, spacing and radii.', 'Colours, spacing aur radii ke liye chhota sa tokens ka set rakho.')],
    notes: [{ label: 'Performance', text: B('Changing a variable on a large subtree restyles it; scope changes to the smallest element needed.', 'Bade subtree par variable badalne se wo restyle hota hai; badlav ko sabse chhote zaruri element tak seemit rakho.') }],
  },
  visual: {
    kind: 'inspector', demoHtml: '<div class="theme" data-theme="dark">\n  <button class="btn">Save</button>\n  <p class="msg">Saved!</p>\n</div>', demoCss: ':root { --brand: #2563eb; --space: 16px; }\n.theme { padding: var(--space); background: #fff; }\n.theme[data-theme="dark"] { --brand: #60a5fa; background: #0f172a; }\n.btn { background: var(--brand); color: #0b1020; border: 0; padding: var(--space); }\n.msg { color: var(--accent-text, #86efac); }',
    caption: B('Click an element: custom properties are read from the browser\'s computed style, so you see the value that actually applies after scoping.', 'Element par click karo: custom properties browser ke computed style se padhi jati hain, isliye scoping ke baad jo value asli mein lagti hai wahi dikhti hai.'),
    inspect: ['--brand', '--space', '--accent-text', 'background-color', 'padding-left', 'color'],
  },
  showMe: {
    steps: [
      { title: B('Define once, use twice', 'Ek baar define, do baar use'), doIt: B('Change the one variable to restyle both.', 'Ek variable badalkar dono ko restyle karo.'), html: '<button class="a">One</button> <button class="b">Two</button>', css: ':root { --brand: #7c3aed; }\n.a { background: var(--brand); color: #fff; border: 0; padding: 10px 16px; }\n.b { border: 3px solid var(--brand); background: #fff; padding: 8px 14px; }', expected: B('Both buttons use the same purple.', 'Dono buttons wahi purple use karte hain.') },
      { title: B('Scope a theme', 'Theme ko scope karo'), doIt: B('Inside .dark the variables change.', '.dark ke andar variables badal jate hain.'), html: '<div class="card">Light</div>\n<div class="card dark">Dark</div>', css: ':root { --bg: #fff; --fg: #0f172a; }\n.card { background: var(--bg); color: var(--fg); padding: 16px; margin: 6px 0; border: 1px solid #94a3b8; }\n.dark { --bg: #0f172a; --fg: #f8fafc; }', expected: B('The second card is dark without any duplicated rule.', 'Doosra card bina kisi duplicate rule ke dark hai.') },
      { title: B('A fallback', 'Fallback'), doIt: B('--missing is not defined, so the fallback is used.', '--missing define nahi hai, isliye fallback use hota hai.'), html: '<p class="t">Fallback colour</p>', css: '.t { color: var(--missing, seagreen); font-weight: 700; }', expected: B('The text is sea green.', 'Text sea green hai.') },
    ],
    troubleshooting: [
      { problem: B('My var() has no effect', 'Mere var() ka koi asar nahi'), fix: B('Check the variable name spelling and that it is declared on an ancestor.', 'Variable ke naam ki spelling aur ye ki wo ancestor par declare hai, check karo.') },
      { problem: B('The property looks reset to default', 'Property default par reset lag rahi hai'), fix: B('The variable holds a value that is invalid for that property.', 'Variable mein us property ke liye invalid value hai.') },
    ],
  },
  practice: {
    task: B('Build a themeable button. Define three custom properties on :root: --brand, --space and --radius. The .btn must take its background from var(--brand), its padding from var(--space) and its border radius from var(--radius). The .theme element (it has data-theme="dark" in the HTML) must override --brand in a [data-theme="dark"] rule, so the button is a different colour from the :root brand. The .msg colour must use var(--accent-text, #166534), a variable that is NOT defined anywhere, so the fallback applies.', 'Themeable button banao. :root par teen custom properties define karo: --brand, --space aur --radius. .btn ka background var(--brand) se, padding var(--space) se aur border radius var(--radius) se aaye. .theme element (HTML mein data-theme="dark" hai) [data-theme="dark"] rule mein --brand override kare, taaki button ka colour :root ke brand se alag ho. .msg ka colour var(--accent-text, #166534) use kare, jo variable kahin define NAHI hai, isliye fallback lage.'),
    starterHtml: '<div class="theme" data-theme="dark">\n  <button class="btn">Save</button>\n  <p class="msg">Saved!</p>\n</div>',
    starterCss: '.theme { padding: 16px; background: #fff; }\n.btn { background: #2563eb; color: #fff; border: 0; padding: 16px; border-radius: 8px; }\n.msg { color: #166534; }\n',
    solutionHtml: '<div class="theme" data-theme="dark">\n  <button class="btn">Save</button>\n  <p class="msg">Saved!</p>\n</div>',
    solutionCss: ':root { --brand: #2563eb; --space: 16px; --radius: 8px; --surface: #ffffff; }\n.theme { background: var(--surface); padding: var(--space); }\n.theme[data-theme="dark"] { --brand: #60a5fa; --surface: #0f172a; }\n.btn { background: var(--brand); color: #fff; border: 0; padding: var(--space); border-radius: var(--radius); }\n.msg { color: var(--accent-text, #166534); }',
    checks: [
      { id: 'defined', label: B(':root defines --brand, --space and --radius', ':root --brand, --space aur --radius define karta hai'), hint: B(':root { --brand: …; --space: …; --radius: …; }', ':root { --brand: …; --space: …; --radius: …; }'), test: (c) => ['--brand', '--space', '--radius'].every((v) => c.cs(c.doc.documentElement, v) !== '') },
      { id: 'brand-used', label: B('The button background comes from var(--brand)', 'Button ka background var(--brand) se aata hai'), hint: B('background: var(--brand);', 'background: var(--brand);'), test: (c) => { const v = c.cs('.theme', '--brand'); return v !== '' && sameColor(c.cs('.btn', 'background-color'), toRgb(c, v)) && /var\(--brand/.test(ruleText(c, '.btn')) } },
      { id: 'space-used', label: B('The button padding comes from var(--space)', 'Button ka padding var(--space) se aata hai'), hint: B('padding: var(--space);', 'padding: var(--space);'), test: (c) => { const v = resolvePx(c, c.cs('.theme', '--space')); return v > 0 && num(c.cs('.btn', 'padding-left')) === v && /var\(--space/.test(ruleText(c, '.btn')) } },
      { id: 'radius-used', label: B('The button border-radius comes from var(--radius)', 'Button ka border-radius var(--radius) se aata hai'), hint: B('border-radius: var(--radius);', 'border-radius: var(--radius);'), test: (c) => { const v = resolvePx(c, c.cs('.theme', '--radius')); return v > 0 && num(c.cs('.btn', 'border-top-left-radius')) === v && /var\(--radius/.test(ruleText(c, '.btn')) } },
      { id: 'scoped', label: B('data-theme="dark" gives --brand a different value inside .theme', 'data-theme="dark" .theme ke andar --brand ko alag value deta hai'), hint: B('[data-theme="dark"] { --brand: #60a5fa; }', '[data-theme="dark"] { --brand: #60a5fa; }'), test: (c) => { const inside = c.cs('.theme', '--brand'), root = c.cs(c.doc.documentElement, '--brand'); return inside !== '' && root !== '' && inside !== root } },
      { id: 'fallback', label: B('.msg uses var(--accent-text, #166534) and the fallback applies', '.msg var(--accent-text, #166534) use karta hai aur fallback lagta hai'), hint: B('color: var(--accent-text, #166534);', 'color: var(--accent-text, #166534);'), test: (c) => c.cs('.msg', '--accent-text') === '' && sameColor(c.cs('.msg', 'color'), 'rgb(22, 101, 52)') && /var\(--accent-text,/.test(ruleText(c, '.msg')) },
    ],
  },
  quiz: [
    { q: B('How do you read a custom property --brand?', 'Custom property --brand kaise padhte hain?'), options: [B('var(--brand)', 'var(--brand)'), B('$brand', '$brand'), B('@brand', '@brand'), B('brand()', 'brand()')], answer: 0, why: B('var() reads custom properties.', 'var() custom properties padhta hai.') },
    { q: B('How do dark themes usually work with variables?', 'Variables ke saath dark themes aam taur par kaise chalte hain?'), options: [B('Redefine the variables inside a theme scope', 'Theme scope ke andar variables dobara define karo'), B('Copy every rule', 'Har rule copy karo'), B('Use JavaScript only', 'Sirf JavaScript use karo'), B('Use !important', '!important use karo')], answer: 0, why: B('Custom properties inherit, so descendants pick up the new values.', 'Custom properties inherit hoti hain, isliye descendants nayi values utha lete hain.') },
    { q: B('What does var(--x, red) do when --x is not defined?', '--x define na ho to var(--x, red) kya karta hai?'), options: [B('Uses red', 'red use karta hai'), B('Throws an error', 'Error deta hai'), B('Uses black', 'black use karta hai'), B('Removes the rule', 'Rule hata deta hai')], answer: 0, why: B('The second argument is the fallback.', 'Doosra argument fallback hai.') },
    { q: B('Do custom properties inherit by default?', 'Kya custom properties default mein inherit hoti hain?'), options: [B('Yes', 'Haan'), B('No', 'Nahi'), B('Only colours', 'Sirf colours'), B('Only on :root', 'Sirf :root par')], answer: 0, why: B('That is what makes scoping work.', 'Isi se scoping kaam karti hai.') },
  ],
}

export const F4: Record<string, CssFixture> = {
  'transitions-animations': {
    alternatives: [
      { name: 'longhands, 150ms, 800ms spin', apply: setCss('.btn { background-color: #2563eb; color: #fff; padding: 8px 16px; border: 0; transition-property: background-color, transform; transition-duration: 150ms; transition-timing-function: ease-in-out; }\n.btn:hover { background-color: #1e40af; transform: scale(1.05); }\n.spinner { width: 32px; height: 32px; margin: 16px; border: 4px solid #cbd5e1; border-top-color: #2563eb; border-radius: 50%; animation: rotate360 800ms linear infinite; }\n@keyframes rotate360 { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }\n@media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 0.01ms; animation-iteration-count: 1; } .btn { transition-duration: 0s; } }') },
    ],
    mutations: [
      { name: 'transition: all', apply: cssRep('transition: background-color 200ms ease, transform 200ms ease;', 'transition: all 200ms ease;'), breaks: ['transition'] },
      { name: 'too slow', apply: cssRep('background-color 200ms ease, transform 200ms ease', 'background-color 2s ease, transform 2s ease'), breaks: ['transition'] },
      { name: 'no transition', apply: cssRep(' transition: background-color 200ms ease, transform 200ms ease;', ''), breaks: ['transition'] },
      { name: 'no hover rule', apply: cssRep(/\.btn:hover \{[^}]*\}\n/, ''), breaks: ['hover-rule'] },
      { name: 'hover changes only colour', apply: cssRep('background-color: #1d4ed8; transform: translateY(-2px);', 'background-color: #1d4ed8;'), breaks: ['hover-rule'] },
      { name: 'not infinite', apply: cssRep('animation: spin 1s linear infinite;', 'animation: spin 1s linear 3;'), breaks: ['spin'] },
      { name: 'too fast', apply: cssRep('animation: spin 1s linear infinite;', 'animation: spin 0.2s linear infinite;'), breaks: ['spin'] },
      { name: 'keyframes name mismatch', apply: cssRep('@keyframes spin', '@keyframes turning'), breaks: ['spin', 'running'] },
      { name: 'no reduced-motion block', apply: cssRep(/@media[\s\S]*$/, ''), breaks: ['reduced'] },
      { name: 'empty reduced-motion block', apply: cssRep(/@media[\s\S]*$/, '@media (prefers-reduced-motion: reduce) { .spinner { color: red; } }'), breaks: ['reduced'] },
    ],
  },
  'pseudo-classes-elements': {
    alternatives: [
      { name: ':not(:last-child), :focus box-shadow, escaped arrow', apply: setCss('.btn { display: inline-block; padding: 8px 14px; background: #2563eb; color: #fff; text-decoration: none; }\n.btn:hover { background-color: #1e3a8a; }\n.btn::after { content: "\\2192"; margin-left: 6px; }\n.faq { list-style: none; padding: 0; }\n.faq li { padding: 8px 0; }\n.faq li:not(:last-child) { border-bottom: 2px dashed #94a3b8; }\n.price::before { content: \'$\'; }\n.field:focus { outline: 0; box-shadow: 0 0 0 3px #f59e0b; }') },
    ],
    mutations: [
      { name: 'no price symbol', apply: cssRep('.price::before { content: "$"; }\n', ''), breaks: ['price'] },
      { name: 'wrong symbol', apply: cssRep('content: "$"', 'content: "€"'), breaks: ['price'] },
      { name: 'no arrow', apply: cssRep('.btn::after { content: " →"; }\n', ''), breaks: ['arrow'] },
      { name: 'arrow is empty', apply: cssRep('content: " →"', 'content: ""'), breaks: ['arrow'] },
      { name: 'no hover rule', apply: cssRep('.btn:hover { background: #1d4ed8; }\n', ''), breaks: ['hover'] },
      { name: 'hover changes only colour', apply: cssRep('.btn:hover { background: #1d4ed8; }', '.btn:hover { color: yellow; }'), breaks: ['hover'] },
      { name: 'border on last item too', apply: cssRep('.faq li:last-child { border-bottom: 0; }\n', ''), breaks: ['faq'] },
      { name: 'no borders at all', apply: cssRep(' border-bottom: 1px solid #cbd5e1;', ''), breaks: ['faq'] },
      { name: 'no focus style', apply: cssRep(/\.field:focus-visible[^\n]*$/, ''), breaks: ['focus'] },
      { name: 'focus outline removed', apply: cssRep('.field:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }', '.field:focus-visible { outline: none; }'), breaks: ['focus'] },
      { name: 'outline too thin', apply: cssRep('outline: 3px solid #f59e0b', 'outline: 1px solid #f59e0b'), breaks: ['focus'] },
      { name: 'outline removed elsewhere', apply: addCss('input:focus { outline: none; }'), breaks: ['focus'] },
    ],
  },
  'css-variables': {
    alternatives: [
      { name: 'html selector, logical padding, rgb fallback', apply: setCss('html { --brand: rgb(37 99 235); --space: 1rem; --radius: 0.5rem; }\n.theme[data-theme="dark"] { --brand: hsl(213 94% 68%); }\n.btn { background-color: var(--brand); color: #fff; border: 0; padding-inline: var(--space); padding-block: var(--space); border-radius: var(--radius); }\n.msg { color: var(--accent-text, rgb(22, 101, 52)); }') },
    ],
    mutations: [
      { name: 'hard-coded brand colour', apply: cssRep('background: var(--brand);', 'background: #60a5fa;'), breaks: ['brand-used'] },
      { name: 'hard-coded padding', apply: cssRep('padding: var(--space); border-radius', 'padding: 16px; border-radius'), breaks: ['space-used'] },
      { name: 'hard-coded radius', apply: cssRep('border-radius: var(--radius)', 'border-radius: 8px'), breaks: ['radius-used'] },
      { name: 'no dark override', apply: cssRep(/\.theme\[data-theme="dark"\][^\n]*\n/, ''), breaks: ['scoped'] },
      { name: 'fallback colour hard-coded', apply: cssRep('var(--accent-text, #166534)', '#166534'), breaks: ['fallback'] },
      { name: 'accent defined, so no fallback', apply: cssRep('--surface: #ffffff; }', '--surface: #ffffff; --accent-text: #be123c; }'), breaks: ['fallback'] },
      { name: 'radius variable missing', apply: cssRep(' --radius: 8px;', ''), breaks: ['defined'] },
    ],
  },
}
void kf
