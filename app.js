(() => {
  const mount = document.getElementById('game');
  if (!window.THREE) {
    document.getElementById('helpTip').textContent = '3D library did not load. Check your internet connection and refresh.';
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bc9df);
  scene.fog = new THREE.Fog(0x9bc9df, 42, 115);

  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 180);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdff5ff, 0x52664b, 2.0));
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.5);
  sun.position.set(-25, 38, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
  scene.add(sun);

  const material = (color, roughness=0.85, metalness=0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  // Green landscaped training grounds
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(150,150), material(0x4c8b45));
  grass.rotation.x = -Math.PI/2; grass.receiveShadow = true; scene.add(grass);

  // A broad paved road and lighter paths
  function slab(x,y,z,w,h,d,color) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material(color));
    m.position.set(x,y,z); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m;
  }
  slab(0,0.035,2,9,0.07,92,0x555e61);
  slab(-15,0.04,-10,5,0.08,45,0xb4b39c);
  slab(15,0.04,-19,5,0.08,35,0xb4b39c);

  // Decorative grass patches and low bushes
  for(let i=0;i<90;i++){
    const x=(Math.random()-.5)*100, z=(Math.random()-.5)*100;
    if(Math.abs(x)<5 || (Math.abs(x+15)<3 && z<12)) continue;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(.12,.55,5), material(i%2?0x2d7137:0x6aa64d));
    tuft.position.set(x,.27,z); tuft.rotation.z=(Math.random()-.5)*.3; tuft.castShadow=true; scene.add(tuft);
  }
  for(let i=0;i<22;i++){
    const x=(Math.random()-.5)*78,z=(Math.random()-.5)*78;
    if(Math.abs(x)<8 && z> -20) continue;
    const bush=new THREE.Mesh(new THREE.SphereGeometry(.8+Math.random()*.5,9,7),material(i%2?0x286b39:0x397d3e));
    bush.position.set(x,.65,z);bush.scale.y=.7;bush.castShadow=true;scene.add(bush);
  }

  // Colorful buildings with roofs, windows and doors
  function building(x,z,w,d,height,wall,roof) {
    const body=slab(x,height/2,z,w,height,d,wall);
    const top=slab(x,height+.18,z,w+.45,.36,d+.45,roof);
    const door=slab(x,.95,z+d/2+.035,1.1,1.9,.08,0x49352b);
    const windowMat=material(0x9ed9e8,.28,0.1);
    for(let side=-1;side<=1;side+=2){
      for(let yy=2;yy<height-0.5;yy+=2.1){
        const win=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.0,.08),windowMat);
        win.position.set(x+side*(w/2+.045),yy,z-d*.12);scene.add(win);
      }
    }
    for(let xx=-w/2+1.3;xx<w/2-0.5;xx+=2.5){
      const win=new THREE.Mesh(new THREE.BoxGeometry(1.0,1.05,.08),windowMat);
      win.position.set(x+xx,Math.min(height-1.2,2.4),z+d/2+.05);scene.add(win);
    }
    body.castShadow=true;top.castShadow=true;
  }
  building(-13,-18,13,10,8,0xd4b77e,0x884d38);   // warm tan HQ
  building(13,-25,14,12,11,0xb8c4ca,0x334c65);  // blue-gray tower
  building(27,-5,10,12,6,0xc77f5c,0x633f37);    // terracotta building
  building(-28,-2,11,13,7,0xd9d4b9,0x54765b);   // cream building
  building(0,-43,22,8,5,0x9baf9a,0x4b684f);     // distant green facility

  // Street lamps
  for(const x of [-8,8]) for(const z of [-12,-28,8,22]){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,4,8),material(0x34434a));
    pole.position.set(x,2,z);scene.add(pole);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0xffedb1}));
    lamp.position.set(x,4,z);scene.add(lamp);
  }

  // Agent Owen: dark formal suit, white shirt, tie and shoes
  const owen=new THREE.Group(); scene.add(owen);
  const suit=material(0x172536,.55), shirt=material(0xf1f2e9), tie=material(0x9c2532,.45);
  const skin=material(0x986746), hair=material(0x17191d), shoes=material(0x10151a,.45);
  function part(parent, geometry, mat, x,y,z){
    const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  // torso and jacket
  part(owen,new THREE.BoxGeometry(.82,1.0,.42),suit,0,1.35,0);
  part(owen,new THREE.BoxGeometry(.28,.78,.44),shirt,0,1.39,-.018);
  part(owen,new THREE.ConeGeometry(.105,.55,4),tie,0,1.35,-.25);
  // lapels
  const lapelGeo=new THREE.BoxGeometry(.2,.62,.06);
  const lapelL=part(owen,lapelGeo,material(0x25394e),-.19,1.48,-.24);lapelL.rotation.z=-.22;
  const lapelR=part(owen,lapelGeo,material(0x25394e),.19,1.48,-.24);lapelR.rotation.z=.22;
  // neck and head
  part(owen,new THREE.CylinderGeometry(.12,.14,.2,10),skin,0,1.95,0);
  part(owen,new THREE.SphereGeometry(.29,16,12),skin,0,2.23,0);
  part(owen,new THREE.SphereGeometry(.295,16,10),hair,0,2.39,.015).scale.set(1,.55,1);
  // arms
  const armL=part(owen,new THREE.CapsuleGeometry(.12,.62,4,8),suit,-.55,1.38,0);armL.rotation.z=-.12;
  const armR=part(owen,new THREE.CapsuleGeometry(.12,.62,4,8),suit,.55,1.38,0);armR.rotation.z=.12;
  part(owen,new THREE.SphereGeometry(.12,10,8),skin,-.57,1.0,0);
  part(owen,new THREE.SphereGeometry(.12,10,8),skin,.57,1.0,0);
  // legs and polished shoes
  const legL=part(owen,new THREE.CapsuleGeometry(.16,.68,4,8),suit,-.22,.55,0);
  const legR=part(owen,new THREE.CapsuleGeometry(.16,.68,4,8),suit,.22,.55,0);
  part(owen,new THREE.BoxGeometry(.32,.16,.55),shoes,-.22,.12,-.08);
  part(owen,new THREE.BoxGeometry(.32,.16,.55),shoes,.22,.12,-.08);
  // small red pocket detail
  part(owen,new THREE.BoxGeometry(.13,.05,.025),tie,.23,1.55,-.23);

  // Blue objective beacon and animated ring
  const beacon= new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.16,24),material(0x157db2,.35,.2));
  beacon.position.set(23,.12,-39);scene.add(beacon);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.95,.065,8,40),new THREE.MeshBasicMaterial({color:0x4de2ff}));
  ring.rotation.x=Math.PI/2;ring.position.set(23,.25,-39);scene.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.42,4,16,1,true),new THREE.MeshBasicMaterial({color:0x43dfff,transparent:true,opacity:.22,side:THREE.DoubleSide}));
  beam.position.set(23,2.1,-39);scene.add(beam);

  // Clouds and sun for a bright outdoor scene
  const sunBall=new THREE.Mesh(new THREE.SphereGeometry(3,16,12),new THREE.MeshBasicMaterial({color:0xffe4a0}));
  sunBall.position.set(-38,42,-70);scene.add(sunBall);

  let jumpVelocity=0, grounded=true, complete=false;
  const keys={};
  const tip=document.getElementById('helpTip');
  function announce(text){tip.textContent=text;clearTimeout(announce.timer);announce.timer=setTimeout(()=>tip.textContent='Move Owen with the controls. Explore the green compound.',3800);}
  function jump(){if(grounded){jumpVelocity=7.2;grounded=false;}}
  document.getElementById('jumpBtn').addEventListener('click',jump);
  addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' ')jump();});
  addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
  const keyFor={forward:'w',back:'s',left:'a',right:'d'};
  document.querySelectorAll('[data-move]').forEach(btn=>{
    const key=keyFor[btn.dataset.move];
    btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;btn.setPointerCapture(e.pointerId);});
    const release=()=>keys[key]=false;
    btn.addEventListener('pointerup',release);btn.addEventListener('pointercancel',release);btn.addEventListener('lostpointercapture',release);
  });

  const panel=document.getElementById('satellitePanel');
  document.getElementById('satelliteBtn').onclick=()=>{panel.classList.remove('hidden');announce('Headquarters: satellite training feed connected.');};
  document.getElementById('closeSatellite').onclick=()=>panel.classList.add('hidden');
  panel.addEventListener('click',e=>{if(e.target===panel)panel.classList.add('hidden');});

  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),.04);
    const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
    const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    const direction=new THREE.Vector3(side,0,-forward);
    if(direction.lengthSq()>0){
      direction.normalize();
      owen.position.addScaledVector(direction,6*dt);
      owen.rotation.y=Math.atan2(direction.x,-direction.z);
      // gentle walking bounce
      owen.position.y=grounded?Math.abs(Math.sin(clock.elapsedTime*11))*.035:owen.position.y;
    }
    owen.position.x=THREE.MathUtils.clamp(owen.position.x,-39,39);
    owen.position.z=THREE.MathUtils.clamp(owen.position.z,-48,38);
    if(!grounded){
      owen.position.y+=jumpVelocity*dt;jumpVelocity-=18*dt;
      if(owen.position.y<=0){owen.position.y=0;jumpVelocity=0;grounded=true;}
    }
    const target=new THREE.Vector3(owen.position.x,owen.position.y+1.35,owen.position.z);
    const desired=target.clone().add(new THREE.Vector3(0,5.3,9.5));
    camera.position.lerp(desired,.085);camera.lookAt(target);
    ring.rotation.z+=dt*1.25;beam.material.opacity=.15+Math.sin(clock.elapsedTime*2)*.07;
    if(!complete && owen.position.distanceTo(new THREE.Vector3(23,0,-39))<2.2){
      complete=true;
      document.getElementById('missionText').textContent='MISSION 01 — COMPLETE';
      announce('MISSION COMPLETE! Owen reached the training beacon.');
    }
    renderer.render(scene,camera);
  }
  camera.position.set(0,6,12);camera.lookAt(0,1,0);
  animate();

  addEventListener('resize',()=>{
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
  });
})();