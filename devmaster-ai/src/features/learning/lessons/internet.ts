import type { LessonDef } from '../courseTypes'

export const internetLesson: LessonDef = {
  id: 'lsn-internet', title: 'How the Internet and Website Work', minutes: 15,
  summary: 'Browser se server tak ek request ka poora safar - DNS, TCP/TLS, Nginx, Laravel aur MySQL.',
  intro: 'Jab aap browser mein ek website kholte ho, to kuch hi milliseconds mein ek lambi chain chalti hai: browser domain ka IP dhoondta hai, server se secure connection banata hai, request bhejta hai, server database se data laakar HTML wapas bhejta hai. Is lesson mein ham us poori chain ko 3D mein dekhenge aur real commands se check karenge.',
  steps: [
    { title: 'URL samjho', body: 'https://shop.example.com/products?id=7 mein https = protocol, shop.example.com = host, /products = path aur ?id=7 = query hai.' },
    { title: 'DNS lookup', body: 'Browser DNS se poochta hai: "shop.example.com ka IP kya hai?" Jawab milta hai, jaise 203.0.113.10. Ye result kuch der cache hota hai.' },
    { title: 'Connection (TCP + TLS)', body: 'Browser us IP se TCP handshake karta hai, phir TLS se encrypted tunnel banta hai (HTTPS ka padlock).' },
    { title: 'Request travel', body: 'Request router aur firewall se guzarti hai. Firewall sirf allowed ports (80/443) ko andar aane deta hai.' },
    { title: 'Server processing', body: 'Nginx request leta hai, Laravel (PHP) ko deta hai. Laravel MySQL se data maangta hai aur HTML ya JSON banata hai.' },
    { title: 'Response wapas', body: 'Response ulte raaste browser tak aata hai. Browser HTML, CSS, JS padhkar page draw karta hai.' },
  ],
  stepNodes: [1, 2, 3, 5, 6, 0],
  example: { title: 'Real example', text: 'Aap https://shop.example.com/products kholte ho -> DNS IP deta hai -> Nginx request leta hai -> Laravel ProductController chalta hai -> MySQL se 20 products aate hain -> HTML page browser mein dikhta hai.' },
  codeExamples: [
    { title: 'Raw HTTP request (browser ne bheja)', lang: 'http', code: 'GET /products HTTP/1.1\nHost: shop.example.com\nAccept: text/html\nUser-Agent: Mozilla/5.0' },
    { title: 'Raw HTTP response (server ne diya)', lang: 'http', code: 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Length: 5123\n\n<!doctype html><html>...</html>' },
  ],
  commands: [
    { cmd: 'nslookup example.com', purpose: 'DNS lookup: domain ka IP address dekhna.',
      expected: 'Server:  <aapka DNS server>\nName:    example.com\nAddresses: <IP addresses of example.com>\n(values har network par alag ho sakti hain)' },
    { cmd: 'curl -I https://example.com', purpose: 'Sirf response headers dekhna (HEAD request) - status code aur server info.',
      expected: 'HTTP/2 200\ncontent-type: text/html\n... (aur kuch headers)',
      run: { kind: 'http' }, runLabel: 'Run a real HEAD request to THIS site (browser cannot call example.com because of CORS)' },
    { cmd: 'ping -n 4 example.com', purpose: 'Check karna ki server reachable hai aur kitna time lagta hai. (Mac/Linux par: ping -c 4 example.com)',
      expected: 'Reply from <IP>: bytes=32 time=XXms TTL=XX  (4 baar)\nPackets: Sent = 4, Received = 4, Lost = 0' },
    { cmd: 'URL parse (JavaScript)', purpose: 'URL ke parts alag karna - ye browser bhi andar yahi karta hai.',
      expected: 'host: shop.example.com\npath: /products\nid: 7',
      run: { kind: 'js', code: 'const u = new URL("https://shop.example.com/products?id=7#reviews")\nconsole.log("host: " + u.hostname)\nconsole.log("path: " + u.pathname)\nconsole.log("id: " + u.searchParams.get("id"))' },
      runLabel: 'Runs this JavaScript in a sandboxed iframe' },
  ],
  scene: {
    id: 'web', title: 'How a Website Request Works', mode: 'roundtrip',
    caption: 'Pink packet = request jaa rahi hai. Green packet = response wapas aa raha hai.',
    nodes: [
      { id: 'user', title: 'User', color: '#f59e0b', purpose: 'Insaan jo website kholna chahta hai.', working: 'User URL type karta hai ya link click karta hai. Yehi poore safar ki shuruaat hai.', code: 'https://shop.example.com/products', lang: 'text' },
      { id: 'browser', title: 'Browser', color: '#60a5fa', purpose: 'URL ko request mein badalna aur response ko page mein.', working: 'Browser URL parse karta hai, cache dekhta hai, DNS se IP maangta hai, phir HTTPS request banakar bhejta hai. Wapas aane par HTML/CSS/JS se page draw karta hai.', code: 'GET /products HTTP/1.1\nHost: shop.example.com', lang: 'http' },
      { id: 'dns', title: 'DNS', color: '#a78bfa', purpose: 'Domain naam ko IP address mein badalna.', working: 'DNS ek distributed phone book hai. Resolver root -> .com -> example.com ke nameserver se poochta hai aur jawab TTL tak cache karta hai.', code: 'nslookup shop.example.com\n# Address: 203.0.113.10', lang: 'bash' },
      { id: 'internet', title: 'Internet', color: '#34d399', purpose: 'Packets ko ek network se doosre tak pahunchana.', working: 'Data chhote packets mein tootkar kai ISPs/routers se guzarta hai. TCP packets ko sahi order mein jodta hai, TLS unhe encrypt karta hai.', code: 'TCP: SYN -> SYN/ACK -> ACK\nTLS: ClientHello -> ServerHello -> keys', lang: 'text' },
      { id: 'router', title: 'Router', color: '#38bdf8', purpose: 'Packet ko sahi machine ki taraf bhejna.', working: 'Data center ka router routing table dekhkar public IP wali request ko andar ke private IP par forward karta hai.', code: '203.0.113.10:443 -> 10.0.0.5:443', lang: 'text' },
      { id: 'firewall', title: 'Firewall', color: '#f87171', purpose: 'Sirf allowed traffic andar aane dena.', working: 'Firewall rules check karta hai: port 443 allow, baaki block, aur bahut zyada requests wale IPs ko rate-limit karta hai.', code: 'ufw allow 443/tcp\nufw deny 3306/tcp   # DB ko internet par band rakho', lang: 'bash' },
      { id: 'nginx', title: 'Nginx', color: '#22c55e', purpose: 'Web server: HTTPS khatam karna, static files dena, PHP ko request pass karna.', working: 'Nginx TLS decrypt karta hai. Image/CSS jaisi static files khud deta hai, baaki requests PHP-FPM ke through Laravel ko bhejta hai.', code: 'location / {\n  try_files $uri /index.php?$query_string;\n}', lang: 'nginx' },
      { id: 'laravel', title: 'Laravel', color: '#fb7185', purpose: 'Business logic: route match, validation, data aur response.', working: 'Laravel route match karta hai, middleware chalata hai, controller database se data leta hai aur view/JSON response banata hai.', code: "Route::get('/products', [ProductController::class, 'index']);", lang: 'php' },
      { id: 'mysql', title: 'MySQL', color: '#facc15', purpose: 'Data ko permanently store aur query karna.', working: 'MySQL query parse karta hai, index use karke rows dhoondta hai aur Laravel ko result deta hai. Phir Laravel us data se page banata hai.', code: 'SELECT id, name, price\nFROM products\nWHERE active = 1\nLIMIT 20;', lang: 'sql' },
    ],
  },
  practice: {
    task: 'URL "https://shop.example.com/products?id=7" ka hostname console.log se print karo (new URL(...) use karo).',
    expected: 'shop.example.com',
    hint: 'const u = new URL("https://shop.example.com/products?id=7")  ->  u.hostname',
    runner: {
      kind: 'js',
      starter: 'const u = new URL("https://shop.example.com/products?id=7")\n// TODO: print only the hostname\nconsole.log()',
      check: (lines) => lines.length === 1 && lines[0].trim() === 'shop.example.com',
    },
  },
}
