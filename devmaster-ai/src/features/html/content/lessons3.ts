import type { HtmlLesson } from '../types'
import { B, attr, count, hasLabel, text } from '../helpers'

const IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%237c5cff%22/%3E%3Ctext x=%2260%22 y=%2246%22 font-size=%2216%22 text-anchor=%22middle%22 fill=%22white%22%3EHTML%3C/text%3E%3C/svg%3E'

export const L5: HtmlLesson = {
  id: 'tables', level: 'Intermediate', minutes: 25, prerequisites: ['elements-attributes'],
  title: B('Tables for Tabular Data', 'Tabular Data ke liye Tables'),
  summary: B('Use table, caption, thead, tbody, th scope, colspan and rowspan for real data, and why tables are not for layout.', 'Asli data ke liye table, caption, thead, tbody, th scope, colspan, rowspan, aur tables layout ke liye kyon nahi.'),
  objectives: [
    B('Build a table with a caption, header row and body rows', 'Caption, header row aur body rows wali table banao'),
    B('Mark header cells with scope so assistive tech can read them', 'Header cells par scope lagao taaki assistive tech padh sake'),
    B('Merge cells with colspan and rowspan', 'colspan aur rowspan se cells merge karo'),
    B('Know when not to use a table', 'Jaano table kab use nahi karni'),
  ],
  theory: {
    sections: [
      { title: B('When to use a table', 'Table kab use karein'),
        body: B('A table presents data that has rows and columns, like a timetable, price list or results. Do not use tables to position page layout: that is the job of CSS.', 'Table wo data dikhati hai jisme rows aur columns hon, jaise timetable, price list ya results. Page layout ki position ke liye table mat use karo: wo CSS ka kaam hai.') },
      { title: B('Structure', 'Structure'),
        body: B('table contains an optional caption (the table title), thead for the header row, tbody for the data rows and optionally tfoot. tr is a row, th a header cell, td a data cell. Even if you leave out tbody, the parser inserts one.', 'table ke andar optional caption (table ka title), header row ke liye thead, data rows ke liye tbody aur optional tfoot hota hai. tr row hai, th header cell, td data cell. Aap tbody na likho tab bhi parser use jod deta hai.'),
        code: { lang: 'html', code: '<table>\n  <caption>Weekly timetable</caption>\n  <thead>\n    <tr><th scope="col">Day</th><th scope="col">Period 1</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope="row">Mon</th><td>Maths</td></tr>\n  </tbody>\n</table>' } },
      { title: B('Header scope', 'Header scope'),
        body: B('scope="col" says a th heads a column; scope="row" says it heads a row. A screen reader uses this to read each cell together with its headers, for example "Monday, Period 1, Maths".', 'scope="col" batata hai th column ka header hai; scope="row" row ka. Screen reader isse har cell ko uske headers ke saath padhta hai, jaise "Monday, Period 1, Maths".') },
      { title: B('Merging cells', 'Cells merge karna'),
        body: B('colspan makes a cell span several columns; rowspan several rows. Use them sparingly because complex tables are hard to read with assistive technology.', 'colspan cell ko kai columns mein failata hai; rowspan kai rows mein. Kam use karo kyonki complex tables assistive technology ke saath padhna mushkil hota hai.'),
        code: { lang: 'html', code: '<tr><th scope="row">Tue</th><td colspan="2">Sports day</td></tr>' } },
    ],
    terms: [
      { term: 'caption', en: 'The visible title of a table.', hi: 'Table ka dikhne wala title.' },
      { term: 'th / td', en: 'Header cell / data cell.', hi: 'Header cell / data cell.' },
      { term: 'scope', en: 'Says whether a header applies to a row or a column.', hi: 'Batata hai header row ka hai ya column ka.' },
      { term: 'colspan / rowspan', en: 'How many columns / rows a cell covers.', hi: 'Cell kitne columns / rows cover karta hai.' },
    ],
    mistakes: [
      { problem: B('Using tables to lay out the page', 'Page layout ke liye table use karna'), fix: B('Use CSS Flexbox or Grid.', 'CSS Flexbox ya Grid use karo.') },
      { problem: B('Header cells written as td', 'Header cells ko td likhna'), fix: B('Use th with scope so headers are announced.', 'th aur scope use karo taaki headers announce hon.') },
      { problem: B('No caption', 'Caption na dena'), fix: B('Add a caption so users know what the table is.', 'Caption do taaki users ko pata chale table kya hai.') },
    ],
    practices: [
      B('Keep tables simple: one header row, one header column at most.', 'Tables simple rakho: ek header row, zyada se zyada ek header column.'),
      B('Wrap wide tables in a container that scrolls on small screens.', 'Chaudi tables ko aise container mein rakho jo chhoti screen par scroll ho.'),
    ],
    notes: [
      { label: 'Accessibility', text: B('Assistive technology can only announce relationships you declare: th and scope are how you declare them.', 'Assistive technology wahi relations announce kar sakti hai jo aap declare karte ho: th aur scope se aap declare karte ho.') },
      { label: 'Performance', text: B('Very large tables slow rendering; paginate or load rows on demand.', 'Bahut badi tables rendering slow karti hain; pagination ya on-demand rows load karo.') },
    ],
  },
  visual: {
    demoHtml: '<table>\n  <tr><td>Mon</td><td>Maths</td></tr>\n</table>',
    caption: B('There is no tbody in this source, but the parser inserts one. Step through and look for the implied nodes.', 'Is source mein tbody nahi hai, par parser ek jod deta hai. Steps chalao aur implied nodes dhoondo.'),
  },
  showMe: {
    steps: [
      { title: B('A basic table', 'Basic table'), doIt: B('Rows (tr) contain cells (td).', 'Rows (tr) ke andar cells (td) hote hain.'), code: '<table border="1">\n  <tr><td>Mon</td><td>Maths</td></tr>\n  <tr><td>Tue</td><td>English</td></tr>\n</table>', expected: B('A grid with two rows and two columns.', 'Do rows aur do columns ka grid.') },
      { title: B('Add a caption and headers', 'Caption aur headers jodo'), doIt: B('caption names the table; th with scope marks headers.', 'caption table ka naam deta hai; scope wala th headers mark karta hai.'), code: '<table border="1">\n  <caption>Weekly timetable</caption>\n  <thead><tr><th scope="col">Day</th><th scope="col">Subject</th></tr></thead>\n  <tbody>\n    <tr><th scope="row">Mon</th><td>Maths</td></tr>\n    <tr><th scope="row">Tue</th><td>English</td></tr>\n  </tbody>\n</table>', expected: B('Bold header cells and a title above the table.', 'Bold header cells aur table ke upar title.') },
      { title: B('Merge two columns', 'Do columns merge karo'), doIt: B('colspan="2" lets one cell cover both columns.', 'colspan="2" se ek cell dono columns cover karta hai.'), code: '<table border="1">\n  <tr><th>Day</th><th>Subject</th></tr>\n  <tr><td>Mon</td><td>Maths</td></tr>\n  <tr><td colspan="2">Tuesday: Sports day</td></tr>\n</table>', expected: B('The last row has a single wide cell.', 'Aakhri row mein ek chaudi cell hai.') },
    ],
    troubleshooting: [
      { problem: B('My table has no borders', 'Meri table par borders nahi hain'), fix: B('Borders are CSS. Use the border CSS property (border="1" is only for quick demos).', 'Borders CSS se aate hain. border CSS property use karo (border="1" sirf quick demo ke liye).') },
      { problem: B('Cells are misaligned', 'Cells misaligned hain'), fix: B('Each row must account for the same number of columns once colspan is counted.', 'colspan gin lene ke baad har row ke columns barabar hone chahiye.') },
    ],
  },
  practice: {
    task: B('Build a timetable: a table with a non-empty caption; a thead whose header row has at least 3 th cells with scope="col"; a tbody with at least 2 rows; and one cell that uses colspan of 2 or more.', 'Timetable banao: non-empty caption wali table; thead jiski header row mein kam se kam 3 th cells scope="col" ke saath hon; kam se kam 2 rows wali tbody; aur ek cell jo colspan 2 ya zyada use kare.'),
    starter: '<h1>Class timetable</h1>\n<!-- build the table here -->\n',
    solution: '<h1>Class timetable</h1>\n<table>\n  <caption>Weekly timetable for Class 5</caption>\n  <thead>\n    <tr><th scope="col">Day</th><th scope="col">Period 1</th><th scope="col">Period 2</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope="row">Mon</th><td>Maths</td><td>English</td></tr>\n    <tr><th scope="row">Tue</th><td colspan="2">Sports day</td></tr>\n  </tbody>\n</table>',
    checks: [
      { id: 'caption', label: B('The table has a non-empty <caption>', 'Table mein non-empty <caption> hai'), hint: B('<caption>Weekly timetable</caption> as the first child of table.', '<caption>Weekly timetable</caption> table ka pehla child ho.'), test: (d) => [...d.querySelectorAll('table')].some((t) => text(t.querySelector(':scope > caption')) !== '') },
      { id: 'thead', label: B('thead has 3+ <th scope="col">', 'thead mein 3+ <th scope="col"> hain'), hint: B('Put <th scope="col"> cells in the thead row.', 'thead row mein <th scope="col"> cells rakho.'), test: (d) => [...d.querySelectorAll('table > thead')].some((h) => h.querySelectorAll('th[scope="col"]').length >= 3) },
      { id: 'tbody', label: B('tbody has at least 2 rows', 'tbody mein kam se kam 2 rows hain'), hint: B('Add two <tr> rows in <tbody>.', '<tbody> mein do <tr> rows jodo.'), test: (d) => [...d.querySelectorAll('table > tbody')].some((b) => b.querySelectorAll(':scope > tr').length >= 2) },
      { id: 'colspan', label: B('A cell uses colspan >= 2', 'Ek cell colspan >= 2 use karta hai'), hint: B('<td colspan="2">…</td>', '<td colspan="2">…</td>'), test: (d) => [...d.querySelectorAll('td[colspan], th[colspan]')].some((c) => Number(attr(c, 'colspan')) >= 2) },
    ],
  },
  quiz: [
    { q: B('Which is a good use of a table?', 'Table ka sahi use kaun sa hai?'), options: [B('Positioning the page layout', 'Page layout position karna'), B('A price list with rows and columns', 'Rows aur columns wali price list'), B('Making a navigation bar', 'Navigation bar banana'), B('Adding spacing', 'Spacing dena')], answer: 1, why: B('Tables are for tabular data.', 'Tables tabular data ke liye hain.') },
    { q: B('What does scope="col" tell assistive technology?', 'scope="col" assistive technology ko kya batata hai?'), options: [B('This th is the header of a column', 'Ye th column ka header hai'), B('This cell is coloured', 'Ye cell coloured hai'), B('This table is collapsed', 'Ye table collapsed hai'), B('This is a footer', 'Ye footer hai')], answer: 0, why: B('It links data cells to their column header.', 'Ye data cells ko unke column header se jodta hai.') },
    { q: B('You write <table><tr><td>x</td></tr></table>. What does the parser add?', 'Aap <table><tr><td>x</td></tr></table> likhte ho. Parser kya jodta hai?'), options: [B('A tbody', 'tbody'), B('A script', 'script'), B('A caption', 'caption'), B('Nothing', 'Kuch nahi')], answer: 0, why: B('Rows are always placed inside a table section; the parser creates tbody.', 'Rows hamesha table section mein hoti hain; parser tbody banata hai.') },
    { q: B('Which attribute merges a cell across two columns?', 'Kaun sa attribute cell ko do columns mein merge karta hai?'), options: [B('rowspan="2"', 'rowspan="2"'), B('colspan="2"', 'colspan="2"'), B('merge="2"', 'merge="2"'), B('width="2"', 'width="2"')], answer: 1, why: B('colspan counts columns; rowspan counts rows.', 'colspan columns ginta hai; rowspan rows.') },
  ],
}

