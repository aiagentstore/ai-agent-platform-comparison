import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const data=JSON.parse(read('docs/platforms.json'))
const code=['const data='+JSON.stringify(data).replaceAll('<','\\u003c'),read('src/model.mjs').replaceAll('export function','function'),read('src/app.js'),read('src/chart.js'),'setup()\nrender()'].join('\n')
const shell=read('src/shell.html').replace('/*STYLE*/',()=>read('src/style.css')).replace('/*APP*/',()=>code)
if(code.includes('</script'))throw Error('Unexpected script tag')
writeFileSync('docs/index.html',shell)
