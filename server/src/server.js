require('dotenv').config();
const express=require('express');
const helmet=require('helmet');
const multer=require('multer');
const fs=require('node:fs');
const path=require('node:path');
const {Pool}=require('pg');
const {stageRows,parseUpload,TYPES,approveStaged}=require('./importer');
const {startScheduler}=require('./scheduler');
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==='production'?{rejectUnauthorized:false}:false,max:10});
const app=express(); const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:15*1024*1024,files:1}});
app.use(helmet({contentSecurityPolicy:false}));app.use(express.json({limit:'2mb'}));app.use(express.static(path.join(__dirname,'../public')));
async function migrate(){const sql=fs.readFileSync(path.join(__dirname,'../migrations/001_initial.sql'),'utf8');await pool.query(sql);}
function admin(req,res,next){const expected=process.env.ADMIN_API_KEY;if(!expected)return res.status(503).json({error:'Set ADMIN_API_KEY before using admin endpoints.'});const got=req.get('x-gem-admin-key');if(got!==expected)return res.status(401).json({error:'Unauthorized'});next();}
app.get('/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({ok:true,database:'ready'});}catch(e){res.status(503).json({ok:false,error:e.message});}});
app.get('/api/status',admin,async(_req,res)=>{const q=await pool.query(`SELECT (SELECT count(*) FROM organizations) organizations,(SELECT count(*) FROM people) people,(SELECT count(*) FROM productions) productions,(SELECT count(*) FROM results) results,(SELECT count(*) FROM staged_records WHERE status='pending') pending_review,(SELECT count(*) FROM staged_records WHERE status='duplicate') possible_duplicates`);res.json(q.rows[0]);});
app.get('/api/admin/batches',admin,async(_req,res)=>{const q=await pool.query('SELECT * FROM import_batches ORDER BY id DESC LIMIT 50');res.json(q.rows);});
app.get('/api/admin/staging',admin,async(req,res)=>{const status=req.query.status||'pending';const q=await pool.query(`SELECT s.*,b.filename,b.data_type FROM staged_records s JOIN import_batches b ON b.id=s.batch_id WHERE s.status=$1 ORDER BY s.id LIMIT 200`,[status]);res.json(q.rows);});
app.post('/api/admin/import',admin,upload.single('file'),async(req,res)=>{try{if(!req.file)return res.status(400).json({error:'Choose a CSV or JSON file.'});const type=String(req.body.data_type||'');if(!TYPES.has(type))return res.status(400).json({error:`data_type must be one of ${[...TYPES].join(', ')}`});const rows=parseUpload(req.file.buffer,req.file.originalname,type);if(!Array.isArray(rows))return res.status(400).json({error:'JSON file must contain an array or a {"records":[]} object.'});const result=await stageRows(pool,{filename:req.file.originalname,type,rows,sourceId:req.body.source_id||null});res.status(201).json(result);}catch(e){res.status(400).json({error:e.message});}});
app.post('/api/admin/staging/:id/approve',admin,async(req,res)=>{try{res.json(await approveStaged(pool,req.params.id,req.body.reviewer||'admin'));}catch(e){res.status(400).json({error:e.message});}});
app.post('/api/admin/staging/:id/reject',admin,async(req,res)=>{const q=await pool.query("UPDATE staged_records SET status='rejected',reviewed_by=$1,reviewed_at=now() WHERE id=$2 AND status='pending' RETURNING id",[req.body.reviewer||'admin',req.params.id]);if(!q.rowCount)return res.status(404).json({error:'Pending record not found'});res.json({ok:true});});
app.post('/api/admin/sources',admin,async(req,res)=>{const {source_name,source_url,source_type='manual',permission_status='unknown',attribution,notes}=req.body;if(!source_name)return res.status(400).json({error:'source_name is required'});const q=await pool.query('INSERT INTO data_sources(source_name,source_url,source_type,permission_status,attribution,notes) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[source_name,source_url||null,source_type,permission_status,attribution||null,notes||null]);res.status(201).json(q.rows[0]);});
app.get('/api/admin/data-types',admin,(_req,res)=>res.json([...TYPES]));
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:'Unexpected server error'});});
const port=Number(process.env.PORT||3000);
migrate().then(()=>{app.listen(port,'0.0.0.0',()=>{console.log(`GEM Data Platform listening on ${port}`);startScheduler();});}).catch(e=>{console.error('Database migration failed:',e);process.exit(1);});
