'use strict';
require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT || 4000);
const ROOT = path.resolve(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const UPLOAD_DIR = path.resolve(__dirname, process.env.UPLOAD_DIR || './uploads');
const DB_FILE = path.resolve(__dirname, process.env.DATABASE_FILE || './data/nexora.sqlite');
const JWT_SECRET = process.env.JWT_SECRET || '';
const MAX_UPLOAD = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 40)) * 1024 * 1024;
if (process.env.NODE_ENV === 'production' && JWT_SECRET.length < 32) throw new Error('Set JWT_SECRET to a random value of at least 32 characters in production.');
const SECRET = JWT_SECRET || crypto.randomBytes(48).toString('hex');
for (const d of ['avatars','posts','stories']) fs.mkdirSync(path.join(UPLOAD_DIR,d), {recursive:true});
fs.mkdirSync(path.dirname(DB_FILE), {recursive:true});

const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, username TEXT NOT NULL UNIQUE COLLATE NOCASE,
 email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '',
 avatar TEXT, cover TEXT, role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 is_private INTEGER NOT NULL DEFAULT 0, is_disabled INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS posts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body TEXT NOT NULL DEFAULT '', media_url TEXT, media_type TEXT, visibility TEXT NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','followers','private')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS likes (user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,post_id));
CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS follows (follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, following_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(follower_id,following_id), CHECK(follower_id <> following_id));
CREATE TABLE IF NOT EXISTS stories (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, media_url TEXT, body TEXT NOT NULL DEFAULT '', expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS communities (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE COLLATE NOCASE, description TEXT NOT NULL DEFAULT '', emoji TEXT NOT NULL DEFAULT '🌐', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS community_members (community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(community_id,user_id));
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL, read_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL, type TEXT NOT NULL, entity_id INTEGER, message TEXT NOT NULL, read_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id,created_at);
CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender_id,receiver_id,created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id,created_at DESC);
`);
const seedCommunities = [
 ['Creative Minds','A place for designers, makers and visual storytellers.','🎨'],
 ['Photography Club','Share photographs, tips and inspiration.','📷'],
 ['Game Lounge','Gaming conversations, discoveries and community.','🎮'],
 ['Tech & Startups','Build, learn and discuss new technology.','🚀'],
 ['Mindful Living','Ideas for thoughtful and balanced everyday living.','🌿'],
 ['Music Universe','Discover sounds and share what you are listening to.','🎵']
];
const insertCommunity = db.prepare('INSERT OR IGNORE INTO communities(name,description,emoji) VALUES(?,?,?)');
seedCommunities.forEach(x => insertCommunity.run(...x));
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && !db.prepare("SELECT id FROM users WHERE role='admin' LIMIT 1").get()) {
 const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
 const username = (email.split('@')[0].replace(/[^a-z0-9_]/g,'').slice(0,20) || 'nexora_admin') + '_admin';
 db.prepare('INSERT OR IGNORE INTO users(name,username,email,password_hash,role) VALUES(?,?,?,?,?)').run(process.env.ADMIN_NAME || 'NEXORA Admin', username, email, bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12), 'admin');
}

const io = new Server(server, { cors: { origin: (process.env.CORS_ORIGIN || '').split(',').filter(Boolean), methods:['GET','POST'] } });
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:5500,http://localhost:5500,http://localhost:4000').split(',').map(x=>x.trim());
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin(origin, cb) { if (!origin || allowedOrigins.includes(origin)) return cb(null,true); cb(new Error('Origin not allowed by CORS')); }, credentials:false }));
app.use(express.json({limit:'1mb'}));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge:'7d', immutable:true }));
app.use(express.static(FRONTEND));
app.use('/api/auth', rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health', (_req,res)=>res.json({ok:true,service:'NEXORA Social API',time:new Date().toISOString()}));

const publicUser = u => u && ({id:u.id,name:u.name,username:u.username,bio:u.bio,avatar:u.avatar,cover:u.cover,role:u.role,createdAt:u.created_at,followers:db.prepare('SELECT COUNT(*) n FROM follows WHERE following_id=?').get(u.id).n,following:db.prepare('SELECT COUNT(*) n FROM follows WHERE follower_id=?').get(u.id).n});
const tokenFor = u => jwt.sign({id:u.id,role:u.role},SECRET,{expiresIn:'7d',issuer:'nexora'});
function auth(req,res,next){try{const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))return res.status(401).json({error:'Please sign in first.'});const p=jwt.verify(h.slice(7),SECRET,{issuer:'nexora'});const u=db.prepare('SELECT * FROM users WHERE id=? AND is_disabled=0').get(p.id);if(!u)return res.status(401).json({error:'Account is unavailable.'});req.user=u;next();}catch{return res.status(401).json({error:'Session expired. Please sign in again.'});}}
const admin=(req,res,next)=>{if(req.user.role!=='admin')return res.status(403).json({error:'Administrator access required.'});next();};
const clean=(v,max=2000)=>String(v??'').trim().slice(0,max);
const notify=(userId,actorId,type,entityId,message)=>{if(userId===actorId)return;const r=db.prepare('INSERT INTO notifications(user_id,actor_id,type,entity_id,message) VALUES(?,?,?,?,?)').run(userId,actorId,type,entityId,message);const n=db.prepare('SELECT * FROM notifications WHERE id=?').get(r.lastInsertRowid);io.to('user:'+userId).emit('notification:new',n);};
const storage=multer.diskStorage({destination:(req,file,cb)=>{const bucket=req.uploadBucket||'posts';cb(null,path.join(UPLOAD_DIR,bucket));},filename:(req,file,cb)=>cb(null,crypto.randomUUID()+path.extname(file.originalname).toLowerCase())});
const upload=multer({storage,limits:{fileSize:MAX_UPLOAD,files:1},fileFilter:(req,file,cb)=>{const ok=/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/.test(file.mimetype);cb(ok?null:new Error('Only JPG, PNG, WEBP, GIF images and MP4, WEBM or MOV videos are allowed.'),ok);}});
const fileUrl=(req,file)=>'/uploads/'+req.uploadBucket+'/'+file.filename;

app.post('/api/auth/register',(req,res)=>{
 const name=clean(req.body.name,60),username=clean(req.body.username,24).toLowerCase(),email=clean(req.body.email,160).toLowerCase(),password=String(req.body.password||'');
 if(name.length<2||!/^[a-z0-9_]{3,24}$/.test(username)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10||password.length>72)return res.status(400).json({error:'Enter a name, username (3–24 letters/numbers/_), valid email and password (10–72 characters).'});
 try{const r=db.prepare('INSERT INTO users(name,username,email,password_hash) VALUES(?,?,?,?)').run(name,username,email,bcrypt.hashSync(password,12));const u=db.prepare('SELECT * FROM users WHERE id=?').get(r.lastInsertRowid);res.status(201).json({token:tokenFor(u),user:publicUser(u)});}catch(e){if(String(e.message).includes('UNIQUE'))return res.status(409).json({error:'That email or username is already registered.'});throw e;}
});
app.post('/api/auth/login',(req,res)=>{const email=clean(req.body.email,160).toLowerCase(),password=String(req.body.password||'');const u=db.prepare('SELECT * FROM users WHERE email=?').get(email);if(!u||u.is_disabled||!bcrypt.compareSync(password,u.password_hash))return res.status(401).json({error:'Email or password is incorrect.'});res.json({token:tokenFor(u),user:publicUser(u)});});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:publicUser(req.user)}));
app.patch('/api/users/me',auth,(req,res)=>{const name=clean(req.body.name,60),bio=clean(req.body.bio,300),isPrivate=req.body.isPrivate===true?1:req.body.isPrivate===false?0:req.user.is_private;if(name.length<2)return res.status(400).json({error:'Name must contain at least 2 characters.'});db.prepare('UPDATE users SET name=?,bio=?,is_private=? WHERE id=?').run(name,bio,isPrivate,req.user.id);res.json({user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id))});});
app.post('/api/users/me/avatar',auth,(req,res,next)=>{req.uploadBucket='avatars';next();},upload.single('file'),(req,res)=>{if(!req.file)return res.status(400).json({error:'Choose an image.'});const url=fileUrl(req,req.file);db.prepare('UPDATE users SET avatar=? WHERE id=?').run(url,req.user.id);res.json({url,user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id))});});
app.get('/api/users/:username',auth,(req,res)=>{const u=db.prepare('SELECT * FROM users WHERE username=? COLLATE NOCASE AND is_disabled=0').get(req.params.username);if(!u)return res.status(404).json({error:'User not found.'});const following=!!db.prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?').get(req.user.id,u.id);res.json({user:publicUser(u),following,isSelf:u.id===req.user.id});});
app.get('/api/users',auth,(req,res)=>{const q='%'+clean(req.query.q,60)+'%';const rows=db.prepare("SELECT * FROM users WHERE is_disabled=0 AND id<>? AND (name LIKE ? OR username LIKE ?) ORDER BY created_at DESC LIMIT 30").all(req.user.id,q,q);res.json(rows.map(u=>({...publicUser(u),following:!!db.prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?').get(req.user.id,u.id)})));});
app.post('/api/users/:id/follow',auth,(req,res)=>{const id=Number(req.params.id);if(!Number.isInteger(id)||id===req.user.id)return res.status(400).json({error:'Invalid user.'});const target=db.prepare('SELECT * FROM users WHERE id=? AND is_disabled=0').get(id);if(!target)return res.status(404).json({error:'User not found.'});const exists=db.prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?').get(req.user.id,id);if(exists)db.prepare('DELETE FROM follows WHERE follower_id=? AND following_id=?').run(req.user.id,id);else{db.prepare('INSERT INTO follows(follower_id,following_id) VALUES(?,?)').run(req.user.id,id);notify(id,req.user.id,'follow',req.user.id,req.user.name+' started following you.');}res.json({following:!exists,followers:db.prepare('SELECT COUNT(*) n FROM follows WHERE following_id=?').get(id).n});});
app.get('/api/users/:id/followers',auth,(req,res)=>{const rows=db.prepare('SELECT u.* FROM follows f JOIN users u ON u.id=f.follower_id WHERE f.following_id=? AND u.is_disabled=0').all(Number(req.params.id));res.json(rows.map(publicUser));});
app.get('/api/users/:id/following',auth,(req,res)=>{const rows=db.prepare('SELECT u.* FROM follows f JOIN users u ON u.id=f.following_id WHERE f.follower_id=? AND u.is_disabled=0').all(Number(req.params.id));res.json(rows.map(publicUser));});

function postView(p,viewerId){return {...p,user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(p.user_id)),likes:db.prepare('SELECT COUNT(*) n FROM likes WHERE post_id=?').get(p.id).n,comments:db.prepare('SELECT COUNT(*) n FROM comments WHERE post_id=?').get(p.id).n,liked:!!db.prepare('SELECT 1 FROM likes WHERE post_id=? AND user_id=?').get(p.id,viewerId),canEdit:p.user_id===viewerId};}
app.get('/api/posts',(req,res)=>{const q=clean(req.query.q,100);let viewer=null;try{const h=req.headers.authorization||'';if(h.startsWith('Bearer '))viewer=jwt.verify(h.slice(7),SECRET,{issuer:'nexora'}).id;}catch{};let rows;if(q)rows=db.prepare("SELECT p.* FROM posts p JOIN users u ON u.id=p.user_id WHERE p.visibility='public' AND u.is_disabled=0 AND (p.body LIKE ? OR u.name LIKE ? OR u.username LIKE ?) ORDER BY p.id DESC LIMIT 60").all('%'+q+'%','%'+q+'%','%'+q+'%');else rows=db.prepare("SELECT p.* FROM posts p JOIN users u ON u.id=p.user_id WHERE p.visibility='public' AND u.is_disabled=0 ORDER BY p.id DESC LIMIT 60").all();res.json(rows.map(p=>postView(p,viewer||-1)));});
app.post('/api/posts',auth,(req,res)=>{const body=clean(req.body.body,3000),mediaUrl=clean(req.body.mediaUrl,500),mediaType=clean(req.body.mediaType,20),visibility=['public','followers','private'].includes(req.body.visibility)?req.body.visibility:'public';if(!body&&!mediaUrl)return res.status(400).json({error:'Write something or attach media.'});const r=db.prepare('INSERT INTO posts(user_id,body,media_url,media_type,visibility) VALUES(?,?,?,?,?)').run(req.user.id,body,mediaUrl||null,mediaType||null,visibility);const p=db.prepare('SELECT * FROM posts WHERE id=?').get(r.lastInsertRowid);res.status(201).json(postView(p,req.user.id));});
app.post('/api/posts/upload',auth,(req,res,next)=>{req.uploadBucket='posts';next();},upload.single('file'),(req,res)=>{const body=clean(req.body.body,3000),visibility=['public','followers','private'].includes(req.body.visibility)?req.body.visibility:'public';if(!body&&!req.file)return res.status(400).json({error:'Write something or attach media.'});const mediaUrl=req.file?fileUrl(req,req.file):null,mediaType=req.file?(req.file.mimetype.startsWith('video/')?'video':'image'):null;const r=db.prepare('INSERT INTO posts(user_id,body,media_url,media_type,visibility) VALUES(?,?,?,?,?)').run(req.user.id,body,mediaUrl,mediaType,visibility);res.status(201).json(postView(db.prepare('SELECT * FROM posts WHERE id=?').get(r.lastInsertRowid),req.user.id));});
app.post('/api/posts/:id/media',auth,(req,res,next)=>{req.uploadBucket='posts';next();},upload.single('file'),(req,res)=>{const p=db.prepare('SELECT * FROM posts WHERE id=? AND user_id=?').get(Number(req.params.id),req.user.id);if(!p)return res.status(404).json({error:'Post not found.'});if(!req.file)return res.status(400).json({error:'Choose an image or video.'});const url=fileUrl(req,req.file),type=req.file.mimetype.startsWith('video/')?'video':'image';db.prepare('UPDATE posts SET media_url=?,media_type=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(url,type,p.id);res.json(postView(db.prepare('SELECT * FROM posts WHERE id=?').get(p.id),req.user.id));});
app.patch('/api/posts/:id',auth,(req,res)=>{const p=db.prepare('SELECT * FROM posts WHERE id=? AND user_id=?').get(Number(req.params.id),req.user.id);if(!p)return res.status(404).json({error:'Post not found.'});const body=clean(req.body.body,3000);if(!body&&!p.media_url)return res.status(400).json({error:'A post cannot be empty.'});db.prepare('UPDATE posts SET body=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(body,p.id);res.json(postView(db.prepare('SELECT * FROM posts WHERE id=?').get(p.id),req.user.id));});
app.delete('/api/posts/:id',auth,(req,res)=>{const p=db.prepare('SELECT * FROM posts WHERE id=?').get(Number(req.params.id));if(!p)return res.status(404).json({error:'Post not found.'});if(p.user_id!==req.user.id&&req.user.role!=='admin')return res.status(403).json({error:'You cannot delete this post.'});db.prepare('DELETE FROM posts WHERE id=?').run(p.id);res.json({ok:true});});
app.post('/api/posts/:id/like',auth,(req,res)=>{const id=Number(req.params.id),p=db.prepare('SELECT * FROM posts WHERE id=?').get(id);if(!p)return res.status(404).json({error:'Post not found.'});const liked=!!db.prepare('SELECT 1 FROM likes WHERE user_id=? AND post_id=?').get(req.user.id,id);if(liked)db.prepare('DELETE FROM likes WHERE user_id=? AND post_id=?').run(req.user.id,id);else{db.prepare('INSERT INTO likes(user_id,post_id) VALUES(?,?)').run(req.user.id,id);notify(p.user_id,req.user.id,'like',id,req.user.name+' liked your post.');}res.json({liked:!liked,likes:db.prepare('SELECT COUNT(*) n FROM likes WHERE post_id=?').get(id).n});});
app.get('/api/posts/:id/comments',(req,res)=>{const rows=db.prepare('SELECT c.*,u.name,u.username,u.avatar FROM comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? ORDER BY c.id ASC LIMIT 100').all(Number(req.params.id));res.json(rows);});
app.post('/api/posts/:id/comments',auth,(req,res)=>{const id=Number(req.params.id),body=clean(req.body.body,1000),p=db.prepare('SELECT * FROM posts WHERE id=?').get(id);if(!p)return res.status(404).json({error:'Post not found.'});if(!body)return res.status(400).json({error:'Comment cannot be empty.'});const r=db.prepare('INSERT INTO comments(post_id,user_id,body) VALUES(?,?,?)').run(id,req.user.id,body);notify(p.user_id,req.user.id,'comment',id,req.user.name+' commented on your post.');res.status(201).json(db.prepare('SELECT c.*,u.name,u.username,u.avatar FROM comments c JOIN users u ON u.id=c.user_id WHERE c.id=?').get(r.lastInsertRowid));});
app.post('/api/posts/:id/share',auth,(req,res)=>{const p=db.prepare('SELECT * FROM posts WHERE id=?').get(Number(req.params.id));if(!p)return res.status(404).json({error:'Post not found.'});res.json({url:`${req.protocol}://${req.get('host')}/?post=${p.id}`,message:'Share link created.'});});

