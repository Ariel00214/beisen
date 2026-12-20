import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
test('Node serves WASM binary with correct type and missing assets as 404',async()=>{
  const port=20000+Math.floor(Math.random()*30000);
  const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
  try{
    await Promise.race([once(child.stdout,'data'),once(child,'error').then(([e])=>Promise.reject(e))]);
    const home=await fetch('http://127.0.0.1:'+port);assert.equal(home.status,200);assert.match(await home.text(),/month-picker/);
    const wasm=await fetch('http://127.0.0.1:'+port+'/ocr/tesseract-core-simd-lstm.wasm');
    assert.equal(wasm.status,200);assert.equal(wasm.headers.get('content-type'),'application/wasm');
    const reader=wasm.body.getReader(),chunk=await reader.read();assert.deepEqual([...chunk.value.slice(0,4)],[0,97,115,109]);await reader.cancel();
    const missing=await fetch('http://127.0.0.1:'+port+'/ocr/missing.wasm');assert.equal(missing.status,404);
  }finally{child.kill();}
});
