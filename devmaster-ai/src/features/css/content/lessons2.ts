import { B } from '../../html/helpers'
import { contrastRatio } from '../cssLogic'
import { effectiveBg, near, num, parseRgb, sameColor, textRect } from '../cssRun'
import type { CssFixture, CssLesson } from '../types'
import { addCss, cssRep, setCss } from './fixtures1'

const IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%2393c5fd%22/%3E%3C/svg%3E'
void IMG

export const C4: CssLesson = {
  id: 'box-model', level: 'Beginner', minutes: 25, prerequisites: ['css-basics'],
  title: B('The Box Model', 'Box Model'),
  summary: B('Every element is a box: content, padding, border and margin. Learn how sizes add up, why box-sizing matters, and why vertical margins collapse.', 'Har element ek box hai: content, padding, border aur margin. Samjho sizes kaise judte hain, box-sizing kyon zaruri hai, aur vertical margins collapse kyon hote hain.'),
  objectives: [
    B('Name the four layers of the box model', 'Box model ki chaar layers ke naam batao'),
    B('Calculate an element\'s total width and height', 'Element ki total width aur height nikalo'),
    B('Use box-sizing: border-box', 'box-sizing: border-box use karo'),
    B('Explain margin collapsing between siblings', 'Siblings ke beech margin collapsing samjhao'),
  ],
  theory: {
    sections: [
      { title: B('Four layers', 'Chaar layers'),
        body: B('From the inside out: the content, then padding (space inside the border), then the border, then margin (space outside, between elements). Background colours paint under the content and padding (and the border); margins are always transparent.', 'Andar se bahar: content, phir padding (border ke andar ki jagah), phir border, phir margin (bahar ki jagah, elements ke beech). Background content, padding (aur border) ke neeche paint hota hai; margin hamesha transparent hota hai.'),
        code: { lang: 'css', code: '.box {\n  width: 200px;\n  padding: 10px;\n  border: 5px solid #333;\n  margin: 20px;\n}' } },
      { title: B('How sizes add up', 'Sizes kaise judte hain'),
        body: B('By default (content-box) width sets only the content: 200 + padding 10x2 + border 5x2 = 230px wide on screen. With box-sizing: border-box, width includes padding and border, so 200px stays 200px and the content shrinks. Most modern CSS sets border-box on everything.', 'Default (content-box) mein width sirf content set karti hai: 200 + padding 10x2 + border 5x2 = screen par 230px. box-sizing: border-box mein width mein padding aur border shamil hote hain, isliye 200px, 200px hi rehta hai aur content chhota ho jata hai. Zyadatar modern CSS sab par border-box lagati hai.'),
        code: { lang: 'css', code: '*, *::before, *::after { box-sizing: border-box; }' } },
      { title: B('Margin collapsing', 'Margin collapsing'),
        body: B('When the vertical margins of two blocks touch, they collapse into the larger one instead of adding up: 16px under one box and 16px above the next gives a 16px gap, not 32px. Horizontal margins never collapse, and margins inside flex or grid containers do not collapse.', 'Do blocks ke vertical margins jab touch karte hain to jodne ki jagah bade wale mein collapse ho jate hain: ek box ke neeche 16px aur agle ke upar 16px, gap 16px hota hai, 32px nahi. Horizontal margins kabhi collapse nahi hote, aur flex ya grid containers mein margins collapse nahi hote.') },
    ],
    terms: [
      { term: 'Padding', en: 'Space between the content and the border, inside the box.', hi: 'Content aur border ke beech ki jagah, box ke andar.' },
      { term: 'Border', en: 'The line around the padding.', hi: 'Padding ke aas-paas ki line.' },
      { term: 'Margin', en: 'Space outside the border that separates boxes.', hi: 'Border ke bahar ki jagah jo boxes ko alag karti hai.' },
      { term: 'box-sizing', en: 'Whether width and height include padding and border.', hi: 'Width aur height mein padding aur border shamil hain ya nahi.' },
    ],
    mistakes: [
      { problem: B('Adding padding and breaking a 100% width layout', 'Padding jodkar 100% width layout tod dena'), fix: B('Use box-sizing: border-box so padding stays inside the width.', 'box-sizing: border-box use karo taaki padding width ke andar rahe.') },
      { problem: B('Expecting two 16px margins to make a 32px gap', 'Do 16px margins se 32px gap ki ummeed'), fix: B('Vertical margins collapse to the larger value.', 'Vertical margins bade value mein collapse hote hain.') },
      { problem: B('Using margin to enlarge a clickable area', 'Clickable area badhane ke liye margin use karna'), fix: B('Margin is outside the element and not clickable. Use padding.', 'Margin element ke bahar hota hai aur clickable nahi. Padding use karo.') },
    ],
    practices: [
      B('Set border-box globally and use a consistent spacing scale.', 'Border-box globally lagao aur consistent spacing scale use karo.'),
      B('Use DevTools\' box model diagram to see each layer.', 'Har layer dekhne ke liye DevTools ka box model diagram use karo.'),
    ],
    notes: [{ label: 'Performance', text: B('Layout cost depends on how many boxes change size, not on box-sizing itself; avoid animating width or padding.', 'Layout ki cost is par nirbhar hai ki kitne boxes ka size badalta hai, box-sizing par nahi; width ya padding animate mat karo.') }],
  },
  visual: {
    kind: 'boxmodel', demoHtml: '<div class="box">Content</div>', demoCss: '.box { background: #bfdbfe; }',
    caption: B('Change the layers and watch the exploded 3D box and the real measured sizes agree. Toggle box-sizing to see the total change.', 'Layers badlo aur dekho exploded 3D box aur asli measured sizes ek jaise hain. box-sizing toggle karke total badalte dekho.'),
  },
  showMe: {
    steps: [
      { title: B('Add padding and a border', 'Padding aur border jodo'), doIt: B('The box grows: width 200 + padding + border.', 'Box badhta hai: width 200 + padding + border.'), html: '<div class="box">Content</div>', css: '.box { width: 200px; padding: 20px; border: 5px solid #1e3a8a; background: #bfdbfe; }', expected: B('The box is 250px wide in total (200 + 40 + 10).', 'Box total 250px chauda hai (200 + 40 + 10).') },
      { title: B('Switch to border-box', 'border-box par jao'), doIt: B('Now width includes padding and border.', 'Ab width mein padding aur border shamil hain.'), html: '<div class="box">Content</div>', css: '.box { box-sizing: border-box; width: 200px; padding: 20px; border: 5px solid #1e3a8a; background: #bfdbfe; }', expected: B('The box is exactly 200px wide; the content area is smaller.', 'Box ekdum 200px chauda hai; content area chhota hai.') },
      { title: B('Watch margins collapse', 'Margins ko collapse hote dekho'), doIt: B('Two boxes with 24px margins have a 24px gap, not 48px.', 'Do boxes ke 24px margins ke beech gap 24px hai, 48px nahi.'), html: '<div class="b">One</div><div class="b">Two</div>', css: '.b { margin: 24px 0; padding: 12px; background: #bbf7d0; }', expected: B('The visible gap between the green boxes is 24px.', 'Hare boxes ke beech dikhne wala gap 24px hai.') },
    ],
    troubleshooting: [
      { problem: B('My 100% wide box overflows', 'Mera 100% wide box overflow ho raha hai'), fix: B('Padding and border are added on top of 100%. Use border-box.', 'Padding aur border 100% ke upar jud jate hain. border-box use karo.') },
      { problem: B('The gap is smaller than the sum of my margins', 'Gap mere margins ke jod se chhota hai'), fix: B('Vertical margins collapse. Use padding or a flex/grid gap if you want them to add.', 'Vertical margins collapse hote hain. Jodna ho to padding ya flex/grid gap use karo.') },
    ],
  },
  practice: {
    task: B('Style the two .box elements: border-box sizing so that the border box is exactly 300px wide; padding of 20px on every side; a 4px solid border; margin of 16px; and the vertical gap between the two boxes must be exactly 16px (margins collapsing, not 32px).', 'Do .box elements ko style karo: border-box sizing taaki border box ekdum 300px chauda ho; har taraf 20px padding; 4px solid border; 16px margin; aur dono boxes ke beech vertical gap ekdum 16px ho (margins collapse hoke, 32px nahi).'),
    starterHtml: '<div class="box">First box</div>\n<div class="box">Second box</div>', starterCss: '.box { background: #e2e8f0; }\n',
    solutionHtml: '<div class="box">First box</div>\n<div class="box">Second box</div>',
    solutionCss: '.box {\n  box-sizing: border-box;\n  width: 300px;\n  padding: 20px;\n  border: 4px solid #334155;\n  margin: 16px;\n  background: #e2e8f0;\n}',
    checks: [
      { id: 'sizing', label: B('The box uses box-sizing: border-box', 'Box box-sizing: border-box use karta hai'), hint: B('box-sizing: border-box;', 'box-sizing: border-box;'), test: (c) => c.cs('.box', 'box-sizing') === 'border-box' },
      { id: 'width', label: B('The border box is exactly 300px wide', 'Border box ekdum 300px chauda hai'), hint: B('width: 300px; with border-box', 'border-box ke saath width: 300px;'), test: (c) => near(c.rect('.box')?.width ?? 0, 300, 0.5) },
      { id: 'padding', label: B('20px padding on all four sides', 'Chaaron taraf 20px padding'), hint: B('padding: 20px;', 'padding: 20px;'), test: (c) => ['top', 'right', 'bottom', 'left'].every((s) => num(c.cs('.box', `padding-${s}`)) === 20) },
      { id: 'border', label: B('A 4px solid border', '4px solid border'), hint: B('border: 4px solid #334155;', 'border: 4px solid #334155;'), test: (c) => num(c.cs('.box', 'border-top-width')) === 4 && c.cs('.box', 'border-top-style') === 'solid' },
      { id: 'margin', label: B('16px margin above and below', 'Upar aur neeche 16px margin'), hint: B('margin: 16px;', 'margin: 16px;'), test: (c) => num(c.cs('.box', 'margin-top')) === 16 && num(c.cs('.box', 'margin-bottom')) === 16 },
      { id: 'gap', label: B('The gap between the two boxes is exactly 16px', 'Dono boxes ke beech gap ekdum 16px'), hint: B('Margins between siblings collapse: keep 16px, do not add more.', 'Siblings ke beech margins collapse hote hain: 16px rakho, zyada mat jodo.'), test: (c) => { const [a, b] = c.$$('.box'); return !!a && !!b && near(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom, 16, 0.5) } },
    ],
  },
  quiz: [
    { q: B('With the default content-box, what is the on-screen width of width:200px; padding:10px; border:5px?', 'Default content-box mein width:200px; padding:10px; border:5px ki screen width kitni hogi?'), options: [B('200px', '200px'), B('230px', '230px'), B('215px', '215px'), B('250px', '250px')], answer: 1, why: B('200 + 2x10 + 2x5 = 230px.', '200 + 2x10 + 2x5 = 230px.') },
    { q: B('What does box-sizing: border-box change?', 'box-sizing: border-box kya badalta hai?'), options: [B('width includes padding and border', 'width mein padding aur border shamil hote hain'), B('margin is removed', 'margin hat jata hai'), B('the border disappears', 'border gayab ho jata hai'), B('padding becomes outside', 'padding bahar aa jata hai')], answer: 0, why: B('The content area shrinks to fit inside the declared width.', 'Content area declared width ke andar fit hone ke liye chhota ho jata hai.') },
    { q: B('Two stacked blocks each have margin 16px. What is the gap?', 'Do stacked blocks ka margin 16px hai. Gap kitna hoga?'), options: [B('32px', '32px'), B('16px', '16px'), B('0px', '0px'), B('8px', '8px')], answer: 1, why: B('Adjacent vertical margins collapse to the larger one.', 'Aas-paas ke vertical margins bade wale mein collapse ho jate hain.') },
    { q: B('Which layer is always transparent?', 'Kaun si layer hamesha transparent hoti hai?'), options: [B('Padding', 'Padding'), B('Margin', 'Margin'), B('Content', 'Content'), B('Border', 'Border')], answer: 1, why: B('Background paints under content, padding and border, never margin.', 'Background content, padding aur border ke neeche paint hota hai, margin ke nahi.') },
  ],
}