app.get('/api/stories',(_req,res)=>{const rows=db.prepare("SELECT s.*,u.name,u.username,u.avatar FROM stories s JOIN users u ON u.id=s.user_id WHERE s.expires_at>CURRENT_TIMESTAMP AND u.is_disabled=0 ORDER BY s.id DESC LIMIT 100").all();res.json(rows);});
app.post('/api/stories',auth,(req,res)=>{const body=clean(req.body.body,500),mediaUrl=clean(req.body.mediaUrl,500);if(!body&&!mediaUrl)return res.status(400).json({error:'Story needs text or media.'});const r=db.prepare("INSERT INTO stories(user_id,body,media_url,expires_at) VALUES(?,?,?,datetime('now','+24 hours'))").run(req.user.id,body,mediaUrl||null);res.status(201).json(db.prepare('SELECT * FROM stories WHERE id=?').get(r.lastInsertRowid));});
app.post('/api/stories/media',auth,(req,res,next)=>{req.uploadBucket='stories';next();},upload.single('file'),(req,res)=>{if(!req.file)return res.status(400).json({error:'Choose an image or video.'});const url=fileUrl(req,req.file);const r=db.prepare("INSERT INTO stories(user_id,media_url,expires_at) VALUES(?,?,datetime('now','+24 hours'))").run(req.user.id,url);res.status(201).json(db.prepare('SELECT * FROM stories WHERE id=?').get(r.lastInsertRowid));});
app.delete('/api/stories/:id',auth,(req,res)=>{const r=db.prepare('DELETE FROM stories WHERE id=? AND user_id=?').run(Number(req.params.id),req.user.id);if(!r.changes)return res.status(404).json({error:'Story not found.'});res.json({ok:true});});

