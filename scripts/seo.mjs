import { readFile, writeFile } from 'node:fs/promises';
import { sign } from 'node:crypto';
import { resolve } from 'node:path';

const base = 'https://www.findmoviesubtitles.com';
const property = process.env.GSC_SITE || 'sc-domain:findmoviesubtitles.com';
const api = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(property);
const out = resolve('.seo-report.html');
const esc = v => String(v ?? 'Unavailable').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const blocks = [];
function table(title, headers, rows) {
  blocks.push(`<section><h2>${esc(title)}</h2><table><thead><tr>${headers.map(h => '<th>'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(row =>
    '<tr>'+row.map(v => '<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table>${rows.length ? '' : '<p>No matching data</p>'}</section>`);
}
async function request(url, init = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error', ...init });
  if (!res.ok) throw new Error('HTTP '+res.status);
  return res;
}
async function panel(name, fn) {
  try { await fn(); } catch (e) {
    const reason = /^HTTP \d+$/.test(e.message) ? e.message : 'Check configuration and network';
    blocks.push('<section><h2>'+esc(name)+'</h2>Unavailable · '+reason+'</section>');
    console.warn(name,reason);
  }
}
async function token() {
  if (process.env.GSC_ACCESS_TOKEN) return process.env.GSC_ACCESS_TOKEN;
  const key = JSON.parse(await readFile(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const iat = Math.floor(Date.now()/1000);
  const aud = 'https://oauth2.googleapis.com/token';
  const claims = { iss:key.client_email, scope:'https://www.googleapis.com/auth/webmasters.readonly', aud, iat, exp:iat+3600 };
  const msg = encode({alg:'RS256',typ:'JWT'})+'.'+encode(claims);
  const assertion = msg+'.'+sign('RSA-SHA256', Buffer.from(msg), key.private_key).toString('base64url');
  const body = new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion});
  return (await (await request(aud,{method:'POST',body})).json()).access_token;
}
const day = n => new Date(Date.now()-86400000*n).toISOString().slice(0,10);
const startDate=day(30), endDate=day(3);
if (process.env.GSC_ACCESS_TOKEN || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  await panel('Google Search Console', async () => {
    const auth = await token();
    const google = async (url, body) => (await request(url, {
      headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},
      method:body?'POST':'GET',body:JSON.stringify(body)
    })).json();
    for (const dimension of ['', 'query', 'page']) await panel(dimension || 'Totals', async () => {
      const result = await google(api+'/searchAnalytics/query',{startDate,endDate,dimensions:dimension?[dimension]:[],rowLimit:1000});
      const rows = result.rows || [];
      const headers = [dimension || 'Site','Clicks','Impressions','CTR','Position'];
      const format = r => [r.keys?.[0] || property,r.clicks,r.impressions,(r.ctr*100).toFixed(2)+'%',r.position.toFixed(1)];
      table(dimension?'Top '+(dimension==='query'?'queries':'pages'):'Google Search · 28 days',headers,rows.slice(0,20).map(format));
      if (dimension==='query') table('Near page one · positions 11–20', headers, rows.filter(r=>r.position>10 && r.position<=20).sort((a,b)=>b.impressions-a.impressions).slice(0,20).map(format));
      if (dimension==='page') table('Review titles · 100+ impressions, CTR below 2%',headers,rows.filter(r=>r.impressions>=100 && r.ctr<0.02).slice(0,20).map(format));
    });
    await panel('Submitted sitemaps', async () => {
      const result = await google(api+'/sitemaps');
      table('Submitted sitemaps',['Path','Last downloaded','Errors','Warnings'],(result.sitemap || []).map(s=>[s.path,s.lastDownloaded,s.errors,s.warnings]));
    });
    for (const path of ['/','/movie-subtitles','/subtitles/english']) await panel('Inspection '+path, async () => {
      const response = await google('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{inspectionUrl:base+path,siteUrl:property});
      const item=response.inspectionResult.indexStatusResult;
      table('Google index · '+path,['Verdict','Coverage','Last crawl'],[[item.verdict,item.coverageState,item.lastCrawlTime]]);
    });
  });
} else blocks.push('<section><h2>Google Search Console · unavailable</h2>Connect read-only credentials for clicks, impressions, CTR, ranking and URL inspection.</section>');
await panel('Catalog refresh', async () => {
  const data = await (await request('https://raw.githubusercontent.com/mohammedhamlaoui/findmoviessubtitles.xyz/catalog-data/inventory.json')).json();
  table('Catalog',['Last complete check date','Archived titles','Movies checked','Episodes'],[[data.refreshed || Object.values(data.checks).sort().at(-1),data.archive.length,Object.keys(data.movies).length,data.episodes.length]]);
});
await panel('Production sitemap', async () => {
  const links = async url => {
    if (new URL(url).origin !== base) throw new Error();
    return [...(await (await request(url)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'));
  };
  const maps=await links(base+'/sitemap.xml');
  if (!maps.length) throw new Error();
  const rows=[], pages=new Set();
  for (const m of maps) {
    const urls=await links(m);
    rows.push([new URL(m).pathname,urls.length]);
    urls.forEach(url=>pages.add(url));
  }
  table('Production sitemap · '+pages.size+' unique URLs',['File','URLs'],rows);
  const sample=new Set();
  for (const path of ['/','/subtitles','/guides']) {
    const html=await (await request(base+path)).text();
    for (const [,href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
      const u=new URL(href.replaceAll('&amp;','&'),base);
      if (u.origin===base && !u.search && !u.pathname.startsWith('/api/') && !u.pathname.startsWith('/title/')) sample.add(u.pathname);
    }
  }
  const failures=[];
  const queue=[...sample];
  await Promise.all(Array.from({length:3},async ()=>{
    while(queue.length) {
      const path=queue.shift();
      for (let attempt=0; attempt<3; attempt++) {
        try {
          const res=await fetch(base+path,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(6000)});
          if (res.ok) break;
          if (res.status < 500 || attempt === 2) {
            failures.push([path,res.status]);
            break;
          }
        } catch {
          if (attempt === 2) failures.push([path,'Request failed after 3 attempts']);
        }
      }
    }
  }));
  table('Navigation · '+sample.size+' paths checked, '+failures.length+' need review',['Path','HTTP'],failures);
});
await writeFile(out,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Subtitle search performance</title>
<style>body{background:#101622;color:#e3edf6;font:16px/1.5 system-ui;max-width:1060px;margin:auto;padding:4vw}section{background:#192438;border-radius:16px;margin:22px 0;padding:24px;overflow:auto}h2{font-size:20px;margin-top:0}th,small{color:#70e1c4}table{width:100%;text-align:left;border-collapse:collapse}td,th{padding:10px;border-bottom:1px solid #354258;overflow-wrap:anywhere}td:first-child{min-width:160px}</style>
<small>FIND MOVIES SUBTITLES / PRIVATE REPORT</small><h1>Search performance</h1>Generated ${new Date().toISOString()} · Google data window ${startDate} – ${endDate}${blocks.join('')}</html>`,{mode:0o600});
console.log(out);
