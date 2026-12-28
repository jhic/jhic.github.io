// "Josh goes for a sunny morning jog with two very determined, very friendly zombies."
export const meta = {
  size: [1440,810], seconds: 8, loop: true, fps: 12, still: 0,
  light: 'morning', set: {size: 10, shadowSize: 6.2, lampSize: .062},
  lens: {focus: .51, band: .285, blur: 3.4, grain: .022, vignette: .13}
};

export function build({THREE: T, kit, scene, camera, aspect, set}) {
  const {sd, op, piece} = kit;
  const {sin, cos, PI, sqrt, max, min} = Math, tau = 2*PI;
  const cream=0xfff5d9, ink=0x312332, hair=0x38272a, red=0xd94e38,
    green=0x97c765, peach=0xf8b999, navy=0x222d46, yellow=0xffbd38;
  let seed=32;
  function put(parent, o, x=0,y=0,z=0) {
    parent.add(o); o.position.set(x,y,z); return o;
  }
  const group=(parent,...p)=>put(parent,new T.Group(),...p);
  const models=new Map(), materials=new Map();
  function mat(c) {
    if(!materials.has(c)) materials.set(c,kit.clay(c,{scale:1.27,detail:.57,prints:.54,boil:.0015}));
    return materials.get(c);
  }
  function cast(parent,geometry,color,x,y,z) {
    const mesh=put(parent,new T.Mesh(geometry,mat(color)),x,y,z);
    mesh.castShadow=mesh.receiveShadow=true; return mesh;
  }
  function model(parent,key,f,b,c,d,x,y,z,opts={}) {
    if (!models.has(key)) models.set(key,piece(f,b,c,{floor:null,detail:d,seed:seed++,lumps:.65,dents:2,...opts}));
    return put(parent,models.get(key).clone(),x,y,z);
  }
  const sphere = new T.SphereGeometry(1,20,14);
  function oval(parent,c,x,y,z,a,b=a,d=a) {
    const o=cast(parent,sphere,c,x,y,z); o.scale.set(a,b,d); return o;
  }
  function block(parent,c,x,y,z,a,b,d,r) {
    const key=[c,a,b,d,r].join('/');
    return model(parent,key,sd.box(0,0,0,a,b,d,r),[-a-.04,-b-.04,-d-.04,a+.04,b+.04,d+.04],c,
      min(75,max(17,3/min(a,b,d))),x,y,z,{lumps:.36});
  }
  function rope(parent,c,points,r,end=r) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(path,Math.max(9,points.length*3),r,9,false);
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++){
      const u=Math.floor(i/10)/geo.parameters.tubularSegments;
      const v=new T.Vector3().fromBufferAttribute(a,i).lerp(path.getPointAt(u),u*(1-end/r));
      a.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
    cast(parent,geo,c,0,0,0);
    oval(parent,c,...points[0],r); oval(parent,c,...points.at(-1),end);
  }
  function sausage(parent,c,length,r,r2=r) {
    const m=max(r,r2)+.035;
    return model(parent,'limb'+[c,length,r,r2],sd.capsule([0,0,0],[0,-length,0],r,r2),
      [-m,-length-m,-m,m,m,m],c,27,0,0,0,{lumps:.35,dents:0});
  }
  function skull(parent,id,skin) {
    const zed=id!==0, head=group(parent,0,1.255,.09);
    const base=op.blend(.14,sd.ellipsoid(0,.045,0,.51,.505,.468),
      sd.ellipsoid(0,-.197,.042,.426,.33,.401),
      sd.ellipsoid(0,-.095,.452,.098,.083,.108));
    model(head,'face'+id,base,[-.59,-.61,-.56,.59,.62,.63],skin,39,0,0,0,
      {flats:9,lumps:.6,material:{hand:1,grip:.25,scale:4.2,boil:.002}});
    const eyes=[], brows=[];
    for(const s of [-1,1]) {
      oval(head,skin,s*.483,-.09,0,.105,.135,.087);
      oval(head,zed?0x588f63:0xdf796b,s*.51,-.085,.062,.055,.077,.028);
      const r=zed?(s===1?.144:.172):.128;
      if(zed) oval(head,id===1?0x53885a:0x397e76,s*.18,.017,.406,r*1.18,r*1.22,.074);
      const eye=put(head,kit.eye(r,{white:cream,pupil:0x271d22,pupilSize:zed?.36:.49}),s*.165,.02+(zed?s*.025:0),zed?.424:.406);
      eyes.push(eye);
      if(!zed) {
        const brow=group(head,s*.177,.21,.405);
        rope(brow,hair,[[-.098,-s*-.014,-s*-.038],[0,.028,0],[.088,-s*.026,-s*.039]],.027,.023);
        brows.push(brow);
        oval(head,0xf18e77,s*.303,-.145,.346,.077,.044,.031).rotation.y=s*.63;
      } else {
        for(let i=0;i<3;i++) oval(head, id===1?0x6ba14f:0x499888,s*(.29+i*.042),-.205+i*.045,.33-i*.031,.024+i*.005);
      }
    }
    const jaw=group(head,0,-.266,.402);
    jaw.rotation.x=.42;
    oval(jaw,0x472333,0,0,0,zed?.2:.111,zed?.114:.117,.048);
    oval(jaw,0xf57673,0,-.062,.032,zed?.1:.062,.037,.018);
    if(zed) {
      for(const s of [-1,1]) block(jaw,cream,s*.086,.06,.044,.037,s>0?.042:.055,.02,.016).rotation.z=s*.16;
      if(id===1) {
        const surface=(x,y)=>[x,y,.468*sqrt(1-(x/.51)**2-((y-.045)/.505)**2)+.009];
        const mark=(q,h=0)=>surface(-.355+.34*q-.027*h,.212+.131*q+.037*h);
        rope(head,0x496341,[0,.25,.5,.75,1].map(q=>mark(q)),.012);
        for(const q of [.23,.5,.77]) rope(head,0x3e4233,[mark(q,-1),mark(q),mark(q,1)],.014);
        for(let k=-1;k<=1;k++) rope(head,0x345844,[[k*.06,.508,.008],[k*.11-.034,.636,.016],[k*.132-.09,.652+.035*k,0]],.028,.014);
      } else {
        const cap=group(head,0,.347,-.048);cap.rotation.z=.24;
        oval(cap,yellow,0,.024,-.02,.49,.268,.444);
        oval(cap,0xe88b34,0,-.046,-.315,.463,.069,.44);
        oval(cap,red,0,.296,0,.064,.045,.064);
        oval(cap,0xa75b2c,0,.009,.412,.16,.082,.022);
      }
    } else {
      const crown=op.blend(.072,sd.ellipsoid(0,.318,-.086,.542,.324,.466),
        sd.ellipsoid(0,.061,-.268,.491,.453,.291),
        ...[-1,1].map(s=>sd.capsule([s*.447,.24,.027],[s*.481,-.021,.071],.085,.049)));
      model(head,'quiff',crown,[-.64,-.46,-.62,.64,.74,.51],hair,32,0,0,0,{lumps:1.25,flats:11});
      for(let i=0;i<5;i++) {
        const lock=oval(head,[0x382526,0x422e2b,0x392725,0x493330,0x382728][i],
          -.29+i*.139,.382+.086*sin(i*.85),.288-.033*Math.abs(i-2),.204,.104,.139);
        lock.rotation.z=.48-i*.075;
      }
      rope(head,hair,[[-.36,.442,.177],[-.211,.591,.144],[.057,.645,.114],[.195,.604,.108]],.098,.045);
    }
    return {head,eyes,brows,jaw};
  }

  function runner(id,skin,shirt,pants,shoe,scale,z) {
    const zombie=id!==0, root=group(scene,0,0,z);
    root.scale.setScalar(scale); root.rotation.y=1.13;
    const pelvis=group(root), chest=group(pelvis);
    const {head,eyes,brows,jaw}=skull(chest,id,skin);
    oval(pelvis,pants,0,.015,0,.297,.194,.244);
    const sweater=op.blend(.09,sd.capsule([0,.194,0],[0,.583,0],.289,.308),
      sd.ellipsoid(0,.59,0,.382,.257,.264));
    const cloth=op.scale(sweater,1,1,.88);
    const paint=(x,y,z)=>{const h=y+.017*sin(9*x+z);return h>.61||h<.08?navy:
      h>.57||h>.285&&h<.319?0x94594b:h>.474||h>.17&&h<.247?0x465b76:0x27364f};
    model(chest,'body'+id,cloth,[-.47,-.155,-.36,.47,.97,.36],shirt,39,0,0,0,zombie?{}:{paint});
    oval(chest,skin,0,.814,.027,.18,.206,.164);
    oval(chest,shirt,0,.75,.01,.252,.094,.203);
    if(id===1) {
      for(let s of [-1,1]) block(chest,cream,s*.104,.657,.212,.099,.079,.038,.032).rotation.z=s*.52;
      const tie=group(chest,0,.642,.277);
      oval(tie,navy,0,0,0,.078,.079,.063);
      block(tie,navy,0,-.233,.012,.068,.193,.038,.033).rotation.z=-.07;
      block(tie,navy,-.013,-.414,.016,.055,.055,.032,.021).rotation.z=.78;
    }
    const legs=[],arms=[];
    for(let s of [-1,1]){
      const hip=group(pelvis,.152*s,0,0);
      sausage(hip,pants,.45,.145,.113);
      const knee=group(hip,0,-.45,0);
      sausage(knee,pants,.44,.115,.095);
      const foot=group(knee,0,-.44,0);
      block(foot,shoe,0,-.016,.08,.142,.118,.232,.102);
      block(foot,cream,0,-.099,.093,.15,.048,.24,.045);
      if(!zombie)for(let i=0;i<2;i++) oval(foot,cream,0,.098-i*.01,.101+i*.069,.115,.017,.021);
      legs.push({s,hip,knee,foot});
      const shoulder=group(chest,s*.319,.584,0);
      sausage(shoulder,shirt,.357,.132,.105);
      const elbow=group(shoulder,0,-.357,0);
      sausage(elbow,zombie?skin:shirt,.321,.099,.083);
      if(!zombie) oval(elbow,0x485b78,0,-.264,0,.096,.045,.099);
      const hand=group(elbow,0,-.407,0);
      oval(hand,skin,0,0,0,.1,.138,.119);
      oval(hand,skin,-s*.066,.014,.092,.059,.088,.059);
      if(zombie) for(let k=-1;k<=1;k++) {
        oval(hand,skin,0,-.133,k*.078,.047,.101-(k===0?0:.022),.044).rotation.x=-k*.25;
      }
      arms.push({s,shoulder,elbow,hand});
    }
    const contact=put(scene,new T.Mesh(new T.PlaneGeometry(1.65*scale,.85*scale),new T.MeshBasicMaterial({
      map:shade,transparent:true,opacity:.5,color:0x572c12,depthWrite:false})));
    contact.rotation.x=-PI/2;
    const dust=[];
    for(let i=0;i<3;i++){
      const puff=oval(scene,0xffe3ad,0,0,0,.09);puff.castShadow=false; dust.push(puff);
    }
    const sweat=[];
    if(!zombie) for(let i=0;i<2;i++) {
      const drop=oval(scene,0x32c6ea,0,0,0,.05,.113,.05);
      sweat.push(drop);
    }
    return function pose(t,narrow) {
      const u=t*tau/8, a=u*[11,9,10][id]+[.28,2.25,4.6][id],
        bounce=cos(a)**2, turn=1-T.MathUtils.smoothstep(cos(u*2+.23),-.55,.1),
        stride=zombie?.43:.58;
      root.position.x=([1.72,-.45,-2.41][id]+[.29*sin(u),.225*sin(u+.68),.19*cos(2*u)][id])*(narrow?.9:1);
      pelvis.position.y=.903+.074*bounce;
      contact.position.set(root.position.x,.009,root.position.z);
      contact.material.opacity=.56-.19*bounce;
      chest.rotation.x=(zombie?.22:.168)+.039*cos(2*a);
      chest.rotation.y=-.12*cos(a);
      chest.scale.y=.978+.035*bounce;
      head.rotation.order='YXZ';
      head.rotation.y=(zombie?.68:.52-.98*turn)-root.rotation.y-chest.rotation.y;
      head.rotation.z=(zombie?(id===1?.136:-.16):-.065)+.068*sin(a);
      head.rotation.x=-.17+.05*cos(2*a+.57);
      jaw.scale.y=zombie?.85+.19*sin(a):.72+.31*turn+.1*cos(a);
      eyes.forEach((eye,i)=>{
        eye.scale.y=cos(3*u+id*1.54+.98)>.994?.09:1;
        eye.rotation.y=zombie?.36:.305-.76*turn;
        eye.rotation.x=zombie?-.158:.036;
        if(!zombie) brows[i].position.y=.205+.038*turn+(i?.02:0);
      });
      for(const {s,hip,knee,foot} of legs) {
        const p=a+(s<0?PI:0), swing=cos(p);
        // Two-link knee solve. Keep the supporting shoe flat, fold the trailing leg.
        const forward=stride*swing*(.59+.41*bounce);
        const lift=.28*max(0,-sin(p))**2+.218*max(0,-swing)**2;
        const down=min(pelvis.position.y-.145-lift,sqrt(.887**2-forward**2));
        const bend=Math.acos(T.MathUtils.clamp((forward**2+down**2-.45**2-.44**2)/(.9*.44),-1,1));
        hip.rotation.x=-Math.atan2(forward,down)-Math.atan2(.44*sin(bend),.45+.44*cos(bend));
        knee.rotation.x=bend;
        foot.rotation.x=-bend-hip.rotation.x+.71*max(0,-swing)**2-.21*max(0,swing)**3;
      }
      for(const {s,shoulder,elbow,hand} of arms) {
        shoulder.rotation.z=s*(zombie?.18:.21);
        shoulder.rotation.x=zombie?-1.37+s*.22+.12*sin(a+s):-.44+s*.98*cos(a);
        elbow.rotation.x=zombie?-.245+.115*cos(a+s):-1.38+.23*sin(a+s);
        hand.rotation.x=zombie?.39+.22*cos(a+s):0;
      }
      dust.forEach((p,i)=>{
        const f=(t*22/8+i/3+id*.31)%1;
        p.position.set(root.position.x-(.45+.8*f)*scale,.07+.26*f,root.position.z+.024*i);
        p.scale.setScalar(scale*(.1-.018*i)*sin(PI*f));
      });
      sweat.forEach((o,i)=>{
        const f=(t*1.5+i*.5)%1, r=.057*sin(PI*f)*turn;
        o.position.set(root.position.x-.38-.48*f,2.49+.26*sin(f*PI)+i*.21,z+.24);
        o.scale.set(r,r*2,r);o.rotation.z=1.11-.51*i;
      });
    };
  }
  const mask=new Uint8Array(64*64*4).fill(255);
  for(let y=0;y<64;y++) for(let x=0;x<64;x++)
    mask[4*(64*y+x)+3]=Math.round(255*max(0,1-((x-31.5)**2+(y-31.5)**2)/1024)**2);
  const shade=new T.DataTexture(mask,64,64);shade.magFilter=T.LinearFilter;shade.needsUpdate=true;
  const runners=[runner(0,peach,navy,0x405574,red,1,.27),
    runner(1,green,0xdb614c,0x4e4265,0x452f37,.915,-.17),
    runner(2,0x6bbba1,0x93649d,0x334567,0xdd7c32,.745,.27)];

  // Three loops of passing scenery. Each prop wraps outside the camera frustum.
  set.backdrop.visible=false;
  scene.background=new T.Color(0x9ed9e8);
  scene.fog=new T.Fog(0x9ed9e8,10.2,20);
  set.key.position.set(-6.2,10.7,7.9);
  set.fill.intensity=1.61;
  set.rim.intensity=1.19;
  set.key.color.set(0xffedd6);
  const moving=[];
  function track(x,z,length=20,cycles=1){
    const g=group(scene,x,0,z);
    moving.push(t=>{g.position.x=((x+length*1.5-length*cycles*t/8)%length+length)%length-length/2});
    return g;
  }
  const plane=cast(scene,new T.PlaneGeometry(50,38),0x94b954,0,-.049,0);
  plane.rotation.x=-PI/2;plane.castShadow=false;
  const path=cast(scene,kit.strip([[-1.58,-.06],[-1.47,-.01],[-1.4,0],[1.4,0],[1.47,-.01],[1.58,-.06]],24,
    {start:-12,lumps:.006,spacing:.12}),0xe4ad73,0,0,0);
  path.rotation.y=PI/2;
  const cloud=group(new T.Group());
  model(cloud,'cloud',op.blend(.23,sd.ellipsoid(0,0,0,1,.24,.28),
    sd.ellipsoid(-.32,.14,0,.47,.33,.33),sd.ellipsoid(.19,.19,0,.39,.45,.32)),
    [-1.12,-.34,-.44,1.14,.79,.43],0xfff9e7,17,0,0,0,{lumps:1.4}).castShadow=false;
  for(let i=0;i<7;i++){
    const o=put(scene,cloud.clone(),-10+i*3.36,2.91+.42*cos(3*i),-6.7);
    o.scale.setScalar(.67+.31*sin(4*i));const x=o.position.x;
    moving.push(t=>o.position.x=x+.42*sin(t*tau/8+.71*i));
  }
  for(let i=-4;i<=4;i++){
    const hill=oval(scene, i%2?0x8ab997:0x75ac92,2.88*i,-.66,-6.1+.44*sin(i),3.5,2.18+.54*cos(4*i),1.86);
    hill.castShadow=false;
  }
  function tree(i) {
    const g=track(i*3.7-9,-3.9+sin(i)*.32,22.2);
    const crown=i%2?0x639952:0x408469;
    const trunk=sausage(g,0x96623d,1.59,.127,.19);trunk.position.y=1.55;
    for(let s of [-1,1]) rope(g,0x96623d,[[0,.7,0],[s*.32,1,0],[s*.46,1.48,0]],.094,.066);
    for(let k=-1;k<=1;k++) {
      const leaf=oval(g,k?crown:(i%2?0x93b84f:0x59a777),k*.444,k?1.629:2.19,k?.016:.055,.596,k?.71:.912,.54);
      leaf.rotation.z=-k*.226;leaf.castShadow=false;
    }
    g.scale.setScalar(.68+.26*(.5+.5*cos(i*7.8)));
  }
  for(let i=0;i<6;i++)tree(i);
  for(let i=0;i<12;i++){
    const g=track(i*1.6-9.6,-2.87,19.2);
    for(let j=0;j<3;j++)oval(g,[0x7ca748,0x5b9b59,0x6ba454][j],j*.48,.02,.07*cos(i*j),.62,.53+.26*sin(i+j),.5);
  }
  for(let y of [.276,.57]) {
    const rail=cast(scene,new T.BoxGeometry(31,.087,.084),0xa5724d,0,y,-2.29);
    rail.rotation.z=.001;
  }
  const stone=new T.Group();
  model(stone,'stone',op.blend(.073,sd.box(0,.313,0,.315,.37,.116,.075),sd.ellipsoid(0,.617,0,.314,.29,.112)),
    [-.41,-.15,-.19,.41,1,.19],0xa3a2a0,23,0,0,0,{lumps:1.12});
  block(stone,0x777783,0,.605,.113,.032,.137,.017,.015);
  block(stone,0x777783,0,.645,.112,.109,.031,.016,.014);
  for(let i=0;i<2;i++)oval(stone,0x7d7d84,0,.323-.096*i,.115,.172-.035*i,.017,.012);
  const daisy=new T.Group();
  oval(daisy,0x548538,0,.127,0,.022,.173,.021).rotation.z=.128;
  for(let k=0;k<6;k++){
    const a=tau*k/6;
    oval(daisy,cream,.073*sin(a)-.019,.301+.073*cos(a),0,.039,.069,.033).rotation.z=-a;
  }
  oval(daisy,yellow,-.019,.301,.032,.058,.059,.043);
  const tuft=new T.Group();
  for(let j=-1;j<=1;j++)oval(tuft,j?0x62993a:0x82b440,j*.067,.062,0,.05,j?.121:.182,.042).rotation.z=-.58*j;
  for(let i=0;i<20;i++){
    const x=i-10, g=track(x,-2.19);
    const post=block(g,0xcd945f,0,.38,0,.081,.452,.083,.042);
    post.rotation.z=.08*cos(i*63.25);
    if(i%3===1) {
      const marker=put(g,stone.clone(),.41,-.093,.367);
      marker.rotation.z=.206*sin(i*2);marker.rotation.y=.21*cos(i*5);
      marker.scale.setScalar(.91+.152*cos(i*1.43));
    }
    for(const s of [-1,1]){
      const patch=track(x,s*(1.72+.23*sin(i*3.9)),20);
      put(patch,tuft.clone(),0,-.018,0).scale.setScalar(1+.27*sin(i));
      if((i+(s>0?1:0))%3===0) put(patch,daisy.clone(),.24,-.055,0).rotation.z=sin(i)*.25;
      if(i%2===0)oval(patch,0xb29169,-.26,-.038,-.08,.145,.101,.102);
      const peb=track(x+.25*sin(i*8),s*(.82+.435*cos(i*1.48+s)));
      oval(peb,i%3?0xc98e59:0xf0c68a,0,.001,0,.083+.03*sin(i),.011,.042);
    }
  }
  let narrow=false, current=0;
  function update(t) {
    current=t;
    for(const move of moving) move(t);
    for(const run of runners) run(t,narrow);
  }
  function resize(a) {
    narrow=a<1.47;
    kit.frame(camera,a,{target:[0,1.502,0],dir:[0,.145,1],width:narrow?6.64:7.86,height:4.04,fov:27});
    scene.fog.near=camera.position.z+1.15;scene.fog.far=scene.fog.near+9.8;
    update(current);
  }
  resize(aspect);
  return {update,resize};
}