app.get('/api/communities',(_req,res)=>res.json(db.prepare('SELECT c.*,COUNT(cm.user_id) members FROM communities c LEFT JOIN community_members cm ON cm.community_id=c.id GROUP BY c.id ORDER BY members DESC,c.name').all()));
app.post('/api/communities/:id/join',auth,(req,res)=>{const id=Number(req.params.id);if(!db.prepare('SELECT id FROM communities WHERE id=?').get(id))return res.status(404).json({error:'Community not found.'});const joined=!!db.prepare('SELECT 1 FROM community_members WHERE community_id=? AND user_id=?').get(id,req.user.id);if(joined)db.prepare('DELETE FROM community_members WHERE community_id=? AND user_id=?').run(id,req.user.id);else db.prepare('INSERT INTO community_members(community_id,user_id) VALUES(?,?)').run(id,req.user.id);res.json({joined:!joined,members:db.prepare('SELECT COUNT(*) n FROM community_members WHERE community_id=?').get(id).n});});
app.get('/api/communities/:id/members',auth,(req,res)=>res.json(db.prepare('SELECT u.id,u.name,u.username,u.avatar FROM community_members cm JOIN users u ON u.id=cm.user_id WHERE cm.community_id=? LIMIT 100').all(Number(req.params.id))));

