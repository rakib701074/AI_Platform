export interface FlowStep { title: string; text: string; detail?: string }
export interface Flow { id: string; name: string; steps: FlowStep[] }

export interface RequestNode extends FlowStep { id: string; color: string; request: string; response: string }

// Demo 1: fully implemented in 3D
export const REQUEST_NODES: RequestNode[] = [
  { id: 'user', title: 'User', color: '#f59e0b', text: 'User browser mein https://shop.example.com/products type karta hai aur Enter dabata hai.',
    request: 'User action: open https://shop.example.com/products', response: 'User sees the rendered product page.' },
  { id: 'browser', title: 'Browser', color: '#60a5fa', text: 'Browser URL parse karta hai (scheme, host, path), cache check karta hai, phir domain ka IP dhoondhne nikalta hai.',
    request: 'GET /products HTTP/1.1\nHost: shop.example.com\nAccept: text/html', response: 'Parses HTML/CSS/JS and paints the page.' },
  { id: 'dns', title: 'DNS', color: '#a78bfa', text: 'DNS server domain ko IP address mein badalta hai - phone book jaisa. Result cache hota hai (TTL).',
    request: 'Query: A record for shop.example.com', response: 'shop.example.com -> 203.0.113.10 (TTL 300s)' },
  { id: 'internet', title: 'Internet', color: '#34d399', text: 'Packets multiple ISPs aur routers se guzarte hue server ke network tak pahunchte hain (TCP handshake + TLS).',
    request: 'TCP SYN -> SYN/ACK -> ACK, then TLS handshake', response: 'Encrypted tunnel established (HTTPS).' },
  { id: 'router', title: 'Router', color: '#38bdf8', text: 'Data center ka router packet ko sahi internal machine ki taraf bhejta hai (routing table ke hisaab se).',
    request: 'Forward 203.0.113.10:443 -> internal 10.0.0.5:443', response: 'Return packets routed back to the client.' },
  { id: 'firewall', title: 'Firewall', color: '#f87171', text: 'Firewall rules check karta hai: sirf port 80/443 allow, suspicious IPs block, DDoS rate limits lagte hain.',
    request: 'Rule check: allow tcp/443 from any', response: 'Response allowed out.' },
  { id: 'nginx', title: 'Nginx', color: '#22c55e', text: 'Nginx web server HTTPS terminate karta hai, static files serve karta hai aur dynamic request PHP-FPM / Laravel ko pass karta hai.',
    request: 'location / { try_files $uri /index.php; } -> fastcgi_pass php-fpm', response: 'Adds headers (gzip, cache) and sends to client.' },
  { id: 'laravel', title: 'Laravel Backend', color: '#fb7185', text: 'Laravel route match karta hai, middleware (auth, CSRF) chalata hai, controller database se data leta hai aur view/JSON banata hai.',
    request: 'Route::get("/products", [ProductController::class, "index"])', response: '200 OK  Content-Type: text/html  <html>...</html>' },
  { id: 'mysql', title: 'MySQL Database', color: '#facc15', text: 'MySQL query chalata hai (index use karke) aur rows wapas bhejta hai. Controller un rows se response banata hai.',
    request: 'SELECT id, name, price FROM products WHERE active = 1 LIMIT 20;', response: '20 rows (id, name, price)' },
]

