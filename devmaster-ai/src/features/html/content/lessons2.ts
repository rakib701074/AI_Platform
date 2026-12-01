import type { HtmlLesson } from '../types'
import { B, attr, count, hasLabel, headingsInOrder, text } from '../helpers'

export const L3: HtmlLesson = {
  id: 'semantic-structure', level: 'Beginner', minutes: 25, prerequisites: ['how-html-works', 'elements-attributes'], roadmapTopic: 'Semantic HTML',
  title: B('Semantic HTML and Page Structure', 'Semantic HTML aur Page Structure'),
  summary: B('Choose elements for their meaning: header, nav, main, article, section, aside, footer and a correct heading outline.', 'Elements ko meaning ke hisaab se chuno: header, nav, main, article, section, aside, footer aur sahi heading outline.'),
  objectives: [
    B('Explain why semantic elements beat generic divs', 'Batao semantic elements generic div se behtar kyon hain'),
    B('Structure a page with landmark elements', 'Landmark elements se page structure banao'),
    B('Build a correct heading outline', 'Sahi heading outline banao'),
    B('Know when div and span are still the right choice', 'Jaano div aur span kab bhi sahi hain'),
  ],
  theory: {
    sections: [
      { title: B('What "semantic" means', '"Semantic" ka matlab'),
        body: B('A semantic element tells the browser, search engines and assistive technology what the content is, not only how it looks. A div says nothing; a nav says "this is navigation". Browsers and screen readers use these landmarks to jump around a page.', 'Semantic element browser, search engine aur assistive technology ko batata hai ki content kya hai, sirf kaisa dikhta hai nahi. div kuch nahi batata; nav batata hai "ye navigation hai". Browser aur screen reader in landmarks se page mein seedha kood sakte hain.') },
      { title: B('Landmark elements', 'Landmark elements'),
        body: B('header holds introductory content; nav a set of major links; main the unique content of the page (use only one); article a self-contained piece such as a post; section a themed group with a heading; aside related side content; footer closing information for its nearest section or page.', 'header intro content rakhta hai; nav mukhya links ka set; main page ka unique content (sirf ek use karo); article khud mein poora content jaise post; section heading wala themed group; aside related side content; footer apne nearest section ya page ki closing information.'),
        code: { lang: 'html', code: '<header>\n  <h1>Fruit Shop</h1>\n  <nav><a href="/">Home</a> <a href="/shop">Shop</a></nav>\n</header>\n<main>\n  <article>\n    <h2>Mango season</h2>\n    <p>Sweet mangoes arrive this week.</p>\n  </article>\n  <aside>Free delivery over 500</aside>\n</main>\n<footer>© 2026 Fruit Shop</footer>' } },
      { title: B('Heading outline', 'Heading outline'),
        body: B('Headings are a table of contents. One h1 for the page topic, h2 for main sections, h3 for subsections. Never jump from h1 to h3. Screen reader users navigate by headings, and search engines use them to understand structure.', 'Headings table of contents hain. Page topic ke liye ek h1, mukhya sections ke liye h2, subsections ke liye h3. h1 se seedha h3 par mat jao. Screen reader users headings se navigate karte hain aur search engine structure samajhne ke liye unhe use karta hai.') },
      { title: B('When div and span are right', 'div aur span kab sahi hain'),
        body: B('Use div (block) and span (inline) when no meaningful element fits, for example a wrapper needed only for styling. Choose a semantic element first; fall back to div second.', 'Jab koi meaningful element fit na ho, jaise sirf styling ke liye wrapper, tab div (block) aur span (inline) use karo. Pehle semantic element chuno; doosre number par div.') },
    ],
    terms: [
      { term: 'Semantic element', en: 'An element whose name describes its meaning (nav, article).', hi: 'Aisa element jiska naam uska meaning batata hai (nav, article).' },
      { term: 'Landmark', en: 'A region of the page that assistive tech can jump to.', hi: 'Page ka hissa jahan assistive tech seedha ja sakti hai.' },
      { term: 'Outline', en: 'The structure formed by headings.', hi: 'Headings se bana structure.' },
      { term: 'Div soup', en: 'A page built only from divs, with no meaning.', hi: 'Sirf divs se bana page jisme koi meaning nahi.' },
    ],
    mistakes: [
      { problem: B('Using several main elements', 'Kai main elements use karna'), fix: B('A page has one main.', 'Page mein ek hi main hota hai.') },
      { problem: B('Choosing headings by font size', 'Font size dekhkar headings chunna'), fix: B('Choose by outline level; size is CSS.', 'Outline level se chuno; size CSS ka kaam hai.') },
      { problem: B('Wrapping everything in section', 'Sab kuch section mein lapetna'), fix: B('Use section only for a themed group that has a heading; otherwise div.', 'section sirf heading wale themed group ke liye; warna div.') },
    ],
    practices: [
      B('Give every page one header, one main and one footer.', 'Har page mein ek header, ek main aur ek footer rakho.'),
      B('Label repeated landmarks, e.g. aria-label on two nav elements.', 'Repeat hone wale landmarks ko label do, jaise do nav par aria-label.'),
      B('Check the outline: read only the headings, does it make sense?', 'Outline check karo: sirf headings padho, kya samajh aata hai?'),
    ],
    notes: [
      { label: 'SEO', text: B('Clear headings and landmarks help search engines understand your content. They are not a ranking guarantee.', 'Saaf headings aur landmarks search engine ko content samajhne mein madad karte hain. Ye ranking ki guarantee nahi hain.') },
      { label: 'Accessibility', text: B('Landmarks let screen reader users skip straight to main content or navigation.', 'Landmarks se screen reader users seedha main content ya navigation par ja sakte hain.') },
    ],
  },
  visual: {
    demoHtml: '<header>\n  <h1>Fruit Shop</h1>\n  <nav><a href="/">Home</a> <a href="/shop">Shop</a></nav>\n</header>\n<main>\n  <article>\n    <h2>Mango season</h2>\n    <p>Sweet mangoes arrive.</p>\n  </article>\n</main>\n<footer>Thanks for visiting</footer>',
    caption: B('The tree itself shows the page regions: header, main and footer are siblings under body.', 'Tree khud page regions dikhata hai: header, main, footer body ke neeche siblings hain.'),
  },
  showMe: {
    steps: [
      { title: B('Start with div soup', 'Div soup se shuru karo'), doIt: B('Look at this page: everything is a div and nothing explains itself.', 'Ye page dekho: sab kuch div hai aur kuch bhi khud ko explain nahi karta.'),
        code: '<div class="header">Fruit Shop</div>\n<div class="menu"><a href="/">Home</a></div>\n<div class="content">Mangoes are here</div>', expected: B('It looks fine, but a screen reader finds no landmarks.', 'Dikhne mein theek hai, par screen reader ko koi landmark nahi milta.') },
      { title: B('Replace with landmarks', 'Landmarks se badlo'), doIt: B('header, nav, main, footer carry meaning with no extra classes.', 'header, nav, main, footer bina extra class ke meaning dete hain.'),
        code: '<header>Fruit Shop</header>\n<nav><a href="/">Home</a></nav>\n<main>Mangoes are here</main>\n<footer>Thanks!</footer>', expected: B('Same text, but now the page has navigable regions.', 'Text wahi, par ab page mein navigate karne layak regions hain.') },
      { title: B('Fix the heading outline', 'Heading outline theek karo'), doIt: B('One h1, then h2 sections, then h3 inside them.', 'Ek h1, phir h2 sections, phir unke andar h3.'),
        code: '<h1>Fruit Shop</h1>\n<h2>Fruits</h2>\n<h3>Mango</h3>\n<h3>Apple</h3>\n<h2>Contact</h2>', expected: B('A tidy outline: reading only the headings tells the story.', 'Saaf outline: sirf headings padhne se poori kahani samajh aati hai.') },
    ],
    troubleshooting: [
      { problem: B('My headings look too big or small', 'Mere headings bahut bade ya chhote dikhte hain'), fix: B('Keep the correct level and set the size with CSS.', 'Sahi level rakho aur size CSS se do.') },
      { problem: B('I need a wrapper only for layout', 'Mujhe sirf layout ke liye wrapper chahiye'), fix: B('Use div. That is exactly its job.', 'div use karo. Yahi uska kaam hai.') },
    ],
  },
  practice: {
    task: B('Rewrite the div soup using semantic elements: a header with the single h1 and a nav with at least 3 links; exactly one main containing an article with a heading; and a footer. Keep headings in order (no skipped levels).', 'Div soup ko semantic elements se dobara likho: ek h1 wala header aur kam se kam 3 links wala nav; ek hi main jisme heading wala article ho; aur footer. Headings order mein rakho (level skip nahi).'),
    starter: '<div class="header">\n  <div class="logo">Fruit Shop</div>\n  <div class="menu">\n    <a href="/">Home</a> <a href="/shop">Shop</a> <a href="/about">About</a>\n  </div>\n</div>\n<div class="content">\n  <div class="post">\n    <div class="title">Mango season is here</div>\n    <div>Sweet mangoes arrive this week.</div>\n  </div>\n</div>\n<div class="footer">© 2026 Fruit Shop</div>\n',
    solution: '<header>\n  <h1>Fruit Shop</h1>\n  <nav>\n    <a href="/">Home</a> <a href="/shop">Shop</a> <a href="/about">About</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h2>Mango season is here</h2>\n    <p>Sweet mangoes arrive this week.</p>\n  </article>\n</main>\n<footer>\n  <p>© 2026 Fruit Shop</p>\n</footer>',
    checks: [
      { id: 'header', label: B('A <header> exists', '<header> hai'), hint: B('Replace the top div with <header>.', 'Upar wale div ko <header> se badlo.'), test: (d) => count(d, 'header') >= 1 },
      { id: 'nav', label: B('A <nav> with at least 3 links', 'Kam se kam 3 links wala <nav>'), hint: B('Wrap the links in <nav>.', 'Links ko <nav> mein rakho.'), test: (d) => [...d.querySelectorAll('nav')].some((n) => n.querySelectorAll('a[href]').length >= 3) },
      { id: 'main', label: B('Exactly one <main>', 'Sirf ek <main>'), hint: B('Use one <main> around the page content.', 'Page content ke aas-paas ek <main> lagao.'), test: (d) => count(d, 'main') === 1 },
      { id: 'article', label: B('<main> contains an <article> with a heading', '<main> mein heading wala <article> hai'), hint: B('Put <article><h2>…</h2>…</article> in main.', 'main mein <article><h2>…</h2>…</article> rakho.'), test: (d) => [...d.querySelectorAll('main article')].some((a) => a.querySelector('h1,h2,h3') && text(a.querySelector('h1,h2,h3')) !== '') },
      { id: 'footer', label: B('A <footer> exists', '<footer> hai'), hint: B('Replace the bottom div with <footer>.', 'Neeche wale div ko <footer> se badlo.'), test: (d) => count(d, 'footer') >= 1 },
      { id: 'h1', label: B('Exactly one <h1>', 'Sirf ek <h1>'), hint: B('The site name can be the h1.', 'Site ka naam h1 ho sakta hai.'), test: (d) => count(d, 'h1') === 1 },
      { id: 'order', label: B('Heading levels never skip (h1 then h2, not h3)', 'Heading levels skip nahi hote (h1 phir h2, h3 nahi)'), hint: B('Use h2 for the article title.', 'Article title ke liye h2 use karo.'), test: (d) => headingsInOrder(d) },
    ],
  },
  quiz: [
    { q: B('Which element should appear only once per page?', 'Kaun sa element page mein sirf ek baar aana chahiye?'), options: [B('<main>', '<main>'), B('<section>', '<section>'), B('<article>', '<article>'), B('<nav>', '<nav>')], answer: 0, why: B('main marks the unique central content.', 'main page ke unique central content ko mark karta hai.') },
    { q: B('Why prefer <nav> over <div class="menu">?', '<div class="menu"> ki jagah <nav> kyon?'), options: [B('It looks nicer by default', 'Default mein sundar dikhta hai'), B('Assistive tech and search engines understand its meaning', 'Assistive tech aur search engine uska meaning samajhte hain'), B('It loads faster', 'Tez load hota hai'), B('Divs are invalid', 'Div invalid hain')], answer: 1, why: B('Meaning, not looks, is what a semantic element adds.', 'Semantic element meaning jodta hai, looks nahi.') },
    { q: B('Which heading order is correct?', 'Kaun sa heading order sahi hai?'), options: [B('h1, h3, h2', 'h1, h3, h2'), B('h1, h2, h3, h2', 'h1, h2, h3, h2'), B('h2, h1, h4', 'h2, h1, h4'), B('h1, h4', 'h1, h4')], answer: 1, why: B('Levels may go back up, but should not skip downward.', 'Levels wapas upar ja sakte hain, par neeche jaate waqt skip nahi hone chahiye.') },
    { q: B('When is a plain div the right choice?', 'Plain div kab sahi hai?'), options: [B('For every page region', 'Har page region ke liye'), B('When no meaningful element fits, such as a styling wrapper', 'Jab koi meaningful element fit na ho, jaise styling wrapper'), B('Never', 'Kabhi nahi'), B('For headings', 'Headings ke liye')], answer: 1, why: B('div is the generic fallback.', 'div generic fallback hai.') },
  ],
}

