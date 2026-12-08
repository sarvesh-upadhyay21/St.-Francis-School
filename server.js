'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Readable } = require('node:stream');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const ROOT = __dirname;
const AUTH_FILE = path.join(ROOT, 'admin-auth.json');
const DEFAULT_DATA_FILE = path.join(ROOT, 'site-defaults.json');
const EDITED_DATA_FILE = path.join(ROOT, 'site-content.json');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const sessions = new Map();
const failedLogins = new Map();
let blobClientPromise;
const MAX_JSON = 2 * 1024 * 1024;
const MAX_IMAGE = 3 * 1024 * 1024;
const MIME = { '.html':'text/html; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.gif':'image/gif', '.ico':'image/x-icon', '.svg':'image/svg+xml', '.woff2':'font/woff2' };
const PAGE_FILES = { '/':'index.html', '/about':'about.html', '/classes':'classes.html', '/gallery':'gallery.html', '/contact':'contact.html' };
const OPTIMIZED_IMAGES = {
  '/assets/img/carousel-2.jpg':'/assets/site/hero.jpg',
  '/assets/img/about-1.jpg':'/assets/site/welcome.jpg',
  '/assets/img/call-to-action.jpg':'/assets/site/callout.jpg',
  '/assets/img/Sanu_Sir.jpg':'/assets/site/founder.jpg',
  '/assets/img/classes-1.jpg':'/assets/site/class-1.jpg',
  '/assets/img/classes-2.jpg':'/assets/site/class-2.jpg',
  '/assets/img/classes-3.jpg':'/assets/site/class-3.jpg',
  '/assets/img/classes-4.jpg':'/assets/site/class-4.jpg',
  '/assets/img/classes-5.jpg':'/assets/site/class-5.jpg',
  '/assets/img/classes-6.jpg':'/assets/site/class-6.jpg',
  '/assets/img/team-1.jpg':'/assets/site/team-1.jpg',
  '/assets/img/team-2.jpg':'/assets/site/team-2.jpg',
  '/assets/img/team-3.jpg':'/assets/site/team-3.jpg',
  '/assets/gallery/1.jpg':'/assets/site/gallery-1.jpg',
  '/assets/gallery/3.jpg':'/assets/site/gallery-2.jpg',
  '/assets/gallery/4.jpg':'/assets/site/gallery-3.jpg',
  '/assets/gallery/5.jpg':'/assets/site/gallery-4.jpg',
  '/assets/gallery/6.jpg':'/assets/site/gallery-5.jpg',
  '/assets/gallery/N1.jpg':'/assets/site/gallery-6.jpg',
  '/assets/gallery/N2.jpg':'/assets/site/gallery-7.jpg',
  '/assets/gallery/N3.jpg':'/assets/site/gallery-8.jpg'
};