app.get('/api/messages/:userId',auth,(req,res)=>{const id=Number(req.params.userId);const rows=db.prepare('SELECT m.*,s.name sender_name,s.username sender_username,r.name receiver_name FROM messages m JOIN users s ON s.id=m.sender_id JOIN users r ON r.id=m.receiver_id WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?) ORDER BY m.id ASC LIMIT 300').all(req.user.id,id,id,req.user.id);db.prepare('UPDATE messages SET read_at=CURRENT_TIMESTAMP WHERE sender_id=? AND receiver_id=? AND read_at IS NULL').run(id,req.user.id);res.json(rows);});
app.post('/api/messages/:userId',auth,(req,res)=>{const id=Number(req.params.userId),body=clean(req.body.body,2000);if(id===req.user.id||!body)return res.status(400).json({error:'Choose a recipient and enter a message.'});const target=db.prepare('SELECT id FROM users WHERE id=? AND is_disabled=0').get(id);if(!target)return res.status(404).json({error:'Recipient not found.'});const r=db.prepare('INSERT INTO messages(sender_id,receiver_id,body) VALUES(?,?,?)').run(req.user.id,id,body);const msg=db.prepare('SELECT * FROM messages WHERE id=?').get(r.lastInsertRowid);io.to('user:'+id).emit('message:new',msg);res.status(201).json(msg);});
app.get('/api/conversations',auth,(req,res)=>{const rows=db.prepare(`SELECT u.id,u.name,u.username,u.avatar,m.body last_message,m.created_at,
 (SELECT COUNT(*) FROM messages x WHERE x.sender_id=u.id AND x.receiver_id=? AND x.read_at IS NULL) unread
 FROM users u JOIN (SELECT CASE WHEN sender_id=? THEN receiver_id ELSE sender_id END other_id,MAX(id) max_id FROM messages WHERE sender_id=? OR receiver_id=? GROUP BY other_id) t ON t.other_id=u.id JOIN messages m ON m.id=t.max_id ORDER BY m.id DESC`).all(req.user.id,req.user.id,req.user.id,req.user.id);res.json(rows);});

