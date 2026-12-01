import type { HtmlLesson } from '../types'
import { B, attr, count, jsonLd, text } from '../helpers'

const IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%237c5cff%22/%3E%3Ctext x=%2260%22 y=%2246%22 font-size=%2216%22 text-anchor=%22middle%22 fill=%22white%22%3EHTML%3C/text%3E%3C/svg%3E'

export const L7: HtmlLesson = {
  id: 'seo-and-head', level: 'Advanced', minutes: 30, prerequisites: ['semantic-structure', 'accessibility'],
  title: B('The Head, Metadata and SEO', 'Head, Metadata aur SEO'),
  summary: B('What goes in the head: title, description, viewport, canonical, social previews and structured data, and what HTML can and cannot do for search.', 'Head mein kya jata hai: title, description, viewport, canonical, social previews aur structured data, aur HTML search ke liye kya kar sakta hai aur kya nahi.'),
  objectives: [
    B('Write a useful title and meta description', 'Kaam ka title aur meta description likho'),
    B('Add viewport, canonical and social metadata', 'viewport, canonical aur social metadata jodo'),
    B('Describe a page with JSON-LD structured data', 'JSON-LD structured data se page describe karo'),
    B('Explain honestly what SEO markup can and cannot promise', 'Imaandari se batao SEO markup kya promise kar sakta hai aur kya nahi'),
  ],
  theory: {
    sections: [
      { title: B('What the head is for', 'Head kis liye hai'),
        body: B('The head is information about the page: the title shown in tabs and search results, character encoding, viewport, links to styles and other resources, and metadata for crawlers and social networks. Nothing in the head (except the title) is shown on the page.', 'Head page ke baare mein information hai: tab aur search results mein dikhne wala title, character encoding, viewport, styles aur resources ke links, aur crawlers aur social networks ke liye metadata. Head mein title ke alawa kuch page par nahi dikhta.') },
      { title: B('Title, description, viewport', 'Title, description, viewport'),
        body: B('Give every page a unique, descriptive title (roughly under 60 characters is a common guideline). The meta description is a summary that search engines may show as the snippet; they may also write their own. The viewport meta makes pages lay out at device width on phones.', 'Har page ko unique, descriptive title do (lagbhag 60 characters se kam ek common guideline hai). Meta description summary hai jise search engine snippet ki tarah dikha sakte hain; wo apna bhi likh sakte hain. Viewport meta phones par page ko device width par layout karwata hai.'),
        code: { lang: 'html', code: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Fresh Fruit Shop: Seasonal Fruit Delivered</title>\n<meta name="description" content="Order fresh seasonal fruit online and get it delivered the same day.">' } },
      { title: B('Canonical and social previews', 'Canonical aur social previews'),
        body: B('link rel="canonical" tells search engines which URL is the preferred version when the same content has several URLs. Open Graph meta tags (og:title, og:description, og:image) control the preview when a link is shared on social apps.', 'link rel="canonical" search engine ko batata hai ki same content ke kai URLs hon to kaun sa preferred hai. Open Graph meta tags (og:title, og:description, og:image) social apps par link share karne par preview control karte hain.'),
        code: { lang: 'html', code: '<link rel="canonical" href="https://example.com/">\n<meta property="og:title" content="Fresh Fruit Shop">\n<meta property="og:description" content="Seasonal fruit delivered the same day.">' } },
      { title: B('Structured data (JSON-LD)', 'Structured data (JSON-LD)'),
        body: B('JSON-LD is a script block describing the page with the schema.org vocabulary, for example an Organization, Product or Article. It helps machines understand entities. It does not guarantee rich results.', 'JSON-LD ek script block hai jo schema.org vocabulary se page ko describe karta hai, jaise Organization, Product ya Article. Ye machines ko entities samajhne mein madad karta hai. Ye rich results ki guarantee nahi deta.'),
        code: { lang: 'html', code: '<script type="application/ld+json">\n{ "@context": "https://schema.org", "@type": "Organization",\n  "name": "Fresh Fruit Shop", "url": "https://example.com/" }\n</script>' } },
      { title: B('What markup cannot promise', 'Markup kya promise nahi kar sakta'),
        body: B('Good HTML makes a page easier to crawl and understand. Ranking also depends on content quality, links, speed, the searcher and many other signals outside your HTML, and nobody outside a search engine can guarantee a position.', 'Achha HTML page ko crawl aur samajhna aasaan banata hai. Ranking content quality, links, speed, searcher aur aapke HTML ke bahar ke kai signals par bhi nirbhar hai, aur search engine ke bahar koi position ki guarantee nahi de sakta.') },
    ],
    terms: [
      { term: 'Crawler', en: 'A program that fetches pages so a search engine can read them.', hi: 'Program jo pages fetch karta hai taaki search engine unhe padh sake.' },
      { term: 'Snippet', en: 'The text shown under a result in search.', hi: 'Search result ke neeche dikhne wala text.' },
      { term: 'Canonical URL', en: 'The preferred address for content with several URLs.', hi: 'Kai URLs wale content ka preferred address.' },
      { term: 'Open Graph', en: 'Meta tags that control social link previews.', hi: 'Meta tags jo social link previews control karte hain.' },
      { term: 'JSON-LD', en: 'JSON-based structured data embedded in a script tag.', hi: 'Script tag mein daala gaya JSON-based structured data.' },
    ],
    mistakes: [
      { problem: B('The same title on every page', 'Har page par same title'), fix: B('Write a unique title per page.', 'Har page ka unique title likho.') },
      { problem: B('Keyword stuffing in title or description', 'Title ya description mein keyword stuffing'), fix: B('Write for people first; stuffing can hurt.', 'Pehle logon ke liye likho; stuffing nuksaan kar sakti hai.') },
      { problem: B('Missing viewport meta', 'Viewport meta na dena'), fix: B('Phones will render a tiny desktop layout.', 'Phones chhota desktop layout dikhayenge.') },
      { problem: B('Invalid JSON-LD', 'Galat JSON-LD'), fix: B('A trailing comma breaks it. Validate it with a structured-data testing tool.', 'Aakhri comma use tod deta hai. Structured-data testing tool se validate karo.') },
    ],
    practices: [
      B('Unique title and description for each page.', 'Har page ka unique title aur description.'),
      B('Use real headings and descriptive link text: they are SEO and accessibility at once.', 'Asli headings aur descriptive link text use karo: ye SEO aur accessibility dono hain.'),
      B('Keep canonical URLs absolute and self-consistent.', 'Canonical URLs absolute aur consistent rakho.'),
    ],
    notes: [
      { label: 'SEO (honest limits)', text: B('Length limits are guidelines: search engines may rewrite titles and snippets. Structured data may make a page eligible for rich results but does not guarantee them. Always check the search engine\'s own documentation.', 'Length limits guidelines hain: search engine titles aur snippets badal sakte hain. Structured data page ko rich results ke layak bana sakta hai par guarantee nahi deta. Hamesha search engine ka apna documentation dekho.') },
      { label: 'Security', text: B('Do not put untrusted text into meta tags or JSON-LD without escaping it.', 'Untrusted text ko escape kiye bina meta tags ya JSON-LD mein mat daalo.') },
    ],
  },
  visual: {
    demoHtml: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Fruit Shop</title>\n  <meta name="description" content="Fresh fruit delivered.">\n</head>\n<body>\n  <h1>Fruit Shop</h1>\n</body>\n</html>',
    caption: B('Everything in head is a child of head, and only the title is visible to users. Compare with the 3D scene of how a crawler reads it.', 'Head ki har cheez head ka child hai, aur sirf title users ko dikhta hai. 3D scene se compare karo ki crawler ise kaise padhta hai.'),
    scene: {
      id: 'seo-crawl', title: 'How a search engine reads your page', mode: 'oneway', caption: B('A simplified view: engines differ in the details.', 'Simplified view: engines details mein alag hote hain.'),
      nodes: [
        { id: 'discover', title: 'Discover URL', color: '#f59e0b', purpose: B('The crawler finds your URL.', 'Crawler aapka URL dhoondta hai.'), working: B('URLs are found through links on other pages and sitemaps you submit.', 'URLs doosre pages ke links aur aapke submit kiye sitemaps se milte hain.'), fails: B('A page with no links to it and no sitemap may never be found.', 'Jis page ka koi link ya sitemap nahi, wo shayad kabhi na mile.'), code: '<link rel="sitemap" href="/sitemap.xml">', lang: 'html' },
        { id: 'fetch', title: 'Fetch', color: '#60a5fa', purpose: B('It requests the page, respecting robots rules.', 'Wo robots rules maante hue page request karta hai.'), working: B('The crawler reads robots.txt, then requests the URL. Server errors or blocked paths stop here.', 'Crawler robots.txt padhta hai, phir URL request karta hai. Server errors ya blocked paths yahin ruk jate hain.'), fails: B('A 5xx error or a robots.txt block: the page is not read.', '5xx error ya robots.txt block: page padha nahi jata.'), code: 'User-agent: *\nDisallow: /admin/', lang: 'text' },
        { id: 'parse', title: 'Parse HTML', color: '#a78bfa', purpose: B('It reads the title, headings, links, metadata.', 'Wo title, headings, links, metadata padhta hai.'), working: B('It builds the DOM like a browser, then extracts the title, meta tags, canonical link, headings, links and JSON-LD.', 'Wo browser ki tarah DOM banata hai, phir title, meta tags, canonical link, headings, links aur JSON-LD nikalta hai.'), fails: B('Broken markup or a noindex robots meta tells it to ignore the page.', 'Toota markup ya noindex robots meta use page ignore karne ko kehta hai.'), code: '<meta name="robots" content="noindex">', lang: 'html' },
        { id: 'render', title: 'Render', color: '#34d399', purpose: B('It may run your JavaScript to see final content.', 'Wo final content dekhne ke liye JavaScript chala sakta hai.'), working: B('Many engines render pages like a browser; content that only appears after scripts run is seen later or less reliably.', 'Kai engines pages ko browser ki tarah render karte hain; sirf script ke baad aane wala content der se ya kam bharose se dikhta hai.'), fails: B('Content injected only by client-side JavaScript may be missed.', 'Sirf client-side JavaScript se aaya content chhoot sakta hai.'), code: 'document.body.innerHTML = "…"', lang: 'javascript' },
        { id: 'index', title: 'Index and rank', color: '#fb7185', purpose: B('It stores the page and decides when to show it.', 'Wo page store karta hai aur tay karta hai kab dikhana hai.'), working: B('The page is stored in the index. When someone searches, many signals decide order. Your HTML is only one input.', 'Page index mein store hota hai. Koi search kare to kai signals order tay karte hain. Aapka HTML sirf ek input hai.'), fails: B('Indexing is not guaranteed and rank depends on much more than markup.', 'Indexing guaranteed nahi aur rank markup se kahin zyada par nirbhar hai.'), code: 'site:example.com', lang: 'text' },
      ],
    },
  },
  showMe: {
    steps: [
      { title: B('Title and description', 'Title aur description'), doIt: B('Open the preview: only the title is visible in the tab area of a browser. The description lives in the head.', 'Preview kholo: browser ke tab area mein sirf title dikhta hai. Description head mein rehta hai.'), code: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Fresh Fruit Shop: Seasonal Fruit Delivered</title>\n  <meta name="description" content="Order fresh seasonal fruit online and get it delivered the same day.">\n</head>\n<body><h1>Fresh Fruit Shop</h1></body>\n</html>', expected: B('The page shows only the h1. The metadata is invisible but present in the DOM tree.', 'Page par sirf h1 dikhta hai. Metadata dikhta nahi par DOM tree mein hota hai.') },
      { title: B('Add the viewport', 'Viewport jodo'), doIt: B('This one line makes mobile browsers use the device width.', 'Ye ek line mobile browsers ko device width use karwati hai.'), code: '<meta name="viewport" content="width=device-width, initial-scale=1">', expected: B('No visible change on desktop; on a phone the page stops shrinking to a desktop-sized view.', 'Desktop par kuch nahi badalta; phone par page desktop-size view mein shrink hona band ho jata hai.') },
      { title: B('Add JSON-LD', 'JSON-LD jodo'), doIt: B('Describe the organisation for machines.', 'Machines ke liye organisation describe karo.'), code: '<script type="application/ld+json">\n{ "@context": "https://schema.org", "@type": "Organization", "name": "Fresh Fruit Shop", "url": "https://example.com/" }\n</script>\n<p>JSON-LD is in the page source but invisible.</p>', expected: B('Only the paragraph is visible. The script is data, not display.', 'Sirf paragraph dikhta hai. Script data hai, display nahi.') },
    ],
    troubleshooting: [
      { problem: B('My page is not in search results', 'Mera page search results mein nahi hai'), fix: B('Check it is reachable, not blocked by robots.txt or noindex, and linked from elsewhere. Indexing takes time and is not guaranteed.', 'Dekho wo reachable hai, robots.txt ya noindex se blocked nahi, aur kahin se linked hai. Indexing mein time lagta hai aur guaranteed nahi.') },
      { problem: B('The social preview is wrong', 'Social preview galat hai'), fix: B('Check og: tags. Platforms cache previews, so use their debugger tools to refresh.', 'og: tags check karo. Platforms previews cache karte hain, refresh ke liye unke debugger tools use karo.') },
    ],
  },
  practice: {
    task: B('Complete the head: a title of 10 to 60 characters; a meta description of 50 to 160 characters; a viewport meta containing width=device-width; a canonical link with an absolute https URL; og:title and og:description meta tags; and a valid JSON-LD script with @context (schema.org) and @type.', 'Head poora karo: 10 se 60 characters ka title; 50 se 160 characters ka meta description; width=device-width wala viewport meta; absolute https URL wala canonical link; og:title aur og:description meta tags; aur @context (schema.org) aur @type wali valid JSON-LD script.'),
    starter: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Home</title>\n</head>\n<body>\n  <h1>Fresh Fruit Shop</h1>\n</body>\n</html>',
    solution: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Fresh Fruit Shop: Seasonal Fruit Delivered</title>\n  <meta name="description" content="Order fresh seasonal fruit online and get it delivered to your door the same day from our local farm partners.">\n  <link rel="canonical" href="https://example.com/">\n  <meta property="og:title" content="Fresh Fruit Shop">\n  <meta property="og:description" content="Seasonal fruit delivered the same day.">\n  <script type="application/ld+json">\n  {"@context":"https://schema.org","@type":"Organization","name":"Fresh Fruit Shop","url":"https://example.com/"}\n  </script>\n</head>\n<body>\n  <h1>Fresh Fruit Shop</h1>\n</body>\n</html>',
    checks: [
      { id: 'title', label: B('Title is 10 to 60 characters', 'Title 10 se 60 characters ka hai'), hint: B('Write a descriptive title, not just "Home".', 'Sirf "Home" nahi, descriptive title likho.'), test: (d) => { const n = text(d.querySelector('head > title')).length; return n >= 10 && n <= 60 } },
      { id: 'desc', label: B('Meta description is 50 to 160 characters', 'Meta description 50 se 160 characters ka hai'), hint: B('<meta name="description" content="…">', '<meta name="description" content="…">'), test: (d) => { const n = attr(d.querySelector('meta[name="description"]'), 'content').length; return n >= 50 && n <= 160 } },
      { id: 'viewport', label: B('Viewport meta contains width=device-width', 'Viewport meta mein width=device-width hai'), hint: B('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1">'), test: (d) => attr(d.querySelector('meta[name="viewport"]'), 'content').includes('width=device-width') },
      { id: 'canonical', label: B('Canonical link with an absolute https URL', 'Absolute https URL wala canonical link'), hint: B('<link rel="canonical" href="https://example.com/">', '<link rel="canonical" href="https://example.com/">'), test: (d) => attr(d.querySelector('link[rel="canonical"]'), 'href').startsWith('https://') },
      { id: 'og', label: B('og:title and og:description exist', 'og:title aur og:description hain'), hint: B('<meta property="og:title" content="…">', '<meta property="og:title" content="…">'), test: (d) => attr(d.querySelector('meta[property="og:title"]'), 'content') !== '' && attr(d.querySelector('meta[property="og:description"]'), 'content') !== '' },
      { id: 'jsonld', label: B('Valid JSON-LD with @context schema.org and @type', 'schema.org @context aur @type wali valid JSON-LD'), hint: B('Check the JSON has no trailing commas.', 'Dekho JSON mein aakhri comma nahi hai.'), test: (d) => jsonLd(d).some((j) => !!j && typeof j === 'object' && String((j as Record<string, unknown>)['@context']).includes('schema.org') && !!(j as Record<string, unknown>)['@type']) },
      { id: 'h1', label: B('Exactly one <h1> in the body', 'Body mein sirf ek <h1>'), hint: B('Keep one h1.', 'Ek h1 rakho.'), test: (d) => count(d, 'body h1') === 1 },
    ],
  },
  quiz: [
    { q: B('Can meta tags guarantee a top search ranking?', 'Kya meta tags top search ranking guarantee kar sakte hain?'), options: [B('Yes, with the right keywords', 'Haan, sahi keywords se'), B('No, ranking depends on many signals outside your HTML', 'Nahi, ranking aapke HTML ke bahar ke kai signals par nirbhar hai'), B('Yes, with a canonical link', 'Haan, canonical link se'), B('Only for mobile', 'Sirf mobile ke liye')], answer: 1, why: B('Markup helps engines understand a page; it cannot promise a position.', 'Markup engines ko page samajhne mein madad karta hai; position promise nahi kar sakta.') },
    { q: B('What does link rel="canonical" do?', 'link rel="canonical" kya karta hai?'), options: [B('Hides a page from users', 'Page users se chhupata hai'), B('Names the preferred URL for the content', 'Content ka preferred URL batata hai'), B('Speeds up loading', 'Loading tez karta hai'), B('Adds a favicon', 'Favicon jodta hai')], answer: 1, why: B('It helps with duplicate or multi-URL content.', 'Ye duplicate ya multi-URL content mein madad karta hai.') },
    { q: B('Where is a meta description visible on the page itself?', 'Meta description page par khud kahan dikhta hai?'), options: [B('Nowhere; it lives in the head', 'Kahin nahi; wo head mein rehta hai'), B('Under the h1', 'h1 ke neeche'), B('In the footer', 'Footer mein'), B('As a tooltip', 'Tooltip ki tarah')], answer: 0, why: B('Head metadata is for browsers, crawlers and apps, not displayed in the body.', 'Head metadata browsers, crawlers aur apps ke liye hai, body mein nahi dikhta.') },
    { q: B('What is JSON-LD used for?', 'JSON-LD kis kaam aata hai?'), options: [B('Styling the page', 'Page ko style karna'), B('Describing the page to machines with schema.org', 'schema.org se machines ko page describe karna'), B('Loading images', 'Images load karna'), B('Validating forms', 'Forms validate karna')], answer: 1, why: B('It is structured data embedded in a script tag.', 'Ye script tag mein daala structured data hai.') },
  ],
}

export const L8: HtmlLesson = {
  id: 'html5-features', level: 'Advanced', minutes: 30, prerequisites: ['elements-attributes', 'accessibility'],
  title: B('HTML5 Features: details, picture, media and more', 'HTML5 Features: details, picture, media aur bahut kuch'),
  summary: B('Native disclosure with details, responsive images with picture and srcset, audio and video with captions, lazy loading, dialog and data attributes.', 'details se native disclosure, picture aur srcset se responsive images, captions ke saath audio aur video, lazy loading, dialog aur data attributes.'),
  objectives: [
    B('Build interactive widgets with no JavaScript using details', 'details se bina JavaScript ke interactive widgets banao'),
    B('Serve responsive images with picture and srcset', 'picture aur srcset se responsive images do'),
    B('Embed video with controls and captions', 'controls aur captions ke saath video embed karo'),
    B('Use data-* attributes and loading="lazy" correctly', 'data-* attributes aur loading="lazy" sahi use karo'),
  ],
  theory: {
    sections: [
      { title: B('details and summary', 'details aur summary'),
        body: B('details with a summary is a built-in disclosure widget: the summary is always visible and the rest toggles open and closed. It works with the keyboard and screen readers without JavaScript. Ideal for FAQs.', 'summary wala details built-in disclosure widget hai: summary hamesha dikhta hai aur baaki khulta band hota hai. Ye keyboard aur screen readers ke saath bina JavaScript chalta hai. FAQs ke liye best.'),
        code: { lang: 'html', code: '<details>\n  <summary>Can I change my plan?</summary>\n  <p>Yes, from the billing page.</p>\n</details>' } },
      { title: B('Responsive images', 'Responsive images'),
        body: B('srcset lets the browser choose among image sizes; picture with source and media chooses different images for different layouts (art direction). Always keep an img with alt inside picture as the fallback and the element that renders.', 'srcset browser ko image sizes mein se chunne deta hai; media wala picture/source alag layouts ke liye alag images chunta hai (art direction). picture ke andar alt wala img hamesha rakho, wahi fallback aur render hone wala element hai.'),
        code: { lang: 'html', code: '<picture>\n  <source media="(min-width: 800px)" srcset="wide.jpg">\n  <img src="narrow.jpg" alt="Orchard at sunrise" width="400" height="300" loading="lazy">\n</picture>' } },
      { title: B('Audio and video', 'Audio aur video'),
        body: B('video and audio take controls, multiple source formats and, for accessibility, a track element of kind captions. Avoid autoplay with sound. Always give a way to pause.', 'video aur audio controls, kai source formats aur accessibility ke liye captions kind ka track element lete hain. Sound ke saath autoplay se bacho. Pause karne ka tarika hamesha do.'),
        code: { lang: 'html', code: '<video controls width="320">\n  <source src="intro.mp4" type="video/mp4">\n  <track kind="captions" src="intro.vtt" srclang="en" label="English">\n</video>' } },
      { title: B('Lazy loading, dialog and data attributes', 'Lazy loading, dialog aur data attributes'),
        body: B('loading="lazy" defers off-screen images and iframes. dialog is a native modal: call showModal() from script and the browser handles focus and Escape. data-* attributes store custom values readable from JavaScript through element.dataset. Browser support differs between features, so check the MDN compatibility tables before relying on a newer one.', 'loading="lazy" screen se bahar ki images aur iframes ko rokta hai. dialog native modal hai: script se showModal() bulao aur browser focus aur Escape sambhalta hai. data-* attributes custom values rakhte hain jo JavaScript mein element.dataset se padhi jati hain. Features ka browser support alag hota hai, isliye naya feature use karne se pehle MDN compatibility tables dekho.'),
        code: { lang: 'html', code: '<dialog id="d"><p>Saved!</p><form method="dialog"><button>Close</button></form></dialog>\n<button onclick="document.getElementById(\'d\').showModal()">Open</button>\n<div data-product-id="42">Mango</div>' } },
    ],
    terms: [
      { term: 'Disclosure widget', en: 'A control that shows or hides content.', hi: 'Control jo content dikhata ya chhupata hai.' },
      { term: 'srcset', en: 'A list of image candidates the browser chooses from.', hi: 'Image candidates ki list jisme se browser chunta hai.' },
      { term: 'Art direction', en: 'Showing a differently cropped image on different screens.', hi: 'Alag screens par alag crop ki hui image dikhana.' },
      { term: 'Captions track', en: 'Timed text for people who cannot hear the audio.', hi: 'Un logon ke liye timed text jo audio sun nahi sakte.' },
      { term: 'dataset', en: 'JavaScript view of an element\'s data-* attributes.', hi: 'Element ke data-* attributes ka JavaScript view.' },
    ],
    mistakes: [
      { problem: B('Lazy-loading the main hero image', 'Mukhya hero image ko lazy-load karna'), fix: B('Do not lazy-load what is visible at the top; it delays the first view.', 'Top par dikhne wali image lazy-load mat karo; pehla view der se aata hai.') },
      { problem: B('Video without captions', 'Captions ke bina video'), fix: B('Add a captions track.', 'Captions track jodo.') },
      { problem: B('Autoplaying video with sound', 'Sound ke saath video autoplay'), fix: B('Let users start playback; autoplay usually needs muted anyway.', 'Users ko playback shuru karne do; autoplay ko aksar muted chahiye hota hai.') },
      { problem: B('Relying on a brand-new feature without checking support', 'Naye feature ka support check kiye bina use karna'), fix: B('Check MDN\'s compatibility table and provide a fallback.', 'MDN compatibility table dekho aur fallback do.') },
    ],
    practices: [
      B('Give images width and height, and use lazy loading for below-the-fold ones.', 'Images ko width aur height do, aur neeche wali images ke liye lazy loading use karo.'),
      B('Prefer native elements (details, dialog) over custom JavaScript widgets.', 'Custom JavaScript widgets ki jagah native elements (details, dialog) chuno.'),
    ],
    notes: [
      { label: 'Performance', text: B('Right-sized images and lazy loading cut data and speed up first paint.', 'Sahi size ki images aur lazy loading data kam karti hain aur first paint tez karti hain.') },
      { label: 'Accessibility', text: B('Captions help deaf and hard-of-hearing users and anyone watching without sound.', 'Captions bahre aur kam sunne wale users aur bina sound dekhne walon ki madad karte hain.') },
    ],
  },
  visual: {
    demoHtml: '<details>\n  <summary>Can I change my plan?</summary>\n  <p>Yes, any time.</p>\n</details>\n<picture>\n  <source media="(min-width: 800px)" srcset="wide.jpg">\n  <img src="narrow.jpg" alt="Orchard" loading="lazy">\n</picture>',
    caption: B('Notice picture holds several source elements and one img: the img is the node that actually renders.', 'Dekho picture mein kai source elements aur ek img hota hai: asli render img hi karta hai.'),
  },
  showMe: {
    steps: [
      { title: B('A native FAQ', 'Native FAQ'), doIt: B('Click the summary to open and close; press Tab and Enter to try it from the keyboard.', 'Summary par click karke kholo band karo; keyboard se Tab aur Enter dabake dekho.'), code: '<details>\n  <summary>Can I change my plan?</summary>\n  <p>Yes, from the billing page at any time.</p>\n</details>\n<details open>\n  <summary>Is there a free trial?</summary>\n  <p>The second one starts open because of the open attribute.</p>\n</details>', expected: B('Two disclosure widgets; the second is open at first.', 'Do disclosure widgets; doosra shuru mein khula hai.') },
      { title: B('A responsive picture', 'Responsive picture'), doIt: B('Resize the preview wider than 800px: the source can swap. Here both use the same demo image.', 'Preview ko 800px se chaudi karo: source badal sakta hai. Yahan dono ek hi demo image use karte hain.'), code: `<picture>\n  <source media="(min-width: 800px)" srcset="${IMG}">\n  <img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80" loading="lazy">\n</picture>`, expected: B('The purple HTML banner.', 'Purple HTML banner.') },
      { title: B('Video with captions', 'Captions wala video'), doIt: B('Add controls and a captions track. The sample files do not exist, so no video plays; the structure is what matters.', 'controls aur captions track jodo. Sample files exist nahi karti, isliye video nahi chalega; structure important hai.'), code: '<video controls width="320">\n  <source src="intro.mp4" type="video/mp4">\n  <track kind="captions" src="intro.vtt" srclang="en" label="English">\n  Your browser does not support video.\n</video>', expected: B('An empty video player frame with controls (no file to play).', 'Controls wala khaali video player frame (chalane ko file nahi).') },
      { title: B('Store data with data-*', 'data-* se data rakho'), doIt: B('Click the button: script reads dataset.', 'Button par click karo: script dataset padhti hai.'), code: '<button data-product-id="42" onclick="this.textContent = \'Product \' + this.dataset.productId">Show id</button>', expected: B('The button text changes to Product 42.', 'Button ka text Product 42 ho jata hai.') },
    ],
    troubleshooting: [
      { problem: B('The video does not play', 'Video nahi chal raha'), fix: B('Check the file path and format. Offer more than one source format.', 'File path aur format check karo. Ek se zyada source format do.') },
      { problem: B('The picture always shows the same image', 'Picture hamesha ek hi image dikhati hai'), fix: B('Check the media query on source and that the img fallback exists.', 'source ka media query aur img fallback check karo.') },
    ],
  },
  practice: {
    task: B('Build a help page: at least 2 details elements each with a summary; a picture with a source that has srcset and an img with alt and loading="lazy"; a video with controls and a track of kind captions; and at least one element with a data-* attribute.', 'Help page banao: kam se kam 2 details elements, har ek mein summary; srcset wale source aur alt tatha loading="lazy" wale img ke saath picture; controls wala video aur captions kind ka track; aur kam se kam ek element jisme data-* attribute ho.'),
    starter: '<h1>Help centre</h1>\n<!-- FAQ, responsive picture and captioned video -->\n',
    solution: `<h1>Help centre</h1>\n<section>\n  <h2>FAQ</h2>\n  <details>\n    <summary>How do I reset my password?</summary>\n    <p>Use the "Forgot password" link on the sign-in page.</p>\n  </details>\n  <details>\n    <summary>Can I change my plan?</summary>\n    <p>Yes, from the billing page at any time.</p>\n  </details>\n</section>\n<picture>\n  <source media="(min-width: 800px)" srcset="${IMG}">\n  <img src="${IMG}" alt="Purple banner saying HTML" width="120" height="80" loading="lazy" data-hero="true">\n</picture>\n<video controls width="320">\n  <source src="intro.mp4" type="video/mp4">\n  <track kind="captions" src="intro.vtt" srclang="en" label="English">\n</video>`,
    checks: [
      { id: 'details', label: B('2+ <details> each with a <summary>', '2+ <details>, har ek mein <summary>'), hint: B('<details><summary>Question</summary><p>Answer</p></details>', '<details><summary>Question</summary><p>Answer</p></details>'), test: (d) => [...d.querySelectorAll('details')].filter((x) => text(x.querySelector(':scope > summary')) !== '').length >= 2 },
      { id: 'picture', label: B('<picture> with <source srcset> and an <img alt>', '<picture> jisme <source srcset> aur <img alt> ho'), hint: B('picture > source[srcset] + img[alt]', 'picture > source[srcset] + img[alt]'), test: (d) => [...d.querySelectorAll('picture')].some((p) => p.querySelector('source[srcset]') && attr(p.querySelector('img'), 'alt') !== '') },
      { id: 'lazy', label: B('An <img> uses loading="lazy"', 'Ek <img> loading="lazy" use karti hai'), hint: B('<img loading="lazy" …>', '<img loading="lazy" …>'), test: (d) => count(d, 'img[loading="lazy"]') >= 1 },
      { id: 'video', label: B('<video controls> with a captions <track>', '<video controls> jisme captions <track> ho'), hint: B('<track kind="captions" src="x.vtt" srclang="en">', '<track kind="captions" src="x.vtt" srclang="en">'), test: (d) => [...d.querySelectorAll('video[controls]')].some((v) => v.querySelector('track[kind="captions"][src]')) },
      { id: 'data', label: B('An element has a data-* attribute', 'Kisi element par data-* attribute hai'), hint: B('<img data-hero="true">', '<img data-hero="true">'), test: (d) => [...d.querySelectorAll('*')].some((e) => [...e.attributes].some((a) => a.name.startsWith('data-'))) },
    ],
  },
  quiz: [
    { q: B('Which element gives a no-JavaScript show/hide widget?', 'Bina JavaScript ke show/hide widget kaun sa element deta hai?'), options: [B('<details>', '<details>'), B('<toggle>', '<toggle>'), B('<hide>', '<hide>'), B('<collapse>', '<collapse>')], answer: 0, why: B('details with summary is native and keyboard accessible.', 'summary wala details native hai aur keyboard accessible.') },
    { q: B('In <picture>, which element actually renders the image?', '<picture> mein image asli mein kaun render karta hai?'), options: [B('<source>', '<source>'), B('<img>', '<img>'), B('<srcset>', '<srcset>'), B('<figure>', '<figure>')], answer: 1, why: B('The img is the rendering element and the fallback; source elements only offer candidates.', 'img hi render aur fallback karta hai; source sirf candidates deta hai.') },
    { q: B('What is a captions track for?', 'Captions track kis liye hai?'), options: [B('Faster video loading', 'Video tez load karna'), B('Text for people who cannot hear the audio', 'Un logon ke liye text jo audio nahi sun sakte'), B('Changing video quality', 'Video quality badalna'), B('Adding ads', 'Ads jodna')], answer: 1, why: B('Captions are timed text synchronised with the video.', 'Captions video ke saath synchronised timed text hote hain.') },
    { q: B('Which image should NOT be lazy-loaded?', 'Kaun si image lazy-load NAHI honi chahiye?'), options: [B('A large image far below the fold', 'Fold se bahut neeche ki badi image'), B('The main image visible at the top on load', 'Load par top par dikhne wali mukhya image'), B('An image in a footer', 'Footer ki image'), B('A thumbnail gallery below the fold', 'Fold ke neeche ki thumbnail gallery')], answer: 1, why: B('Lazy-loading the first visible image delays what users see first.', 'Pehli dikhne wali image lazy-load karne se pehla view der se aata hai.') },
  ],
}
