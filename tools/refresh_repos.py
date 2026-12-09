"""Build-time public metadata refresh. Atomic write only after every account succeeds."""
from pathlib import Path
from urllib.request import Request,urlopen
import argparse,os,json,datetime,hashlib,html
parser=argparse.ArgumentParser();parser.add_argument('--root',default=os.environ.get('VICE_ROOT',str(Path(__file__).resolve().parent.parent)));parser.add_argument('--fixture',help='Optional local fixture for deterministic tests');args=parser.parse_args();P=Path(args.root)
def read_export(file,name):return json.JSONDecoder().raw_decode((P/file).read_text().split('export const '+name+'=',1)[1])[0]
accounts=['ndnima','alireza-bokharaei','ostovar04'];old=read_export('js/repos.js','repositories');byurl={r['url']:r for r in old};output=[];facts=[];pending_covers={}
fixtures=json.loads(Path(args.fixture).read_text()) if args.fixture else None
headers={'User-Agent':'Vice-Odyssey-Public-Metadata','Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
if os.environ.get('GITHUB_TOKEN'):headers['Authorization']='Bearer '+os.environ['GITHUB_TOKEN']
def get(path):
 with urlopen(Request('https://api.github.com/'+path,headers=headers),timeout=30) as r:return json.load(r)
for owner,account in enumerate(accounts):
 if fixtures is not None:rows=fixtures[account]
 else:
  rows=[];page=1
  while True:
   batch=get(f'users/{account}/repos?type=owner&per_page=100&page={page}&sort=created');rows+=batch
   if len(batch)<100:break
   page+=1
 # Preserve existing order and image assignments; append new repositories deterministically.
 order={r['url']:i for i,r in enumerate(old)};rows.sort(key=lambda r:(order.get(r['html_url'],100000),r['name'].lower()))
 for r in rows:
  url=r['html_url'];name=r['name'];fork=r['fork'];lang=r.get('language') or 'GitHub';prev=byurl.get(url,{});upstream=None
  if fork:
   detail=r if fixtures is not None else get('repos/'+account+'/'+name);parent=detail.get('parent') or {};upstream=parent.get('html_url') or prev.get('upstream');upstream_name=parent.get('full_name') or prev.get('upstreamName')
  else:upstream_name=None
  image=prev.get('image')
  if not image:
   digest=hashlib.sha256(url.encode()).hexdigest();image='repo-auto-'+digest[:12]+'.svg';accent='#'+digest[:6];title=html.escape(name);pending_covers[image]=f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#111820"/><path d="M-200 900L900-200M-150 1150L1150-150" stroke="{accent}" stroke-width="180" opacity=".24"/><circle cx="400" cy="420" r="180" fill="none" stroke="{accent}" stroke-width="2"/><text x="65" y="740" fill="#e8dfd4" font-family="monospace" font-size="26" textLength="670" lengthAdjust="spacingAndGlyphs">{title}</text><text x="65" y="800" fill="#aaa096" font-family="monospace" font-size="17">PUBLIC REPOSITORY / {account}</text></svg>'
  output.append({'title':name,'owner':owner,'image':image,'status':{'fa':'فورک' if fork else 'مخزن عمومی','en':'Fork' if fork else 'Public repo'},'summary':{'fa':('فورک عمومی' if fork else 'مخزن عمومی')+' · '+lang,'en':('Public fork' if fork else 'Public repository')+' · '+lang},'desc':{'fa':f'مخزن عمومی {name} در حساب @{account}. '+('این مخزن فورک است؛ مالکیت پروژهٔ اصلی یا مشارکت در بالادست ادعا نمی‌شود.' if fork else 'ایجاد مستقل محتوا یا نقش دقیق اعضا از صرفِ وجود مخزن نتیجه‌گیری نمی‌شود.'),'en':f'Public repository {name} under @{account}. '+('This is a fork; original authorship or upstream contributions are not implied.' if fork else 'Repository ownership alone does not establish independent authorship or a specific contribution role.')},'tech':lang+' / '+('FORK' if fork else 'REPOSITORY'),'url':url,'kind':'fork' if fork else 'repository','upstream':upstream,'upstreamName':upstream_name,'stars':r.get('stargazers_count',0),'archived':bool(r.get('archived',False))})
  facts.append({'name':name,'owner':owner,'url':url,'created':r['created_at'],'updated':r['updated_at'],'language':lang,'fork':fork})
for file,content in [('js/repos.js','export const repositories='+json.dumps(output,ensure_ascii=False)+';\n'),('js/facts.js','export const facts='+json.dumps(facts,ensure_ascii=False)+';\n'),('assets/repo-refresh.json',json.dumps({'updated':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'repositories':len(output),'forks':sum(r['kind']=='fork' for r in output),'source':'GitHub public REST API' if fixtures is None else 'Local test fixture'},indent=2))]:
 p=P/file;tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(content);tmp.replace(p)
for name,cover in pending_covers.items():(P/'assets'/name).write_text(cover)
print('Refreshed',len(output),'public repositories;',sum(r['kind']=='fork' for r in output),'forks. Existing covers preserved.')