export const C5: CssLesson = {
  id: 'colors-typography', level: 'Beginner', minutes: 30, prerequisites: ['cascade-inheritance'],
  title: B('Colours, Backgrounds and Typography', 'Colours, Backgrounds aur Typography'),
  summary: B('Colour formats, backgrounds, font stacks, sizes, weights and line height, and why contrast makes text readable.', 'Colour formats, backgrounds, font stacks, sizes, weights aur line height, aur contrast text ko readable kyon banata hai.'),
  objectives: [
    B('Write colours as names, hex, rgb and hsl', 'Colours names, hex, rgb aur hsl mein likho'),
    B('Build a font stack with a generic fallback', 'Generic fallback wala font stack banao'),
    B('Choose readable sizes and line height', 'Readable sizes aur line height chuno'),
    B('Meet the 4.5:1 text contrast ratio', '4.5:1 text contrast ratio poora karo'),
  ],
  theory: {
    sections: [
      { title: B('Colour formats', 'Colour formats'),
        body: B('Colours can be keywords (teal), hex (#0f766e), rgb(15 118 110) or hsl(175 77% 26%). hsl is easiest to adjust: change lightness for lighter or darker shades. An alpha value makes a colour partly transparent.', 'Colours keywords (teal), hex (#0f766e), rgb(15 118 110) ya hsl(175 77% 26%) mein ho sakte hain. hsl badalna sabse aasaan hai: lightness badalkar halka ya gehra shade milta hai. Alpha value colour ko partly transparent banati hai.'),
        code: { lang: 'css', code: 'color: teal;\ncolor: #0f766e;\ncolor: hsl(175 77% 26%);\nbackground: rgb(0 0 0 / 0.6);' } },
      { title: B('Backgrounds', 'Backgrounds'),
        body: B('background-color fills the box; background-image adds images or gradients; background-size: cover scales to fill and background-position places it. Always keep a background colour behind text on an image.', 'background-color box ko bharta hai; background-image images ya gradients jodta hai; background-size: cover fill hone tak scale karta hai aur background-position jagah tay karta hai. Image par text ke peeche background colour hamesha rakho.') },
      { title: B('Fonts and text', 'Fonts aur text'),
        body: B('font-family is a stack of fallbacks ending with a generic family (sans-serif, serif, monospace, system-ui). Use rem for font-size so users can scale text, font-weight 400 to 700, and a unitless line-height of about 1.5 for body text. Keep lines near 45 to 75 characters.', 'font-family fallbacks ka stack hai jo generic family (sans-serif, serif, monospace, system-ui) par khatam hota hai. font-size ke liye rem use karo taaki users text scale kar sakein, font-weight 400 se 700, aur body text ke liye lagbhag 1.5 ka unitless line-height. Lines 45 se 75 characters ke aas-paas rakho.'),
        code: { lang: 'css', code: 'body {\n  font-family: system-ui, Arial, sans-serif;\n  font-size: 1rem;\n  line-height: 1.6;\n}' } },
      { title: B('Contrast', 'Contrast'),
        body: B('Text must stand out from its background. WCAG AA asks for a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text. Light grey on white looks elegant and is hard to read.', 'Text apne background se alag dikhna chahiye. WCAG AA normal text ke liye kam se kam 4.5:1 aur bade text ke liye 3:1 contrast ratio maangta hai. Safed par halka grey sundar dikhta hai par padhna mushkil hota hai.') },
    ],
    terms: [
      { term: 'Font stack', en: 'An ordered list of fonts the browser tries in turn.', hi: 'Fonts ki ordered list jo browser baari-baari try karta hai.' },
      { term: 'Generic family', en: 'A built-in fallback like sans-serif.', hi: 'sans-serif jaisa built-in fallback.' },
      { term: 'Contrast ratio', en: 'How different the luminance of text and background are.', hi: 'Text aur background ki luminance mein kitna farak hai.' },
      { term: 'Unitless line-height', en: 'A multiplier of the element\'s own font size.', hi: 'Element ke apne font size ka multiplier.' },
    ],
    mistakes: [
      { problem: B('Low-contrast text', 'Kam contrast wala text'), fix: B('Check the ratio and aim for 4.5:1 or more.', 'Ratio check karo aur 4.5:1 ya zyada rakho.') },
      { problem: B('Fixed px font sizes everywhere', 'Har jagah fixed px font sizes'), fix: B('Use rem so browser text-size settings work.', 'rem use karo taaki browser ki text-size settings kaam karein.') },
      { problem: B('A font stack with no generic fallback', 'Bina generic fallback ka font stack'), fix: B('End with sans-serif or serif.', 'sans-serif ya serif par khatam karo.') },
    ],
    practices: [B('Limit yourself to two font families and a clear size scale.', 'Do font families aur ek saaf size scale tak seemit raho.'), B('Never rely on colour alone to convey meaning.', 'Meaning batane ke liye sirf colour par nirbhar mat raho.')],
    notes: [
      { label: 'Accessibility', text: B('Contrast is checked in the lab below with the same WCAG formula auditing tools use.', 'Contrast neeche lab mein usi WCAG formula se check hota hai jo auditing tools use karte hain.') },
      { label: 'Performance', text: B('Web fonts delay text; use font-display: swap and few weights.', 'Web fonts text ko der se dikhate hain; font-display: swap aur kam weights use karo.') },
    ],
  },
  visual: {
    kind: 'inspector', demoHtml: '<article class="note">\n  <h2>Opening hours</h2>\n  <p>Open every day from 9am to 6pm.</p>\n</article>', demoCss: '.note { background: #f8fafc; color: #94a3b8; padding: 16px; font-family: Georgia, serif; }\n.note h2 { font-size: 1.5rem; }\n.note p { line-height: 1.3; }',
    caption: B('Click an element to read its computed colour, size and line-height, and see its real WCAG contrast ratio.', 'Element par click karke uska computed colour, size aur line-height padho, aur asli WCAG contrast ratio dekho.'),
    inspect: ['color', 'background-color', 'font-size', 'font-weight', 'line-height', 'font-family'],
  },
  showMe: {
    steps: [
      { title: B('Pick a readable pair', 'Padhne layak jodi chuno'), doIt: B('Dark text on a light background.', 'Halke background par gehra text.'), html: '<p class="t">Easy to read.</p>', css: '.t { background: #f8fafc; color: #0f172a; padding: 12px; }', expected: B('Crisp, high-contrast text.', 'Saaf, high-contrast text.') },
      { title: B('See low contrast', 'Kam contrast dekho'), doIt: B('The same layout with light grey text.', 'Wahi layout halke grey text ke saath.'), html: '<p class="t">Hard to read.</p>', css: '.t { background: #ffffff; color: #b0b7c3; padding: 12px; }', expected: B('The text nearly disappears into the background.', 'Text background mein lagbhag gum ho jata hai.') },
      { title: B('A font stack and line height', 'Font stack aur line height'), doIt: B('Fallbacks end with sans-serif; line-height 1.6 adds air.', 'Fallbacks sans-serif par khatam hote hain; line-height 1.6 jagah deta hai.'), html: '<p class="t">A paragraph with enough room between lines to read comfortably across several lines of text.</p>', css: '.t { max-width: 32ch; font-family: system-ui, Arial, sans-serif; line-height: 1.6; }', expected: B('A narrow, airy paragraph.', 'Ek patla, khula paragraph.') },
    ],
    troubleshooting: [
      { problem: B('My font does not change', 'Mera font nahi badal raha'), fix: B('The font is not installed or not loaded. The next font in the stack is used.', 'Font installed ya loaded nahi hai. Stack ka agla font use hota hai.') },
      { problem: B('Text looks fine to me but fails contrast', 'Mujhe text theek lagta hai par contrast fail hota hai'), fix: B('Perception varies; trust the measured ratio.', 'Perception alag hoti hai; measured ratio par bharosa karo.') },
    ],
  },
  practice: {
    task: B('Make .note readable: an opaque background colour for the note; text (inherited by the paragraph) with a contrast ratio of at least 4.5:1 against it; a font stack ending in a generic family; the h2 font-weight 600 or more and at least 1.25 times the paragraph size; paragraph text of at least 16px with a line-height between 1.4 and 1.8 times its size.', '.note ko readable banao: note ka opaque background colour; usse kam se kam 4.5:1 contrast wala text (paragraph inherit kare); generic family par khatam hone wala font stack; h2 ka font-weight 600 ya zyada aur paragraph se kam se kam 1.25 guna bada; paragraph text kam se kam 16px aur line-height uske size ka 1.4 se 1.8 guna.'),
    starterHtml: '<article class="note">\n  <h2>Opening hours</h2>\n  <p>Open every day from 9am to 6pm.</p>\n</article>', starterCss: '.note { padding: 16px; }\n',
    solutionHtml: '<article class="note">\n  <h2>Opening hours</h2>\n  <p>Open every day from 9am to 6pm.</p>\n</article>',
    solutionCss: '.note { background: #1e293b; color: #f8fafc; padding: 16px; font-family: Arial, sans-serif; }\n.note h2 { font-size: 1.75rem; font-weight: 700; }\n.note p { font-size: 1.125rem; line-height: 1.6; }',
    checks: [
      { id: 'bg', label: B('.note has a fully opaque background colour', '.note ka background colour poora opaque hai'), hint: B('background: #1e293b;', 'background: #1e293b;'), test: (c) => (parseRgb(c.cs('.note', 'background-color'))?.[3] ?? 0) >= 1 },
      { id: 'contrast', label: B('Paragraph text has at least 4.5:1 contrast on the note background', 'Paragraph text ka note background par kam se kam 4.5:1 contrast hai'), hint: B('Dark text on a light note, or light on dark.', 'Halke note par gehra text, ya gehre par halka.'), test: (c) => { const fg = parseRgb(c.cs('.note p', 'color')); const bg = effectiveBg(c, '.note p'); return !!fg && contrastRatio([fg[0], fg[1], fg[2]], [bg[0], bg[1], bg[2]]) >= 4.5 } },
      { id: 'font-stack', label: B('The font-family ends with a generic family', 'font-family generic family par khatam hoti hai'), hint: B('font-family: Arial, sans-serif;', 'font-family: Arial, sans-serif;'), test: (c) => /(^|,)\s*(sans-serif|serif|monospace|system-ui|ui-sans-serif)\s*$/i.test(c.cs('.note p', 'font-family')) },
      { id: 'heading', label: B('The h2 is bold (600+) and at least 1.25x the paragraph size', 'h2 bold (600+) hai aur paragraph se kam se kam 1.25 guna bada'), hint: B('.note h2 { font-size: 1.75rem; font-weight: 700; }', '.note h2 { font-size: 1.75rem; font-weight: 700; }'), test: (c) => num(c.cs('.note h2', 'font-weight')) >= 600 && num(c.cs('.note h2', 'font-size')) >= 1.25 * num(c.cs('.note p', 'font-size')) },
      { id: 'size', label: B('Paragraph text is at least 16px', 'Paragraph text kam se kam 16px'), hint: B('font-size: 1.125rem;', 'font-size: 1.125rem;'), test: (c) => num(c.cs('.note p', 'font-size')) >= 16 },
      { id: 'leading', label: B('Paragraph line-height is 1.4 to 1.8 x its size', 'Paragraph ka line-height size ka 1.4 se 1.8 guna'), hint: B('line-height: 1.6;', 'line-height: 1.6;'), test: (c) => { const r = num(c.cs('.note p', 'line-height')) / num(c.cs('.note p', 'font-size')); return r >= 1.4 && r <= 1.8 } },
    ],
  },
  quiz: [
    { q: B('What contrast ratio does WCAG AA require for normal text?', 'WCAG AA normal text ke liye kitna contrast ratio maangta hai?'), options: [B('2:1', '2:1'), B('3:1', '3:1'), B('4.5:1', '4.5:1'), B('10:1', '10:1')], answer: 2, why: B('4.5:1 for normal text, 3:1 for large text.', 'Normal text ke liye 4.5:1, bade text ke liye 3:1.') },
    { q: B('Why end a font stack with sans-serif?', 'Font stack ko sans-serif par kyon khatam karte hain?'), options: [B('It is a generic fallback the browser always has', 'Ye generic fallback hai jo browser ke paas hamesha hota hai'), B('It makes text bold', 'Text bold hota hai'), B('It speeds up the page', 'Page tez hota hai'), B('It is required HTML', 'Ye zaruri HTML hai')], answer: 0, why: B('If no listed font is available, the generic family is used.', 'Koi listed font na mile to generic family use hoti hai.') },
    { q: B('A unitless line-height of 1.6 means:', '1.6 ka unitless line-height ka matlab:'), options: [B('1.6px', '1.6px'), B('1.6 times the element\'s font size', 'Element ke font size ka 1.6 guna'), B('1.6 times the parent\'s width', 'Parent ki width ka 1.6 guna'), B('1.6em fixed', '1.6em fixed')], answer: 1, why: B('It scales with each element\'s own font size.', 'Ye har element ke apne font size ke saath scale hota hai.') },
    { q: B('Which unit lets users scale text with browser settings?', 'Kaun si unit users ko browser settings se text scale karne deti hai?'), options: [B('px only', 'sirf px'), B('rem', 'rem'), B('pt', 'pt'), B('cm', 'cm')], answer: 1, why: B('rem is relative to the root font size the user can change.', 'rem root font size ke relative hai jo user badal sakta hai.') },
  ],
}

