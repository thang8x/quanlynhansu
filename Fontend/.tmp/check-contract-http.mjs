import https from 'node:https';
const endpoint=new URL('https://localhost:7070/graphql');
async function request(method,body,headers={}) {
 const payload=body?JSON.stringify(body):'';
 return new Promise((resolve,reject)=>{
  const req=https.request(endpoint,{method,rejectUnauthorized:false,headers:{...headers,...(payload?{'content-type':'application/json','content-length':Buffer.byteLength(payload)}:{})}},res=>{
   let text='';res.on('data',chunk=>text+=chunk);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,text}));
  });req.setTimeout(10000,()=>req.destroy(new Error('Request timed out')));req.on('error',reject);req.end(payload);
 });
}
for(const origin of ['http://127.0.0.1:5173','http://localhost:5173']){
 const result=await request('OPTIONS',null,{origin,'access-control-request-method':'POST','access-control-request-headers':'authorization,content-type'});
 if(result.headers['access-control-allow-origin']!==origin)throw new Error('CORS rejected '+origin);
 console.log('CORS '+origin+': valid');
}
for(const query of ['{ thongKeHopDong { tongNhanVien tongHopDong dangHieuLuc sapHetHan ngayThongKe } }','{ danhSachNhanVienHopDong(input:{pageIndex:1,pageSize:10}) { totalRecords items { maNhanVien soLuongHopDong } } }','{ hopDongTheoNhanVien(maNhanVien:"000001",pageIndex:1,pageSize:10) { totalRecords items { id } } }']){
 const result=await request('POST',{query});const json=JSON.parse(result.text);
 const codes=(json.errors||[]).map(error=>error.extensions?.code);
 if(!codes.some(code=>['AUTH_NOT_AUTHENTICATED','AUTH_NOT_AUTHORIZED','UNAUTHENTICATED'].includes(code)))throw new Error('Unexpected unauthenticated response: '+JSON.stringify(codes));
 console.log('Live API validation and authentication: '+codes.join(', '));
}
