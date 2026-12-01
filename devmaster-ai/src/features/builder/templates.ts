// Project templates for "Build Any Software Project". Rule-based building blocks, written by DEVMASTER.
// Field syntax: "name:type" or "other_id>other_table" (foreign key).

export type ArchId = 'monolith' | 'modular' | 'microservices' | 'event' | 'serverless'
export type Platform = 'web' | 'mobile' | 'desktop' | 'api'

export interface Entity { name: string; fields: string[] }
export interface Question { id: string; text: string; type: 'text' | 'choice'; options?: string[] }

export interface Template {
  id: string; name: string; desc: string; keywords: string[]
  platform: Platform; complexity: number; defaultArch: ArchId
  modules: string[]; future: string[]; roles: string[]
  entities: Entity[]; pages: string[]; integrations: string[]
  journeys: { role: string; steps: string[] }[]
  questions: Question[]; risks: string[]
  sequence: { title: string; steps: [string, string, string][] }
}

const E = (name: string, ...fields: string[]): Entity => ({ name, fields: ['id', ...fields, 'created_at'] })
const Q = (id: string, text: string): Question => ({ id, text, type: 'text' })

export const TEMPLATES: Template[] = [
  { id: 'website', name: 'Business Website', desc: 'Marketing site with CMS, blog and lead forms.', keywords: ['website', 'web site', 'landing', 'portfolio', 'company site', 'business site', 'wordpress'],
    platform: 'web', complexity: 1, defaultArch: 'monolith',
    modules: ['Pages (Home, About, Services)', 'Contact / enquiry form', 'Blog', 'SEO and sitemap', 'Admin CMS'], future: ['Multi-language', 'Newsletter', 'Live chat'], roles: ['Visitor', 'Editor', 'Admin'],
    entities: [E('pages', 'title:string', 'slug:string', 'body:text', 'published:bool'), E('posts', 'title:string', 'slug:string', 'body:text', 'published_at:datetime'), E('leads', 'name:string', 'email:string', 'message:text', 'status:string'), E('services', 'title:string', 'summary:text')],
    pages: ['Home', 'Services', 'Blog', 'Contact', 'Admin Dashboard'], integrations: ['Email (SMTP)', 'Google Analytics', 'reCAPTCHA'],
    journeys: [{ role: 'Visitor', steps: ['Lands on Home', 'Reads Services', 'Submits Contact form', 'Sees confirmation'] }, { role: 'Editor', steps: ['Logs in', 'Edits a page', 'Previews', 'Publishes'] }],
    questions: [Q('t1', 'Kitne pages chahiye aur kya content ready hai?'), Q('t2', 'Kya aapko blog ya online booking bhi chahiye?')],
    risks: ['Content not ready on time', 'SEO expectations unclear', 'Spam on contact form'],
    sequence: { title: 'Visitor submits contact form', steps: [['Visitor', 'Browser', 'Fills form'], ['Browser', 'Server', 'POST /api/leads'], ['Server', 'Database', 'Insert lead'], ['Server', 'Email', 'Notify admin'], ['Server', 'Browser', '201 Created']] } },
  { id: 'ecommerce', name: 'E-Commerce', desc: 'Online store with catalogue, cart, checkout and orders.', keywords: ['ecommerce', 'e-commerce', 'online store', 'shop', 'store', 'cart', 'dukaan', 'products'],
    platform: 'web', complexity: 2, defaultArch: 'modular',
    modules: ['Product catalogue', 'Cart', 'Checkout and payments', 'Orders and tracking', 'Inventory', 'Admin panel'], future: ['Coupons', 'Reviews', 'Recommendations', 'Mobile app'], roles: ['Customer', 'Staff', 'Admin'],
    entities: [E('categories', 'name:string'), E('products', 'name:string', 'price:decimal', 'stock:int', 'category_id>categories'), E('customers', 'name:string', 'email:string'), E('orders', 'customer_id>customers', 'total:decimal', 'status:string'), E('order_items', 'order_id>orders', 'product_id>products', 'qty:int', 'price:decimal'), E('payments', 'order_id>orders', 'amount:decimal', 'status:string', 'gateway_ref:string')],
    pages: ['Dashboard', 'Products', 'Orders', 'Customers', 'Payments'], integrations: ['Payment gateway (Razorpay/Stripe)', 'Email/SMS', 'Shipping API'],
    journeys: [{ role: 'Customer', steps: ['Browse products', 'Add to cart', 'Checkout', 'Pay', 'Track order'] }, { role: 'Admin', steps: ['Add product', 'Update stock', 'Process order', 'View sales report'] }],
    questions: [Q('t1', 'Kitne products hain aur kya variants (size/colour) chahiye?'), Q('t2', 'Kaunsa payment gateway aur kya COD bhi chahiye?'), Q('t3', 'Shipping aur returns ka process kya hai?')],
    risks: ['Payment failures and double charging', 'Stock going negative', 'Peak sale traffic'],
    sequence: { title: 'Customer places an order', steps: [['Customer', 'Web App', 'Checkout'], ['Web App', 'API', 'POST /api/orders'], ['API', 'Database', 'Create order + reserve stock'], ['API', 'Payment Gateway', 'Create payment'], ['Payment Gateway', 'API', 'Webhook: paid'], ['API', 'Customer', 'Receipt email']] } },
  { id: 'saas', name: 'SaaS Application', desc: 'Multi-tenant subscription product with teams and billing.', keywords: ['saas', 'subscription', 'multi-tenant', 'multi tenant', 'tenant', 'software as a service'],
    platform: 'web', complexity: 2.5, defaultArch: 'modular',
    modules: ['Tenant onboarding', 'Authentication and RBAC', 'Team management', 'Subscription billing', 'Core product feature', 'Usage dashboard'], future: ['SSO', 'Public API', 'Usage-based billing', 'White-label'], roles: ['Owner', 'Admin', 'Member', 'Billing'],
    entities: [E('tenants', 'name:string', 'plan_id>plans'), E('plans', 'name:string', 'price:decimal', 'limits:json'), E('users', 'tenant_id>tenants', 'name:string', 'email:string', 'role:string'), E('subscriptions', 'tenant_id>tenants', 'plan_id>plans', 'status:string', 'renews_at:datetime'), E('invoices', 'subscription_id>subscriptions', 'amount:decimal', 'status:string'), E('audit_logs', 'tenant_id>tenants', 'user_id>users', 'action:string')],
    pages: ['Dashboard', 'Team', 'Billing', 'Settings', 'Audit Log'], integrations: ['Payment provider with subscriptions', 'Email', 'Analytics'],
    journeys: [{ role: 'Owner', steps: ['Signs up', 'Creates workspace', 'Invites team', 'Chooses plan', 'Uses product'] }],
    questions: [Q('t1', 'Kaunse plans aur limits honge (free/pro)?'), Q('t2', 'Kya har customer ka data alag database mein chahiye?')],
    risks: ['Tenant data leakage', 'Billing edge cases (proration, failures)', 'Scope creep in core feature'],
    sequence: { title: 'Tenant-scoped request', steps: [['User', 'API', 'GET /api/projects'], ['API', 'Auth', 'Verify token + tenant'], ['API', 'Database', 'SELECT ... WHERE tenant_id = ?'], ['Database', 'API', 'Rows'], ['API', 'User', '200 JSON']] } },
  { id: 'school', name: 'School ERP', desc: 'Students, teachers, fees, attendance and exams.', keywords: ['school', 'erp', 'student', 'students', 'teacher', 'attendance', 'exam', 'college', 'vidyalaya'],
    platform: 'web', complexity: 2, defaultArch: 'modular',
    modules: ['Students and classes', 'Teachers', 'Attendance', 'Fees and receipts', 'Exams and results', 'Parent portal'], future: ['Timetable', 'Transport', 'SMS/WhatsApp alerts', 'Mobile app'], roles: ['Admin', 'Teacher', 'Student', 'Parent', 'Accountant'],
    entities: [E('classes', 'name:string', 'teacher_id>teachers'), E('teachers', 'name:string', 'email:string'), E('students', 'name:string', 'class_id>classes', 'guardian_phone:string'), E('attendance', 'student_id>students', 'date:date', 'status:string'), E('fees', 'student_id>students', 'amount:decimal', 'status:string'), E('exams', 'name:string', 'class_id>classes'), E('results', 'exam_id>exams', 'student_id>students', 'marks:int')],
    pages: ['Dashboard', 'Students', 'Teachers', 'Attendance', 'Fees', 'Exams'], integrations: ['SMS/WhatsApp provider', 'Payment gateway', 'PDF generation'],
    journeys: [{ role: 'Teacher', steps: ['Logs in', 'Opens class', 'Marks attendance', 'Enters marks'] }, { role: 'Parent', steps: ['Logs in', 'Views child report', 'Pays fees', 'Downloads receipt'] }],
    questions: [Q('t1', 'Kitne students aur kitne classes/sections hain?'), Q('t2', 'Fee structure kaisa hai (monthly/term, late fee, discounts)?'), Q('t3', 'Report card ka format kya hai?')],
    risks: ['Child data privacy', 'Fee calculation rules differ per school', 'Data import from Excel'],
    sequence: { title: 'Teacher marks attendance', steps: [['Teacher', 'Web App', 'Select class + date'], ['Web App', 'API', 'POST /api/attendance'], ['API', 'Policy', 'Teacher owns class?'], ['API', 'Database', 'Insert rows'], ['API', 'Web App', '201 + summary']] } },
  { id: 'restaurant', name: 'Restaurant Management SaaS', desc: 'Billing, inventory, online ordering and multiple branches.', keywords: ['restaurant', 'cafe', 'hotel', 'food', 'menu', 'kitchen', 'branch', 'branches', 'pos', 'billing'],
    platform: 'web', complexity: 2.5, defaultArch: 'modular',
    modules: ['Billing / POS', 'Menu management', 'Inventory and stock', 'Online ordering', 'Multi-branch management', 'Kitchen display', 'Reports'], future: ['Loyalty points', 'Table reservations', 'Delivery partner integration', 'Mobile app'], roles: ['Owner', 'Branch Manager', 'Cashier', 'Waiter', 'Kitchen', 'Customer'],
    entities: [E('restaurants', 'name:string'), E('branches', 'restaurant_id>restaurants', 'name:string', 'address:string'), E('menu_items', 'restaurant_id>restaurants', 'name:string', 'price:decimal', 'available:bool'), E('orders', 'branch_id>branches', 'table_no:string', 'source:string', 'status:string', 'total:decimal'), E('order_items', 'order_id>orders', 'menu_item_id>menu_items', 'qty:int'), E('bills', 'order_id>orders', 'amount:decimal', 'tax:decimal', 'paid:bool'), E('inventory_items', 'branch_id>branches', 'name:string', 'qty:decimal', 'unit:string'), E('stock_movements', 'inventory_item_id>inventory_items', 'change:decimal', 'reason:string')],
    pages: ['Dashboard', 'Orders', 'Menu', 'Inventory', 'Billing', 'Branches', 'Reports'], integrations: ['Payment gateway / UPI', 'Printer (thermal receipt)', 'WhatsApp/SMS', 'Delivery aggregators (future)'],
    journeys: [{ role: 'Cashier', steps: ['Opens POS', 'Adds items to order', 'Applies tax/discount', 'Takes payment', 'Prints bill'] }, { role: 'Customer', steps: ['Opens menu link', 'Places online order', 'Pays', 'Tracks status'] }, { role: 'Owner', steps: ['Views all branches', 'Checks sales and stock', 'Adjusts menu prices'] }],
    questions: [Q('t1', 'Kitni branches hain aur kya har branch ka menu/price alag hota hai?'), Q('t2', 'Inventory recipe-wise ghatani hai (e.g. 1 pizza = 200g flour) ya simple stock?'), Q('t3', 'GST billing aur printer ki kya requirement hai?'), Q('t4', 'Kya internet band hone par billing chalni chahiye (offline)?')],
    risks: ['Billing must work during peak hours', 'Offline operation', 'Tenant/branch data isolation', 'Tax rules'],
    sequence: { title: 'Online order reaches the kitchen', steps: [['Customer', 'Web App', 'Place order'], ['Web App', 'API', 'POST /api/orders'], ['API', 'Database', 'Create order + bill'], ['API', 'Queue', 'Publish order.created'], ['Queue', 'Kitchen Display', 'New ticket'], ['API', 'Customer', 'Order confirmed']] } },
  { id: 'healthcare', name: 'Healthcare System', desc: 'Patients, doctors, appointments and records.', keywords: ['hospital', 'clinic', 'patient', 'doctor', 'healthcare', 'appointment', 'medical', 'pharmacy'],
    platform: 'web', complexity: 2.5, defaultArch: 'modular',
    modules: ['Patient registration', 'Doctor schedules', 'Appointment booking', 'Prescriptions', 'Billing', 'Medical records'], future: ['Telemedicine', 'Lab integration', 'Insurance claims'], roles: ['Admin', 'Doctor', 'Receptionist', 'Patient'],
    entities: [E('patients', 'name:string', 'phone:string', 'dob:date'), E('doctors', 'name:string', 'speciality:string'), E('appointments', 'patient_id>patients', 'doctor_id>doctors', 'starts_at:datetime', 'status:string'), E('prescriptions', 'appointment_id>appointments', 'notes:text'), E('records', 'patient_id>patients', 'summary:text'), E('invoices', 'appointment_id>appointments', 'amount:decimal', 'paid:bool')],
    pages: ['Dashboard', 'Patients', 'Appointments', 'Doctors', 'Billing'], integrations: ['SMS reminders', 'Payment gateway', 'Lab system (future)'],
    journeys: [{ role: 'Patient', steps: ['Registers', 'Finds doctor', 'Books slot', 'Gets reminder', 'Visits and pays'] }, { role: 'Doctor', steps: ['Views schedule', 'Opens record', 'Writes prescription'] }],
    questions: [Q('t1', 'Kaunsi health-data rules (HIPAA/local law) lagu hoti hain?'), Q('t2', 'Kya slot double-booking rokna hai aur cancellations ka rule kya hai?')],
    risks: ['Highly sensitive data and compliance', 'Access logging requirements', 'Slot conflicts'],
    sequence: { title: 'Patient books an appointment', steps: [['Patient', 'Web App', 'Choose doctor + slot'], ['Web App', 'API', 'POST /api/appointments'], ['API', 'Database', 'Lock slot, insert'], ['API', 'SMS Provider', 'Send confirmation'], ['API', 'Patient', '201 Created']] } },
  { id: 'marketplace', name: 'Marketplace', desc: 'Buyers, sellers, listings, orders and payouts.', keywords: ['marketplace', 'sellers', 'buyers', 'vendors', 'multi-vendor', 'listing', 'listings', 'olx'],
    platform: 'web', complexity: 2.5, defaultArch: 'modular',
    modules: ['Seller onboarding', 'Listings and search', 'Orders', 'Payments and payouts', 'Reviews', 'Dispute handling'], future: ['Chat', 'Promotions', 'Mobile app'], roles: ['Buyer', 'Seller', 'Moderator', 'Admin'],
    entities: [E('sellers', 'name:string', 'kyc_status:string'), E('listings', 'seller_id>sellers', 'title:string', 'price:decimal', 'status:string'), E('buyers', 'name:string', 'email:string'), E('orders', 'buyer_id>buyers', 'listing_id>listings', 'status:string', 'amount:decimal'), E('payouts', 'seller_id>sellers', 'amount:decimal', 'status:string'), E('reviews', 'order_id>orders', 'rating:int', 'comment:text')],
    pages: ['Dashboard', 'Listings', 'Orders', 'Sellers', 'Payouts'], integrations: ['Payment gateway with split payouts', 'KYC provider', 'Search engine'],
    journeys: [{ role: 'Seller', steps: ['Signs up', 'Completes KYC', 'Creates listing', 'Ships order', 'Receives payout'] }, { role: 'Buyer', steps: ['Searches', 'Buys', 'Receives', 'Reviews'] }],
    questions: [Q('t1', 'Commission model kya hoga aur payouts kab honge?'), Q('t2', 'Fake listings/fraud rokne ke liye kya process hoga?')],
    risks: ['Fraud and disputes', 'Payout compliance', 'Search quality'],
    sequence: { title: 'Order with seller payout', steps: [['Buyer', 'API', 'POST /api/orders'], ['API', 'Payment Gateway', 'Charge buyer'], ['Payment Gateway', 'API', 'Webhook paid'], ['API', 'Database', 'Mark order paid'], ['API', 'Seller', 'Notify to ship']] } },
  { id: 'mobile', name: 'Mobile App', desc: 'Cross-platform mobile client with API backend.', keywords: ['mobile app', 'android', 'ios', 'flutter', 'react native', 'app store', 'play store'],
    platform: 'mobile', complexity: 2, defaultArch: 'modular',
    modules: ['Onboarding and login', 'Core feature screens', 'Push notifications', 'Offline cache', 'Profile and settings', 'Analytics'], future: ['In-app purchases', 'Deep links', 'Widgets'], roles: ['User', 'Admin'],
    entities: [E('users', 'name:string', 'phone:string'), E('devices', 'user_id>users', 'push_token:string', 'platform:string'), E('content_items', 'title:string', 'body:text'), E('notifications', 'user_id>users', 'title:string', 'read:bool')],
    pages: ['Splash', 'Login', 'Home', 'Detail', 'Profile'], integrations: ['Push (FCM/APNs)', 'Analytics', 'App store accounts'],
    journeys: [{ role: 'User', steps: ['Installs app', 'Signs up with OTP', 'Uses core feature', 'Gets notification'] }],
    questions: [Q('t1', 'Android, iOS ya dono? Kya tablet support chahiye?'), Q('t2', 'Kya app offline kaam karna chahiye?')],
    risks: ['Store review delays', 'Device fragmentation', 'Offline sync conflicts'],
    sequence: { title: 'App login with OTP', steps: [['User', 'App', 'Enter phone'], ['App', 'API', 'POST /auth/otp'], ['API', 'SMS Provider', 'Send code'], ['App', 'API', 'POST /auth/verify'], ['API', 'App', 'Token']] } },
  { id: 'desktop', name: 'Desktop Software', desc: 'Installable desktop app with local data and updates.', keywords: ['desktop', 'windows app', 'electron', 'exe', 'installer', 'offline software'],
    platform: 'desktop', complexity: 2, defaultArch: 'monolith',
    modules: ['Installer and auto-update', 'Local database', 'Core feature UI', 'Import / export', 'License activation', 'Crash reporting'], future: ['Cloud sync', 'Plugins'], roles: ['User', 'Admin'],
    entities: [E('projects', 'name:string', 'path:string'), E('documents', 'project_id>projects', 'title:string', 'content:text'), E('settings', 'key:string', 'value:string'), E('licenses', 'key:string', 'status:string', 'expires_at:date')],
    pages: ['Main window', 'Editor', 'Settings', 'About'], integrations: ['Update server', 'Licensing service', 'Crash reporter'],
    journeys: [{ role: 'User', steps: ['Installs', 'Activates license', 'Creates project', 'Exports result'] }],
    questions: [Q('t1', 'Windows, Mac ya Linux? Kya offline-first hona zaroori hai?'), Q('t2', 'Licensing kaisa hoga (one-time/subscription)?')],
    risks: ['Code signing and antivirus warnings', 'Update failures', 'Data migration between versions'],
    sequence: { title: 'Auto-update', steps: [['App', 'Update Server', 'Check version'], ['Update Server', 'App', 'New version + signature'], ['App', 'App', 'Verify signature'], ['App', 'User', 'Restart to update']] } },
  { id: 'api', name: 'API / Backend Service', desc: 'Versioned REST API with keys, limits and docs.', keywords: ['api', 'rest api', 'backend service', 'microservice', 'webhook', 'integration service'],
    platform: 'api', complexity: 1.5, defaultArch: 'modular',
    modules: ['API key authentication', 'Versioned REST resources', 'Rate limiting', 'Webhooks', 'API documentation', 'Monitoring and logs'], future: ['SDKs', 'Usage billing', 'GraphQL'], roles: ['API Client', 'Admin'],
    entities: [E('api_clients', 'name:string', 'status:string'), E('api_keys', 'client_id>api_clients', 'prefix:string', 'hash:string'), E('resources', 'client_id>api_clients', 'name:string', 'data:json'), E('request_logs', 'client_id>api_clients', 'path:string', 'status:int'), E('webhooks', 'client_id>api_clients', 'url:string', 'event:string')],
    pages: ['Developer portal', 'Keys', 'Usage', 'Docs'], integrations: ['Monitoring (Sentry/Prometheus)', 'Email'],
    journeys: [{ role: 'API Client', steps: ['Creates key', 'Reads docs', 'Calls endpoint', 'Handles 429/errors'] }],
    questions: [Q('t1', 'Kaun consume karega (internal ya public)? Expected requests per minute?'), Q('t2', 'Kya versioning aur backward compatibility ki zaroorat hai?')],
    risks: ['Breaking changes', 'Abuse and rate limits', 'Poor docs'],
    sequence: { title: 'Authenticated API call', steps: [['Client', 'API', 'GET /v1/resources + key'], ['API', 'Rate Limiter', 'Check quota'], ['API', 'Database', 'Query'], ['API', 'Client', '200 JSON']] } },
  { id: 'ai', name: 'AI Application', desc: 'Document Q&A / assistant with retrieval and evaluation.', keywords: ['ai', 'chatbot', 'llm', 'rag', 'assistant', 'gpt', 'machine learning', 'agent'],
    platform: 'web', complexity: 2.5, defaultArch: 'event',
    modules: ['Document upload', 'Ingestion pipeline', 'Retrieval (RAG)', 'Chat interface', 'Guardrails', 'Evaluation and feedback', 'Cost monitoring'], future: ['Multi-agent workflows', 'Fine-tuning', 'Voice'], roles: ['User', 'Admin'],
    entities: [E('users', 'name:string', 'email:string'), E('documents', 'user_id>users', 'title:string', 'status:string'), E('chunks', 'document_id>documents', 'text:text', 'embedding_ref:string'), E('conversations', 'user_id>users', 'title:string'), E('messages', 'conversation_id>conversations', 'role:string', 'content:text'), E('feedback', 'message_id>messages', 'rating:int')],
    pages: ['Chat', 'Documents', 'Feedback', 'Usage'], integrations: ['LLM provider (via secure backend)', 'Vector store', 'Object storage'],
    journeys: [{ role: 'User', steps: ['Uploads documents', 'Waits for indexing', 'Asks a question', 'Reads answer with sources', 'Gives feedback'] }],
    questions: [Q('t1', 'Kaunse documents (PDF/Docs) aur kitne? Kya data private hai?'), Q('t2', 'Answers mein sources dikhane zaroori hain aur galat answer ka risk kitna acceptable hai?')],
    risks: ['Hallucinated answers', 'Data privacy with third-party LLMs', 'Unbounded model cost'],
    sequence: { title: 'Question answering', steps: [['User', 'Web App', 'Ask question'], ['Web App', 'API', 'POST /api/chat'], ['API', 'Vector Store', 'Retrieve top chunks'], ['API', 'LLM Provider', 'Prompt + context'], ['LLM Provider', 'API', 'Answer'], ['API', 'User', 'Answer + sources']] } },
  { id: 'enterprise', name: 'Enterprise Software', desc: 'Workflows, approvals, SSO, audit and integrations.', keywords: ['enterprise', 'workflow', 'approval', 'sso', 'hrms', 'crm', 'internal tool', 'erp system'],
    platform: 'web', complexity: 3, defaultArch: 'modular',
    modules: ['SSO and RBAC', 'Workflow and approvals', 'Employee/records management', 'Audit trail', 'Integrations', 'Reporting'], future: ['SCIM provisioning', 'Data warehouse export', 'Mobile approvals'], roles: ['Employee', 'Manager', 'Admin', 'Auditor'],
    entities: [E('departments', 'name:string'), E('employees', 'name:string', 'email:string', 'department_id>departments'), E('requests', 'employee_id>employees', 'type:string', 'status:string'), E('approvals', 'request_id>requests', 'approver_id>employees', 'decision:string'), E('audit_logs', 'employee_id>employees', 'action:string'), E('integrations', 'name:string', 'config:json')],
    pages: ['Dashboard', 'Requests', 'Approvals', 'Employees', 'Audit Log'], integrations: ['SSO (SAML/OIDC)', 'Email', 'Existing ERP/HR systems'],
    journeys: [{ role: 'Employee', steps: ['Signs in with SSO', 'Raises request', 'Tracks approval'] }, { role: 'Manager', steps: ['Gets notified', 'Reviews', 'Approves or rejects'] }],
    questions: [Q('t1', 'Kaunse existing systems se integrate karna hai?'), Q('t2', 'Approval chain fixed hai ya configurable? Audit/compliance requirements?')],
    risks: ['Integration complexity', 'Change management', 'Compliance and audit needs'],
    sequence: { title: 'Approval workflow', steps: [['Employee', 'Web App', 'Submit request'], ['Web App', 'API', 'POST /api/requests'], ['API', 'Workflow Engine', 'Route to manager'], ['Workflow Engine', 'Manager', 'Notification'], ['Manager', 'API', 'Approve'], ['API', 'Audit Log', 'Record decision']] } },
]

export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]

export const GENERIC_QUESTIONS: Question[] = [
  { id: 'g1', type: 'text', text: 'Is project se kaun si business problem solve hoti hai? (What problem are we solving?)' },
  { id: 'g2', type: 'text', text: 'Target users kaun hain aur wo abhi ye kaam kaise karte hain?' },
  { id: 'g3', type: 'choice', text: 'Pehle saal mein kitne users expect hain?', options: ['Under 1,000', '1,000 to 50,000', 'Over 50,000'] },
  { id: 'g4', type: 'choice', text: 'Launch kab tak chahiye?', options: ['Under 6 weeks', '2-3 months', '4-6 months', 'Flexible'] },
  { id: 'g5', type: 'choice', text: 'Budget ka level?', options: ['Low', 'Medium', 'High'] },
  { id: 'g6', type: 'choice', text: 'Team kitni badi hai?', options: ['Solo', '2-3 people', '4 or more'] },
  { id: 'g7', type: 'choice', text: 'Kaisa sensitive data handle hoga?', options: ['None', 'Personal data', 'Payments', 'Health / regulated'] },
  { id: 'g8', type: 'text', text: 'Koi existing system ya data (Excel, old software) jo import ya integrate karna hai?' },
]