async function blobClient() {
  if (!blobClientPromise) blobClientPromise = import('@vercel/blob');
  return blobClientPromise;
}
async function readStoredJson(localFile, blobPath, fallback) {
  if (process.env.VERCEL) {
    try {
      const { get } = await blobClient();
      const blob = await get(blobPath, { access: 'private' });
      if (!blob) return fallback;
      return JSON.parse(await new Response(blob.stream).text());
    } catch (error) {
      console.error(`Unable to read ${blobPath}:`, error);
      return fallback;
    }
  }
  try { return JSON.parse(await fs.promises.readFile(localFile, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
}
async function writeStoredJson(localFile, blobPath, value) {
  const data = JSON.stringify(value, null, 2) + '\n';
  if (process.env.VERCEL) {
    try {
      const { put } = await blobClient();
      await put(blobPath, data, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
      return;
    } catch (error) {
      console.error(`Unable to write ${blobPath}:`, error);
      throw Object.assign(new Error('Admin storage is not connected. Configure Vercel Blob and try again.'), { status:503 });
    }
  }
  await fs.promises.writeFile(localFile, data, 'utf8');
}
async function createAdminAuth(localFile, blobPath, value) {
  if (process.env.VERCEL) {
    try {
      const { put } = await blobClient();
      await put(blobPath, JSON.stringify(value), { access: 'private', addRandomSuffix: false, contentType: 'application/json' });
      return;
    } catch (error) {
      console.error(`Unable to create ${blobPath}:`, error);
      throw Object.assign(new Error('Admin storage is not connected. Configure Vercel Blob and try again.'), { status:503 });
    }
  }
  await fs.promises.writeFile(localFile, JSON.stringify(value), { flag: 'wx', mode: 0o600 });
}
async function getAdminAuth() {
  return readStoredJson(AUTH_FILE, 'private/admin-auth.json', null);
}

function send(res, status, body, type='application/json; charset=utf-8', headers={}) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin', 'X-Frame-Options':'DENY', 'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'", ...headers });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim()).filter(Boolean).map(s => { const i=s.indexOf('='); return [s.slice(0,i), decodeURIComponent(s.slice(i+1))]; }));
}
async function authenticated(req) {
  const auth = await getAdminAuth();
  const token = cookies(req).school_admin;
  if (!auth || !token) return false;
  const [username, expiry, signature] = token.split('.');
  if (!username || username !== auth.username || !/^\d+$/.test(expiry || '') || Number(expiry) < Date.now()) return false;
  const expected = crypto.createHmac('sha256', auth.hash).update(`${username}.${expiry}`).digest();
  let actual; try { actual = Buffer.from(signature, 'hex'); } catch { return false; }
  return actual.length === expected.length && crypto.timingSafeEqual(expected, actual);
}
async function readJson(req, max=MAX_JSON) {
  const chunks=[]; let size=0;
  for await (const chunk of req) { size += chunk.length; if (size > max) throw Object.assign(new Error('Request is too large.'), { status:413 }); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw Object.assign(new Error('Please send valid JSON.'), { status:400 }); }
}
async function requireAdmin(req, res) { if (!await authenticated(req)) { send(res,401,{error:'Please sign in again.'}); return false; } return true; }
function safePath(urlPath) {
  let decoded; try { decoded=decodeURIComponent(urlPath); } catch { return null; }
  const target=path.resolve(ROOT, '.' + decoded);
  return target === ROOT || target.startsWith(ROOT + path.sep) ? target : null;
}
async function handle(req,res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/api/image') {
    const pathname=url.searchParams.get('path')||'';
    if (!/^uploads\/[a-zA-Z0-9_-]{1,64}\.(?:jpg|png|webp|avif|gif)$/.test(pathname)) return send(res,400,{error:'Invalid image path.'});
    if (!process.env.VERCEL) return serveFile(res,safePath('/'+pathname));
    const { get } = await blobClient(); const blob=await get(pathname,{access:'private'});
    if (!blob || blob.statusCode!==200 || !blob.stream) return send(res,404,{error:'Image not found.'});
    res.writeHead(200,{'Content-Type':blob.blob.contentType||MIME[path.extname(pathname).toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'});
    Readable.fromWeb(blob.stream).pipe(res); return;
  }
  if (req.method === 'GET' && url.pathname === '/api/session') {
    const auth=await getAdminAuth();
    return send(res,200,{setupRequired:!auth,authenticated:await authenticated(req)});
  }
  if (req.method === 'GET' && url.pathname === '/api/content') {
    try { const defaults=JSON.parse(await fs.promises.readFile(DEFAULT_DATA_FILE,'utf8')); return send(res,200,await readStoredJson(EDITED_DATA_FILE,'private/site-content.json',defaults)); }
    catch { return send(res,500,{error:'Site content could not be loaded.'}); }
  }
  if (req.method === 'POST' && url.pathname === '/api/setup') {
    if (await getAdminAuth()) return send(res,409,{error:'Admin login is already set up.'});
    const body=await readJson(req);
    const username=String(body.username || '').trim(); const password=String(body.password || '');
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) return send(res,400,{error:'Choose a username with 3–40 letters or numbers.'});
    if (password.length < 12) return send(res,400,{error:'Use a password with at least 12 characters.'});
    const salt=crypto.randomBytes(16).toString('hex'); const hash=await scrypt(password,salt,64);
    const auth={username,salt,hash:hash.toString('hex')};
    await createAdminAuth(AUTH_FILE,'private/admin-auth.json',auth);
    return login(req,res,username,auth);
  }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    const ip=req.socket.remoteAddress || 'local'; const recent=failedLogins.get(ip) || {count:0,until:0};
    if (recent.until > Date.now()) return send(res,429,{error:'Too many attempts. Please wait a few minutes and try again.'});
    const body=await readJson(req); let auth;
    try { auth=await getAdminAuth(); } catch { return send(res,503,{error:'Admin storage is not connected yet.'}); }
    if (!auth) return send(res,409,{error:'Set up the admin account first.'});
    const username=String(body.username || ''); const password=String(body.password || '');
    const hash=await scrypt(password,auth.salt,64); const expected=Buffer.from(auth.hash,'hex');
    const ok=username===auth.username && expected.length===hash.length && crypto.timingSafeEqual(expected,hash);
    if (!ok) { recent.count++; if (recent.count >= 6) { recent.until=Date.now()+5*60*1000; recent.count=0; } failedLogins.set(ip,recent); return send(res,401,{error:'The username or password is incorrect.'}); }
    failedLogins.delete(ip); return login(req,res,username,auth);
  }
  if (req.method === 'POST' && url.pathname === '/api/logout') {
    return send(res,200,{ok:true},'application/json; charset=utf-8',{'Set-Cookie':`school_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${process.env.VERCEL?'; Secure':''}`});
  }
  if (req.method === 'PUT' && url.pathname === '/api/content') {
    if (!await requireAdmin(req,res)) return;
    const body=await readJson(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return send(res,400,{error:'The content must be an object.'});
    await writeStoredJson(EDITED_DATA_FILE,'private/site-content.json',body);
    return send(res,200,{ok:true});
  }
  if (req.method === 'POST' && url.pathname === '/api/upload') {
    if (!await requireAdmin(req,res)) return;
    const body=await readJson(req,MAX_IMAGE*2);
    const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','image/gif':'gif'};
    const ext=allowed[String(body.type || '').toLowerCase()];
    if (!ext || typeof body.data!=='string' || !body.data.startsWith('data:'+body.type+';base64,')) return send(res,400,{error:'Choose a JPG, PNG, WEBP or GIF image.'});
    const raw=Buffer.from(body.data.slice(body.data.indexOf(',')+1),'base64');
    if (!raw.length || raw.length > MAX_IMAGE) return send(res,413,{error:'Images must be smaller than 3 MB.'});
    const slug=String(body.name || 'school-image').replace(/\.[^.]+$/,'').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40) || 'school-image';
    const name=`${slug}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
    if (process.env.VERCEL) {
      const { put } = await blobClient();
      await put(`uploads/${name}`,raw,{access:'private',addRandomSuffix:false,contentType:body.type});
      return send(res,201,{path:'/uploads/'+name});
    }
    const dir=path.join(ROOT,'uploads'); await fs.promises.mkdir(dir,{recursive:true});
    await fs.promises.writeFile(path.join(dir,name),raw,{flag:'wx'});
    return send(res,201,{path:'/uploads/'+name});
  }
  if (req.method === 'GET' && url.pathname.startsWith('/api/')) return send(res,404,{error:'Not found.'});
  if (req.method === 'GET' && url.pathname === '/admin') return serveFile(res,path.join(ROOT,'admin.html'));
  if (req.method === 'GET' && PAGE_FILES[url.pathname]) return servePage(res,path.join(ROOT,PAGE_FILES[url.pathname]));
  if (req.method === 'GET' && (/^\/(?:index|about|classes|gallery|contact)\.txt$/.test(url.pathname) || ['/404.html','/HomePage.html','/AboutPage.html','/ClassesPage.html','/GalleryPage.html','/ContactUsPage.html','/favicon.ico','/file.svg','/globe.svg','/next.svg','/vercel.svg','/window.svg','/cms-apply.js','/admin.css','/admin.js','/responsive.css'].includes(url.pathname) || url.pathname.startsWith('/_next/') || url.pathname.startsWith('/assets/') || url.pathname.startsWith('/uploads/'))) {
    let mapped=OPTIMIZED_IMAGES[url.pathname] || url.pathname;
    if (url.pathname.startsWith('/assets/gallery/')) { const candidate='/assets/site/gallery/'+path.basename(url.pathname); if (fs.existsSync(safePath(candidate))) mapped=candidate; }
    const file=safePath(mapped); if (!file) return send(res,400,{error:'Invalid path.'});
    return serveFile(res,file);
  }
  return send(res,404,{error:'Not found.'});
}
function login(req,res,username,auth) {
  const expires=String(Date.now()+8*60*60*1000); const signature=crypto.createHmac('sha256',auth.hash).update(`${username}.${expires}`).digest('hex');
  return send(res,200,{ok:true,username},'application/json; charset=utf-8',{'Set-Cookie':`school_admin=${username}.${expires}.${signature}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${process.env.VERCEL?'; Secure':''}`});
}
function serveFile(res,file) {
  fs.promises.stat(file).then(stat=>{
    if (!stat.isFile()) return send(res,404,{error:'Not found.'});
    const relative=path.relative(ROOT,file).replace(/\\/g,'/');
    const cache=relative.startsWith('assets/')||relative.startsWith('uploads/')?'public, max-age=31536000, immutable':'no-cache';
    res.writeHead(200,{'Content-Type':MIME[path.extname(file).toLowerCase()] || 'application/octet-stream','Cache-Control':cache,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'"});
    fs.createReadStream(file).pipe(res);
  }).catch(()=>send(res,404,{error:'Not found.'}));
}
async function servePage(res,file) {
  try {
    const html=await fs.promises.readFile(file,'utf8');
    const withResponsive=html.replace(/<\/head>/i,'<link rel="stylesheet" href="/responsive.css"></head>');
    const withCms=withResponsive.replace(/<\/body>/i,'<script src="/cms-apply.js" defer></script></body>');
    return send(res,200,withCms,'text/html; charset=utf-8',{'Cache-Control':'no-cache'});
  } catch { return send(res,404,{error:'Not found.'}); }
}
const server=http.createServer((req,res)=>{ Promise.resolve(handle(req,res)).catch(err=>{ if (!res.headersSent) send(res,err.status||500,{error:err.status?err.message:'The request could not be completed.'}); else res.destroy(); }); });
if (require.main === module) server.listen(PORT,HOST,()=>console.log(`St. Francis School site is ready at http://${HOST}:${PORT}`));
module.exports = async function vercelHandler(req, res) {
  try {
    await handle(req, res);
  } catch (error) {
    if (!res.headersSent) send(res, error.status || 500, {error: error.status ? error.message : 'The request could not be completed.'});
    else res.destroy();
  }
};
module.exports.handle = handle;

