// Hostinger + Laravel VPS deployment workflow (LIVE GUIDED, copy-only commands).
//
// Source policy (see workflowTypes.ts):
//  - Dashboard labels come only from Hostinger pages that were read in full on CHECKED.
//  - Nginx / PHP-FPM / Certbot / Laravel steps come from Laravel and Certbot official docs (read in full).
//  - Steps with no fetched source are marked generic-linux and listed in `unverified`.
//  - No prices, no plan names and no screenshots are included. All example values (example.com, 203.0.113.10, passwords)
//    are placeholders from reserved documentation ranges.
//  - "sample" output is typical output written by hand. It was NOT captured from a real server.
import type { Scene } from '../learning/courseTypes'
import type { SourceRef, WorkflowDef, WorkflowStep, StepCommand } from './workflowTypes'

export const CHECKED = '2026-11-14'

export const SRC = {
  laravelTutorial: { kind: 'hostinger-official', title: 'Hostinger: How to Deploy Laravel Project on a VPS', url: 'https://www.hostinger.com/tutorials/how-to-deploy-laravel', checkedOn: CHECKED, published: '2023-12-14',
    covers: 'OS template route (OS & Panel) and manual Ubuntu 22.04 route. Uses Apache, not Nginx; no MySQL user commands; no SSL steps.' },
  ssh: { kind: 'hostinger-official', title: 'Hostinger: How to connect to your VPS via SSH', url: 'https://www.hostinger.com/support/5723772-how-to-connect-to-your-vps-via-ssh', checkedOn: CHECKED,
    covers: 'VPS Overview details card, Web Console button, root password reset, Reset SSH / firewall reset.' },
  backup: { kind: 'hostinger-official', title: 'Hostinger: How to back up or restore a VPS', url: 'https://www.hostinger.com/support/1583232-how-to-back-up-or-restore-a-vps', checkedOn: CHECKED,
    covers: 'Backups & Monitoring > Snapshots & Backups, schedule, retention, irreversible restore.' },
  dashboard: { kind: 'hostinger-official', title: 'Hostinger: How to use the VPS dashboard', url: 'https://www.hostinger.com/support/5726606-how-to-use-vps-dashboard-in-hostinger/', checkedOn: CHECKED,
    covers: 'Sidebar sections: Overview, Settings, OS & Panel, Backups & Monitoring, Security, DNS Manager.' },
  dns: { kind: 'hostinger-official', title: 'Hostinger: How to point a domain name to VPS', url: 'https://www.hostinger.com/tutorials/how-to-point-domain-to-vps/', checkedOn: CHECKED, published: '2018-05-22',
    covers: 'A records / CNAME, Domains > Domain Portfolio > DNS/Nameservers, dig verification. Page is old: menu names may have drifted.' },
  laravelDocs: { kind: 'vendor-official', title: 'Laravel 12.x: Deployment', url: 'https://laravel.com/docs/12.x/deployment', checkedOn: CHECKED,
    covers: 'PHP >= 8.2 and extensions, Nginx config, writable storage and bootstrap/cache, optimize commands, APP_DEBUG=false, /up health route.' },
  certbot: { kind: 'vendor-official', title: 'Certbot: Nginx on Ubuntu (snap)', url: 'https://certbot.eff.org/instructions?ws=nginx&os=snap', checkedOn: CHECKED,
    covers: 'snap install, certbot --nginx, renew --dry-run, automatic renewal timer.' },
  generic: { kind: 'generic-linux', title: 'Standard Linux / Ubuntu / MySQL practice (not Hostinger docs, not fetched)', url: null, checkedOn: null,
    covers: 'Commands that are common practice but were not checked against a fetched source. Run man/--help on your server to confirm.' },
} satisfies Record<string, SourceRef>

const DOM = 'example.com'
const APP = '/var/www/example.com'

const cmd = (c: string, en: string, hi: string, risk: StepCommand['risk'], sample: string, warning?: string): StepCommand =>
  ({ cmd: c, purpose: { en, hi }, risk, sample, warning })

export const NGINX_CONF = String.raw`server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;
    root /var/www/example.com/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;
    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}`

export const ENV_TEMPLATE = `APP_NAME="My Laravel App"
APP_ENV=production
APP_KEY=                  # filled by: php artisan key:generate  (never commit it)
APP_DEBUG=false           # must be false in production
APP_URL=https://example.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laravel_app
DB_USERNAME=laravel_app
DB_PASSWORD=              # type the generated password on the server only

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379`

const WORKER_UNIT = `[Unit]
Description=Laravel queue worker
After=network.target mysql.service redis-server.service

[Service]
User=www-data
Group=www-data
Restart=always
WorkingDirectory=${APP}
ExecStart=/usr/bin/php artisan queue:work --sleep=3 --tries=3 --max-time=3600

[Install]
WantedBy=multi-user.target`

