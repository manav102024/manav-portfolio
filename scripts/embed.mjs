import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const assets={}
for(const file of readdirSync('web')){
 let bytes=readFileSync('web/'+file)
 if(file==='index.html')bytes=Buffer.from(bytes.toString().replace('<head>','<head><script>window.hostedBrief=true</script>'))
 assets[file]=bytes.toString('base64')
}
writeFileSync('worker/index.js','const assets='+JSON.stringify(assets)+';\n'+readFileSync('worker/app.mjs','utf8'))
