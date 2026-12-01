import type { HtmlLesson } from '../types'
import { B, attr, count, text } from '../helpers'

// Tiny inline images so exercises never depend on the network.
const IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%237c5cff%22/%3E%3Ctext x=%2260%22 y=%2246%22 font-size=%2216%22 text-anchor=%22middle%22 fill=%22white%22%3EHTML%3C/text%3E%3C/svg%3E'

export const L1: HtmlLesson = {
  id: 'how-html-works', level: 'Beginner', minutes: 20, prerequisites: [],
  title: B('How HTML Works: from text to DOM', 'HTML kaise kaam karta hai: text se DOM tak'),
  summary: B('What HTML is, the document skeleton, anatomy of an element, and how the browser turns your text into a DOM tree.', 'HTML kya hai, document skeleton, element ki anatomy, aur browser text ko DOM tree mein kaise badalta hai.'),
  objectives: [
    B('Explain what HTML is and what the browser does with it', 'Samjhao HTML kya hai aur browser usse kya karta hai'),
    B('Write a minimal valid HTML document', 'Ek minimal valid HTML document likho'),
    B('Name the parts of an element: tag, attribute, content', 'Element ke parts batao: tag, attribute, content'),
    B('Describe how HTML text becomes the DOM tree', 'Batao HTML text DOM tree kaise banta hai'),
  ],
  theory: {
    sections: [
      { title: B('What is HTML?', 'HTML kya hai?'),
        body: B('HTML (HyperText Markup Language) describes the structure and meaning of a web page using elements such as headings, paragraphs, links and images. It is a markup language, not a programming language: it labels content, CSS styles it, and JavaScript makes it interactive.',
          'HTML (HyperText Markup Language) elements (heading, paragraph, link, image) ke zariye page ka structure aur meaning batata hai. Ye programming language nahi, markup language hai: HTML content ko label karta hai, CSS style deta hai aur JavaScript use interactive banata hai.') },
      { title: B('The document skeleton', 'Document skeleton'),
        body: B('Every page starts with a doctype, then an html element holding a head (information about the page) and a body (what the user sees). The lang attribute helps screen readers and search engines, and meta charset makes text decode correctly.',
          'Har page doctype se shuru hota hai, phir html element jisme head (page ki information) aur body (jo user dekhta hai) hota hai. lang attribute screen reader aur search engine ki madad karta hai, aur meta charset text ko sahi decode karwata hai.'),
        code: { lang: 'html', code: '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My first page</title>\n  </head>\n  <body>\n    <h1>Hello, web!</h1>\n  </body>\n</html>' } },
      { title: B('Anatomy of an element', 'Element ki anatomy'),
        body: B('An element is an opening tag, optional attributes, content and a closing tag. Attributes are name="value" pairs inside the opening tag. Void elements such as img and br have no content and no closing tag. Elements nest inside each other and nesting must be properly closed.',
          'Element = opening tag, optional attributes, content aur closing tag. Attribute opening tag ke andar name="value" jodi hoti hai. img aur br jaise void elements mein content aur closing tag nahi hota. Elements ek dusre ke andar nest hote hain aur nesting sahi band honi chahiye.'),
        code: { lang: 'html', code: '<a href="https://example.com" target="_blank">Visit</a>\n<!--  ^tag ^attribute name ^value          ^content  -->\n<img src="logo.png" alt="Company logo">   <!-- void element -->' } },
      { title: B('How the browser reads HTML', 'Browser HTML ko kaise padhta hai'),
        body: B('The browser receives bytes, decodes them into characters, splits characters into tokens (start tag, end tag, text), and builds nodes into a tree called the DOM (Document Object Model). The DOM is a live object tree, not your source text. When markup is incomplete the parser repairs it: it adds missing html, head and body elements and closes open tags. DevTools shows the DOM, which can differ from View Source.',
          'Browser bytes leta hai, unhe characters mein decode karta hai, characters ko tokens (start tag, end tag, text) mein todta hai, aur nodes se ek tree banata hai jise DOM (Document Object Model) kehte hain. DOM ek live object tree hai, aapka source text nahi. Markup adhura ho to parser use theek karta hai: html, head, body khud jodta hai aur khule tags band karta hai. DevTools DOM dikhata hai jo View Source se alag ho sakta hai.') },
    ],
    terms: [
      { term: 'Element', en: 'A building block of a page: opening tag + content + closing tag.', hi: 'Page ka building block: opening tag + content + closing tag.' },
      { term: 'Attribute', en: 'Extra information on an element, written name="value".', hi: 'Element par extra information, name="value" form mein.' },
      { term: 'Void element', en: 'An element with no content or closing tag, e.g. img, br, input.', hi: 'Aisa element jisme content ya closing tag nahi hota, jaise img, br, input.' },
      { term: 'DOM', en: 'The browser\'s live tree of objects built from your HTML.', hi: 'Aapke HTML se browser ka banaya hua live object tree.' },
      { term: 'Parser', en: 'The browser component that turns HTML text into the DOM.', hi: 'Browser ka hissa jo HTML text ko DOM mein badalta hai.' },
      { term: 'Doctype', en: 'The first line that tells the browser to use modern standards mode.', hi: 'Pehli line jo browser ko modern standards mode use karne ko kehti hai.' },
    ],
    mistakes: [
      { problem: B('Forgetting the doctype', 'Doctype bhool jana'), fix: B('Without it browsers use quirks mode and render inconsistently. Always start with <!doctype html>.', 'Iske bina browser quirks mode use karta hai aur page alag dikhta hai. Hamesha <!doctype html> se shuru karo.') },
      { problem: B('Leaving tags unclosed or mis-nested', 'Tags band na karna ya galat nest karna'), fix: B('The parser guesses the fix, which may not be what you meant. Close tags in the reverse order you opened them.', 'Parser apne andaze se theek karta hai jo aapka matlab na ho. Tags ko ulte order mein band karo.') },
      { problem: B('Using HTML for looks (e.g. h1 for big text)', 'Looks ke liye HTML use karna (jaise bada text ke liye h1)'), fix: B('Choose elements for meaning, and use CSS for appearance.', 'Element meaning ke hisaab se chuno, appearance CSS se do.') },
    ],
    practices: [
      B('Start every page with <!doctype html>, <html lang> and <meta charset="utf-8">.', 'Har page <!doctype html>, <html lang> aur <meta charset="utf-8"> se shuru karo.'),
      B('Indent nested elements so the tree is visible in your code.', 'Nested elements indent karo taaki code mein tree dikhe.'),
      B('Use lowercase tag and attribute names and always quote attribute values.', 'Tag aur attribute names lowercase rakho aur attribute values hamesha quotes mein likho.'),
    ],
    notes: [
      { label: 'Security', text: B('Never insert untrusted text into a page as raw HTML: an attacker could inject a script (XSS). Escape user text so < becomes &lt;.', 'Untrusted text ko raw HTML ki tarah page mein kabhi mat daalo: attacker script inject kar sakta hai (XSS). User text escape karo, < ko &lt; banao.') },
      { label: 'Performance', text: B('The parser pauses on classic scripts in the head. Put heavy scripts at the end of body or use defer.', 'Head mein classic scripts par parser ruk jata hai. Bhaari scripts body ke end mein rakho ya defer use karo.') },
    ],
  },
  visual: {
    demoHtml: '<h1>Hello</h1>\n<p>Learn <a href="https://developer.mozilla.org/">HTML</a> today.</p>',
    caption: B('This snippet has no html, head or body. Step through it: the real browser parser adds them.', 'Is snippet mein html, head, body nahi hai. Steps chalao: asli browser parser inhe khud jodta hai.'),
    scene: {
      id: 'html-parse', title: 'From bytes to pixels', mode: 'oneway', caption: B('How a browser turns an HTML file into a page.', 'Browser HTML file ko page mein kaise badalta hai.'),
      nodes: [
        { id: 'bytes', title: 'Bytes', color: '#f59e0b', purpose: B('The server sends the HTML file as bytes.', 'Server HTML file bytes mein bhejta hai.'), working: B('The response carries Content-Type: text/html and the encoding. The browser starts parsing while bytes are still arriving.', 'Response mein Content-Type: text/html aur encoding hoti hai. Bytes aate hi browser parsing shuru kar deta hai.'), fails: B('Wrong Content-Type: the file is shown as plain text or downloaded.', 'Galat Content-Type: file plain text dikhti hai ya download hoti hai.'), code: 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8', lang: 'http' },
        { id: 'decode', title: 'Decoder', color: '#60a5fa', purpose: B('Bytes become characters using the encoding.', 'Bytes encoding se characters bante hain.'), working: B('With UTF-8 the bytes for an accented letter or an emoji map to one character each. The encoding comes from the HTTP header or meta charset.', 'UTF-8 mein accented letter ya emoji ke bytes ek character mein map hote hain. Encoding HTTP header ya meta charset se aati hai.'), fails: B('Wrong encoding: you see garbled text like Ã© instead of é.', 'Galat encoding: é ki jagah Ã© jaisa garbled text dikhta hai.'), code: '<meta charset="utf-8">', lang: 'html' },
        { id: 'token', title: 'Tokenizer', color: '#a78bfa', purpose: B('Characters become tokens.', 'Characters tokens banate hain.'), working: B('A state machine reads characters and emits tokens: start tag, end tag, text, comment, doctype. Attributes are collected on the start tag token.', 'State machine characters padhkar tokens deti hai: start tag, end tag, text, comment, doctype. Attributes start tag token par jama hoti hain.'), fails: B('A stray < or unquoted attribute can be read as the wrong token.', 'Akela < ya bina quote ka attribute galat token ban sakta hai.'), code: '<p class="x">Hi</p>\n→ StartTag(p, class=x) · Text("Hi") · EndTag(p)', lang: 'text' },
        { id: 'tree', title: 'Tree builder', color: '#34d399', purpose: B('Tokens become nodes placed in a tree.', 'Tokens nodes ban kar tree mein lagte hain.'), working: B('Each start tag creates an element under the current parent; end tags move back up. It also repairs mistakes: it inserts missing html, head, body and closes open tags.', 'Har start tag current parent ke neeche element banata hai; end tag wapas upar le jata hai. Ye galtiyan bhi theek karta hai: missing html, head, body jodta hai aur khule tags band karta hai.'), fails: B('Mis-nesting is silently "fixed" in a way you may not expect.', 'Galat nesting chupchap aise theek hoti hai jo aap nahi chahte the.'), code: 'document\n└─ html\n   ├─ head\n   └─ body\n      └─ p', lang: 'text' },
        { id: 'dom', title: 'DOM', color: '#fb7185', purpose: B('The finished tree JavaScript and CSS work with.', 'Taiyaar tree jis par JavaScript aur CSS kaam karte hain.'), working: B('Every node is an object. JavaScript can read and change it, and CSS selectors match against it.', 'Har node ek object hai. JavaScript use padh aur badal sakta hai, CSS selectors isse match hote hain.'), fails: B('Scripts that run before the element exists cannot find it (null).', 'Element banne se pehle chalne wali script use dhoondh nahi paati (null).'), code: "document.querySelector('p').textContent", lang: 'javascript' },
        { id: 'layout', title: 'Style + layout', color: '#38bdf8', purpose: B('DOM + CSS decide sizes and positions.', 'DOM + CSS size aur position tay karte hain.'), working: B('The browser combines the DOM with the CSSOM (parsed CSS) into a render tree, then lays out each box: width, height and position.', 'Browser DOM ko CSSOM (parsed CSS) ke saath milakar render tree banata hai, phir har box ki width, height, position nikalta hai.'), fails: B('Missing viewport meta on mobile: the page is laid out at desktop width.', 'Mobile par viewport meta na ho to page desktop width par layout hota hai.'), code: 'display: block; width: 100%;', lang: 'css' },
        { id: 'paint', title: 'Paint', color: '#facc15', purpose: B('Boxes are drawn as pixels.', 'Boxes pixels ki tarah draw hote hain.'), working: B('The browser paints text, colours and images, and the GPU composites layers onto the screen.', 'Browser text, colours, images paint karta hai aur GPU layers ko screen par jodta hai.'), fails: B('Huge images or heavy layers make painting slow and the page janky.', 'Bahut badi images ya heavy layers painting slow karti hain.'), code: '1 frame ≈ 16 ms at 60 fps', lang: 'text' },
      ],
    },
  },
  showMe: {
    steps: [
      { title: B('Write the skeleton', 'Skeleton likho'), doIt: B('Type the doctype, html with lang, a head with charset and title, and a body with a heading.', 'Doctype, lang wala html, charset aur title wala head, aur heading wali body likho.'),
        code: '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My page</title>\n  </head>\n  <body>\n    <h1>Hello, web!</h1>\n  </body>\n</html>', expected: B('A page with the large heading "Hello, web!". The tab title is "My page".', '"Hello, web!" bada heading wala page. Tab title "My page" hai.') },
      { title: B('Add a paragraph with a link', 'Link wala paragraph jodo'), doIt: B('Inside body add a p element containing an a element with an href.', 'Body ke andar p element jodo jisme href wala a element ho.'),
        code: '<h1>Hello, web!</h1>\n<p>Read the <a href="https://developer.mozilla.org/">MDN docs</a>.</p>', expected: B('A line of text where "MDN docs" is a clickable link.', 'Text ki ek line jisme "MDN docs" clickable link hai.') },
      { title: B('Add an image with alt text', 'alt text wali image jodo'), doIt: B('img is a void element: no closing tag. Always give it an alt describing the picture.', 'img void element hai: closing tag nahi. Hamesha alt do jo picture ka description ho.'),
        code: `<img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80">`, expected: B('A purple 120x80 box that says HTML.', 'Ek purple 120x80 box jisme HTML likha hai.') },
      { title: B('Break it on purpose', 'Jaanbujhkar tod ke dekho'), doIt: B('Forget to close the p and open a second one. Compare the page with the DOM tree in the 3D WORKING tab.', 'p band karna bhool jao aur doosra kholo. Page ko 3D WORKING tab ke DOM tree se compare karo.'),
        code: '<p>First paragraph\n<p>Second paragraph', expected: B('Still two separate paragraphs: the parser closed the first p automatically.', 'Phir bhi do alag paragraphs: parser ne pehla p khud band kar diya.') },
    ],
    troubleshooting: [
      { problem: B('My page shows tags as text', 'Page par tags text ki tarah dikh rahe hain'), fix: B('The file is saved as .txt or served as text/plain. Save it as .html.', 'File .txt hai ya text/plain se serve ho rahi hai. .html mein save karo.') },
      { problem: B('Strange characters like Ã© appear', 'Ã© jaise ajeeb characters dikh rahe hain'), fix: B('Add <meta charset="utf-8"> in the head and save the file as UTF-8.', 'Head mein <meta charset="utf-8"> jodo aur file UTF-8 mein save karo.') },
      { problem: B('The image does not show', 'Image nahi dikh rahi'), fix: B('Check the src path and spelling. The alt text appears when the image fails to load.', 'src path aur spelling check karo. Image load na ho to alt text dikhta hai.') },
    ],
  },
  practice: {
    task: B('Build a complete page: doctype, html with a lang attribute, a head with a non-empty title, and a body with exactly one h1 and a paragraph that contains a link (a with href).', 'Poora page banao: doctype, lang wala html, non-empty title wala head, aur body mein sirf ek h1 aur ek paragraph jisme link (href wala a) ho.'),
    starter: '<!-- Build a complete page here -->\n<h1>Hello</h1>\n',
    solution: '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My first page</title>\n  </head>\n  <body>\n    <h1>Hello, web!</h1>\n    <p>Learn more at <a href="https://developer.mozilla.org/">MDN</a>.</p>\n  </body>\n</html>',
    checks: [
      { id: 'doctype', label: B('Starts with <!doctype html>', '<!doctype html> se shuru hota hai'), hint: B('Put <!doctype html> on the very first line.', 'Sabse pehli line par <!doctype html> likho.'), test: (d) => d.doctype?.name === 'html' },
      { id: 'lang', label: B('<html> has a lang attribute', '<html> par lang attribute hai'), hint: B('Write <html lang="en">.', '<html lang="en"> likho.'), test: (d) => attr(d.documentElement, 'lang') !== '' },
      { id: 'title', label: B('The head has a non-empty <title>', 'Head mein non-empty <title> hai'), hint: B('Add <title>My page</title> inside <head>.', '<head> ke andar <title>My page</title> jodo.'), test: (d) => text(d.querySelector('head > title')) !== '' },
      { id: 'h1', label: B('Exactly one <h1> with text', 'Sirf ek <h1> jisme text ho'), hint: B('Use one h1 as the main heading.', 'Mukhya heading ke liye ek hi h1 rakho.'), test: (d) => count(d, 'h1') === 1 && text(d.querySelector('h1')) !== '' },
      { id: 'link', label: B('A paragraph contains a link with href', 'Paragraph ke andar href wala link hai'), hint: B('Write <p>... <a href="https://...">text</a></p>.', '<p>... <a href="https://...">text</a></p> likho.'), test: (d) => [...d.querySelectorAll('p a[href]')].some((a) => attr(a, 'href') !== '' && text(a) !== '') },
    ],
  },
  quiz: [
    { q: B('What does the browser build from your HTML text?', 'Browser aapke HTML text se kya banata hai?'), options: [B('A DOM tree', 'DOM tree'), B('A compiled program', 'Compiled program'), B('A database table', 'Database table'), B('A CSS file', 'CSS file')], answer: 0, why: B('The parser turns text into nodes arranged in the DOM tree.', 'Parser text ko nodes mein badalkar DOM tree banata hai.') },
    { q: B('Which of these is a void element?', 'Inme se void element kaun sa hai?'), options: [B('<p>', '<p>'), B('<img>', '<img>'), B('<div>', '<div>'), B('<a>', '<a>')], answer: 1, why: B('img has no content and no closing tag.', 'img mein content aur closing tag nahi hota.') },
    { q: B('You forget to close a <p> before starting another <p>. What happens?', 'Aap <p> band kiye bina doosra <p> shuru karte ho. Kya hota hai?'), options: [B('The browser crashes', 'Browser crash hota hai'), B('The parser closes the first p for you', 'Parser pehla p khud band kar deta hai'), B('Nothing is shown', 'Kuch nahi dikhta'), B('An error popup appears', 'Error popup aata hai')], answer: 1, why: B('HTML parsing is forgiving: it repairs many mistakes silently, which can hide bugs.', 'HTML parsing forgiving hai: kai galtiyan chupchap theek ho jati hain, isse bugs chhup sakte hain.') },
    { q: B('In <a href="/x">Go</a>, what is href="/x"?', '<a href="/x">Go</a> mein href="/x" kya hai?'), options: [B('A tag', 'Tag'), B('An attribute', 'Attribute'), B('Content', 'Content'), B('A comment', 'Comment')], answer: 1, why: B('It is a name="value" pair inside the opening tag.', 'Ye opening tag ke andar name="value" jodi hai.') },
  ],
}

export const L2: HtmlLesson = {
  id: 'elements-attributes', level: 'Beginner', minutes: 25, prerequisites: ['how-html-works'],
  title: B('Text, Links, Images and Lists', 'Text, Links, Images aur Lists'),
  summary: B('The everyday elements: headings, paragraphs, links, images, lists, plus attributes and character references.', 'Roz ke elements: headings, paragraphs, links, images, lists, saath mein attributes aur character references.'),
  objectives: [
    B('Choose the right heading, paragraph and list elements', 'Sahi heading, paragraph aur list elements chuno'),
    B('Write safe links and accessible images', 'Safe links aur accessible images likho'),
    B('Use id, class, and data attributes correctly', 'id, class aur data attributes sahi use karo'),
    B('Show reserved characters with character references', 'Reserved characters character references se dikhao'),
  ],
  theory: {
    sections: [
      { title: B('Headings and paragraphs', 'Headings aur paragraphs'),
        body: B('h1 to h6 form the outline of the page. Use one h1 for the main topic and do not skip levels just to get a size. p is a paragraph. Never use br to add spacing between blocks.', 'h1 se h6 page ki outline banate hain. Mukhya topic ke liye ek h1 rakho aur size ke liye levels skip mat karo. p paragraph hai. Blocks ke beech jagah ke liye br mat use karo.'),
        code: { lang: 'html', code: '<h1>Fresh Fruit Shop</h1>\n<h2>Today\'s offers</h2>\n<p>Apples are 20% off until Friday.</p>' } },
      { title: B('Links', 'Links'),
        body: B('The a element creates a hyperlink using href. A link that opens in a new tab (target="_blank") should include rel="noopener" so the new page cannot control the old one. Link text must make sense on its own: write "Read the pricing guide", not "click here".', 'a element href se hyperlink banata hai. Naye tab mein khulne wale link (target="_blank") mein rel="noopener" do taaki naya page purane ko control na kar sake. Link text akela bhi samajh aaye: "click here" nahi, "Read the pricing guide" likho.'),
        code: { lang: 'html', code: '<a href="/pricing">Read the pricing guide</a>\n<a href="https://example.com" target="_blank" rel="noopener noreferrer">External site</a>' } },
      { title: B('Images', 'Images'),
        body: B('img needs src and alt. alt is the text alternative read by screen readers and shown if the image fails. Use alt="" for purely decorative images. Width and height attributes reserve space and prevent layout jumps.', 'img ko src aur alt chahiye. alt wo text hai jo screen reader padhta hai aur image fail hone par dikhta hai. Sirf sajawati images ke liye alt="" rakho. width aur height jagah reserve karte hain jisse layout jump nahi hota.'),
        code: { lang: 'html', code: '<img src="team.jpg" alt="Five teammates smiling at a whiteboard" width="600" height="400" loading="lazy">' } },
      { title: B('Lists', 'Lists'),
        body: B('ul is an unordered list, ol an ordered list (order matters), and each item is an li. dl with dt and dd holds term-description pairs. Lists give assistive technology the count and position of items.', 'ul unordered list hai, ol ordered list (order important), aur har item li hota hai. dl ke saath dt aur dd term-description jodi ke liye hain. Lists se assistive technology ko items ki ginti aur position pata chalti hai.'),
        code: { lang: 'html', code: '<ol>\n  <li>Wash the apples</li>\n  <li>Slice them</li>\n  <li>Serve</li>\n</ol>' } },
      { title: B('Attributes and character references', 'Attributes aur character references'),
        body: B('id must be unique in the page; class can repeat. data-* attributes store custom data for scripts. To show characters HTML treats as syntax, write references: &lt; for <, &gt; for >, &amp; for &, &quot; for ".', 'id page mein unique hona chahiye; class repeat ho sakti hai. data-* attributes scripts ke liye custom data rakhte hain. HTML ke syntax characters dikhane ke liye references likho: < ke liye &lt;, > ke liye &gt;, & ke liye &amp;, " ke liye &quot;.'),
        code: { lang: 'html', code: '<p>Use &lt;p&gt; for paragraphs &amp; &lt;h1&gt; for the title.</p>\n<button id="buy" class="btn" data-product-id="42">Buy</button>' } },
    ],
    terms: [
      { term: 'Anchor (a)', en: 'The element that creates a hyperlink.', hi: 'Hyperlink banane wala element.' },
      { term: 'alt text', en: 'Text alternative for an image, read aloud by screen readers.', hi: 'Image ka text vikalp jo screen reader bolkar sunata hai.' },
      { term: 'id', en: 'A unique identifier for one element in the page.', hi: 'Page mein ek element ki unique pehchaan.' },
      { term: 'class', en: 'A label shared by many elements, used for styling and scripts.', hi: 'Kai elements ka shared label, styling aur scripts ke liye.' },
      { term: 'Character reference', en: 'Text like &amp; that stands for a special character.', hi: '&amp; jaisa text jo kisi special character ko darshata hai.' },
    ],
    mistakes: [
      { problem: B('Skipping heading levels for size', 'Size ke liye heading levels skip karna'), fix: B('Use the correct level for the outline and change size with CSS.', 'Outline ke hisaab se sahi level lo aur size CSS se badlo.') },
      { problem: B('target="_blank" without rel', 'rel ke bina target="_blank"'), fix: B('Add rel="noopener noreferrer".', 'rel="noopener noreferrer" jodo.') },
      { problem: B('Images without alt', 'alt ke bina images'), fix: B('Describe the image purpose. Use alt="" only for decoration.', 'Image ka maksad likho. alt="" sirf sajawat ke liye.') },
      { problem: B('Reusing the same id twice', 'Ek hi id do baar use karna'), fix: B('Use class for repeated names; keep id unique.', 'Repeat hone wale naam ke liye class lo; id unique rakho.') },
    ],
    practices: [
      B('Write link text that describes the destination.', 'Link text destination batane wala likho.'),
      B('Give images width and height to avoid layout shift.', 'Layout shift se bachne ke liye images ko width aur height do.'),
      B('Use ol only when order matters; otherwise ul.', 'ol tabhi jab order matter kare; warna ul.'),
    ],
    notes: [
      { label: 'Security', text: B('rel="noopener" stops the new tab from using window.opener to change your page.', 'rel="noopener" naye tab ko window.opener se aapka page badalne se rokta hai.') },
      { label: 'Performance', text: B('loading="lazy" delays off-screen images until needed. Do not use it on the main image at the top of the page.', 'loading="lazy" screen se bahar ki images ko zarurat tak rokta hai. Page ke top ki mukhya image par mat lagao.') },
      { label: 'Accessibility', text: B('Meaningful alt text and descriptive link text are the two highest-impact beginner habits.', 'Arth-poorn alt text aur descriptive link text beginner ki sabse asardaar aadatein hain.') },
    ],
  },
  visual: {
    demoHtml: '<h1>Fruit Shop</h1>\n<ul>\n  <li>Apples</li>\n  <li>Bananas <em>(ripe)</em></li>\n</ul>\n<p>See <a href="/menu" class="link">our menu</a>.</p>',
    caption: B('Watch lists nest: each li is a child of ul, and em sits inside an li.', 'Dekho lists kaise nest hoti hain: har li ul ka child hai, aur em li ke andar hai.'),
  },
  showMe: {
    steps: [
      { title: B('Headings and a paragraph', 'Headings aur paragraph'), doIt: B('Add an h1, an h2 and a paragraph.', 'h1, h2 aur ek paragraph jodo.'),
        code: '<h1>Fresh Fruit Shop</h1>\n<h2>Today\'s offers</h2>\n<p>Apples are 20% off until Friday.</p>', expected: B('A large heading, a smaller heading, then body text.', 'Bada heading, chhota heading, phir body text.') },
      { title: B('A safe external link', 'Safe external link'), doIt: B('Open in a new tab and add rel.', 'Naye tab mein kholo aur rel jodo.'),
        code: '<p><a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Learn HTML on MDN</a></p>', expected: B('A link that opens a new tab when clicked.', 'Ek link jo click par naya tab kholta hai.') },
      { title: B('An ordered list', 'Ordered list'), doIt: B('Use ol with li children.', 'ol ke andar li children rakho.'),
        code: '<ol>\n  <li>Wash the apples</li>\n  <li>Slice them</li>\n  <li>Serve</li>\n</ol>', expected: B('A list numbered 1, 2, 3.', '1, 2, 3 number wali list.') },
      { title: B('Show angle brackets', 'Angle brackets dikhao'), doIt: B('Use character references so the browser shows the tag instead of reading it.', 'Character references use karo taaki browser tag ko padhe nahi, dikhaye.'),
        code: '<p>Write &lt;h1&gt; for the main title &amp; &lt;p&gt; for text.</p>', expected: B('The text shows <h1> and <p> literally.', 'Text mein <h1> aur <p> jaise ka taisa dikhta hai.') },
    ],
    troubleshooting: [
      { problem: B('My list items run together', 'List items ek saath chipak gaye'), fix: B('Each item needs its own li inside ul or ol.', 'Har item ka apna li ul ya ol ke andar chahiye.') },
      { problem: B('A < sign breaks my text', '< sign mera text tod deta hai'), fix: B('Write &lt; instead of <.', '< ki jagah &lt; likho.') },
      { problem: B('Two elements share one id', 'Do elements ek id share kar rahe hain'), fix: B('Change one to a class or give a different id.', 'Ek ko class banao ya alag id do.') },
    ],
  },
  practice: {
    task: B('Build a recipe page: one h1; an ordered list (ol) with at least 3 li items; an external link with target="_blank" and rel containing noopener; and an image with non-empty alt text.', 'Recipe page banao: ek h1; kam se kam 3 li wali ordered list (ol); target="_blank" aur noopener wali rel ke saath external link; aur non-empty alt wali image.'),
    starter: '<h1>My recipe</h1>\n<!-- add an ol with 3 steps, an external link and an image -->\n',
    solution: `<h1>Apple Salad</h1>\n<ol>\n  <li>Wash the apples</li>\n  <li>Slice them</li>\n  <li>Serve</li>\n</ol>\n<p>More recipes on <a href="https://example.com" target="_blank" rel="noopener noreferrer">Example Kitchen</a>.</p>\n<img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80">`,
    checks: [
      { id: 'h1', label: B('Exactly one <h1>', 'Sirf ek <h1>'), hint: B('Keep one h1 as the page title.', 'Page title ke liye ek h1 rakho.'), test: (d) => count(d, 'h1') === 1 },
      { id: 'ol', label: B('An <ol> with at least 3 <li>', 'Kam se kam 3 <li> wali <ol>'), hint: B('Add <ol> with three <li> children.', 'Teen <li> children wali <ol> jodo.'), test: (d) => [...d.querySelectorAll('ol')].some((o) => o.querySelectorAll(':scope > li').length >= 3) },
      { id: 'link', label: B('An external link: target="_blank" and rel contains noopener', 'External link: target="_blank" aur rel mein noopener'), hint: B('<a href="https://..." target="_blank" rel="noopener noreferrer">', '<a href="https://..." target="_blank" rel="noopener noreferrer">'), test: (d) => [...d.querySelectorAll('a[href][target="_blank"]')].some((a) => (a.getAttribute('rel') ?? '').split(/\s+/).includes('noopener')) },
      { id: 'img', label: B('An <img> with non-empty alt', 'Non-empty alt wali <img>'), hint: B('<img src="..." alt="what the picture shows">', '<img src="..." alt="picture mein kya hai">'), test: (d) => [...d.querySelectorAll('img')].some((i) => attr(i, 'alt') !== '' && attr(i, 'src') !== '') },
    ],
  },
  quiz: [
    { q: B('Which attribute is required on a meaningful image?', 'Arth-poorn image par kaun sa attribute zaruri hai?'), options: [B('alt', 'alt'), B('class', 'class'), B('target', 'target'), B('rel', 'rel')], answer: 0, why: B('alt gives the text alternative for screen readers and failed loads.', 'alt screen reader aur load fail hone ke liye text vikalp deta hai.') },
    { q: B('Why add rel="noopener" to target="_blank" links?', 'target="_blank" links par rel="noopener" kyon?'), options: [B('To make the link blue', 'Link neela karne ke liye'), B('So the new tab cannot control the opener page', 'Taaki naya tab purane page ko control na kare'), B('To speed up the page', 'Page tez karne ke liye'), B('It is required for any link', 'Har link ke liye zaruri hai')], answer: 1, why: B('Without it the new page can access window.opener.', 'Iske bina naya page window.opener access kar sakta hai.') },
    { q: B('Which element should hold list items?', 'List items kis element mein rakhte hain?'), options: [B('<li> inside <ul> or <ol>', '<ul> ya <ol> ke andar <li>'), B('<item> inside <list>', '<list> ke andar <item>'), B('<p> inside <div>', '<div> ke andar <p>'), B('<br> between lines', 'Lines ke beech <br>')], answer: 0, why: B('ul/ol contain li elements.', 'ul/ol ke andar li elements aate hain.') },
    { q: B('How do you show the text <p> literally on a page?', 'Page par <p> text ko jaise ka taisa kaise dikhate hain?'), options: [B('Write &lt;p&gt;', '&lt;p&gt; likho'), B('Write <p>', '<p> likho'), B('Write //<p>', '//<p> likho'), B('Wrap it in quotes', 'Quotes mein daalo')], answer: 0, why: B('Character references stop the parser from reading it as a tag.', 'Character references parser ko use tag samajhne se rokte hain.') },
  ],
}
