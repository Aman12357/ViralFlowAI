const html = String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ViralFlow AI</title>
<style>
:root{font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;color:#17211c;background:#f5f7f4}*{box-sizing:border-box}body{margin:0}button,input,select{font:inherit}.shell{max-width:1180px;margin:auto;padding:28px 22px}.top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:28px}.brand{font-size:25px;font-weight:850;letter-spacing:-1px}.brand span{color:#258454}.sub{color:#66736b;font-size:14px;margin-top:5px}.btn{border:0;border-radius:9px;padding:11px 15px;background:#216c46;color:white;font-weight:700;cursor:pointer}.btn.secondary{background:white;color:#25352b;border:1px solid #dce4dc}.btn:disabled{opacity:.55;cursor:wait}.grid{display:grid;grid-template-columns:1.2fr .8fr;gap:18px}.card{background:#fff;border:1px solid #e2e8e2;border-radius:15px;padding:20px;box-shadow:0 3px 14px #1a35200a}.card h2{font-size:17px;margin:0 0 16px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}.stat{background:#f7faf7;border:1px solid #e6ece6;padding:15px;border-radius:12px}.stat b{font-size:25px;display:block}.stat small{color:#738078}.field{display:grid;gap:6px;margin:12px 0}.field label{font-size:13px;font-weight:700;color:#4b5b51}.field input,.field select{width:100%;border:1px solid #d8e1d9;border-radius:8px;padding:11px;background:white;color:#17211c}.row{display:flex;gap:10px}.row>*{flex:1}.muted{color:#718078;font-size:13px}.list{display:grid;gap:10px}.item{border:1px solid #e7ece7;border-radius:10px;padding:13px;display:flex;justify-content:space-between;gap:12px}.pill{font-size:11px;font-weight:800;border-radius:99px;padding:5px 8px;background:#edf5ef;color:#286442;height:max-content}.notice{padding:11px 13px;background:#f4f8f4;border:1px solid #e2ebe3;border-radius:9px;color:#516156;font-size:13px;line-height:1.5;margin:12px 0}.auth{max-width:420px;margin:8vh auto}.hidden{display:none!important}.error{color:#b42318;font-size:13px;margin-top:10px}.empty{color:#78847c;text-align:center;padding:24px}.footer{margin-top:22px;color:#859188;font-size:12px;text-align:center}
@media(max-width:760px){.shell{padding:18px 13px}.grid{grid-template-columns:1fr}.stats{grid-template-columns:repeat(3,1fr)}.top{align-items:flex-start}.brand{font-size:22px}.row{flex-direction:column}}
</style></head><body><main class="shell">
<section id="auth" class="auth card"><div class="brand">Viral<span>Flow</span> AI</div><p class="sub">Create, organize and prepare short videos for publishing.</p>
<div class="field"><label>Email</label><input id="email" type="email" autocomplete="email" placeholder="you@example.com"></div>
<div class="field"><label>Password</label><input id="password" type="password" autocomplete="current-password" placeholder="At least 10 characters"></div>
<div class="field" id="nameWrap"><label>Your name</label><input id="displayName" placeholder="Your name"></div>
<div class="row"><button class="btn" id="loginBtn">Sign in</button><button class="btn secondary" id="registerBtn">Create account</button></div><div id="authError" class="error"></div>
<div class="notice">This is an early-access workspace. Auto-publishing is off. Only upload or clip videos you own or are licensed to use.</div></section>
<section id="app" class="hidden">
<header class="top"><div><div class="brand">Viral<span>Flow</span> AI</div><div class="sub">Short-video studio · Instagram Reels + YouTube Shorts</div></div><button class="btn secondary" id="logoutBtn">Sign out</button></header>
<div class="stats"><div class="stat"><b id="campaignCount">0</b><small>Campaigns</small></div><div class="stat"><b id="jobCount">0</b><small>Video jobs</small></div><div class="stat"><b>OFF</b><small>Auto-publishing</small></div></div>
<div class="grid"><section class="card"><h2>Create a video job</h2><div class="field"><label>Video title</label><input id="jobTitle" placeholder="e.g. 3 AI tools worth trying"></div><div class="field"><label>Licensed YouTube video ID</label><input id="sourceVideoId" maxlength="11" placeholder="11-character video ID"><span class="muted">Provide the ID of a video whose original file you have permission to edit. Put that file in C:\\ViralFlowAI\\storage\\intake\\VIDEO_ID.mp4.</span></div><div class="row"><div class="field"><label>Format</label><select id="jobType"><option value="clip">Clip from my licensed video</option></select></div><div class="field"><label>Niche</label><select id="niche"><option>AI & Technology</option><option>Education</option><option>Business</option><option>Gaming</option><option>Fitness</option><option>Entertainment</option><option>Motivation</option><option>Other</option></select></div></div>
<div class="field"><label>Platforms</label><select id="platforms"><option value='["youtube","instagram"]'>YouTube Shorts + Instagram Reels</option><option value='["youtube"]'>YouTube Shorts</option><option value='["instagram"]'>Instagram Reels</option></select></div>
<label class="muted"><input id="rights" type="checkbox"> I own or have permission to use all source material for this job.</label>
<div class="notice">Your paired Windows PC will render this job locally when the licensed source file is present. Public publishing remains disabled.</div><button class="btn" id="createJob">Add to queue</button><div id="jobError" class="error"></div></section>
<section class="card"><h2>Campaigns</h2><div class="field"><label>Campaign name</label><input id="campaignName" placeholder="My short-video channel"></div><div class="field"><label>Niches (comma separated)</label><input id="campaignNiches" placeholder="AI, education, business"></div><button class="btn secondary" id="createCampaign">Create campaign</button><div id="campaigns" class="list" style="margin-top:15px"></div></section></div>
<section class="card" style="margin-top:18px"><h2>Local PC storage</h2><p class="muted">Pair this account with your Windows PC to receive jobs and save manifests under C:\\ViralFlowAI.</p><button class="btn secondary" id="pairDevice">Generate one-time pairing code</button><div id="pairCode" class="notice hidden"></div><div id="devices" class="list" style="margin-top:12px"><div class="empty">No local devices connected.</div></div></section>
<section class="card" style="margin-top:18px"><h2>Recent video jobs</h2><div id="jobs" class="list"><div class="empty">No jobs yet.</div></div></section>
<div class="footer">ViralFlow AI · Your content rights remain your responsibility · Automatic publishing disabled</div>
</section></main>
<script>
const $=id=>document.getElementById(id);let token=localStorage.getItem("vf_token")||"";
async function api(path,method="GET",body){const r=await fetch(path,{method,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json().catch(()=>({error:"Unexpected server response"}));if(!r.ok)throw Error(d.error||"Request failed");return d}
function showApp(on){$("auth").classList.toggle("hidden",on);$("app").classList.toggle("hidden",!on)}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function refresh(){const [c,j]=await Promise.all([api("/api/campaigns"),api("/api/jobs")]);$("campaignCount").textContent=c.campaigns.length;$("jobCount").textContent=j.jobs.length;$("campaigns").innerHTML=c.campaigns.length?c.campaigns.map(x=>'<div class="item"><div><b>'+esc(x.name)+'</b><div class="muted">'+esc(x.niches.join(", "))+'</div></div><span class="pill">'+esc(x.status)+'</span></div>').join(""):'<div class="empty">No campaigns yet.</div>';$("jobs").innerHTML=j.jobs.length?j.jobs.map(x=>'<div class="item"><div><b>'+esc(x.title)+'</b><div class="muted">'+esc(x.job_type)+' · '+esc(x.niche)+' · '+esc(x.created_at.slice(0,10))+'</div></div><span class="pill">'+esc(x.status)+'</span></div>').join(""):'<div class="empty">No jobs yet. Create your first one above.</div>'}
async function enter(){try{await api("/api/me");showApp(true);await refresh();await loadDevices()}catch(e){token="";localStorage.removeItem("vf_token");showApp(false)}}
async function auth(mode){$("authError").textContent="";try{const d=await api("/api/auth/"+mode,"POST",{email:$("email").value,password:$("password").value,display_name:$("displayName").value});token=d.token;localStorage.setItem("vf_token",token);await enter()}catch(e){$("authError").textContent=e.message}}
$("loginBtn").onclick=()=>auth("login");$("registerBtn").onclick=()=>auth("register");$("logoutBtn").onclick=()=>{token="";localStorage.removeItem("vf_token");showApp(false)};
$("createCampaign").onclick=async()=>{try{await api("/api/campaigns","POST",{name:$("campaignName").value,niches:$("campaignNiches").value.split(",").map(x=>x.trim()).filter(Boolean)});$("campaignName").value="";$("campaignNiches").value="";await refresh()}catch(e){alert(e.message)}};
$("createJob").onclick=async()=>{const type="clip";if(!$("rights").checked){$("jobError").textContent="Confirm that you own or are licensed to use the source video.";return}try{$("jobError").textContent="";await api("/api/jobs","POST",{title:$("jobTitle").value,job_type:type,source_video_id:$("sourceVideoId").value.trim(),niche:$("niche").value,platforms:JSON.parse($("platforms").value),rights_confirmed:true});$("jobTitle").value="";$("sourceVideoId").value="";$("rights").checked=false;await refresh()}catch(e){$("jobError").textContent=e.message}};
setInterval(()=>{if(token&&!$("app").classList.contains("hidden"))refresh().catch(()=>{})},12000);
async function loadDevices(){
 try{
  const d=await api("/api/devices");
  $("devices").innerHTML=d.devices.length?d.devices.map(x=>'<div class="item"><div><b>'+esc(x.name)+'</b><div class="muted">Last seen: '+esc(x.last_seen_at||"Not connected yet")+'</div></div><div><span class="pill">'+(x.revoked_at?"Revoked":"Active")+'</span> '+(!x.revoked_at?'<button class="btn secondary" data-revoke="'+esc(x.id)+'">Revoke</button>':"")+'</div></div>').join(""):'<div class="empty">No local devices paired.</div>';
  $("devices").querySelectorAll("[data-revoke]").forEach(button=>button.onclick=async()=>{if(confirm("Revoke this PC connection?")){await api("/api/devices/"+button.getAttribute("data-revoke")+"/revoke","POST",{});await loadDevices()}});
 }catch(e){$("devices").textContent=e.message}
}
$("pairDevice").onclick=async()=>{try{const d=await api("/api/devices/pair-code","POST",{device_name:"Windows PC"});$("pairCode").classList.remove("hidden");$("pairCode").innerHTML='<b>One-time code (expires in 10 minutes):</b><br><span style="font-size:22px;font-weight:800;letter-spacing:2px">'+esc(d.pair_code)+'</span><br>Run python agent.py --enroll on your PC and paste this code.';await loadDevices()}catch(e){alert(e.message)}};
enter();
</script></body></html>`;
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const fail=(message,status=400)=>json({error:message},status);
async function derive(password,salt){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:150000,hash:"SHA-256"},key,256);return new Uint8Array(bits)}
function b64(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}
async function tokenHash(token){const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));return b64(new Uint8Array(digest))}
async function createSession(env,userId){const token=b64(crypto.getRandomValues(new Uint8Array(32)));const hash=await tokenHash(token);const expires=new Date(Date.now()+86400000).toISOString();await env.DB.prepare("INSERT INTO user_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(crypto.randomUUID(),userId,hash,expires).run();return token}
async function userFrom(request,env){const h=request.headers.get("authorization")||"";const token=h.startsWith("Bearer ")?h.slice(7):"";if(!token)return null;const hash=await tokenHash(token);const row=await env.DB.prepare("SELECT u.id,u.email,u.display_name FROM user_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").bind(hash,new Date().toISOString()).first();return row||null}
export default {
 async fetch(request,env){
  const url=new URL(request.url);const path=url.pathname;const method=request.method;
  if(method==="GET"&&path==="/api/health")return json({ok:true,service:"ViralFlow AI API",database:"D1",publishing:"disabled"});
  if(method==="GET"&&path==="/")return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
  if(path.startsWith("/api/")){
   if(!["GET","POST"].includes(method))return fail("Method not allowed",405);
   if(method==="POST"){const origin=request.headers.get("origin");if(origin&&origin!==url.origin)return fail("Cross-origin request blocked",403)}
   let body={};if(method==="POST"){try{body=await request.json()}catch{return fail("Invalid JSON")}}
   if(path==="/api/auth/register"&&method==="POST"){
    const email=String(body.email||"").trim().toLowerCase(),password=String(body.password||""),name=String(body.display_name||"").trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail("Enter a valid email address");
    if(password.length<10||password.length>128)return fail("Password must be 10–128 characters");
    if(name.length<2||name.length>80)return fail("Name must be 2–80 characters");
    const existing=await env.DB.prepare("SELECT id FROM app_users WHERE email=?").bind(email).first();if(existing)return fail("An account with this email already exists",409);
    const id=crypto.randomUUID(),salt=crypto.getRandomValues(new Uint8Array(16)),hash=await derive(password,salt);
    await env.DB.prepare("INSERT INTO app_users(id,email,password_hash,display_name) VALUES(?,?,?,?)").bind(id,email,"pbkdf2$150000$"+b64(salt)+"$"+b64(hash),name).run();
    const token=await createSession(env,id);return json({token,user:{id,email,display_name:name}},201)
   }
   if(path==="/api/auth/login"&&method==="POST"){
    const email=String(body.email||"").trim().toLowerCase(),password=String(body.password||"");
    const u=await env.DB.prepare("SELECT id,email,password_hash,display_name FROM app_users WHERE email=?").bind(email).first();if(!u)return fail("Email or password is incorrect",401);
    const parts=u.password_hash.split("$");if(parts.length!==4)return fail("Account credential format is invalid",500);
    const candidate=await derive(password,Uint8Array.from(atob(parts[2].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)));if(b64(candidate)!==parts[3])return fail("Email or password is incorrect",401);
    const token=await createSession(env,u.id);return json({token,user:{id:u.id,email:u.email,display_name:u.display_name}})
   }
   if(path==="/api/agent/enroll"&&method==="POST"){
    const code=String(body.pair_code||"").trim(),name=String(body.device_name||"Windows PC").slice(0,100);
    if(code.length<8||code.length>64)return fail("Invalid pairing code");
    const codeHash=await tokenHash(code),now=new Date().toISOString();
    const pair=await env.DB.prepare("SELECT id,user_id FROM device_pair_codes WHERE code_hash=? AND used_at IS NULL AND expires_at>?").bind(codeHash,now).first();
    if(!pair)return fail("Pairing code is invalid, expired, or already used",401);
    const consumed=await env.DB.prepare("UPDATE device_pair_codes SET used_at=? WHERE id=? AND used_at IS NULL AND expires_at>?").bind(now,pair.id,now).run();
    if(!consumed.meta||consumed.meta.changes!==1)return fail("Pairing code has already been used",409);
    const deviceId=crypto.randomUUID(),deviceToken=b64(crypto.getRandomValues(new Uint8Array(32))),deviceHash=await tokenHash(deviceToken);
    await env.DB.prepare("INSERT INTO local_devices(id,user_id,name,token_hash,last_seen_at) VALUES(?,?,?,?,?)").bind(deviceId,pair.user_id,name,deviceHash,now).run();
    return json({device_id:deviceId,device_token:deviceToken},201)
   }
   if(path.startsWith("/api/agent/")){
    const auth=request.headers.get("authorization")||"",raw=auth.startsWith("Bearer ")?auth.slice(7):"";
    if(!raw)return fail("Device authentication required",401);
    const hash=await tokenHash(raw),device=await env.DB.prepare("SELECT id,user_id,name FROM local_devices WHERE token_hash=? AND revoked_at IS NULL").bind(hash).first();
    if(!device)return fail("Device credential invalid or revoked",401);
    const now=new Date().toISOString();
    if(path==="/api/agent/heartbeat"&&method==="POST"){
      await env.DB.prepare("UPDATE local_devices SET last_seen_at=? WHERE id=?").bind(now,device.id).run();
      return json({ok:true,device_id:device.id,server_time:now})
    }
    if(path==="/api/agent/jobs/claim"&&method==="POST"){
      const job=await env.DB.prepare("SELECT id,title,job_type,niche,source_url,platforms,rights_confirmed,created_at FROM video_jobs WHERE user_id=? AND status='queued' ORDER BY created_at ASC LIMIT 1").bind(device.user_id).first();
      if(!job)return json({job:null});
      const claim=await env.DB.prepare("UPDATE video_jobs SET status='discovering',local_device_id=?,claimed_at=?,updated_at=? WHERE id=? AND status='queued'").bind(device.id,now,now,job.id).run();
      if(!claim.meta||claim.meta.changes!==1)return json({job:null});
      return json({job:{...job,platforms:JSON.parse(job.platforms||"[]"),local_device_id:device.id,status:"discovering"}})
    }
    const statusMatch=path.match(/^\/api\/agent\/jobs\/([0-9a-f-]{36})\/status$/i);
    if(statusMatch&&method==="POST"){
      const status=String(body.status||"");
      if(!["queued","rendering","checking","ready","failed"].includes(status))return fail("Invalid job status");
      const result=await env.DB.prepare("UPDATE video_jobs SET status=?,error_message=?,updated_at=? WHERE id=? AND user_id=? AND local_device_id=? AND status IN ('discovering','rendering','checking')").bind(status, status==="failed"?String(body.error||"Processing failed").slice(0,1000):null, now, statusMatch[1], device.user_id, device.id).run();
      if(!result.meta||result.meta.changes!==1)return fail("Job not found, not claimed by this device, or already completed",409);
      return json({ok:true,id:statusMatch[1],status});
    }
    return fail("Agent route not found",404)
   }
   const user=await userFrom(request,env);if(!user)return fail("Sign in required",401);
   if(path==="/api/devices"&&method==="GET"){
    const rows=await env.DB.prepare("SELECT id,name,last_seen_at,revoked_at,created_at FROM local_devices WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return json({devices:rows.results||[]})
   }
   if(path==="/api/devices/pair-code"&&method==="POST"){
    const pairCode=b64(crypto.getRandomValues(new Uint8Array(12))),codeHash=await tokenHash(pairCode),id=crypto.randomUUID(),expires=new Date(Date.now()+10*60*1000).toISOString();
    await env.DB.prepare("DELETE FROM device_pair_codes WHERE user_id=? AND (used_at IS NOT NULL OR expires_at<=?)").bind(user.id,new Date().toISOString()).run();
    await env.DB.prepare("INSERT INTO device_pair_codes(id,user_id,code_hash,expires_at) VALUES(?,?,?,?)").bind(id,user.id,codeHash,expires).run();
    return json({pair_code:pairCode,expires_at:expires},201)
   }
   const revokeParts=path.split("/");
   if(revokeParts.length===5&&revokeParts[1]==="api"&&revokeParts[2]==="devices"&&revokeParts[4]==="revoke"&&method==="POST"){
    const result=await env.DB.prepare("UPDATE local_devices SET revoked_at=? WHERE id=? AND user_id=? AND revoked_at IS NULL").bind(new Date().toISOString(),revokeParts[3],user.id).run();
    return json({revoked:!!(result.meta&&result.meta.changes===1)})
   }
   if(path==="/api/me"&&method==="GET")return json({user});
   if(path==="/api/campaigns"&&method==="GET"){
    const rows=await env.DB.prepare("SELECT id,name,niches,platforms,status,created_at FROM campaigns WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return json({campaigns:(rows.results||[]).map(x=>({...x,niches:JSON.parse(x.niches||"[]"),platforms:JSON.parse(x.platforms||"[]")}))})
   }
   if(path==="/api/campaigns"&&method==="POST"){
    const name=String(body.name||"").trim(),niches=Array.isArray(body.niches)?body.niches.slice(0,12).map(x=>String(x).slice(0,50)):[];if(name.length<2||name.length>100)return fail("Campaign name must be 2–100 characters");
    const id=crypto.randomUUID();await env.DB.prepare("INSERT INTO campaigns(id,user_id,name,niches,platforms,auto_publish) VALUES(?,?,?,?,?,0)").bind(id,user.id,name,JSON.stringify(niches),JSON.stringify(["youtube","instagram"])).run();return json({id,name,niches,status:"active"},201)
   }
   if(path==="/api/jobs"&&method==="GET"){
    const rows=await env.DB.prepare("SELECT id,title,job_type,niche,platforms,status,created_at,rights_confirmed,error_message FROM video_jobs WHERE user_id=? ORDER BY created_at DESC LIMIT 50").bind(user.id).all();return json({jobs:(rows.results||[]).map(x=>({...x,platforms:JSON.parse(x.platforms||"[]")}))})
   }
   if(path==="/api/jobs"&&method==="POST"){
    const title=String(body.title||"").trim(),type=String(body.job_type||""),niche=String(body.niche||"").slice(0,80),platforms=Array.isArray(body.platforms)?body.platforms.filter(x=>["youtube","instagram"].includes(x)):[],rights=body.rights_confirmed===true,sourceId=String(body.source_video_id||"").trim();
    if(title.length<3||title.length>140)return fail("Title must be 3–140 characters");
    if(!["clip","original"].includes(type))return fail("Invalid job type");
    if(!platforms.length)return fail("Select at least one platform");
    if(type==="clip"&&!rights)return fail("Rights confirmation is required for clip jobs");
    if(type==="clip"&&!/^[A-Za-z0-9_-]{11}$/.test(sourceId))return fail("Enter a valid 11-character YouTube video ID");
    const id=crypto.randomUUID();await env.DB.prepare("INSERT INTO video_jobs(id,user_id,job_type,title,niche,source_url,platforms,rights_confirmed,status) VALUES(?,?,?,?,?,?,?, ?,'queued')").bind(id,user.id,type,title,niche,sourceId,JSON.stringify(platforms),rights?1:0).run();return json({id,status:"queued"},201)
   }
   return fail("API route not found",404)
  }
  return fail("Not found",404)
 },
 async scheduled(event,env,ctx){/* Reserved for future scheduled queue orchestration. No automatic publishing is performed. */}
};