export const L4: HtmlLesson = {
  id: 'forms', level: 'Intermediate', minutes: 35, prerequisites: ['elements-attributes', 'semantic-structure'], roadmapTopic: 'Forms & Validation',
  title: B('Forms and Validation', 'Forms aur Validation'),
  summary: B('Collect user input with form, label, input types, select, textarea and built-in validation, and understand what is sent to the server.', 'form, label, input types, select, textarea aur built-in validation se user input lo, aur samjho server ko kya bheja jata hai.'),
  objectives: [
    B('Build an accessible form with labelled controls', 'Labelled controls ke saath accessible form banao'),
    B('Pick the right input type and validation attributes', 'Sahi input type aur validation attributes chuno'),
    B('Explain what name, method and action do', 'Batao name, method aur action kya karte hain'),
    B('Explain why server-side validation is still required', 'Batao server-side validation phir bhi kyon zaruri hai'),
  ],
  theory: {
    sections: [
      { title: B('The form element', 'form element'),
        body: B('form groups controls and sends them to action using method. GET puts the data in the URL (for searches); POST sends it in the request body (for creating or changing data and anything private). Each control only submits if it has a name; the name becomes the field key.', 'form controls ko group karke action par method se bhejta hai. GET data URL mein daalta hai (search ke liye); POST request body mein bhejta hai (data banane/badalne aur private cheezon ke liye). Control tabhi submit hota hai jab uska name ho; name hi field key banta hai.'),
        code: { lang: 'html', code: '<form action="/signup" method="post">\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required>\n  <button type="submit">Join</button>\n</form>' } },
      { title: B('Labels and input types', 'Labels aur input types'),
        body: B('Every control needs a visible label connected with for and id (or wrapped inside the label). A placeholder is not a label: it disappears when typing. Types such as email, number, date, tel, url and password give the right keyboard on phones and basic checks. Use select for a fixed list, textarea for long text, and fieldset with legend to group radios.', 'Har control ko visible label chahiye jo for aur id se jude (ya label ke andar ho). Placeholder label nahi hai: likhte hi gayab ho jata hai. email, number, date, tel, url, password jaise types phone par sahi keyboard aur basic checks dete hain. Fixed list ke liye select, lamba text ke liye textarea, aur radios ko group karne ke liye fieldset ke saath legend.'),
        code: { lang: 'html', code: '<fieldset>\n  <legend>Delivery</legend>\n  <label><input type="radio" name="d" value="home"> Home</label>\n  <label><input type="radio" name="d" value="pickup"> Pickup</label>\n</fieldset>' } },
      { title: B('Built-in validation', 'Built-in validation'),
        body: B('required, minlength, maxlength, min, max, step and pattern let the browser check input before sending and show a message. This is the Constraint Validation API. It is a convenience for users, not security.', 'required, minlength, maxlength, min, max, step aur pattern browser ko bhejne se pehle input check karne dete hain aur message dikhate hain. Ye Constraint Validation API hai. Ye users ki suvidha hai, security nahi.'),
        code: { lang: 'html', code: '<input name="age" type="number" min="18" max="99" required>\n<input name="pin" pattern="[0-9]{6}" title="6 digits" required>' } },
      { title: B('What is sent to the server', 'Server ko kya jata hai'),
        body: B('On submit the browser builds name=value pairs and sends them. Anyone can bypass your HTML with a tool like curl, so the server must always validate, sanitise and authorise again.', 'Submit par browser name=value jodi banakar bhejta hai. Koi bhi curl jaise tool se aapka HTML bypass kar sakta hai, isliye server ko hamesha dobara validate, sanitise aur authorise karna chahiye.'),
        code: { lang: 'text', code: 'POST /signup HTTP/1.1\nContent-Type: application/x-www-form-urlencoded\n\nemail=asha%40example.com&password=...' } },
    ],
    terms: [
      { term: 'label', en: 'Visible text connected to a control; clicking it focuses the control.', hi: 'Control se jura visible text; click karne par control focus hota hai.' },
      { term: 'name', en: 'The key under which the control\'s value is submitted.', hi: 'Wo key jis naam se control ki value submit hoti hai.' },
      { term: 'method', en: 'How the form is sent: GET (URL) or POST (body).', hi: 'Form kaise bheja jata hai: GET (URL) ya POST (body).' },
      { term: 'Constraint validation', en: 'Browser checks using attributes like required and pattern.', hi: 'required aur pattern jaise attributes se browser ke checks.' },
      { term: 'autocomplete', en: 'Hints that let the browser or password manager fill a field.', hi: 'Hints jisse browser ya password manager field bhar sake.' },
    ],
    mistakes: [
      { problem: B('Using placeholder instead of a label', 'Label ki jagah placeholder'), fix: B('Always add a real label.', 'Hamesha asli label lagao.') },
      { problem: B('Forgetting the name attribute', 'name attribute bhool jana'), fix: B('Without name the value is not submitted.', 'name ke bina value submit nahi hoti.') },
      { problem: B('Sending passwords with GET', 'Password GET se bhejna'), fix: B('GET puts data in the URL, history and logs. Use POST over HTTPS.', 'GET data URL, history aur logs mein daalta hai. HTTPS par POST use karo.') },
      { problem: B('Trusting browser validation', 'Browser validation par bharosa'), fix: B('Validate again on the server.', 'Server par dobara validate karo.') },
    ],
    practices: [
      B('Use the most specific input type and the autocomplete attribute.', 'Sabse specific input type aur autocomplete attribute use karo.'),
      B('Group related controls with fieldset and legend.', 'Related controls ko fieldset aur legend se group karo.'),
      B('Tell users the rules (for example the minimum length) before they fail.', 'Users ko fail hone se pehle rules (jaise minimum length) batao.'),
    ],
    notes: [
      { label: 'Security', text: B('Client-side validation can be bypassed. Validate on the server, protect state-changing forms against CSRF, hash passwords and use HTTPS.', 'Client-side validation bypass ho sakti hai. Server par validate karo, state badalne wale forms ko CSRF se bachao, passwords hash karo aur HTTPS use karo.') },
      { label: 'Accessibility', text: B('Labels, fieldsets and clear error text make forms usable with keyboards and screen readers.', 'Labels, fieldsets aur saaf error text forms ko keyboard aur screen readers ke saath use-yogya banate hain.') },
    ],
  },
  visual: {
    demoHtml: '<form action="/signup" method="post">\n  <label for="e">Email</label>\n  <input id="e" name="email" type="email" required>\n  <button type="submit">Join</button>\n</form>',
    caption: B('Step through the form tree: label, input and button are children of form. The 3D scene below shows what happens on submit.', 'Form tree ke steps dekho: label, input, button form ke children hain. Neeche 3D scene submit par kya hota hai dikhata hai.'),
    scene: {
      id: 'form-submit', title: 'What happens when a form is submitted', mode: 'roundtrip', caption: B('Request goes to the server and the response returns the same way.', 'Request server tak jati hai aur response usi raaste wapas aata hai.'),
      nodes: [
        { id: 'user', title: 'User', color: '#f59e0b', purpose: B('Fills in the fields and presses submit.', 'Fields bharta hai aur submit dabata hai.'), working: B('Typing changes each control\'s value. Pressing Enter or the submit button asks the browser to submit the form.', 'Typing har control ki value badalti hai. Enter ya submit button dabane par browser form submit karta hai.'), fails: B('Unlabelled fields: users (especially screen reader users) do not know what to type.', 'Bina label ke fields: users (khaaskar screen reader users) ko pata nahi kya likhna hai.'), code: '<button type="submit">Join</button>', lang: 'html' },
        { id: 'validate', title: 'Browser validation', color: '#60a5fa', purpose: B('Checks required, type, pattern and length.', 'required, type, pattern aur length check karta hai.'), working: B('If a control is invalid the browser stops the submit, focuses the first invalid field and shows a message.', 'Control invalid ho to browser submit rok deta hai, pehla invalid field focus karta hai aur message dikhata hai.'), fails: B('Disabled by novalidate or bypassed with curl: bad data can still reach the server.', 'novalidate se band ya curl se bypass: kharab data phir bhi server tak pahunch sakta hai.'), code: '<input type="email" required minlength="5">', lang: 'html' },
        { id: 'encode', title: 'Build request', color: '#a78bfa', purpose: B('Turns name=value pairs into a request.', 'name=value jodiyon ko request banata hai.'), working: B('Only controls with a name are included. GET appends pairs to the URL; POST puts them in the body.', 'Sirf name wale controls shamil hote hain. GET jodiyan URL mein jodta hai; POST body mein rakhta hai.'), fails: B('Missing name: that field silently disappears from the request.', 'name na ho to wo field request se chupchap gayab ho jata hai.'), code: 'email=asha%40example.com', lang: 'text' },
        { id: 'server', title: 'Server', color: '#34d399', purpose: B('Validates again, saves data, returns a response.', 'Dobara validate karta hai, data save karta hai, response deta hai.'), working: B('The server cannot trust the browser. It checks every field, applies business rules and replies with a page or a redirect.', 'Server browser par bharosa nahi kar sakta. Wo har field check karta hai, business rules lagata hai aur page ya redirect se jawab deta hai.'), fails: B('No server-side validation: invalid or malicious data is stored.', 'Server-side validation na ho to invalid ya malicious data store ho jata hai.'), code: "$request->validate(['email' => 'required|email']);", lang: 'php' },
      ],
    },
  },
  showMe: {
    steps: [
      { title: B('A labelled text field', 'Label wala text field'), doIt: B('Connect label for="..." to input id="..." and give the input a name.', 'label for="..." ko input id="..." se jodo aur input ko name do.'),
        code: '<form action="/signup" method="post">\n  <label for="name">Full name</label>\n  <input id="name" name="name" type="text" required>\n</form>', expected: B('Clicking the word "Full name" puts the cursor in the field.', '"Full name" par click karne se cursor field mein aa jata hai.') },
      { title: B('Use the right type', 'Sahi type use karo'), doIt: B('type="email" validates the shape and shows an email keyboard on phones.', 'type="email" shape validate karta hai aur phone par email keyboard dikhata hai.'),
        code: '<form>\n  <label for="e">Email</label>\n  <input id="e" name="email" type="email" required>\n  <button>Send</button>\n</form>', expected: B('Typing "abc" and pressing Send shows a browser message about the email format.', '"abc" likhkar Send dabane par browser email format ka message dikhata hai.') },
      { title: B('Add length and range rules', 'Length aur range rules jodo'), doIt: B('minlength, min and max are checked before sending.', 'minlength, min aur max bhejne se pehle check hote hain.'),
        code: '<form>\n  <label for="p">Password (8+ characters)</label>\n  <input id="p" name="password" type="password" minlength="8" required>\n  <label for="a">Age</label>\n  <input id="a" name="age" type="number" min="18" max="99">\n  <button>Go</button>\n</form>', expected: B('A short password or an age of 10 is rejected with a message.', 'Chhota password ya 10 saal ki age message ke saath reject hoti hai.') },
      { title: B('Group radio buttons', 'Radio buttons ko group karo'), doIt: B('fieldset + legend name the group; radios share one name.', 'fieldset + legend group ka naam batate hain; radios ek hi name share karte hain.'),
        code: '<fieldset>\n  <legend>Delivery</legend>\n  <label><input type="radio" name="d" value="home" checked> Home</label>\n  <label><input type="radio" name="d" value="pickup"> Pickup</label>\n</fieldset>', expected: B('Only one option can be selected at a time.', 'Ek samay mein sirf ek option chuna ja sakta hai.') },
    ],
    troubleshooting: [
      { problem: B('The submit does nothing in the preview', 'Preview mein submit kuch nahi karta'), fix: B('Form submission is blocked inside the sandbox on purpose. Validation messages still appear.', 'Sandbox ke andar form submission jaanbujhkar band hai. Validation messages phir bhi dikhte hain.') },
      { problem: B('A field is missing from the server data', 'Server data mein ek field gayab hai'), fix: B('That control has no name attribute.', 'Us control par name attribute nahi hai.') },
      { problem: B('Clicking the label does not focus the input', 'Label click karne par input focus nahi hota'), fix: B('The label for value must equal the input id exactly.', 'label ki for value input id se bilkul same honi chahiye.') },
    ],
  },
  practice: {
    task: B('Build a sign-up form: method="post"; a labelled email input (type=email, required, with a name); a labelled password input (type=password, required, minlength of at least 8, with a name); a labelled checkbox that is required; and a submit button. Every control must have a label.', 'Sign-up form banao: method="post"; label wala email input (type=email, required, name ke saath); label wala password input (type=password, required, minlength kam se kam 8, name ke saath); label wala required checkbox; aur submit button. Har control ka label hona chahiye.'),
    starter: '<h1>Sign up</h1>\n<!-- build the form here -->\n',
    solution: '<h1>Sign up</h1>\n<form action="/signup" method="post">\n  <p>\n    <label for="email">Email</label>\n    <input id="email" name="email" type="email" required autocomplete="email">\n  </p>\n  <p>\n    <label for="password">Password</label>\n    <input id="password" name="password" type="password" required minlength="8" autocomplete="new-password">\n  </p>\n  <p>\n    <label><input type="checkbox" name="terms" required> I accept the terms</label>\n  </p>\n  <button type="submit">Create account</button>\n</form>',
    checks: [
      { id: 'post', label: B('<form> uses method="post"', '<form> method="post" use karta hai'), hint: B('<form action="/signup" method="post">', '<form action="/signup" method="post">'), test: (d) => [...d.querySelectorAll('form')].some((f) => attr(f, 'method').toLowerCase() === 'post') },
      { id: 'email', label: B('Email input: type=email, required, has a name', 'Email input: type=email, required, name hai'), hint: B('<input name="email" type="email" required>', '<input name="email" type="email" required>'), test: (d) => [...d.querySelectorAll('form input[type="email"]')].some((i) => i.hasAttribute('required') && attr(i, 'name') !== '') },
      { id: 'password', label: B('Password input: required, minlength >= 8, has a name', 'Password input: required, minlength >= 8, name hai'), hint: B('<input type="password" name="password" required minlength="8">', '<input type="password" name="password" required minlength="8">'), test: (d) => [...d.querySelectorAll('form input[type="password"]')].some((i) => i.hasAttribute('required') && Number(attr(i, 'minlength')) >= 8 && attr(i, 'name') !== '') },
      { id: 'checkbox', label: B('A required checkbox', 'Ek required checkbox'), hint: B('<input type="checkbox" name="terms" required>', '<input type="checkbox" name="terms" required>'), test: (d) => [...d.querySelectorAll('form input[type="checkbox"]')].some((i) => i.hasAttribute('required')) },
      { id: 'submit', label: B('A submit button inside the form', 'Form ke andar submit button'), hint: B('<button type="submit">Create account</button>', '<button type="submit">Create account</button>'), test: (d) => d.querySelectorAll('form button:not([type="button"]):not([type="reset"]), form input[type="submit"]').length >= 1 },
      { id: 'labels', label: B('Every control has a label', 'Har control ka label hai'), hint: B('Use <label for="id"> or wrap the control in <label>.', '<label for="id"> use karo ya control ko <label> mein lapeto.'), test: (d) => { const c = [...d.querySelectorAll('form input:not([type="hidden"]):not([type="submit"]):not([type="button"]), form select, form textarea')]; return c.length >= 3 && c.every((x) => hasLabel(d, x)) } },
    ],
  },
  quiz: [
    { q: B('What makes a control\'s value appear in the submitted data?', 'Control ki value submitted data mein kab aati hai?'), options: [B('Its name attribute', 'Uska name attribute'), B('Its placeholder', 'Uska placeholder'), B('Its class', 'Uski class'), B('Its colour', 'Uska rang')], answer: 0, why: B('The name is the key; no name means no submission.', 'name key hai; name nahi to submission nahi.') },
    { q: B('Is browser validation enough to keep your app safe?', 'Kya browser validation app ko safe rakhne ke liye kaafi hai?'), options: [B('Yes, always', 'Haan, hamesha'), B('No, the server must validate again', 'Nahi, server ko dobara validate karna chahiye'), B('Only for passwords', 'Sirf passwords ke liye'), B('Only on mobile', 'Sirf mobile par')], answer: 1, why: B('Requests can be sent without your HTML.', 'Requests aapke HTML ke bina bhi bheji ja sakti hain.') },
    { q: B('Which method should a login form use?', 'Login form kaun sa method use kare?'), options: [B('GET', 'GET'), B('POST', 'POST'), B('Either, it does not matter', 'Koi bhi, farak nahi padta'), B('DELETE', 'DELETE')], answer: 1, why: B('GET exposes values in the URL and logs.', 'GET values ko URL aur logs mein dikhata hai.') },
    { q: B('Why is a placeholder not a replacement for a label?', 'Placeholder label ki jagah kyon nahi le sakta?'), options: [B('It disappears while typing and is not reliably announced', 'Typing mein gayab ho jata hai aur reliably announce nahi hota'), B('It is slower', 'Wo slow hai'), B('It breaks the form', 'Wo form tod deta hai'), B('Browsers ignore it', 'Browsers use ignore karte hain')], answer: 0, why: B('Labels stay visible and are connected to the control.', 'Labels visible rehte hain aur control se jude hote hain.') },
  ],
}