export const FLOWS: Flow[] = [
  { id: 'laravel', name: 'Laravel request lifecycle', steps: [
    { title: 'public/index.php', text: 'Har request yahin se enter hoti hai (front controller).' },
    { title: 'HTTP Kernel', text: 'Global middleware chalte hain (maintenance mode, trim strings, CORS).' },
    { title: 'Router', text: 'URL aur method se matching route dhoondha jata hai.' },
    { title: 'Route Middleware', text: 'auth, throttle, verified jaise middleware permission check karte hain.' },
    { title: 'Controller', text: 'FormRequest validation ke baad business logic chalta hai.' },
    { title: 'Model / DB', text: 'Eloquent queries data laati hain.' },
    { title: 'Response', text: 'View render ya JSON return hota hai; terminable middleware chalte hain.' },
  ] },
  { id: 'api', name: 'API request/response', steps: [
    { title: 'Client builds request', text: 'Method, URL, headers aur JSON body tayyar hoti hai.', detail: 'POST /api/v1/students\nAuthorization: Bearer <token>\n{"name":"Asha"}' },
    { title: 'Gateway / rate limit', text: 'Rate limit aur authentication check hota hai.' },
    { title: 'Validate', text: 'Body validate hoti hai; galat ho to 422 return.' },
    { title: 'Process & save', text: 'Business logic chalta hai aur DB mein record save hota hai.' },
    { title: 'Response', text: 'Sahi status code ke saath JSON bheja jata hai.', detail: '201 Created\n{"id":12,"name":"Asha"}' },
  ] },
  { id: 'db', name: 'Database relationships', steps: [
    { title: 'classes (1)', text: 'Ek class mein bahut students ho sakte hain - parent table.' },
    { title: 'students (many)', text: 'students.class_id foreign key classes.id ko point karti hai (one-to-many).' },
    { title: 'fees (many)', text: 'fees.student_id ek student ki bahut fee entries banata hai.' },
    { title: 'JOIN', text: 'SELECT ... FROM students JOIN classes ON classes.id = students.class_id tables ko milata hai.' },
    { title: 'Many-to-many', text: 'students-subjects ke liye pivot table (student_subject) banta hai.' },
  ] },
  { id: 'otp', name: 'OTP authentication', steps: [
    { title: 'User enters phone/email', text: 'Login form identifier leta hai.' },
    { title: 'Server generates OTP', text: 'Random 6-digit code banta hai, hash karke 5 min expiry ke saath save hota hai.' },
    { title: 'Provider sends message', text: 'SMS/Email/WhatsApp provider se OTP jata hai (planned integration).' },
    { title: 'User submits OTP', text: 'Server hash compare karta hai; attempts limit hoti hai.' },
    { title: 'Session issued', text: 'Sahi OTP par session/token issue hota hai.' },
  ] },
  { id: 'session', name: 'Session and cookies', steps: [
    { title: 'Login', text: 'Credentials sahi hone par server session ID banata hai.' },
    { title: 'Set-Cookie', text: 'Server cookie bhejta hai: HttpOnly, Secure, SameSite.', detail: 'Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax' },
    { title: 'Browser stores cookie', text: 'Har agli request mein cookie automatically jati hai.' },
    { title: 'Server looks up session', text: 'Session store (Redis/DB) se user identify hota hai.' },
    { title: 'Logout', text: 'Session destroy aur cookie expire hoti hai.' },
  ] },
  { id: 'payment', name: 'Payment gateway', steps: [
    { title: 'Checkout', text: 'Order create hota hai, amount server par calculate hota hai.' },
    { title: 'Create payment intent', text: 'Backend gateway se payment session banata hai (secret key sirf server par).' },
    { title: 'User pays on gateway', text: 'Card/UPI details gateway ke secure page par jaati hain, aapke server par nahi.' },
    { title: 'Webhook', text: 'Gateway signed webhook bhejta hai; signature verify karna zaroori hai.' },
    { title: 'Fulfil order', text: 'Webhook se order paid mark hota hai aur receipt jata hai.' },
  ] },
  { id: 'tenant', name: 'Multi-tenancy', steps: [
    { title: 'Request arrives', text: 'acme.app.com ya acme header se tenant identify hota hai.' },
    { title: 'Resolve tenant', text: 'Middleware tenant record load karta hai.' },
    { title: 'Scope data', text: 'Shared DB mein tenant_id filter, ya per-tenant database/schema.' },
    { title: 'Isolation checks', text: 'Policies verify karte hain ki user sirf apne tenant ka data dekhe.' },
    { title: 'Respond', text: 'Tenant-specific branding aur data wapas jata hai.' },
  ] },
  { id: 'docker', name: 'Docker architecture', steps: [
    { title: 'Dockerfile', text: 'Image ka recipe likhte hain.' },
    { title: 'Image build', text: 'docker build layers ke saath image banata hai.' },
    { title: 'Registry', text: 'Image Docker Hub / ECR jaisi registry mein push hoti hai.' },
    { title: 'Container run', text: 'Image se isolated container chalta hai (namespaces + cgroups).' },
    { title: 'Compose / Orchestrator', text: 'App, DB, Redis ko network aur volumes ke saath chalate hain.' },
  ] },
  { id: 'agents', name: 'AI agent workflow', steps: [
    { title: 'User goal', text: 'User ek task deta hai: "School ERP ka plan banao".' },
    { title: 'Planner agent', text: 'Task ko sub-tasks mein todta hai.' },
    { title: 'Tool calls', text: 'Agents tools use karte hain: search, code, database.' },
    { title: 'Reviewer agent', text: 'Output ko checklist ke against verify karta hai.' },
    { title: 'Final answer', text: 'Combined result user ko milta hai, human approval ke saath.' },
  ] },
]
