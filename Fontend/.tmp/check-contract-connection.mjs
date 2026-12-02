import { loadEnv } from 'vite';
import { getIntrospectionQuery, buildClientSchema, validate, parse } from 'graphql';
import { readFileSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import http from 'node:http';
const env=loadEnv('development',process.cwd(),'VITE_');
const endpoint=env.VITE_API_URL || '/graphql';
console.log('Development GraphQL endpoint:',endpoint.startsWith('http') ? new URL(endpoint).origin+new URL(endpoint).pathname : endpoint);
if(!endpoint.startsWith('http')){ console.log('Relative endpoint requires application reverse proxy.');process.exit(0); }
const url=new URL(endpoint);
const payload=JSON.stringify({query:getIntrospectionQuery()});
const data=await new Promise((resolve,reject)=>{
  const transport=url.protocol==='https:'?https:http;
  const options={method:'POST',headers:{'content-type':'application/json','content-length':Buffer.byteLength(payload)}};
  if(url.protocol==='https:' && ['localhost','127.0.0.1'].includes(url.hostname))options.rejectUnauthorized=false;
  const request=transport.request(url,options,response=>{
    let body='';response.on('data',chunk=>body+=chunk);
    response.on('end',()=>{try{resolve(JSON.parse(body));}catch{reject(new Error('GraphQL returned invalid JSON'));}});
  });
  request.setTimeout(10000,()=>request.destroy(new Error('GraphQL request timed out')));
  request.on('error',reject);request.end(payload);
});
if(!data.data?.__schema){ console.log('Introspection unavailable:',data.errors?.map(x=>x.message).join('; ') || 'missing schema');process.exitCode=1;}else{
const schema=buildClientSchema(data.data,{assumeValid:true});
const names=Object.keys(schema.getQueryType().getFields());
for(const name of ['thongKeHopDong','danhSachNhanVienHopDong','hopDongTheoNhanVien'])console.log(name+': '+names.includes(name));
const source=readFileSync('src/graphql/queries/contracts.ts','utf8');
for(const name of ['CONTRACT_EMPLOYEES','CONTRACT_STATISTICS','CONTRACT_EMPLOYEE_PAGE','CONTRACT_LIST','CONTRACT_DETAIL','CONTRACT_DASHBOARD']){
 const marker='export const '+name+' = gql'+String.fromCharCode(96);
 const start=source.indexOf(marker);if(start<0)throw new Error('Missing document '+name);
 const end=source.indexOf(String.fromCharCode(96)+';',start+marker.length);
 const document=source.slice(start+marker.length,end);

 const errors=validate(schema,parse(document));console.log(name+': '+(errors.length?errors.map(x=>x.message).join('; '):'valid'));
}
writeFileSync('.tmp/contract-live-introspection.json',JSON.stringify(data.data));
}
