// Build five-view comparisons using Node built-ins and a local headless browser.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
process.chdir(__dirname);
const folder=path.resolve(process.argv[2]);
const data=JSON.parse(fs.readFileSync(folder+'/scores.json'));
const chrome=process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
function render({rank,id,loss,slug}){

    const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle='#102235';ctx.fillRect(0,0,w,h);ctx.fillStyle='#d7fff4';ctx.font='bold 16px system-ui';return ctx};
    const clip=MAT_CLIPS[slug],scene=window.study??=makeMatScene(stage,clip);
    if(!rank)window.summary=canvas(870,650);
    const grid=canvas(1620,906),jpg=c=>c.canvas.toDataURL('image/jpeg',.92).split(',')[1];
    grid.fillText(slug.toUpperCase()+'    /    '+id+'     •     Score '+loss.toFixed(2)+'     /     Jolt 5.5',18,26);
    ['coach','overhead','hands','feet','side'].forEach((view,i)=>{
     const full=i<2||i===4;scene.focus(full?'full':view);scene.zoom(full?1:2.25);if(full)scene.view(view);
     const times=clip.steps.map(s=>s.t); if(times.length===5)times.splice(3,0,6);if(times.length>6)times.splice(1,1),times.splice(4,1);
     times.forEach((time,j)=>{
       scene.draw(time);const x=j*270,y=42+i*173;
       grid.drawImage(stage.firstChild,x,y,268,169);
       grid.fillStyle='#102235dc';grid.fillRect(x,y,142,23);grid.fillStyle='#f1fffd';grid.font='bold 13px system-ui';grid.fillText(view.toUpperCase()+'   '+time.toFixed(1)+'s',x+6,y+16);
       if(j===[3,5,3,4,2][i]&&i<4)summary.drawImage(stage.firstChild,70+[2,3,0,1][i]*200,rank*130,198,127);
     });
    });
    summary.fillText(id,4,rank*130+65);
    scene.focus('full');scene.zoom(1);scene.view('coach');scene.draw(4.8);
    return [jpg(grid),rank===4?jpg(summary):null,stage.firstChild.toDataURL('image/jpeg',.95).split(',')[1]]
   
}
const url=p=>pathToFileURL(path.resolve(p)).href;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bjj-review-'));
try{
 for(const g of data.generations){
  const base=folder+'/round-'+String(g.round).padStart(2,'0')+'/';
  const rows=g.rows.slice(0,5);
  let doc='<!doctype html><meta charset="utf-8"><body style="margin:0"><div id="stage" style="width:640px;height:400px"></div>';
  const script=p=>'<script src="'+url(p)+'"></script>';
  for(const s of ['build/three.min','scene','moves','extra'])doc+=script('../assets/'+s+'.js');
  doc+='<script>const render='+render.toString()+';const results=[];</script>';
  for(const [rank,{id,loss}] of rows.entries()){
   if(!/^\d+-\d+$/.test(id)||!Number.isFinite(loss))throw Error('Invalid candidate');
   doc+=script(base+id+'.js')+'<script>results.push(render('+JSON.stringify({rank,id,loss,slug:data.slug})+'))</script>';
  }
  doc+='<script>document.body.textContent="RESULTS"+JSON.stringify(results)+"ENDRESULTS"</script>';
  const file=path.join(tmp,'review.html');
  fs.writeFileSync(file,doc);
  const html=execFileSync(chrome,['--headless','--no-first-run','--no-default-browser-check','--disable-background-networking','--user-data-dir='+tmp+'/profile','--enable-gpu','--use-angle=metal','--enable-unsafe-swiftshader','--dump-dom',url(file)],{encoding:'utf8',maxBuffer:32e6,timeout:160000,stdio:['ignore','pipe','pipe']});
  const images=JSON.parse(html.split('RESULTS')[1].slice(0,-3));
  if(images.length!==rows.length)throw Error('Incomplete render on round '+g.round);
  for(const [i,[sheet,mini,preview]] of images.entries()){
   fs.writeFileSync(base+rows[i].id+'.jpg',Buffer.from(sheet,'base64'));
   fs.writeFileSync(base+rows[i].id+'-drive.jpg',Buffer.from(preview,'base64'));
   if(mini)fs.writeFileSync(base+'review.jpg',Buffer.from(mini,'base64'));
  }
  console.log('Rendered round',g.round);
 }
}finally{fs.rmSync(tmp,{force:true,recursive:true,maxRetries:3})}