export const C6: CssLesson = {
  id: 'display-positioning', level: 'Intermediate', minutes: 35, prerequisites: ['box-model'],
  title: B('Display, Positioning and Stacking', 'Display, Positioning aur Stacking'),
  summary: B('Block, inline and inline-block, the position property, containing blocks, z-index and stacking contexts.', 'Block, inline aur inline-block, position property, containing blocks, z-index aur stacking contexts.'),
  objectives: [
    B('Tell block, inline and inline-block apart', 'Block, inline aur inline-block mein farak batao'),
    B('Use relative and absolute positioning with a containing block', 'Containing block ke saath relative aur absolute positioning use karo'),
    B('Control overlap with z-index', 'z-index se overlap control karo'),
    B('Explain stacking contexts', 'Stacking contexts samjhao'),
  ],
  theory: {
    sections: [
      { title: B('Display', 'Display'),
        body: B('Block elements start on a new line and fill the width (div, p). Inline elements flow within a line and ignore width and height (span, a). inline-block flows in a line but accepts width, height and vertical margins. display: none removes the element from layout.', 'Block elements nayi line par shuru hote hain aur poori width lete hain (div, p). Inline elements line ke andar flow karte hain aur width, height ignore karte hain (span, a). inline-block line mein flow karta hai par width, height aur vertical margins leta hai. display: none element ko layout se hata deta hai.') },
      { title: B('Position and containing blocks', 'Position aur containing blocks'),
        body: B('static is the default. relative keeps the element in flow and lets top/left nudge it. absolute removes it from flow and places it against the nearest positioned ancestor (the containing block): give that ancestor position: relative. fixed sticks to the viewport; sticky switches between relative and fixed while scrolling.', 'static default hai. relative element ko flow mein rakhta hai aur top/left se hilata hai. absolute use flow se hatakar sabse paas ke positioned ancestor (containing block) ke hisaab se rakhta hai: us ancestor ko position: relative do. fixed viewport se chipka rehta hai; sticky scroll par relative aur fixed ke beech badalta hai.'),
        code: { lang: 'css', code: '.stage { position: relative; }\n.badge { position: absolute; top: 8px; right: 8px; }' } },
      { title: B('z-index and stacking contexts', 'z-index aur stacking contexts'),
        body: B('z-index only works on positioned elements (and flex/grid items). Elements paint in layers; a stacking context groups its descendants so their z-index values only compete with each other. opacity below 1, transform and position with z-index create a new stacking context, which can trap a child under a sibling even with a huge z-index.', 'z-index sirf positioned elements (aur flex/grid items) par kaam karta hai. Elements layers mein paint hote hain; stacking context apne descendants ko group karta hai taaki unke z-index sirf aapas mein compete karein. 1 se kam opacity, transform aur z-index ke saath position naya stacking context banate hain, jo bade z-index ke baad bhi child ko sibling ke neeche fasa sakta hai.') },
    ],
    terms: [
      { term: 'Containing block', en: 'The box an absolutely positioned element is placed against.', hi: 'Wo box jiske hisaab se absolute element rakha jata hai.' },
      { term: 'Stacking context', en: 'A group of elements painted together, ordered by z-index inside.', hi: 'Elements ka group jo saath paint hota hai aur andar z-index se order hota hai.' },
      { term: 'Out of flow', en: 'Not taking space in the normal layout (absolute, fixed).', hi: 'Normal layout mein jagah na lena (absolute, fixed).' },
    ],
    mistakes: [
      { problem: B('Absolute element lands in the wrong corner', 'Absolute element galat kone mein pahunch jata hai'), fix: B('No ancestor is positioned, so it uses the page. Add position: relative to the intended parent.', 'Koi ancestor positioned nahi, isliye wo page use karta hai. Sahi parent par position: relative lagao.') },
      { problem: B('z-index has no effect', 'z-index ka koi asar nahi'), fix: B('The element is position: static. Make it relative (or a flex/grid item).', 'Element position: static hai. Use relative banao (ya flex/grid item).') },
      { problem: B('Setting z-index: 9999 everywhere', 'Har jagah z-index: 9999'), fix: B('Use a small scale and understand stacking contexts.', 'Chhota scale use karo aur stacking contexts samjho.') },
    ],
    practices: [B('Prefer layout (flex, grid) over absolute positioning for page structure.', 'Page structure ke liye absolute positioning ki jagah layout (flex, grid) chuno.'), B('Use absolute positioning for badges, tooltips and overlays.', 'Badges, tooltips aur overlays ke liye absolute positioning use karo.')],
    notes: [{ label: 'Accessibility', text: B('Visual order set by positioning can differ from reading order. Keep the DOM order logical.', 'Positioning se bana visual order reading order se alag ho sakta hai. DOM order logical rakho.') }],
  },
  visual: {
    kind: 'positioning', demoHtml: '<div class="stage"><div class="box a">A</div><div class="box b">B</div><div class="box c">C</div></div>', demoCss: '',
    caption: B('Change position and z-index of the boxes. The browser reports the real paint order at the overlap point, shown as exploded 3D layers.', 'Boxes ka position aur z-index badlo. Browser overlap point par asli paint order batata hai, exploded 3D layers mein.'),
  },
  showMe: {
    steps: [
      { title: B('inline vs inline-block', 'inline vs inline-block'), doIt: B('inline ignores width and height, inline-block respects them.', 'inline width aur height ignore karta hai, inline-block unhe maanta hai.'), html: '<span class="i">inline</span> <span class="ib">inline-block</span>', css: 'span { width: 90px; height: 40px; background: #bfdbfe; }\n.ib { display: inline-block; }', expected: B('Only the second span becomes a 90x40 box.', 'Sirf doosra span 90x40 ka box banta hai.') },
      { title: B('Badge in a corner', 'Kone mein badge'), doIt: B('The parent is relative so the badge is placed against it.', 'Parent relative hai isliye badge uske hisaab se rakha jata hai.'), html: '<div class="card">Card<span class="badge">New</span></div>', css: '.card { position: relative; width: 200px; height: 90px; background: #e2e8f0; padding: 8px; }\n.badge { position: absolute; top: 8px; right: 8px; background: crimson; color: #fff; padding: 2px 8px; }', expected: B('A red badge sits in the card\'s top-right corner.', 'Card ke top-right corner mein laal badge hai.') },
      { title: B('z-index needs a position', 'z-index ko position chahiye'), doIt: B('Box A has z-index but is static, so it stays underneath. Add position: relative to A.', 'Box A ka z-index hai par wo static hai, isliye neeche rehta hai. A par position: relative lagao.'), html: '<div class="a">A</div><div class="b">B</div>', css: '.a, .b { width: 120px; height: 80px; }\n.a { background: #93c5fd; z-index: 5; }\n.b { background: #fca5a5; position: relative; margin-top: -40px; margin-left: 40px; }', expected: B('B covers A even though A has a bigger z-index, because z-index is ignored on static elements.', 'B, A ko dhak leta hai chahe A ka z-index bada ho, kyunki static elements par z-index ignore hota hai.') },
    ],
    troubleshooting: [
      { problem: B('My absolute badge is at the top of the page', 'Mera absolute badge page ke top par hai'), fix: B('Put position: relative on its wrapper.', 'Uske wrapper par position: relative lagao.') },
      { problem: B('A modal is hidden behind a header', 'Modal header ke peeche chhup gaya'), fix: B('The header sits in a higher stacking context. Move the modal to the end of body or raise its context.', 'Header ek upar ke stacking context mein hai. Modal ko body ke end mein lao ya uska context badhao.') },
    ],
  },
  practice: {
    task: B('Build a stage: put the two .card boxes in one row (any technique) so that card B overlaps card A by at least 20px; make card A paint ABOVE card B at the overlap even though B comes later in the HTML; make .stage the containing block and place the .badge in its top-right corner (within 12px of both edges).', 'Stage banao: dono .card boxes ko ek row mein rakho (koi bhi technique) taaki card B, card A ko kam se kam 20px overlap kare; overlap par card A, card B ke UPAR paint ho chahe B HTML mein baad mein ho; .stage ko containing block banao aur .badge ko uske top-right corner mein rakho (dono edges se 12px ke andar).'),
    starterHtml: '<div class="stage">\n  <div class="card a">A</div>\n  <div class="card b">B</div>\n  <span class="badge">New</span>\n</div>',
    starterCss: '.stage { height: 200px; background: #f1f5f9; padding: 16px; width: 500px; margin: 40px auto; }\n.card { width: 120px; height: 80px; background: #93c5fd; }\n.card.b { margin-left: -40px; background: #fca5a5; }\n.badge { background: crimson; color: #fff; padding: 2px 8px; }\n',
    solutionHtml: '<div class="stage">\n  <div class="card a">A</div>\n  <div class="card b">B</div>\n  <span class="badge">New</span>\n</div>',
    solutionCss: '.stage { position: relative; height: 200px; background: #f1f5f9; padding: 16px; width: 500px; margin: 40px auto; }\n.card { display: inline-block; width: 120px; height: 80px; background: #93c5fd; }\n.card.b { margin-left: -40px; background: #fca5a5; }\n.card.a { position: relative; z-index: 1; }\n.badge { position: absolute; top: 8px; right: 8px; background: crimson; color: #fff; padding: 2px 8px; }',
    checks: [
      { id: 'row', label: B('Cards A and B are in the same row', 'Cards A aur B ek hi row mein hain'), hint: B('display: inline-block on .card (or flex on .stage).', '.card par display: inline-block (ya .stage par flex).'), test: (c) => { const a = c.rect('.card.a'), b = c.rect('.card.b'); return !!a && !!b && Math.abs(a.top - b.top) < 2 } },
      { id: 'overlap', label: B('Card B overlaps card A by at least 20px', 'Card B, card A ko kam se kam 20px overlap karta hai'), hint: B('A negative margin-left or a transform on B.', 'B par negative margin-left ya transform.'), test: (c) => { const a = c.rect('.card.a'), b = c.rect('.card.b'); return !!a && !!b && Math.min(a.right, b.right) - Math.max(a.left, b.left) >= 20 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0 } },
      { id: 'a-on-top', label: B('Card A paints above card B at the overlap', 'Overlap par card A, card B ke upar paint hota hai'), hint: B('Give A position: relative and a z-index.', 'A ko position: relative aur z-index do.'), test: (c) => { const a = c.rect('.card.a'), b = c.rect('.card.b'); if (!a || !b) return false; const x1 = Math.max(a.left, b.left), x2 = Math.min(a.right, b.right), y1 = Math.max(a.top, b.top), y2 = Math.min(a.bottom, b.bottom); if (x2 - x1 <= 0 || y2 - y1 <= 0) return false; const hit = c.doc.elementFromPoint((x1 + x2) / 2, (y1 + y2) / 2); return !!hit && !!hit.closest('.card.a') } },
      { id: 'stage-relative', label: B('.stage is the containing block (position: relative)', '.stage containing block hai (position: relative)'), hint: B('.stage { position: relative; }', '.stage { position: relative; }'), test: (c) => c.cs('.stage', 'position') === 'relative' },
      { id: 'badge-corner', label: B('The .badge sits in the top-right corner of .stage', '.badge .stage ke top-right corner mein hai'), hint: B('position: absolute; top: 8px; right: 8px;', 'position: absolute; top: 8px; right: 8px;'), test: (c) => { const s = c.rect('.stage'), b = c.rect('.badge'); return !!s && !!b && c.cs('.badge', 'position') === 'absolute' && b.top - s.top <= 12 && b.top - s.top >= 0 && s.right - b.right <= 12 && s.right - b.right >= 0 } },
    ],
  },
  quiz: [
    { q: B('Which display value respects width and height but flows in a line?', 'Kaun si display value width aur height maanti hai aur line mein flow karti hai?'), options: [B('inline', 'inline'), B('inline-block', 'inline-block'), B('none', 'none'), B('block', 'block')], answer: 1, why: B('inline-block is a line-flowing box with a size.', 'inline-block size wala line mein flow karne wala box hai.') },
    { q: B('An absolute element is positioned against:', 'Absolute element kiske hisaab se rakha jata hai:'), options: [B('Its previous sibling', 'Pichhle sibling'), B('The nearest positioned ancestor', 'Sabse paas ka positioned ancestor'), B('The body always', 'Hamesha body'), B('The window title', 'Window title')], answer: 1, why: B('If none exists it falls back to the initial containing block.', 'Koi na ho to initial containing block use hota hai.') },
    { q: B('Why does z-index sometimes do nothing?', 'z-index kabhi kabhi kuch kyon nahi karta?'), options: [B('The element is position: static', 'Element position: static hai'), B('The number is too small', 'Number bahut chhota hai'), B('CSS is broken', 'CSS toota hua hai'), B('Browsers ignore it', 'Browsers ignore karte hain')], answer: 0, why: B('z-index needs a positioned element (or a flex/grid item).', 'z-index ko positioned element (ya flex/grid item) chahiye.') },
    { q: B('What can trap a child below a sibling despite a huge z-index?', 'Bade z-index ke baad bhi child ko sibling ke neeche kya fasa sakta hai?'), options: [B('A parent stacking context', 'Parent stacking context'), B('A comment', 'Comment'), B('A semicolon', 'Semicolon'), B('Nothing', 'Kuch nahi')], answer: 0, why: B('z-index values only compete inside the same stacking context.', 'z-index values sirf ek hi stacking context ke andar compete karte hain.') },
  ],
}

