import type { LessonDef } from '../courseTypes'

export const laravelLesson: LessonDef = {
  id: 'lsn-laravel', title: 'How Laravel Handles a Request', minutes: 15,
  summary: 'index.php se Blade view tak: middleware, router, controller aur Eloquent ka poora lifecycle.',
  intro: 'Laravel mein har request ek hi darwaze se andar aati hai: public/index.php. Phir middleware security check karte hain, router sahi controller dhoondta hai, controller model se data leta hai aur view response banata hai. Ye flow samajh gaye to Laravel ka 80% code samajh aa jayega.',
  steps: [
    { title: 'Entry point: public/index.php', body: 'Nginx har dynamic request ko yahin bhejta hai. Ye Laravel app boot karta hai aur request ko HTTP Kernel ko deta hai.' },
    { title: 'Middleware', body: 'Middleware request ke raaste mein checkpoints hain: login hai? CSRF token sahi hai? rate limit to nahi cross hua?' },
    { title: 'Router', body: 'routes/web.php mein URL + method ko controller se jodte hain. Match na mile to 404 aata hai.' },
    { title: 'Controller', body: 'Controller input validate karta hai, model se data mangta hai aur view ya JSON return karta hai. Ise patla rakhna chahiye.' },
    { title: 'Model (Eloquent)', body: 'Model ek table ko represent karta hai. Student::all() automatically SELECT * FROM students chalata hai.' },
    { title: 'Response', body: 'Blade view HTML banata hai. Response middleware se guzarkar wapas Nginx aur browser tak jata hai.' },
  ],
  stepNodes: [2, 3, 4, 5, 6, 7],
  example: { title: 'Real example', text: 'GET /students -> Router StudentController@index ko chunta hai -> controller Student::with("class")->get() chalata hai -> Blade students.index HTML banata hai -> browser ko 200 OK milta hai.' },
  codeExamples: [
    { title: 'routes/web.php', lang: 'php', code: "use App\\Http\\Controllers\\StudentController;\n\nRoute::get('/students', [StudentController::class, 'index'])\n    ->middleware('auth')\n    ->name('students.index');" },
    { title: 'app/Http/Controllers/StudentController.php', lang: 'php', code: "public function index()\n{\n    $students = Student::with('class')->orderBy('name')->get();\n    return view('students.index', compact('students'));\n}" },
    { title: 'resources/views/students/index.blade.php', lang: 'blade', code: '@foreach ($students as $s)\n  <li>{{ $s->name }} - {{ $s->class->name }}</li>\n@endforeach' },
  ],
  commands: [
    { cmd: 'composer create-project laravel/laravel school-erp', purpose: 'Naya Laravel project banata hai (PHP aur Composer installed hone chahiye).',
      expected: 'Creating a "laravel/laravel" project at "./school-erp"\n... Application key set successfully.' },
    { cmd: 'php artisan serve', purpose: 'Local development server chalata hai.',
      expected: 'INFO  Server running on [http://127.0.0.1:8000].' },
    { cmd: 'php artisan route:list', purpose: 'Saare registered routes, unke methods aur controllers dikhata hai.',
      expected: 'GET|HEAD  /  ......\nGET|HEAD  students  students.index › StudentController@index' },
    { cmd: 'php artisan make:controller StudentController', purpose: 'StudentController file generate karta hai.',
      expected: 'INFO  Controller [app/Http/Controllers/StudentController.php] created successfully.' },
    { cmd: 'php artisan migrate:fresh', purpose: 'Saari tables DROP karke migrations dobara chalata hai.',
      expected: 'Dropping all tables ... DONE\nRunning migrations ...',
      destructive: true, warning: 'DESTRUCTIVE: deletes ALL data in the configured database. Use only on a throwaway local database. This app will never run it for you.' },
  ],
  scene: {
    id: 'laravel', title: 'Laravel request lifecycle', mode: 'roundtrip',
    caption: 'Request andar jaati hai (pink); response wahi raaste se wapas aata hai (green).',
    nodes: [
      { id: 'browser', title: 'Browser', color: '#60a5fa', purpose: 'Request bhejna.', working: 'User /students kholta hai. Browser GET request banakar server ko bhejta hai.', code: 'GET /students HTTP/1.1\nHost: school.test', lang: 'http' },
      { id: 'nginx', title: 'Nginx + PHP-FPM', color: '#22c55e', purpose: 'Request ko PHP tak pahunchana.', working: 'Nginx static files khud deta hai. Baaki sab index.php par bhejta hai jise PHP-FPM chalata hai.', code: 'try_files $uri /index.php?$query_string;', lang: 'nginx' },
      { id: 'index', title: 'public/index.php', color: '#a78bfa', purpose: 'Laravel ka single entry point.', working: 'Autoloader load hota hai, app boot hota hai aur request HTTP Kernel ke paas jati hai.', code: '$app = require_once __DIR__.\'/../bootstrap/app.php\';\n$app->handleRequest(Request::capture());', lang: 'php' },
      { id: 'middleware', title: 'Middleware', color: '#f87171', purpose: 'Request ko check/modify karna.', working: 'Ek ek karke middleware chalte hain: session start, CSRF verify, auth check. Fail hua to yahin se redirect ya 403 mil jata hai.', code: "Route::get('/students', ...)->middleware('auth');", lang: 'php' },
      { id: 'router', title: 'Router', color: '#38bdf8', purpose: 'URL ko controller se match karna.', working: 'Router method + URL ko registered routes se compare karta hai aur matching controller action dhoondta hai.', code: "Route::get('/students', [StudentController::class, 'index']);", lang: 'php' },
      { id: 'controller', title: 'Controller', color: '#fb7185', purpose: 'Request handle karke response taiyar karna.', working: 'Controller validation karta hai, model se data mangta hai aur view ko data pass karta hai.', code: "return view('students.index', ['students' => Student::all()]);", lang: 'php' },
      { id: 'model', title: 'Model + MySQL', color: '#facc15', purpose: 'Database se data laana.', working: 'Eloquent method call ko SQL mein badalta hai, MySQL se rows laata hai aur unhe Student objects mein convert karta hai.', code: 'Student::with("class")->get();\n-- SELECT * FROM students; SELECT * FROM classes WHERE id IN (...)', lang: 'php' },
      { id: 'view', title: 'Blade View', color: '#f59e0b', purpose: 'Data ko HTML mein badalna.', working: 'Blade template {{ }} se data HTML mein daalta hai (auto-escaped). Ban gaya HTML response ke roop mein wapas jata hai.', code: '@foreach ($students as $s)\n  <li>{{ $s->name }}</li>\n@endforeach', lang: 'blade' },
    ],
  },
  practice: {
    task: 'Terminal mein `php artisan route:list` chalao aur batao: GET /students kis controller method ko call karta hai? (Pehle ek route banao jaisa upar dikhaya hai.)',
    expected: 'GET|HEAD  students ........ students.index › StudentController@index',
    hint: 'Agar command na mile to check karo ki aap project folder (school-erp) ke andar ho aur routes/web.php mein route add kiya hai.',
  },
}
