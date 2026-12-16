import * as THREE from 'three';

const mat = (color, roughness=0.85) => new THREE.MeshStandardMaterial({ color, roughness });

export function buildStadium(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // Main field and alternating grass stripes.
  const field = new THREE.Mesh(new THREE.PlaneGeometry(72, 112), mat(0x237a3b));
  field.rotation.x = -Math.PI / 2;
  field.position.y = 0;
  field.receiveShadow = true;
  group.add(field);

  const stripeMat = [0x2d9147, 0x247d3e].map(c => mat(c));
  for (let i=0; i<14; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(72, 8), stripeMat[i%2]);
    stripe.rotation.x = -Math.PI/2;
    stripe.position.set(0, 0.012, -52 + i*8);
    group.add(stripe);
  }

  const lineMat = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.7 });
  function line(x1,z1,x2,z2,width=0.16) {
    const dx=x2-x1, dz=z2-z1, length=Math.hypot(dx,dz);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,0.025,length),lineMat);
    mesh.position.set((x1+x2)/2,0.035,(z1+z2)/2);
    mesh.rotation.y=Math.atan2(dx,dz);
    group.add(mesh);
  }
  line(-35,-55,35,-55); line(-35,55,35,55);
  line(-35,-55,-35,55); line(35,-55,35,55);
  line(-35,0,35,0);
  const circle = new THREE.Mesh(new THREE.RingGeometry(9.85,10,64), lineMat);
  circle.rotation.x=-Math.PI/2; circle.position.y=0.04; group.add(circle);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.22,24), lineMat);
  spot.rotation.x=-Math.PI/2; spot.position.set(0,0.045,0); group.add(spot);

  // Penalty areas at both ends.
  for (const z of [-55,55]) {
    const sign = z < 0 ? 1 : -1;
    const box = new THREE.Mesh(new THREE.BoxGeometry(40,0.025,16), new THREE.MeshStandardMaterial({color:0xffffff, wireframe:true}));
    box.position.set(0,0.04,z-sign*8); group.add(box);
    const goalBox = new THREE.Mesh(new THREE.BoxGeometry(18,0.025,6), new THREE.MeshStandardMaterial({color:0xffffff, wireframe:true}));
    goalBox.position.set(0,0.041,z-sign*3); group.add(goalBox);
    const penaltySpot = new THREE.Mesh(new THREE.CircleGeometry(0.2,20), lineMat);
    penaltySpot.rotation.x=-Math.PI/2; penaltySpot.position.set(0,0.045,z-sign*11); group.add(penaltySpot);
  }

  // Goal at the far end, facing the player.
  const goal = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({color:0xf5f7f8, metalness:0.25, roughness:0.35});
  const postGeo = new THREE.BoxGeometry(0.32,2.5,0.32);
  for (const x of [-3.7,3.7]) {
    const post = new THREE.Mesh(postGeo,postMat); post.position.set(x,1.25,-54.4); post.castShadow=true; goal.add(post);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(7.7,0.32,0.32),postMat);
  cross.position.set(0,2.5,-54.4); cross.castShadow=true; goal.add(cross);
  const netMat = new THREE.MeshStandardMaterial({color:0xd9e6ed, transparent:true, opacity:0.27, side:THREE.DoubleSide, wireframe:true});
  const net = new THREE.Mesh(new THREE.BoxGeometry(7.3,2.35,3.0,12,8,6),netMat);
  net.position.set(0,1.22,-55.9); goal.add(net);
  group.add(goal);


// Stadium bowl tiers - lower and farther from the pitch.
const standMat = [
  mat(0x526b80),
  mat(0x405a70),
  mat(0x334b60)
];

for (let side of [-1, 1]) {
  for (let tier = 0; tier < 3; tier++) {

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(12, 3, 112),
      standMat[tier]
    );

    stand.position.set(
      side * 62,
      3 + tier * 3,
      0
    );

    stand.castShadow = true;
    stand.receiveShadow = true;
    group.add(stand);

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 0.25, 112),
      mat(0x263e55)
    );

    fascia.position.set(
      side * 62,
      1.5 + tier * 3,
      0
    );

    group.add(fascia);
  }
}
  // End stands, framing the pitch.// End stands - moved farther away from the goal.
for (let end of [-1, 1]) {
  for (let tier = 0; tier < 3; tier++) {

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(72, 4, 12),
      standMat[tier]
    );

    stand.position.set(
      0,
      5 + tier * 4,
      end * 82
    );

    stand.castShadow = true;
    stand.receiveShadow = true;
    group.add(stand);
  }
}

  // Procedural spectator crowd: colorful small capsules/spheres in rows.
  const crowdColors=[0xf4d35e,0xe76f51,0x55a6d9,0xe9edf0,0x73c6a5,0xb38bd4,0xd94f70];
  const crowdGeo=new THREE.SphereGeometry(0.34,8,6);
  for (let side of [-1,1]) {
    for(let row=0;row<3;row++) {
      const count=140;
      const inst=new THREE.InstancedMesh(crowdGeo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),count);
      const dummy=new THREE.Object3D();
      for(let i=0;i<count;i++) {
        const x=side*(39+row*7.5+(Math.random()*1.3));
        const z=-51+(i/(count-1))*102;
        dummy.position.set(x,6.1+row*5+(Math.random()*0.8),z);
        dummy.scale.set(0.9,1.4,0.8); dummy.updateMatrix();
        inst.setMatrixAt(i,dummy.matrix);
        inst.setColorAt(i,new THREE.Color(crowdColors[(Math.random()*crowdColors.length)|0]));
      }
      group.add(inst);
    }
  }

  // Floodlight towers.
  const towerMat=mat(0x566879,0.55), lampMat=new THREE.MeshBasicMaterial({color:0xfff5d6});
  for(const x of [-52,52]) for(const z of [-48,48]) {
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.5,27,8),towerMat);
    pole.position.set(x,13.5,z); pole.castShadow=true; group.add(pole);
    const bar=new THREE.Mesh(new THREE.BoxGeometry(7,1,1.2),towerMat);
    bar.position.set(x,27,z); group.add(bar);
    for(let i=0;i<5;i++) {
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.45,0.35),lampMat);
      lamp.position.set(x-2.8+i*1.4,26.8,z); group.add(lamp);
    }
  }

  // LED advertising boards along sidelines.
  const ledMat=new THREE.MeshStandardMaterial({color:0x073e50,emissive:0x087d91,emissiveIntensity:1.2});
  for(const side of [-1,1]) {
    const board=new THREE.Mesh(new THREE.BoxGeometry(0.35,1.15,78),ledMat);
    board.position.set(side*36.2,0.8,0); group.add(board);
  }

  // Sky-side banners.
  const bannerColors=[0x19a58a,0xf2bd45,0xe85d75,0x4287c9];
  for(let i=0;i<16;i++) {
    const x=-34+i*4.5;
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3),new THREE.MeshStandardMaterial({color:bannerColors[i%4],side:THREE.DoubleSide}));
    banner.position.set(x,23,-58); group.add(banner);
  }

  // A subtle animated stadium light shimmer.
  return {
    update(delta,time) {
      goal.rotation.y = 0;
      // Small crowd motion gives the stadium a living feel without expensive skeletal rigs.
      if (time) {
        group.children.forEach((obj,i) => {
          if (obj.isInstancedMesh && i%2===0) obj.position.y = Math.sin(time*1.4+i)*0.025;
        });
      }
    }
  };
}
