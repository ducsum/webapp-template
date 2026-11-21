import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const root = resolve(process.env.REVIEW_ARTIFACTS ?? "review-artifacts"); const port = Number(process.env.PORT ?? 4177);
const mime: Record<string,string> = { ".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".html":"text/html; charset=utf-8" };
const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product Review</title><style>
:root{font-family:Inter,system-ui,sans-serif;color:#172033;background:#f4f6fa}body{margin:0}header{background:#101827;color:white;padding:22px 5vw}main{max-width:1200px;margin:28px auto;padding:0 20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}.card{background:white;border:1px solid #dce2eb;border-radius:12px;padding:18px;margin-bottom:18px}h1{margin:0}h2{font-size:18px}.muted{color:#657187}.routes li{padding:6px}.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}img{width:100%;border:1px solid #dce2eb;border-radius:8px}button{border:0;border-radius:8px;padding:12px 18px;font-weight:700;cursor:pointer}.approve{background:#16794b;color:white}.reject{background:#b42318;color:white}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7fa;padding:12px;border-radius:8px}@media(max-width:600px){header{padding:18px 20px}}
</style><header><h1>Human Review</h1><p>Kiểm tra sitemap, ảnh desktop/mobile và kết quả verification trước khi phê duyệt.</p></header><main><div id="app">Đang tải báo cáo…</div></main><script>
const app=document.querySelector('#app');const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function load(){
 const r=await fetch('/api/review');
 if(!r.ok){app.textContent='Không đọc được review.json trong thư mục artifacts.';return}
 const d=await r.json();
 const routes=d.sitemap??[],shots=d.screenshots??[],checks=d.checks??[],errors=d.errors??[],verification=d.verification??null;
 const routeItems=routes.map(x=>'<li><b>'+esc(x.path??x)+'</b> <span class="muted">'+esc(x.access??'')+'</span></li>').join('')||'<li>Chưa có dữ liệu</li>';
 const shotItems=shots.map(x=>'<figure><figcaption>'+esc(x.viewport??x.label??'Screenshot')+'</figcaption><img loading="lazy" src="/artifacts/'+encodeURIComponent(x.file??x.path)+'" alt="'+esc(x.label??'Review screenshot')+'"></figure>').join('')||'<p>Chưa có screenshot.</p>';
 app.innerHTML='<section class="grid"><article class="card"><h2>Trạng thái</h2><b>'+esc(d.status??'Chờ review')+'</b><p class="muted">Commit: '+esc(d.commit??'—')+'</p></article><article class="card"><h2>Verification</h2><b>'+checks.filter(x=>x.status==='passed').length+'/'+checks.length+' passed</b><p class="muted">'+errors.length+' lỗi được ghi nhận</p></article></section>'+
 (verification ? '<section class="card"><h2>Unified Quality Gate</h2><b>'+esc(verification.qualityGate?.status??verification.status)+'</b><p class="muted">'+esc(verification.qualityGate?.failedChecks??0)+' failed / '+esc(verification.qualityGate?.totalChecks??0)+' checks · Commit: '+esc(verification.commit??'—')+'</p><pre>'+esc(JSON.stringify(verification.checks??[],null,2))+'</pre></section>' : '<section class="card"><h2>Unified Quality Gate</h2><p class="muted">Chưa có verification.json. Chạy pnpm verification:aggregate để tổng hợp Playwright, Lighthouse và k6.</p></section>')+
 '<section class="card"><h2>Sitemap ('+routes.length+')</h2><ul class="routes">'+routeItems+'</ul></section>'+
 '<section class="card"><h2>Screenshot desktop / mobile</h2><div class="shots">'+shotItems+'</div></section>'+
 '<section class="grid"><article class="card"><h2>Kiểm thử</h2><pre>'+esc(JSON.stringify(checks,null,2))+'</pre></article><article class="card"><h2>Lỗi / rủi ro</h2><pre>'+esc(JSON.stringify(errors,null,2))+'</pre></article></section>'+
 '<section class="card"><h2>Quyết định</h2><p class="muted">Approve chỉ ghi nhận phê duyệt review. Production deployment vẫn phải qua pipeline approval riêng.</p><button class="approve" id="approve">Approve</button> <button class="reject" id="reject">Reject</button><p id="decision"></p></section>';
 const approveButton=document.querySelector('#approve');
 if(!verification || verification.qualityGate?.status!=='passed' || verification.qualityGate?.failedChecks!==0){approveButton.disabled=true;approveButton.title='Unified quality gate must pass before approval.';}
 for(const [id,decision] of [['approve','approved'],['reject','rejected']]) document.querySelector('#'+id).onclick=async()=>{
  const reason=decision==='rejected'?prompt('Lý do từ chối?')??'Rejected by reviewer':'Approved by reviewer';
  const result=await fetch('/api/decision',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({decision,reason,commit:d.commit??null})});
  document.querySelector('#decision').textContent=result.ok?'Đã ghi nhận: '+decision:'Không thể ghi quyết định.';
 };
}
load();
</script></html>`;
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "GET" && url.pathname === "/") { res.writeHead(200,{"content-type":"text/html; charset=utf-8"});res.end(html);return; }
    if (req.method === "GET" && url.pathname === "/api/review") {
      const review = JSON.parse(await readFile(resolve(root,"review.json"),"utf8"));
      try { review.verification = JSON.parse(await readFile(resolve(root,"verification.json"),"utf8")); }
      catch(error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      res.writeHead(200,{"content-type":"application/json"});res.end(JSON.stringify(review));return;
    }
    if (req.method === "GET" && url.pathname.startsWith("/artifacts/")) { const name=decodeURIComponent(url.pathname.slice(11));const path=resolve(root,name);if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);res.end();return;}const data=await readFile(path);res.writeHead(200,{"content-type":mime[extname(path)]??"application/octet-stream","x-content-type-options":"nosniff"});res.end(data);return; }
    if (req.method === "POST" && url.pathname === "/api/decision") {
      let body="";for await(const chunk of req)body+=chunk.toString();
      if(body.length>8000){res.writeHead(413);res.end();return;}
      const value=JSON.parse(body) as {decision?:string;reason?:string;commit?:string|null};
      if(!["approved","rejected"].includes(value.decision??"")){res.writeHead(400);res.end("Invalid decision");return;}
      if(value.decision==="approved"){
        const review=JSON.parse(await readFile(resolve(root,"review.json"),"utf8"));
        let verification;
        try { verification=JSON.parse(await readFile(resolve(root,"verification.json"),"utf8")); }
        catch { res.writeHead(409);res.end("Unified verification report is required before approval");return; }
        if(verification.qualityGate?.status!=="passed"||verification.qualityGate?.failedChecks!==0||verification.commit!==review.commit||value.commit!==review.commit){
          res.writeHead(409);res.end("Approval blocked: quality gate failed or report commit does not match review commit");return;
        }
      }
      await writeFile(resolve(root,"decision.json"),JSON.stringify({...value,decidedAt:new Date().toISOString()},null,2));
      res.writeHead(200,{"content-type":"application/json"});res.end(JSON.stringify({ok:true}));return;
    }
    res.writeHead(404);res.end("Not found");
  } catch(error){res.writeHead(500,{"content-type":"text/plain"});res.end(error instanceof Error?error.message:"Server error");}
});
server.listen(port,"127.0.0.1",()=>process.stdout.write("Review dashboard: http://127.0.0.1:"+port+"\n"));
