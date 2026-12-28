import {atelier,bronze,gold,cream,red} from './devotional.js';
import {figures} from './sculpture.js';

const {PI,sin,cos}=Math,sides=[-1,1];
// Brass prabha, lotus seat, lamps and a low offering ledge face the aisle.
// The floor walker stops before the oil lamps, clear of the icons.
export function shrineAltar(T,b,site,id){
  const isMurugan=id==='Shanmukha',isDevi=id==='Periyanayaki';
  const k=isMurugan?1.14:isDevi?1.294:.816;
  const z=isMurugan||isDevi?-.56:-.588;
  const w=isMurugan?1.674:isDevi?1.064:.892;
  const y=site.deck+.172*k;
  const a=atelier(T,b.g,id,0,y,z,k,b.granite);
  const {wire,bead,turn,lamp}=a;
  b.slab(0,site.deck+.085*k,z,w*2.19*k,.17*k,1.672*k,.66);
  b.slab(0,site.deck+.144*k,z,w*2.22*k,.057*k,1.711*k,.84);
  // Close the full width back to the chamber wall so there is no side bypass.
  const stop=isMurugan?2.77:isDevi?2.91:1.69;
  b.block(0,(site.back+stop)/2,site.width-.6,stop-site.back);
  const inset=isMurugan?2.99:isDevi?2.73:1.53;
  for(const s of sides){
    b.pillar(s*inset,site.back+1.43,site.deck,isMurugan?3.716:isDevi?3.84:2.356,.166);
    // The slender corner piers are set well behind the lamp line.
    for(const q of [-1,1]){
      const x=s*(w+.065*q);
      turn('metal',bronze,x,0,-.387,[[0,.035],[.162,.031],[.25,.021],
        [1.198,.019],[1.261,.032],[1.29,.025],[1.434,.025]],10);
    }
    for(let i=0;i<8;i++)turn('metal',i%2?gold:bronze,s*w,.432+i*.1,-.386,
      [[0,.045],[.014,.054],[.031,.054],[.038,.044]],12);
    lamp(s*w*.81,0,.574,1.089);
    turn('metal',bronze,s*w,0,-.389,[[0,.101],[.114,.101],[.201,.06],[.298,.073],
      [.337,.046],[1.269,.045],[1.321,.074],[1.398,.079],[1.426,.038]],16);
  }
  for(let j=0;j<=22;j++){
    const t=j*PI/22,s=sin(t),c=cos(t);
    const x=w*c,y=1.416+.864*s;
    wire('metal',bronze,[[x-.083*s,y+.083*c,-.408],[x+.135*c,y+.135*s,-.416],
      [x+.083*s,y-.083*c,-.408]],.014,9,5);
    bead('metal',gold,x+.096*c,y+.096*s,-.402,.025,.027,.023,6);
  }
  for(const j of [-1,0,1]){
    wire('metal',j===0?bronze:gold,Array.from({length:31},(_,i)=>{
      const t=i*PI/30;
      return [cos(t)*(w+.053*j),1.416+sin(t)*(.864+j*.052),-.389];
    }),j===0?.046:.017,42,8);
  }
  for(let i=0;i<=28;i++){
    const t=i*PI/28;
    bead('metal',gold,w*cos(t),1.416+.864*sin(t),-.342,.027,.026,.019,6);
  }
  for(let j=-12;j<=12;j++)bead('silk',j%3?cream:red,j*.04,.027,.68+.044*sin(j*8),.034,.031,.029,6);
  figures(T,b,a,id);
  a.finish();
}