export const F2: Record<string, CssFixture> = {
  'box-model': {
    alternatives: [
      { name: 'global border-box and logical margins', apply: setCss('*, *::before, *::after { box-sizing: border-box; }\n.box { width: 300px; padding: 20px; border-width: 4px; border-style: solid; border-color: #0f172a; margin-block: 16px; margin-inline: 16px; background: #e2e8f0; }') },
      { name: 'inline-style order variant', apply: setCss('.box { background: #e2e8f0; margin: 16px; border: 4px solid #475569; padding: 20px; width: 300px; box-sizing: border-box; }') },
    ],
    mutations: [
      { name: 'content-box default', apply: cssRep('  box-sizing: border-box;\n', ''), breaks: ['sizing', 'width'] },
      { name: 'padding 10px', apply: cssRep('padding: 20px', 'padding: 10px'), breaks: ['padding'] },
      { name: 'no border', apply: cssRep('  border: 4px solid #334155;\n', ''), breaks: ['border'] },
      { name: 'no margin', apply: cssRep('  margin: 16px;\n', ''), breaks: ['margin', 'gap'] },
      { name: 'bigger gap via sibling margin', apply: addCss('.box + .box { margin-top: 32px; }'), breaks: ['gap'] },
      { name: 'wrong width', apply: cssRep('width: 300px', 'width: 280px'), breaks: ['width'] },
    ],
  },
  'colors-typography': {
    alternatives: [
      { name: 'light theme', apply: setCss('.note { background: #ffffff; color: #0f172a; padding: 16px; font-family: system-ui, sans-serif; }\n.note h2 { font-size: 2rem; font-weight: 600; }\n.note p { font-size: 18px; line-height: 1.5; }') },
      { name: 'hsl colours and serif', apply: setCss('.note { background: hsl(222 47% 11%); color: hsl(210 40% 98%); padding: 16px; font-family: Georgia, "Times New Roman", serif; }\n.note h2 { font-size: 1.5rem; font-weight: bold; }\n.note p { font-size: 1rem; line-height: 1.7; }') },
    ],
    mutations: [
      { name: 'low contrast text', apply: cssRep('color: #f8fafc', 'color: #475569'), breaks: ['contrast'] },
      { name: 'transparent background', apply: cssRep('background: #1e293b; ', ''), breaks: ['bg'] },
      { name: 'small paragraph', apply: cssRep('font-size: 1.125rem', 'font-size: 13px'), breaks: ['size'] },
      { name: 'tight line height', apply: cssRep('line-height: 1.6', 'line-height: 1'), breaks: ['leading'] },
      { name: 'very loose line height', apply: cssRep('line-height: 1.6', 'line-height: 2.4'), breaks: ['leading'] },
      { name: 'no font family', apply: cssRep(' font-family: Arial, sans-serif;', ''), breaks: ['font-stack'] },
      { name: 'font stack without generic', apply: cssRep('Arial, sans-serif', 'Arial, Helvetica'), breaks: ['font-stack'] },
      { name: 'heading too light', apply: cssRep('font-weight: 700', 'font-weight: 400'), breaks: ['heading'] },
      { name: 'heading same size', apply: cssRep('font-size: 1.75rem', 'font-size: 1.125rem'), breaks: ['heading'] },
    ],
  },
  'display-positioning': {
    alternatives: [
      { name: 'flex row and transform', apply: setCss('.stage { position: relative; display: flex; height: 200px; background: #f1f5f9; padding: 16px; width: 500px; margin: 40px auto; }\n.card { width: 120px; height: 80px; background: #93c5fd; }\n.card.b { transform: translateX(-40px); background: #fca5a5; }\n.card.a { position: relative; z-index: 2; }\n.badge { position: absolute; top: 4px; right: 4px; background: crimson; color: #fff; padding: 2px 8px; }') },
      { name: 'floats and inset', apply: setCss('.stage { position: relative; height: 200px; background: #f1f5f9; padding: 16px; width: 500px; margin: 40px auto; }\n.card { float: left; width: 120px; height: 80px; background: #93c5fd; }\n.card.b { margin-left: -40px; background: #fca5a5; }\n.card.a { position: relative; z-index: 3; }\n.badge { position: absolute; inset: 6px 6px auto auto; background: crimson; color: #fff; padding: 2px 8px; }') },
    ],
    mutations: [
      { name: 'cards stay stacked', apply: cssRep('display: inline-block; ', ''), breaks: ['row', 'overlap', 'a-on-top'] },
      { name: 'stage not positioned', apply: cssRep('.stage { position: relative; ', '.stage { '), breaks: ['stage-relative', 'badge-corner'] },
      { name: 'z-index without position', apply: cssRep('.card.a { position: relative; z-index: 1; }', '.card.a { z-index: 1; }'), breaks: ['a-on-top'] },
      { name: 'no overlap', apply: cssRep('margin-left: -40px; ', ''), breaks: ['overlap', 'a-on-top'] },
      { name: 'badge not absolute', apply: cssRep('position: absolute; top: 8px; right: 8px;', 'position: relative; top: 8px; right: 8px;'), breaks: ['badge-corner'] },
      { name: 'badge bottom-left', apply: cssRep('top: 8px; right: 8px;', 'bottom: 8px; left: 8px;'), breaks: ['badge-corner'] },
      { name: 'B on top via later position', apply: cssRep('.card.a { position: relative; z-index: 1; }', '.card.b { position: relative; z-index: 9; }'), breaks: ['a-on-top'] },
    ],
  },
}
void sameColor; void textRect