export const STEPS: WorkflowStep[] = [
  {
    n: 1, id: 'prerequisites', title: 'VPS selection and prerequisites', sceneNode: 2,
    why: { en: 'A VPS is a rented virtual server that you administer yourself. Knowing what you need first avoids paying for the wrong thing.', hi: 'VPS ek rent par liya hua virtual server hai jise aap khud manage karte ho. Pehle zarurat samajhna galat plan lene se bachata hai.' },
    what: { en: 'Decide: Linux VPS (Ubuntu), a domain name, a Git repository with your Laravel code, and an SSH client. Hostinger offers an OS template with Laravel (CloudPanel route) and a manual route; this workflow teaches the manual route so you understand each part.', hi: 'Tay karo: Linux VPS (Ubuntu), domain name, Laravel code ka Git repository aur SSH client. Hostinger ka Laravel OS template bhi hai; ye workflow manual route sikhata hai taaki har hissa samjho.' },
    commands: [], configs: [],
    expected: 'You have: a VPS plan you chose in your own account, a domain, a Git repo URL, and a terminal with ssh available.',
    errors: [{ problem: 'Unsure which plan or OS to choose', fix: 'Pick the plan on Hostinger\'s own VPS page and read its current specs there. This app deliberately shows no prices or plan specs because they change. Choose an Ubuntu LTS OS; Hostinger\'s tutorial uses Ubuntu 22.04.' }],
    warnings: ['A VPS is a paid, recurring service. Check the price, billing period and renewal terms on Hostinger before you buy. DEVMASTER AI never purchases anything for you.', 'Laravel 12 needs PHP 8.2 or newer (Laravel docs).'],
    checklist: ['I understand a VPS is a paid recurring service', 'I have a domain name (or will buy one)', 'My Laravel code is in a Git repository', 'I can open a terminal with an SSH client'],
    sources: [SRC.laravelTutorial, SRC.laravelDocs],
    unverified: ['Current plan names, specs, prices and purchase flow were not read; follow Hostinger\'s own pages.'],
  },
  {
    n: 2, id: 'provisioning', title: 'VPS provisioning and access', sceneNode: 2,
    why: { en: 'Before connecting you need the server\'s IP address, its SSH username and a root password you set yourself. Hostinger never displays an existing password.', hi: 'Connect karne se pehle server ka IP, SSH username aur root password chahiye. Hostinger purana password kabhi dikhata nahi, aap naya set karte ho.' },
    what: { en: 'Open the VPS Overview, read the details card for the IPv4 address and SSH username, and set a root password with Reset password / Change if you do not have one. Check the operating system under OS & Panel.', hi: 'VPS Overview kholo, details card se IPv4 address aur SSH username dekho. Password nahi hai to Reset password / Change se set karo. OS \'OS & Panel\' mein dekho.' },
    dashboard: { trail: ['VPS', 'Manage', 'Overview', 'VPS details card'], highlight: 'Overview', verified: true,
      caveat: 'A 2018 Hostinger page calls this the "VPS information" tab; newer pages say Overview > details card. Labels may differ in your hPanel.' },
    commands: [], configs: [],
    expected: 'You can see: status running, IPv4 address, SSH username, and an operating system under OS & Panel > Operating system.',
    errors: [{ problem: 'Cannot find the root password', fix: 'It cannot be displayed for security reasons. Use Change below Root password, or Reset password on the Overview page.' }],
    warnings: ['Changing or reinstalling the operating system permanently erases all VPS data and any existing snapshot.', 'Never paste your root password into DEVMASTER AI, chat tools or Git.'],
    checklist: ['I know my VPS IPv4 address', 'I know my SSH username', 'I set a strong root password and stored it in a password manager', 'The VPS status is running'],
    sources: [SRC.ssh, SRC.dashboard, SRC.laravelTutorial],
    unverified: ['The first-time setup wizard after purchase was not read.'],
  },
  {
    n: 3, id: 'ssh-concepts', title: 'SSH connection', sceneNode: 2,
    why: { en: 'SSH is an encrypted way to type commands on a remote computer. Everything after this step happens inside that session.', hi: 'SSH remote computer par encrypted tarike se commands chalane ka tarika hai. Iske baad ka sab kaam isi session mein hota hai.' },
    what: { en: 'Two options: the browser Web Console (button at the top right of the VPS Overview, no setup), or your own terminal using the SSH command that hPanel copies for you.', hi: 'Do options: browser ka Web Console (VPS Overview ke top right mein button) ya apne terminal se hPanel ka copy kiya SSH command.' },
    dashboard: { trail: ['VPS', 'Manage', 'Overview', 'Web Console (top right)'], highlight: 'Overview', verified: true,
      caveat: 'For your own terminal use the copy icon next to "SSH access" on the details card.' },
    commands: [
      cmd('ssh root@203.0.113.10', 'Open an SSH session (replace with your IP, or paste the command hPanel copies).', 'SSH session kholo (apna IP lagao ya hPanel ka copy kiya command paste karo).', 'read-only',
        'The authenticity of host \'203.0.113.10\' can\'t be established.\nAre you sure you want to continue connecting (yes/no)? yes\nroot@vps:~#'),
      cmd('whoami && hostname && lsb_release -a', 'Confirm which machine and OS you are on.', 'Confirm karo ki kaunsi machine aur OS par ho.', 'read-only', 'root\nvps\nDistributor ID: Ubuntu\nRelease: 22.04'),
    ],
    configs: [],
    expected: 'A prompt such as root@your-hostname:~# appears. The first connection asks you to trust the host key; type yes.',
    errors: [
      { problem: 'Connection timed out / refused', fix: 'Check the VPS status is running, then reset the firewall to default rules under Settings, then use Reset SSH under SSH configuration in Settings (Hostinger troubleshooting).' },
      { problem: 'Typing the password shows nothing in the Web Console', fix: 'Expected: the web console shows no characters or dots while you type. Type it and press Enter.' },
      { problem: 'Permission denied', fix: 'Wrong user or password. Reset the root password from the Overview page.' },
    ],
    warnings: ['Check the IP address before typing yes to the host key prompt.', 'Never share a private key file (id_ed25519, .pem). Only public keys (.pub) are ever copied to a server.'],
    checklist: ['I connected through Web Console or my terminal', 'I saw the server prompt', 'I ran whoami and hostname'],
    sources: [SRC.ssh, SRC.generic],
    unverified: ['The article does not show the literal ssh command or port; "ssh user@ip" is standard OpenSSH syntax (default port 22).'],
  },
  {
    n: 4, id: 'updates', title: 'Linux updates and essential packages', sceneNode: 2,
    why: { en: 'Installing pending updates closes known security holes. Git, curl and unzip are needed by later steps.', hi: 'Updates install karne se purane security holes band hote hain. Git, curl aur unzip aage ke steps mein chahiye.' },
    what: { en: 'Run apt update then upgrade, then install the helper packages.', hi: 'apt update phir upgrade chalao, phir helper packages install karo.' },
    commands: [
      cmd('sudo apt update && sudo apt upgrade -y', 'Refresh the package list and install updates.', 'Package list refresh karo aur updates install karo.', 'changes-server', 'Reading package lists... Done\n...\n0 upgraded, 0 newly installed'),
      cmd('sudo apt install -y git curl unzip', 'Install tools used later.', 'Aage ke tools install karo.', 'changes-server', 'git is already the newest version'),
      cmd('[ -f /var/run/reboot-required ] && echo REBOOT NEEDED || echo no reboot needed', 'Check if a kernel update needs a reboot.', 'Dekho reboot ki zarurat hai ya nahi.', 'read-only', 'no reboot needed'),
    ],
    configs: [],
    expected: 'The commands finish without "E:" errors and the prompt returns.',
    errors: [
      { problem: 'Could not get lock /var/lib/dpkg/lock', fix: 'Another update is running. Wait a minute and retry. Do not delete lock files.' },
      { problem: 'Temporary failure resolving archive.ubuntu.com', fix: 'The VPS DNS resolver is failing. Check Settings > DNS resolvers in hPanel, or test with: ping -c 2 1.1.1.1' },
    ],
    warnings: ['A reboot disconnects your SSH session. Reboot only when no deployment is running.'],
    checklist: ['apt update and upgrade completed', 'git, curl, unzip installed', 'I checked whether a reboot is needed'],
    sources: [SRC.laravelTutorial, SRC.generic],
    unverified: ['Hostinger\'s article uses "sudo apt update && sudo apt upgrade"; extra packages are standard practice.'],
  },
  {
    n: 5, id: 'php', title: 'PHP and required extensions', sceneNode: 5,
    why: { en: 'PHP-FPM is the process that actually runs Laravel code for Nginx. Laravel 12 needs PHP 8.2+ plus several extensions.', hi: 'PHP-FPM wo process hai jo Nginx ke liye Laravel code chalata hai. Laravel 12 ko PHP 8.2+ aur kuch extensions chahiye.' },
    what: { en: 'Check which PHP versions your OS offers before installing. This page assumes PHP 8.3 (the Nginx config uses its socket).', hi: 'Install se pehle dekho OS kaunsa PHP version deta hai. Ye page PHP 8.3 maanta hai (Nginx config uski socket use karti hai).' },
    commands: [
      cmd('apt-cache policy php8.3-fpm', 'See whether PHP 8.3 is available from your configured repositories.', 'Dekho PHP 8.3 available hai ya nahi.', 'read-only', 'php8.3-fpm:\n  Candidate: 8.3.x...'),
      cmd('sudo apt install -y php8.3-fpm php8.3-cli php8.3-mysql php8.3-xml php8.3-mbstring php8.3-curl php8.3-zip php8.3-bcmath php8.3-intl', 'Install PHP-FPM, CLI and common Laravel extensions.', 'PHP-FPM, CLI aur common extensions install karo.', 'changes-server', 'Setting up php8.3-fpm ...'),
      cmd('php -v', 'Confirm the CLI version is 8.2 or newer.', 'CLI version 8.2+ hai ya nahi dekho.', 'read-only', 'PHP 8.3.x (cli)'),
      cmd('php -m | grep -Ei "mbstring|xml|curl|pdo_mysql|tokenizer|fileinfo|ctype|openssl"', 'Confirm required extensions are loaded.', 'Zaruri extensions loaded hain ya nahi dekho.', 'read-only', 'ctype\ncurl\nfileinfo\nmbstring\nopenssl\npdo_mysql\ntokenizer\nxml'),
      cmd('sudo systemctl status php8.3-fpm --no-pager', 'Confirm PHP-FPM is running.', 'PHP-FPM chal raha hai ya nahi dekho.', 'read-only', 'Active: active (running)'),
    ],
    configs: [],
    expected: 'php -v prints 8.2 or higher, the extension list includes mbstring, xml, curl and pdo_mysql, and php8.3-fpm is active (running).',
    errors: [
      { problem: 'Unable to locate package php8.3-fpm', fix: 'Your OS repositories do not offer PHP 8.3. Hostinger\'s article just runs "apt install php" without a version, which on Ubuntu 22.04 may give a version older than Laravel 12 requires. Check apt-cache policy; if only an older PHP exists you need an additional PHP package source or a newer Ubuntu, and you must then change the version in the Nginx socket path.' },
      { problem: 'php -v shows 8.1 but Laravel needs 8.2', fix: 'composer install will fail platform checks. Install a newer PHP; do not bypass with --ignore-platform-reqs in production.' },
    ],
    warnings: ['Do not expose phpinfo() pages publicly.'],
    checklist: ['php -v is 8.2 or higher', 'Required extensions are listed', 'php-fpm is active (running)'],
    sources: [SRC.laravelDocs, SRC.laravelTutorial, SRC.generic],
    unverified: ['PHP package availability per Ubuntu release and any extra package source were not verified. Extension package names are Debian/Ubuntu conventions.'],
  },
  {
    n: 6, id: 'composer', title: 'Composer installation', sceneNode: 6,
    why: { en: 'Composer downloads the PHP libraries your Laravel app depends on (the vendor folder).', hi: 'Composer wo PHP libraries download karta hai jin par aapka Laravel app depend karta hai (vendor folder).' },
    what: { en: 'Hostinger\'s tutorial installs it with apt. The official installer from getcomposer.org is another option (not covered by the sources checked here).', hi: 'Hostinger tutorial apt se install karta hai. getcomposer.org ka official installer doosra option hai (yahan check nahi kiya).' },
    commands: [
      cmd('sudo apt install -y composer', 'Install Composer (as in Hostinger\'s tutorial).', 'Composer install karo (Hostinger tutorial jaisa).', 'changes-server', 'Setting up composer ...'),
      cmd('composer --version', 'Confirm it runs.', 'Chalta hai ya nahi dekho.', 'read-only', 'Composer version 2.x.x'),
    ],
    configs: [],
    expected: 'composer --version prints a version number.',
    errors: [{ problem: 'Do not run Composer as root/super user warning', fix: 'Run Composer as a normal deploy user (created in step 16). As root it works but is discouraged.' }],
    warnings: ['The apt package can be older than the latest Composer release.'],
    checklist: ['composer --version works'],
    sources: [SRC.laravelTutorial],
    unverified: ['Composer\'s own installer instructions were not fetched.'],
  },
  {
    n: 7, id: 'mysql', title: 'MySQL / database setup', sceneNode: 7,
    why: { en: 'Laravel stores users, orders, etc. in a database. Give the app its own database and a user with rights only to that database, not root.', hi: 'Laravel users, orders waghera database mein rakhta hai. App ko apna database aur limited user do, root nahi.' },
    what: { en: 'Install MySQL, then create a database and a dedicated user. Generate the password on the server and keep it out of Git.', hi: 'MySQL install karo, phir database aur dedicated user banao. Password server par generate karo, Git mein mat daalo.' },
    commands: [
      cmd('sudo apt install -y mysql-server', 'Install the MySQL server.', 'MySQL server install karo.', 'changes-server', 'Setting up mysql-server ...'),
      cmd('sudo systemctl status mysql --no-pager', 'Confirm MySQL is running.', 'MySQL chal raha hai ya nahi dekho.', 'read-only', 'Active: active (running)'),
      cmd('openssl rand -base64 24', 'Generate a strong password for the database user. Copy it into a password manager.', 'Database user ke liye strong password banao. Password manager mein rakho.', 'read-only', '(a random 32-character string)'),
      cmd('sudo mysql', 'Open the MySQL shell as the local admin.', 'MySQL shell kholo.', 'changes-server', 'mysql>'),
    ],
    configs: [{ title: 'Run inside the MySQL shell', lang: 'sql', code:
`CREATE DATABASE laravel_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'laravel_app'@'localhost' IDENTIFIED BY 'PASTE_GENERATED_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON laravel_app.* TO 'laravel_app'@'localhost';
FLUSH PRIVILEGES;
EXIT;`, note: { en: 'Replace the placeholder with the password you generated. Do not reuse it anywhere else.', hi: 'Placeholder ki jagah generate kiya password lagao. Kahin aur reuse mat karo.' } }],
    expected: 'Each SQL statement answers "Query OK". Test with: mysql -u laravel_app -p laravel_app -e "SELECT 1;"',
    errors: [
      { problem: 'ERROR 1698 Access denied for user root', fix: 'Use sudo mysql (socket authentication) rather than mysql -u root -p.' },
      { problem: 'ERROR 1396 Operation CREATE USER failed', fix: 'The user already exists. Use DROP USER only if you are sure nothing uses it, or ALTER USER to change the password.' },
    ],
    warnings: ['Never open port 3306 to the internet. Laravel connects through 127.0.0.1.', 'Do not use the MySQL root account in .env (Hostinger\'s article notes DB_USERNAME defaults to root and recommends a dedicated user).'],
    checklist: ['MySQL is active (running)', 'Database laravel_app exists', 'Dedicated user can log in', 'Password is stored only in a password manager and the server .env'],
    sources: [SRC.laravelTutorial, SRC.generic],
    unverified: ['Hostinger\'s article gives no MySQL user commands (it links to another tutorial). The SQL above is standard MySQL practice and was not checked against a fetched source.'],
  },
  {
    n: 8, id: 'redis', title: 'Redis and queue prerequisites (optional)', sceneNode: 7,
    why: { en: 'Redis is a fast in-memory store used for cache, sessions and queues. It is optional; Laravel can use the database for these instead.', hi: 'Redis fast in-memory store hai jo cache, sessions aur queues ke kaam aata hai. Optional hai; Laravel database bhi use kar sakta hai.' },
    what: { en: 'Install the Redis server and the PHP Redis extension, and confirm it only listens on localhost.', hi: 'Redis server aur PHP Redis extension install karo, aur confirm karo ki sirf localhost par sun raha hai.' },
    commands: [
      cmd('sudo apt install -y redis-server php8.3-redis', 'Install Redis and the PHP extension.', 'Redis aur PHP extension install karo.', 'changes-server', 'Setting up redis-server ...'),
      cmd('redis-cli ping', 'Check Redis answers.', 'Redis jawab deta hai ya nahi dekho.', 'read-only', 'PONG'),
      cmd('sudo ss -tlnp | grep 6379', 'Check Redis listens only on 127.0.0.1.', 'Dekho Redis sirf 127.0.0.1 par sun raha hai.', 'read-only', 'LISTEN 0 511 127.0.0.1:6379 ...'),
      cmd('sudo systemctl restart php8.3-fpm', 'Reload PHP so it loads the Redis extension.', 'PHP reload karo taaki Redis extension load ho.', 'changes-server', '(no output)'),
    ],
    configs: [],
    expected: 'redis-cli ping returns PONG and port 6379 is bound to 127.0.0.1 only.',
    errors: [{ problem: 'Class "Redis" not found in Laravel', fix: 'php8.3-redis is missing or PHP-FPM was not restarted. Install it and restart php8.3-fpm.' }],
    warnings: ['Never expose port 6379 to the internet; unauthenticated Redis is a common takeover route.'],
    checklist: ['redis-cli ping returns PONG', 'Redis listens on 127.0.0.1 only', 'I decided whether to use Redis or the database driver'],
    sources: [SRC.generic],
    unverified: ['No Hostinger or Laravel page about Redis installation was fetched. Skip this step if you use database drivers.'],
  },
  {
    n: 9, id: 'deploy-code', title: 'Laravel project upload / deployment', sceneNode: 6,
    why: { en: 'The server needs your code. Git is the repeatable way; Hostinger\'s own tutorial also prefers Git over uploading files through the control panel.', hi: 'Server ko aapka code chahiye. Git repeatable tarika hai; Hostinger bhi control panel upload se Git ko behtar batata hai.' },
    what: { en: 'Clone your repository into the web directory, then install PHP dependencies without dev packages.', hi: 'Repository ko web directory mein clone karo, phir dev packages ke bina dependencies install karo.' },
    commands: [
      cmd(`sudo mkdir -p ${APP} && sudo chown $USER:$USER ${APP}`, 'Create the app directory owned by you.', 'App directory banao jiska owner aap ho.', 'changes-server', '(no output)'),
      cmd(`git clone https://github.com/your_username/your-repo.git ${APP}`, 'Fetch your code. For a private repo use a read-only deploy key, never a password in the URL.', 'Code laao. Private repo ke liye read-only deploy key use karo, URL mein password nahi.', 'changes-server', 'Cloning into \'/var/www/example.com\'...'),
      cmd(`cd ${APP} && composer install --no-dev --optimize-autoloader`, 'Install production dependencies.', 'Production dependencies install karo.', 'changes-server', 'Generating optimized autoload files'),
    ],
    configs: [],
    expected: 'A vendor/ folder exists and composer finishes without errors.',
    errors: [
      { problem: 'composer install fails with platform requirement errors', fix: 'Your PHP version or extension is missing (step 5). Hostinger\'s article mentions --ignore-platform-req as a workaround; treat it as a last resort because it hides a real mismatch.' },
      { problem: 'Permission denied (publickey) on git clone', fix: 'Add the server\'s PUBLIC deploy key to the repository. Never upload your private key.' },
      { problem: 'Out of memory during composer install', fix: 'Check free -h. A small VPS may need swap or a larger plan.' },
    ],
    warnings: ['Never commit .env, vendor/ or storage secrets to Git.', 'Use a read-only deploy key or token scoped to this repository.'],
    checklist: ['Code is in /var/www/example.com', 'composer install succeeded', '.env is NOT in Git'],
    sources: [SRC.laravelTutorial, SRC.generic],
    unverified: ['Hostinger uses /var/www/html/<project>; this workflow uses /var/www/example.com (free choice, must match Nginx root).'],
  },
  {
    n: 10, id: 'env', title: 'Environment configuration', sceneNode: 6,
    why: { en: 'The .env file holds per-server settings and secrets: database login, app key, debug mode. It lives only on the server.', hi: '.env mein per-server settings aur secrets hote hain: database login, app key, debug mode. Ye sirf server par rehti hai.' },
    what: { en: 'Copy .env.example, edit it, generate the app key, then run migrations.', hi: '.env.example copy karo, edit karo, app key generate karo, phir migrations chalao.' },
    commands: [
      cmd(`cd ${APP} && cp .env.example .env && nano .env`, 'Create and edit the environment file (Ctrl+X, Y, Enter to save).', '.env banao aur edit karo (save: Ctrl+X, Y, Enter).', 'changes-server', '(editor opens)'),
      cmd('php artisan key:generate', 'Create the application encryption key.', 'Application encryption key banao.', 'changes-server', 'Application key set successfully.'),
      cmd('php artisan migrate --force', 'Create database tables. --force is required in production.', 'Database tables banao. Production mein --force chahiye.', 'changes-server', 'INFO  Running migrations.', 'Migrations change your database. Run on a new, empty database first, and back up before migrating a database that holds real data.'),
      cmd('php artisan optimize', 'Cache config, routes, events and views (Laravel docs).', 'Config, routes, events, views cache karo.', 'changes-server', 'INFO  Caching framework bootstrap, configuration, and metadata.'),
    ],
    configs: [{ title: '.env (production values)', lang: 'bash', code: ENV_TEMPLATE, note: { en: 'After php artisan optimize, .env is no longer read at runtime; run optimize again after any .env change.', hi: 'optimize ke baad .env runtime par nahi padhi jaati; .env badalne ke baad phir optimize chalao.' } }],
    expected: 'key:generate prints "Application key set successfully." and migrate lists each migration as DONE.',
    errors: [
      { problem: 'SQLSTATE[HY000] [1045] Access denied', fix: 'DB_USERNAME / DB_PASSWORD do not match the MySQL user from step 7. Fix .env then run php artisan optimize:clear.' },
      { problem: 'No application encryption key has been specified', fix: 'Run php artisan key:generate, then php artisan optimize.' },
      { problem: 'Changes to .env are ignored', fix: 'Config is cached. Run php artisan optimize:clear then optimize.' },
    ],
    warnings: ['APP_DEBUG must be false in production; true can expose sensitive values to visitors (Laravel docs).', 'Never paste your real .env into chat, tickets or Git.'],
    checklist: ['.env exists only on the server', 'APP_ENV=production and APP_DEBUG=false', 'APP_KEY generated', 'Migrations ran successfully'],
    sources: [SRC.laravelTutorial, SRC.laravelDocs],
  },
  {
    n: 11, id: 'permissions', title: 'Permissions and storage', sceneNode: 6,
    why: { en: 'Laravel writes logs, cache and uploads. The web server user must be able to write to storage and bootstrap/cache, and nothing else should be writable.', hi: 'Laravel logs, cache aur uploads likhta hai. Web server user ko storage aur bootstrap/cache mein likhne ki permission chahiye, baaki kuch writable nahi.' },
    what: { en: 'Give the www-data group write access to those two directories, then create the public storage link.', hi: 'In do directories par www-data group ko write access do, phir public storage link banao.' },
    commands: [
      cmd(`cd ${APP} && sudo chgrp -R www-data storage bootstrap/cache && sudo chmod -R ug+rwX storage bootstrap/cache`, 'Allow the web server group to write to the two directories.', 'Web server group ko do directories mein write access do.', 'changes-server', '(no output)'),
      cmd('php artisan storage:link', 'Expose public uploads through public/storage.', 'Public uploads ko public/storage se expose karo.', 'changes-server', 'INFO  The [public/storage] link has been connected.'),
      cmd('ls -ld storage bootstrap/cache', 'Verify ownership and mode.', 'Ownership aur mode verify karo.', 'read-only', 'drwxrwxr-x ... deploy www-data ... storage'),
    ],
    configs: [],
    expected: 'storage and bootstrap/cache show group www-data with group write permission.',
    errors: [{ problem: 'The stream or file storage/logs/laravel.log could not be opened', fix: 'Permissions are wrong. Re-run the chgrp and chmod commands. Avoid chmod 777.' }],
    warnings: ['Do not use chmod -R 777. Hostinger\'s article uses chown www-data plus chmod 755 on storage; the group method above keeps your deploy user able to write too.'],
    checklist: ['storage and bootstrap/cache are group-writable by www-data', 'storage:link created', 'No directory is world-writable'],
    sources: [SRC.laravelDocs, SRC.laravelTutorial],
  },
  {
    n: 12, id: 'nginx', title: 'Nginx configuration', sceneNode: 4,
    why: { en: 'Nginx is the web server: it receives HTTP requests, serves static files and passes PHP requests to PHP-FPM. All requests must go to public/index.php.', hi: 'Nginx web server hai: HTTP requests leta hai, static files deta hai aur PHP requests PHP-FPM ko bhejta hai. Sab requests public/index.php par jaani chahiye.' },
    what: { en: 'Install Nginx, create a site file from the Laravel docs template, enable it, test it, reload. Hostinger\'s own tutorial uses Apache; this is the Nginx equivalent.', hi: 'Nginx install karo, Laravel docs ke template se site file banao, enable karo, test karo, reload karo. Hostinger ka tutorial Apache use karta hai; ye uska Nginx version hai.' },
    commands: [
      cmd('sudo apt install -y nginx', 'Install Nginx.', 'Nginx install karo.', 'changes-server', 'Setting up nginx ...'),
      cmd('sudo ss -tlnp | grep ":80 "', 'Check what already listens on port 80 (Apache would conflict).', 'Dekho port 80 par pehle se kya hai (Apache conflict karega).', 'read-only', 'LISTEN ... nginx'),
      cmd(`sudo nano /etc/nginx/sites-available/${DOM}`, 'Create the site file and paste the configuration below.', 'Site file banao aur neeche ka config paste karo.', 'changes-server', '(editor opens)'),
      cmd(`sudo ln -s /etc/nginx/sites-available/${DOM} /etc/nginx/sites-enabled/${DOM}`, 'Enable the site.', 'Site enable karo.', 'changes-server', '(no output)'),
      cmd('sudo rm /etc/nginx/sites-enabled/default', 'Disable the default welcome site (removes only the symlink).', 'Default welcome site disable karo (sirf symlink hatata hai).', 'changes-server', '(no output)'),
      cmd('sudo nginx -t', 'Test the configuration before applying it.', 'Apply karne se pehle config test karo.', 'read-only', 'nginx: configuration file ... test is successful'),
      cmd('sudo systemctl reload nginx', 'Apply the configuration without dropping connections.', 'Config apply karo bina connections todhe.', 'changes-server', '(no output)'),
    ],
    configs: [{ title: `/etc/nginx/sites-available/${DOM}`, lang: 'nginx', code: NGINX_CONF, note: { en: 'Based on the Laravel 12 deployment docs. Changed: server_name, root and the PHP-FPM socket (php8.3). Never point root at the project folder itself; only at public/.', hi: 'Laravel 12 deployment docs par based. Badla: server_name, root aur PHP-FPM socket (php8.3). root kabhi project folder par mat rakho, sirf public/ par.' } }],
    expected: 'nginx -t says "syntax is ok" and "test is successful". Browsing to http://YOUR_IP/ shows your Laravel app (or a Laravel error page), not the Nginx welcome page.',
    errors: [
      { problem: '502 Bad Gateway', fix: 'Nginx cannot reach PHP-FPM. The fastcgi_pass socket path must match your PHP version (ls /var/run/php/) and php8.3-fpm must be running.' },
      { problem: '403 Forbidden or 404 on every route', fix: 'root must end in /public and the folder must be readable by www-data. try_files must fall back to /index.php.' },
      { problem: 'bind() to 0.0.0.0:80 failed (address already in use)', fix: 'Apache or another service uses port 80. Stop and disable it, or remove it if unused.' },
    ],
    warnings: ['Always run sudo nginx -t before reload.', 'Never serve the project root; it would expose .env.'],
    checklist: ['nginx -t succeeds', 'Site enabled and default site disabled', 'root points to .../public', 'http://YOUR_IP/ shows the app'],
    sources: [SRC.laravelDocs, SRC.laravelTutorial],
    unverified: ['Hostinger documents Apache for this route; the Nginx route follows Laravel\'s docs, not Hostinger\'s.'],
  },
  {
    n: 13, id: 'dns', title: 'Domain and DNS configuration', sceneNode: 1,
    why: { en: 'DNS turns example.com into your VPS IP so browsers can find the server.', hi: 'DNS example.com ko aapke VPS IP mein badalta hai taaki browser server dhoondh sake.' },
    what: { en: 'Domain bought at Hostinger: edit its DNS records so the root and www point to your VPS IP. Domain bought elsewhere: change the A record at the DNS provider that hosts the zone.', hi: 'Domain Hostinger se liya: DNS records mein root aur www ko VPS IP par point karo. Domain kahin aur se liya: jahan zone hai wahan A record badlo.' },
    dashboard: { trail: ['Domains', 'Domain Portfolio', 'Manage', 'DNS/Nameservers', 'DNS records', 'Manage DNS records'], highlight: 'DNS Manager', verified: true,
      caveat: 'Source page is from 2018; labels may have changed. The VPS sidebar also has a "DNS Manager" item that manages records for domains in your Hostinger account.' },
    commands: [
      cmd(`dig A +short ${DOM}`, 'Check which IP the domain currently resolves to (run on your own computer or the VPS).', 'Dekho domain abhi kaunse IP par resolve ho raha hai.', 'read-only', '203.0.113.10'),
      cmd(`dig NS +short ${DOM}`, 'Check which nameservers answer for the domain.', 'Dekho kaunse nameservers jawab dete hain.', 'read-only', 'ns1.example-dns.net.'),
    ],
    configs: [{ title: 'DNS records to create', lang: 'text', code:
`Type   Name   Value (address)    TTL
A      @      203.0.113.10       default (Hostinger example: 14400)
CNAME  www    example.com        default (or a second A record for www)`, note: { en: 'Use your real VPS IP. Remove conflicting A/AAAA/CNAME records for the same names first.', hi: 'Apna asli VPS IP lagao. Pehle same names ke conflicting A/AAAA/CNAME records hatao.' } }],
    expected: 'dig A +short example.com returns your VPS IP. Propagation "may take up to 24 hours" (Hostinger).',
    errors: [
      { problem: 'dig still shows the old IP', fix: 'Wait for propagation or flush your local DNS cache. Check you edited the zone that is actually authoritative (dig NS).' },
      { problem: 'Domain has an AAAA record pointing elsewhere', fix: 'Remove or correct the AAAA record; browsers prefer IPv6 when it exists.' },
    ],
    warnings: ['Changing nameservers or records on a live domain can take a working site offline. Only change records for the domain you are deploying.'],
    checklist: ['A record for the root points to the VPS IP', 'www is a CNAME or A record', 'dig A +short returns the VPS IP'],
    sources: [SRC.dns, SRC.dashboard],
    unverified: ['Use the A-record method only if the VPS IP is static. Menu labels for domains bought elsewhere differ per registrar.'],
  },
  {
    n: 14, id: 'ssl', title: 'SSL installation', sceneNode: 4,
    why: { en: 'SSL/TLS encrypts traffic (the padlock, https://). Certbot gets a free certificate from Let\'s Encrypt and edits Nginx for you. It only works after DNS points at your server.', hi: 'SSL/TLS traffic ko encrypt karta hai (padlock, https://). Certbot Let\'s Encrypt se free certificate leta hai aur Nginx edit kar deta hai. DNS server par point hone ke baad hi chalta hai.' },
    what: { en: 'Install Certbot with snap, run it for Nginx, answer the prompts for your domains, then test renewal.', hi: 'Certbot snap se install karo, Nginx ke liye chalao, domains ke prompts bharo, phir renewal test karo.' },
    commands: [
      cmd('sudo snap install --classic certbot', 'Install Certbot (Certbot\'s recommended method).', 'Certbot install karo.', 'changes-server', 'certbot ... installed'),
      cmd('sudo ln -s /snap/bin/certbot /usr/local/bin/certbot', 'Make the certbot command available.', 'certbot command available karo.', 'changes-server', '(no output)'),
      cmd('sudo certbot --nginx', 'Get a certificate and let Certbot edit Nginx to serve HTTPS.', 'Certificate lo aur Certbot se Nginx edit karwao.', 'changes-server', 'Successfully deployed certificate for example.com'),
      cmd('sudo certbot renew --dry-run', 'Test automatic renewal without changing anything.', 'Automatic renewal test karo.', 'read-only', 'Congratulations, all simulated renewals succeeded'),
    ],
    configs: [],
    expected: 'https://example.com opens with a valid padlock and http:// redirects to https://. Renewal is automatic (a cron job or systemd timer ships with Certbot).',
    errors: [
      { problem: 'Challenge failed / could not connect', fix: 'DNS does not point to this VPS yet, or port 80 is blocked. Fix step 13 and the firewall (step 16), then retry.' },
      { problem: 'Rate limit reached', fix: 'Let\'s Encrypt limits repeated attempts. Use --dry-run style testing while debugging.' },
    ],
    warnings: ['Certbot edits your Nginx file. Run sudo nginx -t afterwards.', 'Set APP_URL to https in .env and re-run php artisan optimize.'],
    checklist: ['Certificate issued', 'https:// works with a padlock', 'renew --dry-run succeeded'],
    sources: [SRC.certbot],
    unverified: ['Hostinger\'s Laravel article has no SSL section; this step follows Certbot\'s docs.'],
  },
  {
    n: 15, id: 'queue-scheduler', title: 'Queue worker and scheduler', sceneNode: 6,
    why: { en: 'Queues run slow jobs (emails, reports) in the background; the scheduler runs timed tasks. Neither runs by itself: you need a process monitor and a cron entry. Laravel\'s docs say to configure a process monitor that restarts workers.', hi: 'Queues slow jobs (email, reports) background mein chalati hain; scheduler timed tasks chalata hai. Dono apne aap nahi chalte: process monitor aur cron entry chahiye.' },
    what: { en: 'Create a systemd service for queue:work and one cron line for schedule:run. Skip if your app uses neither.', hi: 'queue:work ke liye systemd service aur schedule:run ke liye ek cron line banao. App mein dono nahi hain to skip karo.' },
    commands: [
      cmd('sudo nano /etc/systemd/system/laravel-worker.service', 'Create the worker service file (content below).', 'Worker service file banao (content neeche).', 'changes-server', '(editor opens)'),
      cmd('sudo systemctl daemon-reload && sudo systemctl enable --now laravel-worker', 'Start the worker now and at every boot.', 'Worker abhi aur har boot par start karo.', 'changes-server', 'Created symlink ...'),
      cmd('sudo systemctl status laravel-worker --no-pager', 'Confirm the worker is running.', 'Worker chal raha hai ya nahi dekho.', 'read-only', 'Active: active (running)'),
      cmd('sudo crontab -u www-data -e', 'Open the web user\'s crontab and add the scheduler line.', 'www-data ka crontab kholo aur scheduler line jodo.', 'changes-server', '(editor opens)'),
      cmd('php artisan reload', 'After each deploy, restart long-running processes so they load new code (Laravel docs).', 'Har deploy ke baad long-running processes restart karo.', 'changes-server', 'INFO  Broadcasting reload signal...'),
    ],
    configs: [
      { title: '/etc/systemd/system/laravel-worker.service', lang: 'ini', code: WORKER_UNIT },
      { title: 'crontab line', lang: 'text', code: `* * * * * cd ${APP} && php artisan schedule:run >> /dev/null 2>&1` },
    ],
    expected: 'laravel-worker is active (running); a dispatched job leaves the queue; scheduled tasks run each minute.',
    errors: [
      { problem: 'Worker keeps restarting', fix: 'Read journalctl -u laravel-worker -n 50. Common cause: wrong WorkingDirectory, missing Redis extension, or bad .env.' },
      { problem: 'Jobs never run', fix: 'QUEUE_CONNECTION is still "sync" or points at a driver that is not installed.' },
    ],
    warnings: ['A deploy without restarting the worker leaves old code running.'],
    checklist: ['Worker service active (or skipped on purpose)', 'Cron line added (or skipped on purpose)', 'I know to run php artisan reload after deploys'],
    sources: [SRC.laravelDocs, SRC.generic],
    unverified: ['The systemd unit and cron syntax are standard practice, not from a fetched page. php artisan reload is from the Laravel 12 deployment docs; confirm it exists in your Laravel version.'],
  },
  {
    n: 16, id: 'hardening', title: 'Security hardening', sceneNode: 3,
    why: { en: 'A public server is scanned constantly. Allow only the ports you need, stop working as root, and prefer SSH keys.', hi: 'Public server par scanning chalti rehti hai. Sirf zaruri ports kholo, root se kaam band karo, aur SSH keys use karo.' },
    what: { en: 'Create a deploy user, set up a firewall (hPanel Security > firewall, or UFW on the server), optionally switch to key-based SSH.', hi: 'Deploy user banao, firewall lagao (hPanel Security ya server par UFW), chaho to key-based SSH karo.' },
    dashboard: { trail: ['VPS', 'Manage', 'Security'], highlight: 'Security', verified: true,
      caveat: 'Hostinger documents a managed firewall under Security. Exact rule-form fields were not verified; check them in your hPanel.' },
    commands: [
      cmd('sudo adduser deploy && sudo usermod -aG sudo,www-data deploy', 'Create a non-root user (you will be asked to choose a password).', 'Non-root user banao (password poochega).', 'changes-server', 'Adding user `deploy\' ...'),
      cmd('sudo ufw allow OpenSSH && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp', 'Allow SSH, HTTP and HTTPS BEFORE enabling the firewall.', 'Firewall enable karne se PEHLE SSH, HTTP, HTTPS allow karo.', 'changes-server', 'Rules updated'),
      cmd('sudo ufw enable', 'Turn the firewall on.', 'Firewall on karo.', 'destructive', 'Firewall is active and enabled on system startup', 'If SSH is not allowed first you will lock yourself out. Keep your current session open and test a second login before closing it.'),
      cmd('sudo ufw status verbose', 'Review active rules.', 'Active rules dekho.', 'read-only', 'Status: active\n22/tcp ALLOW IN Anywhere\n80/tcp ...\n443/tcp ...'),
      cmd('ssh-copy-id deploy@203.0.113.10', 'Run on YOUR computer: copy your PUBLIC key to the server.', 'Apne computer par chalao: PUBLIC key server par copy karo.', 'changes-server', 'Number of key(s) added: 1'),
      cmd('sudo sshd -T | grep -Ei "passwordauthentication|permitrootlogin"', 'Check current SSH login settings.', 'Abhi ke SSH login settings dekho.', 'read-only', 'permitrootlogin yes\npasswordauthentication yes'),
    ],
    configs: [{ title: 'Optional: /etc/ssh/sshd_config (only after key login works)', lang: 'text', code:
`PasswordAuthentication no
PermitRootLogin no`, note: { en: 'After editing run sudo sshd -t, then sudo systemctl reload ssh, and test a NEW session before closing the old one.', hi: 'Edit ke baad sudo sshd -t, phir sudo systemctl reload ssh chalao, aur purana session band karne se pehle NAYA session test karo.' } }],
    expected: 'ufw status shows only 22, 80 and 443 allowed; you can log in as deploy with your key.',
    errors: [
      { problem: 'Locked out after enabling the firewall or disabling passwords', fix: 'Use the hPanel Web Console. Then reset the firewall to default rules and use Reset SSH under Settings (Hostinger troubleshooting).' },
      { problem: 'Hostinger firewall and UFW both active', fix: 'Both filter traffic; make sure ports 22/80/443 are allowed in each.' },
    ],
    warnings: ['Never disable password login until key login is confirmed in a second session.', 'Never copy a private key to a server.'],
    checklist: ['Non-root deploy user exists', 'Firewall allows only 22, 80, 443', 'I tested a second SSH session', 'Database (3306) and Redis (6379) are not exposed'],
    sources: [SRC.dashboard, SRC.ssh, SRC.generic],
    unverified: ['UFW and sshd_config commands are standard practice, not from fetched pages. hPanel firewall rule screens were not read.'],
  },
  {
    n: 17, id: 'backups', title: 'Backups and recovery', sceneNode: 2,
    why: { en: 'Backups only help if you know how to restore them. Hostinger takes weekly backups by default, but restoring overwrites everything and cannot be undone.', hi: 'Backup tabhi kaam ka hai jab restore aata ho. Hostinger by default weekly backup leta hai, par restore sab overwrite kar deta hai aur undo nahi hota.' },
    what: { en: 'Know the hPanel backup screen, take a snapshot before risky changes, and also keep your own database dumps.', hi: 'hPanel backup screen samjho, risky changes se pehle snapshot lo, aur apne database dumps bhi rakho.' },
    dashboard: { trail: ['VPS', 'Manage', 'Backups & Monitoring', 'Snapshots & Backups'], highlight: 'Backups & Monitoring', verified: true,
      caveat: 'Create Snapshot, Manage Schedule and Restore buttons are named on the page. Daily backups need an extra purchase per Hostinger; check the cost yourself.' },
    commands: [
      cmd('mkdir -p ~/backups', 'Create a folder for dumps.', 'Dumps ke liye folder banao.', 'changes-server', '(no output)'),
      cmd('mysqldump --single-transaction -u laravel_app -p laravel_app > ~/backups/laravel_app-$(date +%F).sql', 'Dump the database (asks for the password).', 'Database dump lo (password poochega).', 'changes-server', '(no output; creates a .sql file)'),
      cmd('ls -lh ~/backups', 'Confirm the dump is not empty.', 'Dekho dump khali to nahi.', 'read-only', '-rw-r--r-- 1 deploy deploy 84K ... laravel_app-2026-11-14.sql'),
      cmd('mysql -u laravel_app -p laravel_app < ~/backups/laravel_app-2026-11-14.sql', 'RESTORE a dump into the database.', 'Dump ko database mein RESTORE karo.', 'destructive', '(no output)', 'This overwrites tables with the dump contents. Practise on a copy database, not production.'),
    ],
    configs: [],
    expected: 'A non-empty .sql file exists. In hPanel, Create Snapshot adds a snapshot and Latest actions shows progress.',
    errors: [{ problem: 'VPS locked during backup/restore', fix: 'Expected. The VPS cannot be managed until it finishes (about 10 minutes to a few hours depending on size).' }],
    warnings: ['Restoring a snapshot or backup completely overwrites all current content and cannot be stopped, cancelled or reverted (Hostinger).', 'Only one snapshot is kept at a time, snapshots auto-delete after 1 day, and reinstalling/changing the OS deletes them (Hostinger).', 'Downloading backups to your computer is not supported in hPanel; use SFTP for files you need.'],
    checklist: ['I know where Snapshots & Backups is', 'I took a database dump and checked its size', 'I understand a restore is irreversible', 'I stored dumps off the server too'],
    sources: [SRC.backup, SRC.dashboard, SRC.generic],
    unverified: ['mysqldump commands are standard MySQL practice, not from Hostinger docs. Retention numbers are as stated on the page on the check date and can change.'],
  },
  {
    n: 18, id: 'verify', title: 'Deployment verification', sceneNode: 6,
    why: { en: 'Never assume success. Check each layer from the outside in.', hi: 'Success maan mat lo. Har layer bahar se andar tak check karo.' },
    what: { en: 'Verify DNS, HTTPS, the Laravel health route, and the services.', hi: 'DNS, HTTPS, Laravel health route aur services verify karo.' },
    commands: [
      cmd(`dig A +short ${DOM}`, 'DNS points to the VPS.', 'DNS VPS par point kar raha hai.', 'read-only', '203.0.113.10'),
      cmd(`curl -I https://${DOM}`, 'HTTPS answers with a status line.', 'HTTPS status line deta hai.', 'read-only', 'HTTP/2 200'),
      cmd(`curl -s -o /dev/null -w "%{http_code}\\n" https://${DOM}/up`, 'Laravel\'s built-in health route returns 200 when the app booted.', 'Laravel ka health route 200 deta hai agar app boot hua.', 'read-only', '200'),
      cmd('sudo systemctl is-active nginx php8.3-fpm mysql redis-server', 'All services report active.', 'Saari services active hain.', 'read-only', 'active\nactive\nactive\nactive'),
      cmd('sudo nginx -t', 'Nginx config is valid.', 'Nginx config valid hai.', 'read-only', 'test is successful'),
    ],
    configs: [],
    expected: 'DNS returns your IP, https returns 200, /up returns 200, and every service prints active.',
    errors: [
      { problem: '500 Internal Server Error', fix: 'Read storage/logs/laravel.log and /var/log/nginx/error.log. Common: wrong .env DB values, missing APP_KEY, storage not writable.' },
      { problem: '/up returns 404', fix: 'Your Laravel version may not register a health route, or routes are cached differently. Check bootstrap/app.php.' },
    ],
    warnings: ['Do not set APP_DEBUG=true to debug a live site; read logs instead.'],
    checklist: ['DNS resolves to the VPS', 'HTTPS valid', 'Health route returns 200', 'All services active', 'Site works in a browser on my phone'],
    sources: [SRC.laravelDocs, SRC.dns],
  },
  {
    n: 19, id: 'monitoring', title: 'Monitoring and troubleshooting', sceneNode: 2,
    why: { en: 'You want to hear about problems before users do. Start with logs and resource usage.', hi: 'Users se pehle aapko problem pata chalni chahiye. Logs aur resource usage se shuru karo.' },
    what: { en: 'Use hPanel Server usage charts for CPU and RAM, and the server logs for errors.', hi: 'CPU aur RAM ke liye hPanel Server usage charts aur errors ke liye server logs use karo.' },
    dashboard: { trail: ['VPS', 'Manage', 'Backups & Monitoring', 'Server usage'], highlight: 'Backups & Monitoring', verified: true },
    commands: [
      cmd('sudo tail -n 50 /var/log/nginx/error.log', 'Recent Nginx errors.', 'Haali Nginx errors.', 'read-only', '(log lines)'),
      cmd(`tail -n 50 ${APP}/storage/logs/laravel.log`, 'Recent Laravel errors.', 'Haali Laravel errors.', 'read-only', '[2026-11-14 10:00:00] production.ERROR: ...'),
      cmd('sudo journalctl -u php8.3-fpm -n 50 --no-pager', 'PHP-FPM service log.', 'PHP-FPM service log.', 'read-only', '(log lines)'),
      cmd('df -h / && free -h', 'Disk and memory use.', 'Disk aur memory use.', 'read-only', 'Filesystem Size Used Avail Use% ...'),
    ],
    configs: [],
    expected: 'You can find the last error for a failing request in one of these logs, and Server usage charts show CPU/RAM history.',
    errors: [
      { problem: 'Disk full (Use% 100)', fix: 'Large laravel.log or old backups. Rotate/delete old logs and dumps you have copied elsewhere.' },
      { problem: 'Site slow, RAM exhausted', fix: 'Check free -h and the Server usage charts; reduce PHP-FPM workers or upgrade the plan.' },
    ],
    warnings: ['Logs can contain personal data. Do not paste them publicly without redacting.'],
    checklist: ['I know where each log lives', 'I looked at Server usage in hPanel', 'I know how to check disk and memory'],
    sources: [SRC.dashboard, SRC.generic],
    unverified: ['External uptime monitoring services were not evaluated.'],
  },
  {
    n: 20, id: 'rollback', title: 'Rollback procedure', sceneNode: 6,
    why: { en: 'A bad release must be undoable quickly. Code rollback via Git is fast; a snapshot restore is the heavy last resort.', hi: 'Kharab release jaldi undo hona chahiye. Git se code rollback fast hai; snapshot restore aakhri bhaari option hai.' },
    what: { en: 'Put the site in maintenance mode, check out the previous known-good tag, reinstall dependencies, restart workers, bring the site back.', hi: 'Site ko maintenance mode mein daalo, pichla theek tag checkout karo, dependencies reinstall karo, workers restart karo, site wapas lao.' },
    commands: [
      cmd(`cd ${APP} && git log --oneline -5 && git tag --sort=-creatordate | head -5`, 'Find the previous known-good commit or tag.', 'Pichla theek commit/tag dhoondho.', 'read-only', 'a1b2c3d Fix invoice total\n...'),
      cmd('php artisan down', 'Show a maintenance page while you roll back.', 'Rollback ke dauran maintenance page dikhao.', 'changes-server', 'INFO  Application is now in maintenance mode.'),
      cmd('git checkout PREVIOUS_TAG_OR_COMMIT', 'Switch code to the previous version (replace the placeholder).', 'Code pichle version par lao (placeholder badlo).', 'changes-server', 'HEAD is now at a1b2c3d ...'),
      cmd('composer install --no-dev --optimize-autoloader && php artisan optimize && php artisan reload', 'Match dependencies, rebuild caches, restart workers.', 'Dependencies match karo, caches rebuild karo, workers restart karo.', 'changes-server', 'INFO  Caching ...'),
      cmd('php artisan up', 'Bring the site back.', 'Site wapas lao.', 'changes-server', 'INFO  Application is now live.'),
      cmd('php artisan migrate:rollback --step=1', 'Undo the last migration batch step ONLY if the bad release added one.', 'Sirf tab aakhri migration undo karo jab bad release ne jodi ho.', 'destructive', 'INFO  Rolling back migrations.', 'Rolling back a migration can delete columns and data. Take a database dump first (step 17).'),
    ],
    configs: [],
    expected: 'The site returns to the previous behaviour, /up returns 200, and the worker runs the old code.',
    errors: [
      { problem: 'Old code but new database schema', fix: 'Rollback the migration only if safe, or restore the pre-deploy database dump. Design migrations to be backward compatible.' },
      { problem: 'Site stuck in maintenance mode', fix: 'Run php artisan up.' },
    ],
    warnings: ['A Hostinger snapshot/backup restore overwrites the whole VPS and cannot be reverted. Use it only as a last resort.', 'Tag every release so you can find the previous good version.'],
    checklist: ['I tag each release', 'I can find the previous good version', 'I know down / up and reload', 'I took a database dump before risky migrations'],
    sources: [SRC.laravelDocs, SRC.backup, SRC.generic],
    unverified: ['The rollback sequence is standard Git/Laravel practice; php artisan down/up are standard Laravel commands not re-read this session.'],
  },
]