app.get('/api/notifications',auth,(req,res)=>res.json(db.prepare('SELECT n.*,u.name actor_name,u.username actor_username,u.avatar actor_avatar FROM notifications n LEFT JOIN users u ON u.id=n.actor_id WHERE n.user_id=? ORDER BY n.id DESC LIMIT 100').all(req.user.id)));
app.patch('/api/notifications/read',auth,(req,res)=>{db.prepare('UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE user_id=? AND read_at IS NULL').run(req.user.id);res.json({ok:true});});
app.get('/api/search',auth,(req,res)=>{const q='%'+clean(req.query.q,80)+'%';const users=db.prepare('SELECT id,name,username,avatar FROM users WHERE is_disabled=0 AND (name LIKE ? OR username LIKE ?) LIMIT 10').all(q,q);const posts=db.prepare("SELECT p.*,u.name,u.username,u.avatar FROM posts p JOIN users u ON u.id=p.user_id WHERE p.visibility='public' AND p.body LIKE ? ORDER BY p.id DESC LIMIT 20").all(q);const communities=db.prepare('SELECT * FROM communities WHERE name LIKE ? OR description LIKE ? LIMIT 10').all(q,q);res.json({users,posts,communities});});

app.get('/api/admin/overview',auth,admin,(_req,res)=>res.json({users:db.prepare('SELECT COUNT(*) n FROM users').get().n,posts:db.prepare('SELECT COUNT(*) n FROM posts').get().n,comments:db.prepare('SELECT COUNT(*) n FROM comments').get().n,messages:db.prepare('SELECT COUNT(*) n FROM messages').get().n,activeStories:db.prepare("SELECT COUNT(*) n FROM stories WHERE expires_at>CURRENT_TIMESTAMP").get().n}));
app.get('/api/admin/users',auth,admin,(req,res)=>{const q='%'+clean(req.query.q,80)+'%';res.json(db.prepare('SELECT id,name,username,email,role,is_disabled,created_at FROM users WHERE name LIKE ? OR username LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT 200').all(q,q,q));});
app.patch('/api/admin/users/:id/status',auth,admin,(req,res)=>{const disabled=req.body.disabled===true?1:req.body.disabled===false?0:null;if(disabled===null)return res.status(400).json({error:'disabled must be true or false.'});if(Number(req.params.id)===req.user.id)return res.status(400).json({error:'You cannot disable your own account.'});db.prepare('UPDATE users SET is_disabled=? WHERE id=?').run(disabled,Number(req.params.id));res.json({ok:true});});
app.get('/api/admin/posts',auth,admin,(_req,res)=>res.json(db.prepare('SELECT p.*,u.name,u.username FROM posts p JOIN users u ON u.id=p.user_id ORDER BY p.id DESC LIMIT 200').all()));
app.delete('/api/admin/posts/:id',auth,admin,(req,res)=>{db.prepare('DELETE FROM posts WHERE id=?').run(Number(req.params.id));res.json({ok:true});});

io.use((socket,next)=>{try{const token=socket.handshake.auth?.token;if(!token)return next(new Error('Authentication required'));const p=jwt.verify(token,SECRET,{issuer:'nexora'});socket.userId=p.id;next();}catch{next(new Error('Invalid session'));}});
io.on('connection',socket=>{socket.join('user:'+socket.userId);socket.on('disconnect',()=>{});});
app.use((err,req,res,_next)=>{if(err instanceof multer.MulterError)return res.status(400).json({error:err.code==='LIMIT_FILE_SIZE'?'File is larger than the upload limit.':'Upload failed.'});if(err.message?.includes('Only JPG'))return res.status(415).json({error:err.message});console.error(err);res.status(500).json({error:'Something went wrong on the server.'});});
app.get('*',(req,res)=>{if(req.path.startsWith('/api/'))return res.status(404).json({error:'API route not found.'});res.sendFile(path.join(FRONTEND,'index.html'));});
server.listen(PORT,()=>console.log(`NEXORA Social API running at http://localhost:${PORT}`));
process.on('SIGINT',()=>{db.close();server.close(()=>process.exit(0));});
