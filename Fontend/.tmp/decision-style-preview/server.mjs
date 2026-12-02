import { createServer } from 'vite'; import vue from '@vitejs/plugin-vue'; import path from 'node:path';
const base=process.cwd(),root=path.join(base,'.tmp/decision-style-preview');
const server=await createServer({configFile:false,root,plugins:[vue()],resolve:{alias:[
{find:'@/services/modules/decision-directory.service',replacement:path.join(root,'directory.ts')},
{find:'@/composables/useEmployeeDecisionPermission',replacement:path.join(root,'permission.ts')},
{find:'@',replacement:path.join(base,'src')}]},server:{host:'127.0.0.1',port:5189,strictPort:true,fs:{allow:[base]}}});
await server.listen(); console.log('Decision style preview listening at http://127.0.0.1:5189');
