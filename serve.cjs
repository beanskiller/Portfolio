'use strict';
const http=require('node:http'), fs=require('node:fs/promises'), path=require('node:path');
const {randomUUID,randomBytes,createHash,timingSafeEqual}=require('node:crypto');
const dist=path.join(__dirname,'dist'), atelier=path.join(__dirname,'atelier');
const port=Number(process.env.PORT||4173), host='127.0.0.1:'+port, origin='http://'+host;
const target=path.join(dist,'projects-data.js');
const restorePath=process.env.ATELIER_RESTORE_FILE;
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const token=randomBytes(32).toString('hex'), MiB=1024*1024, bodyMax=95*MiB;
const lengths={id:80,title:160,category:100,year:20,role:160,tools:200,description:12000,link:1000};
const projectApps=new Set(['','photoshop','indesign','illustrator','premiere','aftereffects','touchdesigner','blender','figma','other']);
const mediaType=/^(?:image\/(?:png|jpeg|webp|gif|avif)|video\/(?:mp4|webm))$/;
let writing=false;
function status(code){return Object.assign(new Error('Requête refusée'),{status:code});}
function json(res,code,body){
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
 res.end(JSON.stringify(body));
}
function validated(value){
 if(!Array.isArray(value)||value.length>250)throw status(400);
 let total=0;
 const ids=new Set();
 return value.map(p=>{
  if(!p||typeof p!=='object'||!Array.isArray(p.media)||p.media.length>100)throw status(400);
  const out={};
  for(const [k,max] of Object.entries(lengths)){if(typeof p[k]!=='string'||p[k].length>max)throw status(400);out[k]=p[k];}
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(out.id)||ids.has(out.id)||!out.title.trim())throw status(400);
  ids.add(out.id);
  if(p.app!==undefined&&!projectApps.has(p.app))throw status(400);
  out.app=p.app??'';
  if(out.link){let u;try{u=new URL(out.link);}catch{throw status(400);}
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw status(400);out.link=u.href;}
  out.media=p.media.map(m=>{
   if(!m||typeof m.type!=='string'||!mediaType.test(m.type)||typeof m.data!=='string'||typeof m.name!=='string'||m.name.length>160||typeof m.alt!=='string'||m.alt.length>170)throw status(400);
   const prefix='data:'+m.type+';base64,';
   if(!m.data.startsWith(prefix)||!/^data:[^,]+,[A-Za-z0-9+/]+={0,2}$/.test(m.data))throw status(400);
   const len=(m.data.length-prefix.length)*3/4-(m.data.endsWith('==')?2:m.data.endsWith('=')?1:0);
   if(!Number.isInteger(len)||len<=0||len>(m.type.startsWith('video/')?50:12)*MiB||(total+=len)>65*MiB)throw status(400);
   return {type:m.type,data:m.data,name:m.name,alt:m.alt};
  });return out;
 });
}
function stamp(data){return createHash('sha256').update(data).digest('hex');}
async function projectFile(){
 const s=await fs.lstat(target);
 if(!s.isFile()||s.size>bodyMax)throw status(409);
 return await fs.readFile(target,'utf8');
}
async function input(req){
 const announced=Number(req.headers['content-length']||0);
 if(!Number.isFinite(announced)||announced>bodyMax)throw status(413);
 const chunks=[];let size=0;
 for await(const b of req){size+=b.length;if(size>bodyMax)throw status(413);chunks.push(b);}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw status(400);}
}
async function api(req,res){
 if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')throw status(403);
 if(req.method==='GET'){
  const data=await projectFile();
  const empty=/^\s*(?:\/\/[^\n]*\n\s*)?globalThis\.PORTFOLIO_PROJECTS\s*=\s*\[\s*\]\s*;?\s*$/.test(data);
  json(res,200,{token,rev:stamp(data),empty,restoreAvailable:!!restorePath});return;
 }
 if(req.method!=='POST')throw status(405);
 const provided=req.headers['x-atelier-token'];
 if(req.headers.origin!==origin||typeof provided!=='string'||!(/^[a-f0-9]{64}$/.test(provided))||!timingSafeEqual(Buffer.from(provided),Buffer.from(token))||req.headers['content-type']!=='application/json')throw status(403);
 const parsed=await input(req);
 if(!parsed||typeof parsed.rev!=='string'||!(/^[a-f0-9]{64}$/.test(parsed.rev)))throw status(400);
 const projects=validated(parsed.projects);
 if(writing)throw status(409);
 writing=true;
 const temp=path.join(dist,'.projects-'+randomUUID()+'.tmp');
 try{
  const current=await projectFile();if(stamp(current)!==parsed.rev)throw status(409);
  const code='globalThis.PORTFOLIO_PROJECTS = '+JSON.stringify(projects).replace(/</g,'\\u003c')+';\n';
  await fs.writeFile(temp,code,{flag:'wx',mode:0o644});
  if(stamp(await projectFile())!==parsed.rev)throw status(409);
  await fs.rename(temp,target);
  json(res,200,{rev:stamp(code)});
 }finally{writing=false;await fs.rm(temp,{force:true}).catch(()=>{});}
}
http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!==host)throw status(403);
  const pathname=decodeURIComponent(new URL(req.url,origin).pathname);
  if(pathname==='/_atelier/projects'){await api(req,res);return;}
  if(pathname==='/_atelier/restore'){
   if(!restorePath||req.method!=='POST'||req.headers.origin!==origin||req.headers['x-atelier-token']!==token||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))throw status(403);
   const check=await fs.lstat(restorePath);if(!check.isFile()||check.size>96*MiB)throw status(409);
   const data=await fs.readFile(restorePath);res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'});res.end(data);return;
  }
  if(!['GET','HEAD'].includes(req.method))throw status(405);
  const isEditor=['/atelier','/atelier/','/atelier/index.html'].includes(pathname);
  const root=isEditor?atelier:dist;
  const file=path.resolve(root,'.'+(isEditor||pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)||path.basename(file).startsWith('.'))throw status(403);
  const data=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:data);
 }catch(e){if(!res.headersSent)json(res,e.status||(e.code==='ENOENT'?404:500),{error:'Requête refusée ou fichier indisponible.'});else if(!res.writableEnded)res.end();}
}).listen(port,'127.0.0.1',()=>console.log('Atelier : '+origin+'/atelier/ — Portfolio : '+origin+'/'));