export const SCENE: Scene = {
  id: 'hostinger-laravel', title: 'Request to a Laravel VPS', mode: 'roundtrip',
  caption: 'Request goes in, response comes back along the same path.',
  nodes: [
    { id: 'user', title: 'User', color: '#f59e0b', purpose: 'Someone types example.com in a browser.', working: 'Browser URL se domain nikalta hai aur pehle IP address maangta hai.', code: 'https://example.com/', lang: 'text',
      fails: 'No internet or wrong URL: the request never starts.' },
    { id: 'dns', title: 'DNS', color: '#a78bfa', purpose: 'Turns example.com into your VPS IP.', working: 'Aapke A record (@ aur www) ke hisab se DNS VPS ka IP deta hai. TTL tak cache hota hai.', code: 'dig A +short example.com\n# 203.0.113.10', lang: 'bash',
      fails: 'Record missing or old: "server not found" or the browser reaches the wrong server.' },
    { id: 'vps', title: 'VPS', color: '#38bdf8', purpose: 'The rented virtual server running Ubuntu.', working: 'Packet VPS ke public IP par aata hai. Server ke andar Linux services (SSH, Nginx, PHP-FPM, MySQL) chalti hain.', code: 'ssh deploy@203.0.113.10', lang: 'bash',
      fails: 'VPS stopped or locked during a backup/restore: no response at all.' },
    { id: 'firewall', title: 'Firewall', color: '#f87171', purpose: 'Allows only ports 22, 80 and 443.', working: 'Rules check karta hai: allowed port ho to aage jaane deta hai, warna drop. hPanel firewall aur UFW dono ho sakte hain.', code: 'sudo ufw allow 80/tcp\nsudo ufw allow 443/tcp', lang: 'bash',
      fails: 'Port 80/443 blocked: browser times out. Port 22 blocked: you cannot SSH in.' },
    { id: 'nginx', title: 'Nginx', color: '#22c55e', purpose: 'Web server: ends HTTPS, serves static files, hands PHP to PHP-FPM.', working: 'TLS certificate se HTTPS khol kar request padhta hai; try_files se public/index.php par bhejta hai.', code: 'location / {\n  try_files $uri $uri/ /index.php?$query_string;\n}', lang: 'nginx',
      fails: 'Config error or stopped: connection refused. Wrong root: 403/404.' },
    { id: 'phpfpm', title: 'PHP-FPM', color: '#818cf8', purpose: 'Runs PHP code on behalf of Nginx.', working: 'Nginx unix socket se request deta hai; PHP-FPM worker Laravel ka index.php chalata hai.', code: 'fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;', lang: 'nginx',
      fails: 'PHP-FPM down or socket path wrong: 502 Bad Gateway.' },
    { id: 'laravel', title: 'Laravel', color: '#fb7185', purpose: 'Your application: routes, validation, business logic.', working: 'Route match, middleware, controller. Zarurat par database aur Redis se data leta hai, phir response banata hai.', code: "Route::get('/', fn () => view('welcome'));", lang: 'php',
      fails: 'Bug, bad .env or unwritable storage: 500 error (details only in logs when APP_DEBUG=false).' },
    { id: 'data', title: 'MySQL / Redis', color: '#facc15', purpose: 'MySQL stores data permanently; Redis holds cache, sessions and queues.', working: 'Laravel 127.0.0.1 par connect karta hai. Ye ports internet par band rehne chahiye.', code: 'DB_HOST=127.0.0.1\nREDIS_HOST=127.0.0.1', lang: 'bash',
      fails: 'MySQL down or wrong password: 500 error on pages that need data. Redis down: sessions/queues fail.' },
  ],
}

export const HOSTINGER_LARAVEL: WorkflowDef = {
  meta: {
    id: 'laravel-vps', title: 'Deploy Laravel on a Hostinger VPS', provider: 'hostinger', lastChecked: CHECKED, status: 'review-needed',
    product: 'Hostinger VPS (hPanel), Ubuntu 22.04-based tutorial, Laravel 12, Nginx + PHP-FPM + MySQL',
    statusReason: [
      'No real Hostinger screenshots are included. Dashboard steps use labelled illustrations built from verified menu names.',
      'Hostinger\'s own Laravel tutorial (2023-12-14) uses Apache; the Nginx steps follow Laravel\'s docs instead.',
      'The domain tutorial is dated 2018-05-22 and its menu names may have changed.',
      'Several steps use standard Linux practice with no fetched source (marked per step).',
      'No command in this workflow has been executed on a real Hostinger VPS by DEVMASTER AI.',
    ],
    screenshots: 'none-captured', mode: 'LIVE GUIDED',
  },
  steps: STEPS, scene: SCENE,
}
