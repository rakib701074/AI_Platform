export type Lang = 'html' | 'javascript' | 'php' | 'python' | 'sql'

export const LANGS: { id: Lang; label: string; runnable: boolean }[] = [
  { id: 'html', label: 'HTML / CSS / JS', runnable: true },
  { id: 'javascript', label: 'JavaScript (console)', runnable: true },
  { id: 'php', label: 'PHP (not executed)', runnable: false },
  { id: 'python', label: 'Python (not executed)', runnable: false },
  { id: 'sql', label: 'SQL (use MySQL Lab)', runnable: false },
]

export const SAMPLES: Record<Lang, string> = {
  html: `<!doctype html>
<html>
<head>
<style>
  body { font-family: system-ui; display: grid; place-items: center; min-height: 100vh; background: #0f172a; color: #fff; }
  button { padding: .7rem 1.2rem; border: 0; border-radius: .6rem; background: #7c5cff; color: #fff; font-size: 1rem; cursor: pointer; }
</style>
</head>
<body>
  <div style="text-align:center">
    <h1 id="msg">Namaste, DevMaster!</h1>
    <button id="btn">Click me</button>
    <p id="count">Clicks: 0</p>
  </div>
<script>
  let n = 0
  document.getElementById('btn').addEventListener('click', () => {
    n++
    document.getElementById('count').textContent = 'Clicks: ' + n
  })
</script>
</body>
</html>`,
  javascript: `const students = [
  { name: 'Asha', marks: 82 },
  { name: 'Rohan', marks: 67 },
  { name: 'Meera', marks: 91 },
]
const toppers = students.filter(s => s.marks > 80).map(s => s.name)
console.log('Toppers:', toppers)
console.log('Average:', students.reduce((a, s) => a + s.marks, 0) / students.length)`,
  php: `<?php
// PHP is NOT executed in this MVP (no sandbox connected).
// Run locally:  php index.php   or   php artisan serve
$students = ['Asha' => 82, 'Rohan' => 67];
foreach ($students as $name => $marks) {
    echo "$name scored $marks\\n";
}`,
  python: `# Python is NOT executed in this MVP (no sandbox connected).
# Run locally:  python main.py
marks = [82, 67, 91]
print(sum(marks) / len(marks))`,
  sql: `-- SQL is NOT executed here. Use the MySQL Database Lab for an in-browser demo.
SELECT s.name, c.name AS class
FROM students s
JOIN classes c ON c.id = s.class_id;`,
}

export const EXERCISES: { title: string; lang: Lang; goal: string; code: string }[] = [
  { title: 'Toggle dark mode', lang: 'html', goal: 'Add a button that toggles a dark class on body.',
    code: `<!doctype html>\n<html><head><style>body{font-family:system-ui;padding:2rem}body.dark{background:#111;color:#fff}</style></head>\n<body>\n<h2>Theme toggle</h2>\n<button id="t">Toggle</button>\n<script>\n  // TODO: toggle the "dark" class on document.body when #t is clicked\n</script>\n</body></html>` },
  { title: 'FizzBuzz', lang: 'javascript', goal: 'Print numbers 1-20; Fizz for 3, Buzz for 5, FizzBuzz for both.',
    code: `// TODO: print FizzBuzz for 1..20 with console.log\nfor (let i = 1; i <= 20; i++) {\n  \n}` },
  { title: 'Live clock', lang: 'html', goal: 'Show the current time and update it every second.',
    code: `<!doctype html>\n<html><body style="font-family:system-ui;padding:2rem">\n<h1 id="clock"></h1>\n<script>\n  // TODO: use setInterval to update #clock each second\n</script>\n</body></html>` },
  { title: 'Group by length', lang: 'javascript', goal: 'Count words by length using reduce.',
    code: `const words = ['code','learn','build','test','ship']\n// TODO: build an object like { 4: 2, 5: 3 }\nconsole.log(words)` },
]
