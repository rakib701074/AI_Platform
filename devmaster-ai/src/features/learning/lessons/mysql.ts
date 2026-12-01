import type { LessonDef } from '../courseTypes'

export const mysqlLesson: LessonDef = {
  id: 'lsn-mysql', title: 'How MySQL Database Relationships Work', minutes: 15,
  summary: 'Primary key, foreign key, one-to-many, many-to-many aur JOIN - tables ek dusre se kaise judte hain.',
  intro: 'Ek school ke data ko ek hi badi table mein rakhoge to wo ganda aur duplicate ho jayega. Isliye data alag tables mein rakhte hain (classes, students, fees) aur unhe keys se jodte hain. Is lesson mein ham dekhenge ki ye jod kaise kaam karta hai aur JOIN se data wapas kaise milta hai.',
  steps: [
    { title: 'Primary Key (PK)', body: 'Har table ki har row ka ek unique ID hota hai, jaise students.id. Isse row ko pakka pehchana ja sakta hai.' },
    { title: 'Foreign Key (FK)', body: 'students.class_id ek FK hai jo classes.id ko point karti hai. MySQL galat class_id (jo exist hi nahi karti) ko reject kar deta hai.' },
    { title: 'One-to-Many', body: 'Ek class mein bahut students ho sakte hain, par ek student ki ek hi class hoti hai. Isi tarah ek student ki kai fees entries ho sakti hain.' },
    { title: 'Many-to-Many', body: 'Ek student kai subjects padhta hai aur ek subject kai students. Iske liye beech mein pivot table (student_subject) banti hai.' },
    { title: 'JOIN', body: 'JOIN do tables ko FK = PK match karke ek result mein jodta hai, taaki "student ka naam + uski class" ek saath mile.' },
  ],
  stepNodes: [0, 1, 2, 4, 5],
  example: { title: 'Real example', text: 'students mein Asha ka class_id = 1 hai. classes mein id 1 = "10-A". JOIN karne par result milta hai: Asha Verma | 10-A.' },
  codeExamples: [
    { title: 'Laravel migration with foreign key', lang: 'php', code: "Schema::create('students', function (Blueprint $t) {\n    $t->id();\n    $t->string('name');\n    $t->foreignId('class_id')->constrained('classes');\n    $t->timestamps();\n});" },
    { title: 'Eloquent relationships', lang: 'php', code: "class SchoolClass extends Model {\n    public function students() { return $this->hasMany(Student::class, 'class_id'); }\n}\nclass Student extends Model {\n    public function class()    { return $this->belongsTo(SchoolClass::class, 'class_id'); }\n    public function subjects() { return $this->belongsToMany(Subject::class); }\n}" },
    { title: 'Pivot table for many-to-many', lang: 'sql', code: 'CREATE TABLE student_subject (\n  student_id INT NOT NULL,\n  subject_id INT NOT NULL,\n  PRIMARY KEY (student_id, subject_id),\n  FOREIGN KEY (student_id) REFERENCES students(id),\n  FOREIGN KEY (subject_id) REFERENCES subjects(id)\n);' },
  ],
  commands: [
    { cmd: 'SELECT s.name, c.name AS class FROM students s JOIN classes c ON c.id = s.class_id;', purpose: 'Har student ka naam uski class ke naam ke saath.',
      expected: 'name | class\nAsha Verma | 10-A\nRohan Das | 10-A\nMeera Nair | 10-B\nImran Ali | 9-A',
      run: { kind: 'sql', sql: 'SELECT s.name, c.name AS class FROM students s JOIN classes c ON c.id = s.class_id;' }, runLabel: 'Runs on the fictional in-browser demo database' },
    { cmd: 'SELECT * FROM fees WHERE student_id = 2;', purpose: 'Ek student (id 2) ki saari fee entries - one-to-many.',
      expected: 'id | student_id | amount | status\n2 | 2 | 5000 | pending',
      run: { kind: 'sql', sql: 'SELECT * FROM fees WHERE student_id = 2;' }, runLabel: 'Runs on the fictional in-browser demo database' },
    { cmd: "INSERT INTO students (id, name, class_id, email) VALUES (9, 'Ghost', 99, 'g@example.test');", purpose: 'Galat class_id daalkar dekho ki foreign key kaise rokti hai (error expected).',
      expected: 'Error: FOREIGN KEY failed: class_id=99 does not exist in classes.id.',
      run: { kind: 'sql', sql: "INSERT INTO students (id, name, class_id, email) VALUES (9, 'Ghost', 99, 'g@example.test');" }, runLabel: 'Runs on the in-browser demo; real MySQL gives error 1452' },
    { cmd: 'mysql -u root -p', purpose: 'Apne local MySQL server se connect hona (password puchega).',
      expected: 'Enter password: ****\nmysql>' },
    { cmd: 'SHOW CREATE TABLE students;', purpose: 'Real MySQL mein table ki definition aur uske FOREIGN KEY constraints dekhna (mysql> prompt par chalao).',
      expected: 'CREATE TABLE `students` ( ... CONSTRAINT `students_class_id_foreign` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ... )' },
  ],
  scene: {
    id: 'mysql', title: 'MySQL relationships', mode: 'oneway',
    caption: 'Reading order: parent table se child tables, pivot aur akhir mein JOIN result tak.',
    nodes: [
      { id: 'classes', title: 'classes (1)', color: '#60a5fa', purpose: 'Parent table: har class ek baar.', working: 'classes.id primary key hai. Ek class ke andar kai students aa sakte hain, isliye ye relationship ka "one" side hai.', code: 'classes (id PK, name, teacher)', lang: 'sql' },
      { id: 'students', title: 'students (many)', color: '#a78bfa', purpose: 'Child table: class_id se class ko point karti hai.', working: 'students.class_id foreign key hai jo classes.id ko refer karti hai. MySQL galat class_id wali row insert hi nahi hone deta.', code: 'students (id PK, name, class_id FK -> classes.id)', lang: 'sql' },
      { id: 'fees', title: 'fees (many)', color: '#34d399', purpose: 'Ek student ki kai fee entries.', working: 'fees.student_id FK students.id ko point karti hai. Ek student -> kai fees (one-to-many).', code: 'fees (id PK, student_id FK -> students.id, amount, status)', lang: 'sql' },
      { id: 'subjects', title: 'subjects', color: '#f59e0b', purpose: 'Doosra entity jo students se many-to-many judta hai.', working: 'Ek subject kai students padhte hain aur ek student kai subjects. Direct FK se ye possible nahi, isliye pivot table chahiye.', code: 'subjects (id PK, name)', lang: 'sql' },
      { id: 'pivot', title: 'student_subject (pivot)', color: '#f87171', purpose: 'Many-to-many ko do one-to-many mein todna.', working: 'Pivot table mein har row ek (student, subject) jodi hai. Composite primary key duplicate jodi rokti hai.', code: 'student_subject (student_id FK, subject_id FK, PRIMARY KEY (student_id, subject_id))', lang: 'sql' },
      { id: 'join', title: 'JOIN result', color: '#facc15', purpose: 'Alag tables ka data ek result mein jodna.', working: 'JOIN har row ka FK value doosri table ke PK se match karta hai aur matching rows ko ek saath jod deta hai.', code: 'SELECT s.name, c.name AS class\nFROM students s\nJOIN classes c ON c.id = s.class_id;', lang: 'sql' },
    ],
  },
  practice: {
    task: "Aisi query likho jo un students ke sirf naam laaye jinki fee status 'pending' hai. (students aur fees ko JOIN karo; sirf name column select karo.)",
    expected: 'Rohan Das\nImran Ali  (kisi bhi order mein)',
    hint: "SELECT s.name FROM students s JOIN fees f ON f.student_id = s.id WHERE f.status = 'pending';",
    runner: {
      kind: 'sql',
      starter: "-- names of students whose fee status is 'pending'\nSELECT ",
      check: (lines) => {
        const rows = lines.filter((l) => !/^\(/.test(l)).slice(1) // drop header and the "(n rows returned)" line
        return rows.length === 2 && [...rows].sort().join('|') === 'Imran Ali|Rohan Das'
      },
    },
  },
}
