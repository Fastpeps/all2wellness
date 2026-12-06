const http=require('http'),fs=require('fs'),path=require('path'),url=require('url');
const handler=require('../api/game.js'), root=path.join(__dirname,'..');
http.createServer((req,res)=>{
  const u=url.parse(req.url,true);
  if(u.pathname==='/api/game'){
    let body='';req.on('data',d=>body+=d);req.on('end',()=>{
      req.query=u.query;req.body=body;
      res.status=c=>{res.statusCode=c;return res};res.json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
      handler(req,res)});return}
  const f=u.pathname==='/'?'/index.html':u.pathname;
  if(!['/index.html','/rules.js','/avatar-options.js','/characters.js','/manifest.json','/icon-180.png','/icon-512.png'].includes(f)){res.statusCode=404;return res.end()}
  res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':f.endsWith('.json')?'application/json':'text/html');res.end(fs.readFileSync(path.join(root,f)));
}).listen(4173,()=>console.log('up'));
