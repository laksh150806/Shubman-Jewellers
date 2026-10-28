import http from 'node:http';
import worker from '../dist/server/index.js';
const server=http.createServer(async(req,res)=>{try{const request=new Request('http://localhost:4174'+req.url,{method:req.method});const response=await worker.fetch(request,{},{});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch(e){res.writeHead(500);res.end('Preview failed');console.error(e.message)}});server.listen(Number(process.env.PORT)||4174,'0.0.0.0',()=>console.log('Preview server listening'));
