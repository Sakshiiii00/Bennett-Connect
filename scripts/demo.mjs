import {readFile,writeFile} from 'node:fs/promises';

const read=name=>readFile('public/'+name,'utf8');
const [html,style,campus,svg]=await Promise.all(['index.html','styles.css','campus.css','favicon.svg'].map(read));
const modules=await Promise.all(['data.js','matching.js','campus-model.js','campus-cover.js','planner.js','wallpapers.js','workspace.js','chat.js','interactions.js','calls.js','app.js'].map(read));
const script=modules.map((content,index)=>{
  const body=content.replace(/^import .*;\r?\n/gm,'').replace(/^export (?=(?:const|function) )/gm,'');
  return index===0?body.replace('const rooms=','const seedRooms='):body;
}).join('\n');
const result=html
  .replace('<link rel="stylesheet" href="/styles.css">',()=>'<style>'+style.replace(/^@import[^\n]+\n/,'')+'\n'+campus+'</style>')
  .replace('<link rel="stylesheet" href="/campus.css">','')
  .replace('<script type="module" src="/app.js"></script>','')
  .replace('href="/favicon.svg"','href="data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'"')
  .replace('</body>',()=>'<script type="module">'+script+'</script></body>');

await writeFile('BennettConnect_Demo.html',result);
console.log('Created standalone Bennett Connect demo');
