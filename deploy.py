import os
import json,sys,urllib.request,os
root=os.path.dirname(os.path.abspath(__file__)); T='team_FTMfi6ROBtWLXVRGzGjKmHLD'
files=[]
for f in ['index.html','rules.js','engine.js','spades.js','hearts.js','tarneeb.js','api/game.js','avatar-options.js','characters.js','manifest.json']:
    files.append({'file':f,'data':open(os.path.join(root,f),encoding='utf-8').read(),'encoding':'utf-8'})
import base64
for f in ['icon-180.png','icon-512.png']:
    files.append({'file':f,'data':base64.b64encode(open(os.path.join(root,f),'rb').read()).decode(),'encoding':'base64'})
files.append({'file':'package.json','data':json.dumps({'name':'hand-card-game','private':True,'version':'1.0.0','dependencies':{'@vercel/blob':'2.9.0'},'engines':{'node':'22.x'}}),'encoding':'utf-8'})
body={'name':'hand-card-game','project':'hand-card-game','target':'production','files':files,'projectSettings':{'framework':None,'buildCommand':None,'outputDirectory':None,'installCommand':None}}
req=urllib.request.Request(f'https://api.vercel.com/v13/deployments?teamId={T}&skipAutoDetectionConfirmation=1',data=json.dumps(body).encode(),method='POST',headers={'Authorization':'Bearer '+(os.environ.get('VERCEL_TOKEN') or open(os.path.join(root,'.vt')).read()).strip(),'Content-Type':'application/json'})
try:
    d=json.load(urllib.request.urlopen(req))
    print({k:d.get(k) for k in ['id','url','readyState','alias']})
except urllib.error.HTTPError as e:
    print(e.code,e.read().decode()[:600])