export const L6: HtmlLesson = {
  id: 'accessibility', level: 'Intermediate', minutes: 30, prerequisites: ['semantic-structure', 'forms'],
  title: B('Accessibility Fundamentals', 'Accessibility ke Basics'),
  summary: B('Write HTML everyone can use: text alternatives, labels, keyboard access, landmarks, language and when to use ARIA.', 'Aisa HTML likho jo sab use kar sakein: text alternatives, labels, keyboard access, landmarks, language aur ARIA kab.'),
  objectives: [
    B('Explain why accessibility matters and who it helps', 'Batao accessibility kyon zaruri hai aur kiski madad karti hai'),
    B('Provide text alternatives and labels', 'Text alternatives aur labels do'),
    B('Prefer native elements for keyboard support', 'Keyboard support ke liye native elements chuno'),
    B('Apply the first rule of ARIA', 'ARIA ka pehla niyam lagao'),
  ],
  theory: {
    sections: [
      { title: B('Why accessibility', 'Accessibility kyon'),
        body: B('Accessible pages work for people who use screen readers, keyboards, voice control or magnification, and also for people with a slow connection, a broken mouse or bright sunlight. The WCAG guidelines organise this under four principles: perceivable, operable, understandable, robust. In many places accessibility is also a legal requirement.', 'Accessible pages un logon ke liye kaam karte hain jo screen reader, keyboard, voice control ya magnification use karte hain, aur un ke liye bhi jinka internet slow hai, mouse kharab hai ya dhoop tez hai. WCAG guidelines isko char principles mein baantti hain: perceivable, operable, understandable, robust. Kai jagah accessibility legal zaroorat bhi hai.') },
      { title: B('Text alternatives, labels and language', 'Text alternatives, labels aur language'),
        body: B('Informative images need alt text; decorative images use alt="". Form controls need labels. Set lang on html so screen readers pick the right pronunciation. Link text should describe the destination: avoid "click here".', 'Informative images ko alt text chahiye; sajawati images alt="" use karti hain. Form controls ko labels chahiye. html par lang lagao taaki screen reader sahi uccharan chune. Link text destination batane wala ho: "click here" se bacho.'),
        code: { lang: 'html', code: '<html lang="en">\n<img src="chart.png" alt="Sales rose 20% in March">\n<label for="q">Search</label> <input id="q" name="q">\n<a href="/prices">See the price list</a>' } },
      { title: B('Keyboard and native elements', 'Keyboard aur native elements'),
        body: B('Many users never touch a mouse. Native buttons, links and form controls are focusable and work with Enter and Space for free. A div with an onclick handler is not focusable and has no role, so keyboard and screen reader users cannot use it. Use button.', 'Kai users mouse chhute hi nahi. Native button, link aur form controls focusable hote hain aur Enter, Space se free mein chalte hain. onclick wala div focusable nahi hota aur uska koi role nahi hota, isliye keyboard aur screen reader users use nahi chala sakte. button use karo.'),
        code: { lang: 'html', code: '<!-- bad -->\n<div class="btn" onclick="buy()">Buy now</div>\n<!-- good -->\n<button type="button" onclick="buy()">Buy now</button>' } },
      { title: B('ARIA: the first rule', 'ARIA: pehla niyam'),
        body: B('ARIA attributes add roles, names and states when no native element can. The first rule of ARIA: if a native HTML element does the job, use it instead. Wrong ARIA is worse than none. Common safe uses: aria-label for an icon-only button, aria-current="page" for the current link, aria-live for status messages.', 'ARIA attributes tab roles, names aur states jodte hain jab koi native element kaam nahi kar sakta. ARIA ka pehla niyam: native HTML element kaam kar sakta ho to wahi use karo. Galat ARIA, ARIA na hone se bura hai. Safe uses: icon-only button par aria-label, current link par aria-current="page", status messages ke liye aria-live.') },
    ],
    terms: [
      { term: 'Screen reader', en: 'Software that reads the page aloud or in braille.', hi: 'Software jo page ko bolkar ya braille mein padhta hai.' },
      { term: 'Accessible name', en: 'The text assistive tech announces for a control.', hi: 'Wo text jo assistive tech control ke liye bolti hai.' },
      { term: 'Accessibility tree', en: 'A tree the browser derives from the DOM for assistive technology.', hi: 'DOM se browser ka banaya tree jo assistive technology ke liye hota hai.' },
      { term: 'ARIA', en: 'Attributes that add accessibility information to elements.', hi: 'Attributes jo elements mein accessibility information jodte hain.' },
      { term: 'WCAG', en: 'Web Content Accessibility Guidelines.', hi: 'Web Content Accessibility Guidelines.' },
    ],
    mistakes: [
      { problem: B('Clickable divs instead of buttons', 'Button ki jagah clickable div'), fix: B('Use button or a (with href).', 'button ya a (href ke saath) use karo.') },
      { problem: B('Generic link text like "click here"', '"click here" jaisa generic link text'), fix: B('Describe where the link goes.', 'Batao link kahan jata hai.') },
      { problem: B('Adding ARIA roles on top of correct native elements', 'Sahi native elements ke upar ARIA roles lagana'), fix: B('Remove redundant ARIA.', 'Faltu ARIA hatao.') },
    ],
    practices: [
      B('Test with the keyboard only: can you reach and use everything with Tab, Enter and Space?', 'Sirf keyboard se test karo: Tab, Enter, Space se sab kuch use ho sakta hai?'),
      B('Use landmarks and one h1 so users can skip around.', 'Landmarks aur ek h1 use karo taaki users skip kar sakein.'),
      B('Never remove the focus outline without providing a clear replacement.', 'Focus outline hataoge to uski jagah saaf replacement do.'),
    ],
    notes: [
      { label: 'SEO', text: B('Alt text, headings and descriptive links also help search engines understand a page.', 'Alt text, headings aur descriptive links search engine ko bhi page samajhne mein madad karte hain.') },
      { label: 'Limits', text: B('The checks here test HTML structure only. Colour contrast, focus visibility and real screen reader testing need tools and people.', 'Yahan ke checks sirf HTML structure dekhte hain. Colour contrast, focus visibility aur asli screen reader testing ke liye tools aur log chahiye.') },
    ],
  },
  visual: {
    demoHtml: '<main>\n  <h1>Shop</h1>\n  <button type="button">Buy now</button>\n  <label for="e">Email</label>\n  <input id="e" name="email">\n</main>',
    caption: B('The browser derives an accessibility tree from this DOM: roles and names, not looks.', 'Browser is DOM se accessibility tree banata hai: roles aur names, looks nahi.'),
    scene: {
      id: 'a11y-tree', title: 'From DOM to assistive technology', mode: 'oneway', caption: B('How your HTML reaches a screen reader user.', 'Aapka HTML screen reader user tak kaise pahunchta hai.'),
      nodes: [
        { id: 'dom', title: 'DOM', color: '#60a5fa', purpose: B('The element tree built from your HTML.', 'Aapke HTML se bana element tree.'), working: B('Native elements already carry meaning: button means button, nav means navigation.', 'Native elements mein meaning pehle se hoti hai: button matlab button, nav matlab navigation.'), fails: B('A div used as a button has no role.', 'Button ki tarah use hua div ka koi role nahi hota.'), code: '<button>Buy now</button>', lang: 'html' },
        { id: 'tree', title: 'Accessibility tree', color: '#a78bfa', purpose: B('A simplified tree of roles, names and states.', 'Roles, names aur states ka simple tree.'), working: B('The browser computes each node\'s role and accessible name from the element, its label and ARIA, and drops purely decorative nodes.', 'Browser har node ka role aur accessible name element, label aur ARIA se nikalta hai aur sirf sajawati nodes hata deta hai.'), fails: B('No label: the control gets an empty name and is announced only as "edit text".', 'Label nahi: control ka naam khaali rehta hai aur sirf "edit text" announce hota hai.'), code: 'role=button name="Buy now"', lang: 'text' },
        { id: 'api', title: 'Platform API', color: '#34d399', purpose: B('The browser exposes the tree to the operating system.', 'Browser tree ko operating system tak pahunchata hai.'), working: B('Platform accessibility APIs let assistive technology query the tree and receive change events.', 'Platform accessibility APIs assistive technology ko tree query karne aur changes ke events paane dete hain.'), fails: B('Hidden or removed nodes (display:none) are not exposed at all.', 'Hidden ya removed nodes (display:none) bilkul expose nahi hote.'), code: 'aria-hidden="true"', lang: 'html' },
        { id: 'user', title: 'Screen reader / keyboard user', color: '#f59e0b', purpose: B('The person uses the page through speech, braille or keys.', 'Insaan speech, braille ya keys se page use karta hai.'), working: B('They jump by landmark or heading, tab between focusable controls, and hear each control\'s name and role.', 'Wo landmark ya heading par seedha jaate hain, focusable controls ke beech tab karte hain aur har control ka naam aur role sunte hain.'), fails: B('If focus order or names are wrong, the task cannot be completed.', 'Focus order ya names galat hon to kaam poora nahi ho sakta.'), code: 'Tab → "Buy now, button"', lang: 'text' },
      ],
    },
  },
  showMe: {
    steps: [
      { title: B('Give the image a text alternative', 'Image ko text alternative do'), doIt: B('Describe what the image communicates.', 'Batao image kya batati hai.'), code: `<img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80">`, expected: B('The same picture; a screen reader now announces the alt text.', 'Wahi picture; ab screen reader alt text bolta hai.') },
      { title: B('Replace a clickable div with a button', 'Clickable div ko button se badlo'), doIt: B('Press Tab: the button receives focus and Enter works.', 'Tab dabao: button focus leta hai aur Enter kaam karta hai.'), code: '<button type="button" onclick="this.textContent=\'Thanks!\'">Buy now</button>', expected: B('A button you can reach with Tab and activate with Enter; the label changes to Thanks!', 'Aisa button jise Tab se pahunch kar Enter se chala sakte ho; label Thanks! ho jata hai.') },
      { title: B('Connect a label to an input', 'Input ko label se jodo'), doIt: B('Match for and id.', 'for aur id match karo.'), code: '<label for="mail">Your email</label>\n<input id="mail" name="email" type="email">', expected: B('Clicking "Your email" focuses the field.', '"Your email" par click karne se field focus hota hai.') },
      { title: B('Write a descriptive link', 'Descriptive link likho'), doIt: B('The link text should make sense alone.', 'Link text akela bhi samajh aaye.'), code: '<p>See the <a href="/prices">price list</a> for details.</p>', expected: B('A link whose text says where it goes.', 'Aisa link jiska text batata hai wo kahan jata hai.') },
    ],
    troubleshooting: [
      { problem: B('My custom control cannot be reached with Tab', 'Mere custom control tak Tab se nahi pahunch sakte'), fix: B('Use a native element. If impossible, add tabindex="0", a role and key handlers, which is more work.', 'Native element use karo. Na ho sake to tabindex="0", role aur key handlers jodo, jo zyada kaam hai.') },
      { problem: B('A screen reader says "edit text" with no name', 'Screen reader bina naam ke "edit text" bolta hai'), fix: B('The input has no label. Add label for/id.', 'Input ka label nahi hai. label for/id jodo.') },
    ],
  },
  practice: {
    task: B('Fix the inaccessible page: set lang on html; give the image meaningful alt text; replace the clickable div with a real button; connect a label to the input; make the link text descriptive (not "click here"); and wrap the content in a main landmark.', 'Inaccessible page theek karo: html par lang lagao; image ko arth-poorn alt do; clickable div ko asli button se badlo; input ko label se jodo; link text descriptive banao ("click here" nahi); aur content ko main landmark mein rakho.'),
    starter: `<html>\n<head><title>Shop</title></head>\n<body>\n  <h1>Fruit Shop</h1>\n  <img src="${IMG}">\n  <div class="btn" onclick="alert('Bought')">Buy now</div>\n  <input type="text" name="email" placeholder="Your email">\n  <p>For prices <a href="/prices">click here</a></p>\n</body>\n</html>`,
    solution: `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Shop</title></head>\n<body>\n  <main>\n    <h1>Fruit Shop</h1>\n    <img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80">\n    <button type="button">Buy now</button>\n    <label for="email">Your email</label>\n    <input id="email" type="text" name="email">\n    <p>See the <a href="/prices">price list</a> for details.</p>\n  </main>\n</body>\n</html>`,
    checks: [
      { id: 'lang', label: B('<html> has a lang attribute', '<html> par lang attribute hai'), hint: B('<html lang="en">', '<html lang="en">'), test: (d) => attr(d.documentElement, 'lang') !== '' },
      { id: 'alt', label: B('Every <img> has non-empty alt (and there is at least one image)', 'Har <img> par non-empty alt hai (aur kam se kam ek image hai)'), hint: B('Describe the image in alt.', 'alt mein image ka description likho.'), test: (d) => count(d, 'img') >= 1 && [...d.querySelectorAll('img')].every((i) => attr(i, 'alt') !== '') },
      { id: 'button', label: B('A real <button> exists and no div/span has onclick', 'Asli <button> hai aur kisi div/span par onclick nahi'), hint: B('Replace the div with <button type="button">.', 'div ko <button type="button"> se badlo.'), test: (d) => count(d, 'button') >= 1 && count(d, 'div[onclick], span[onclick]') === 0 },
      { id: 'label', label: B('Every input has a label', 'Har input ka label hai'), hint: B('<label for="email">Your email</label> and id on the input.', '<label for="email">Your email</label> aur input par id.'), test: (d) => count(d, 'input') >= 1 && [...d.querySelectorAll('input:not([type="hidden"])')].every((i) => hasLabel(d, i)) },
      { id: 'link', label: B('No link says "click here" or "here"; at least one link exists', 'Koi link "click here" ya "here" nahi bolta; kam se kam ek link hai'), hint: B('Write "See the price list".', '"See the price list" likho.'), test: (d) => { const a = [...d.querySelectorAll('a[href]')]; return a.length >= 1 && a.every((x) => !['click here', 'here', 'read more', 'more'].includes(text(x).toLowerCase())) } },
      { id: 'main', label: B('Content is inside a <main> landmark', 'Content <main> landmark ke andar hai'), hint: B('Wrap the page content in <main>.', 'Page content ko <main> mein lapeto.'), test: (d) => count(d, 'main') === 1 && !!d.querySelector('main h1') },
    ],
  },
  quiz: [
    { q: B('What is the first rule of ARIA?', 'ARIA ka pehla niyam kya hai?'), options: [B('Add role="button" to every div', 'Har div par role="button" lagao'), B('Use a native HTML element if one does the job', 'Native HTML element kaam kare to wahi use karo'), B('Avoid labels', 'Labels se bacho'), B('Always use aria-hidden', 'Hamesha aria-hidden use karo')], answer: 1, why: B('Native elements come with role, focus and keyboard support.', 'Native elements role, focus aur keyboard support ke saath aate hain.') },
    { q: B('Which makes a better link text?', 'Behtar link text kaun sa hai?'), options: [B('click here', 'click here'), B('Download the 2026 fee schedule (PDF)', 'Download the 2026 fee schedule (PDF)'), B('here', 'here'), B('link', 'link')], answer: 1, why: B('Screen reader users often list links out of context.', 'Screen reader users aksar links ko context ke bina list karte hain.') },
    { q: B('Why is a div with onclick a problem?', 'onclick wala div problem kyon hai?'), options: [B('It is slower', 'Wo slow hai'), B('It is not focusable and has no role', 'Wo focusable nahi aur uska role nahi'), B('It is invalid HTML', 'Wo invalid HTML hai'), B('It cannot be styled', 'Use style nahi kar sakte')], answer: 1, why: B('Keyboard and screen reader users cannot operate it.', 'Keyboard aur screen reader users use chala nahi sakte.') },
    { q: B('What should alt be for a purely decorative image?', 'Sirf sajawati image ke liye alt kya ho?'), options: [B('Empty: alt=""', 'Khaali: alt=""'), B('"image"', '"image"'), B('The file name', 'File name'), B('Omitted entirely', 'Bilkul na likho')], answer: 0, why: B('An empty alt tells assistive tech to skip it. A missing alt may make it read the file name.', 'Khaali alt assistive tech ko skip karne ko kehta hai. alt na ho to wo file name padh sakti hai.') },
  ],
}
