// The eastern extension above the hall. Distances run east from the centre
// of the sanctum. The hall roof is at 9.375 m, the side stair centres at 14.3.
// The front elevation locates the openings. Opposite oblique views give the
// offsets of the three ledges, exposed upper porch and wider side returns.
export function eastPorch({T,g,kit,Z,aged,east,batch,stonePhoto,mould,fan}){
  const {sin,cos,PI}=Math;
  const stone=kit.materials.trim.map;
  const stoneMaterial=stonePhoto(T,kit.photos.get('south').map,1.59,.01,stone);
  // Carry mineral variation continuously across the joints. Darken the
  // deep reveals behind the two foremost masonry posts.
  const graniteShader=stoneMaterial.onBeforeCompile;
  stoneMaterial.onBeforeCompile=shader=>{
    graniteShader(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 p = cutPosition - vec3(0.,0.,${Z.toFixed(3)});
      vec2 face = vec2(p.x + p.z * .776, p.y);
      float flecks = texture2D(mineralMap,face*.87).g;
      float weather = texture2D(mineralMap,face*.231).r;
      float wash = texture2D(mineralMap,face*vec2(.357,.086)).r;
      float shadow = (1. - smoothstep(1.64,1.88,abs(p.x))) *
        (1. - smoothstep(17.0,19.18,p.z)) * smoothstep(9.2,9.39,p.y);
      float streak = smoothstep(.25,.73,wash)*(.41+.59*weather);
      diffuseColor.rgb *= (.834 + .49*flecks + .49*weather - .48*streak) * (1.-.82*shadow);
      totalEmissiveRadiance *= 1.0-.83*shadow;
      #include <color_fragment>
    `);
  };
  stoneMaterial.customProgramCacheKey=()=> 'vimana-east-porch';
  const south=batch(T,g,stoneMaterial);
  const S=(l,t,r,b)=>[(1650+l/.8)/2304,(1340+t/.8)/3072,(1650+r/.8)/2304,(1340+b/.8)/3072];
  const E=(l,t,r,b)=>[(170+l/.85)/2047,(1220+t/.85)/3072,(170+r/.85)/2047,(1220+b/.85)/3072];
  const plain=S(267,217,418,307),joint=S(241,208,430,316),edge=S(280,352,450,366);
  const shaft=S(299,422,319,505),band=S(266,330,451,363);
  const back=11.58,front=18.82,top=20.61;
  const section=(x,d,y,w,l,profile,tex,light=1)=>{
    const rows=profile.map(([h,overhang,a])=>[h+y,w/2+overhang,l/2+overhang,a*light]);
    mould(south,[x,Z+d,0],rows,tex,5,.022);
  };
  // Close the horizontal beds of each stone so the soffits are visible
  // from below and shadow the capitals and jambs underneath.
  function slab(x,d,y,w,l,h,tex=plain,light=1){
    const b=Math.min(.027,h*.16,l*.22,w*.22);
    section(x,d,y,w,l,[[0,-Math.min(w,l)/2,.42],[0,-b,.61],[b,0,.79],
      [h-b,0,1],[h,-b,1.04],[h,-Math.min(w,l)/2,.92]],tex,light);
  }
  function cornice(x,d,y,w,l,light=1){
    section(x,d,y,w,l,[[0,0,.37],[.046,.036,.65],[.074,.147,.534],[.124,.154,.94],
      [.148,.119,.756],[.188,.226,.51],[.261,.283,.78],[.356,.284,1.13],
      [.416,.24,1.083],[.45,.187,1],[.458,0,.784]],band,light);
    slab(x,d,y+.43,w+.342,l+.342,.092,edge,light);
  }
  function pillar(x,d,y,h,w,light=1){
    const rows=[[0,.633,.68],[.038,.66,1],[.064,.579,.85],[.084,.537,1],[.105,.5,.781],
      [.738,.494,.98],[.752,.571,.62],[.79,.58,.89],[.807,.461,1.07],
      [.828,.461,.662],[.848,.607,.81],[.888,.675,1.08],[.901,.589,.741],
      [.927,.685,.579],[.94,.731,.92],[.976,.735,.993],[1,.808,.57]];
    mould(south,[x,Z+d,0],rows.map(([v,r,a])=>[y+h*v,r*w,r*w,a*light]),shaft,5,.071);
  }
  function panel(mesh,uv,x,d,y,w,h,angle,height,steps=20){
    const [u0,v0,u1,v1]=uv;
    mesh.grid(steps,steps,(u,v)=>{
      const dx=(u-.5)*w,r=height(u,v);
      return [x+dx*cos(angle)+r*sin(angle),y+v*h,Z+d-dx*sin(angle)+r*cos(angle),
        u0+(u1-u0)*u,v1+(v0-v1)*v,.84+.16*sin(v*PI)];
    });
  }
  // North return. Each horizontal ring runs from the recessed stone
  // through the front of the carving and back again. Register the two
  // figures separately to remove the lean of the photographed pillars.
  function raisedFigure(d,y,w,h,second=false){
    const [left,top,right,bottom]=second?S(421,442,445,492):S(334,434,360,499);
    const back=9.674;
    function relief(rows,projection){
      // Taper the end rings into the backing to close the underside of
      // the raised knee and hands when viewed from the bottom of the stair.
      const [lo,lc]=rows[0],[hi,hc]=rows.at(-1);
      rows=[[lo-.004,lc,.003,0],...rows,[hi+.004,hc,.003,0]];
      south.grid(20,rows.length-1,(u,v)=>{
        const [t,centre,radius,depth=1]=rows[Math.round(v*(rows.length-1))];
        const angle=(u-.5)*2*PI;
        const q=centre+radius*sin(angle);
        const front=cos(angle);
        const x=back+w*(.74*projection*depth*front-.006);
        const sample=q+(second?.34:.227)*(.5-t);
        return [x,y+t*h,Z+d-w*(q-.5),left+(right-left)*sample,
          bottom+(top-bottom)*t,.882+.186*front];
      });
    }
    relief([[.002,.499,.389,.66],[.033,.511,.421],[.071,.509,.364],[.086,.504,.34,.34]],.224);
    // Supporting leg, raised foot and the pedestal below it.
    relief([[.051,.327,.119],[.099,.326,.076],[.147,.315,.068],[.246,.296,.086],
      [.328,.302,.069],[.373,.303,.095],[.454,.331,.11],[.527,.382,.077,.45]],.216);
    relief([[.067,.694,.159],[.104,.697,.152],[.134,.706,.102],[.175,.707,.118,.46]],.175);
    relief([[.153,.683,.135,.46],[.184,.661,.124],[.222,.629,.063],[.311,.703,.074],
      [.359,.731,.081],[.384,.699,.114],[.427,.574,.209],[.479,.439,.184],[.52,.38,.118,.52]],.282);
    // Waist cloth, torso, neck and tapered crown.
    relief([[.409,.394,.139,.62],[.467,.39,.201],[.496,.384,.218],[.521,.397,.161],
      [.54,.402,.177],[.561,.394,.139],[.602,.397,.127],[.683,.393,.199],
      [.713,.394,.202],[.732,.383,.147],[.766,.382,.078,.68]],.24);
    relief([[.737,.372,.076,.49],[.769,.373,.114],[.81,.381,.123],[.832,.381,.106],
      [.847,.374,.131],[.865,.372,.122],[.877,.371,.089],[.931,.354,.065],
      [.966,.345,.046],[.996,.34,.005,.09]],.213);
    relief([[.489,.196,.012,.18],[.514,.182,.049],[.578,.166,.043],
      [.653,.201,.065],[.69,.264,.094],[.714,.308,.041,.59]],.173);
    relief([[.571,.708,.018,.25],[.606,.679,.076],[.651,.582,.132],
      [.687,.551,.099],[.704,.519,.073,.65]],.204);
    // Headband, ears, necklace, girdle and ankle rings.
    relief([[.828,.38,.109,.8],[.839,.38,.139],[.851,.38,.134],[.855,.38,.102,.75]],.236);
    for(const x of [.259,.506])relief([[.755,x,.021],[.774,x,.044],[.802,x,.028]],.147);
    relief([[.777,.382,.021],[.793,.382,.031],[.822,.382,.024,.84]],.248);
    relief([[.679,.399,.062],[.697,.397,.134],[.73,.393,.139,.81]],.26);
    relief([[.484,.39,.213],[.497,.39,.231],[.506,.39,.212]],.267);
    relief([[.116,.319,.081],[.128,.319,.086],[.141,.319,.075]],.241);
    relief([[.203,.648,.076],[.219,.641,.087],[.227,.649,.071]],.295);
    relief([[.063,.879,.025],[.204,.862,.023],[.57,.738,.022],
      [.619,.711,.04],[.654,.689,.024],[.92,.553,.021],[.946,.547,.01,.17]],.112);
  }
  // The upper two courses span the entire roof. Split around the axis to
  // preserve a deep view to the second door behind the freestanding posts.
  const floors=[
    {base:9.34,head:12.12,half:7.12,depth:18.21,gap:.87},
    {base:12.63,head:16.36,half:9.572,depth:front,gap:1.024},
    {base:16.87,head:20.097,half:8.317,depth:18.49,gap:1.06}
  ];
  const stoneBay=(half,depth,gap,y,h)=>{
    const len=depth-back;
    for(const s of [-1,1])slab(s*(half+gap)/2,back+len/2,y,half-gap,len,h,joint);
  };
  for(const [i,{base,head,half,depth,gap}] of floors.entries()){
    const len=depth-back,h=head-base,lip=i===2?19.5:depth+.47;
    stoneBay(half,depth,i===2?1.68:gap,base,h);
    cornice(0,back+len/2,head,2*half,len);
    slab(0,back+len/2,head+.105,2*half,len,.344,plain,.86);
    slab(0,back+len/2,base-.077,2*half+.042,len+.07,.139,edge);
    // Recessed door with its own threshold. The uppermost portal looks
    // through to a small open chamber, with a band of daylight above it.
    const inner=i===2?13.78:depth-1.574;
    slab(0,inner-.12,base,gap*2+(i===2?1.4:.083),.24,h-.174,plain,.023);
    slab(0,inner+.127,base+h*.728,3.18*gap,.53,.212,band,.936);
    slab(0,inner+.166,base+h*.639,3.18*gap,.328,.135,edge,.782);
    for(const s of [-1,1]){
      pillar(s*(gap+.367),lip,base,h,.697);
      pillar(s*(gap-.077),inner+.094,base,h*.715,.224,.646);
      if(i!==2)slab(s*(gap+.369),(depth+lip)/2,base,.713,lip-depth+.128,h,shaft,.865);
      for(const offset of (i===0?[2.82,4.73]:i===1?[3.82,7.39,9.273]:[5.616,8.024]))
        pillar(s*offset,depth+.015,base,h,i===1?.438:.397);
    }
    slab(0,lip,head-.241,4.012,1.144,.309,edge);
    slab(0,lip,head+.024,4.408,1.276,.28,band);
    slab(0,lip,head+.298,4.523,1.37,.144,edge);
    slab(0,lip,base-.198,4.24,1.359,.246,band);
    for(let k=-8;k<=8;k++)slab(k*.232,lip+.593,head-.107,.122,.172,.153,shaft,.83);
    for(const s of [-1,1]){
      // Long recessed panels on the side walls are plain in both views.
      const a=s*PI/2;
      slab(s*half,back+len/2,base+.186,.164,len,.165,edge);
      slab(s*half,back+len/2,head-.197,.113,len,.149,shaft);
      if(i===2){
        for(const d of [13.192,15.891,18.218])pillar(s*half,d,base,h,.326);
        for(const d of [14.44,17.01]){
          slab(s*half,d,base+.655,.358,1.92,.297,band);
          panel(east,E(202,534,270,612),s*(half+.111),d,base+.863,1.113,1.185,a,
            (u,v)=>.133*sin(u*PI)*sin(v*PI));
        }
      }
    }
  }

  // Side entrance surrounds. Land the two piers on opposite sides of
  // the existing stair rails. No continuous wall crosses the walking route.
  for(const s of [-1,1]){
    const a=s*PI/2,X=9.563;
    for(const [near,far] of [[11.852,12.541],[16.059,18.819]]){
      const d=(near+far)/2,len=far-near;
      kit.block(s*8.248,Z+d,2.68,len);
      slab(s*8.248,d,0,2.686,len,2.92,joint,.855);
      cornice(s*8.248,d,2.32,2.696,len);
      slab(s*8.248,d,2.85,2.663,len,4.928,joint);
      pillar(s*X,far-.136,2.855,4.885,.482);
      if(len>1) pillar(s*X,near+.178,2.855,4.885,.473);
    }
    slab(s*8.276,14.3,7.158,2.632,3.578,.769,shaft,.788);
    for(const d of [12.623,15.979]){
      pillar(s*X,d,2.849,4.337,.349);
      slab(s*X,d,6.983,.587,.829,.241,edge);
    }
    // Cut the side doorway into dressed courses. Return the head and
    // capital under the overhang, keeping the stair clear at eye height.
    for(const d of [12.608,15.992]){
      slab(s*9.754,d,6.769,.513,.542,.113,band);
      for(const j of [-1,1])slab(s*9.751,d+j*.113,3.109,.052,.065,3.421,edge);
    }
    for(const [y,w,l,h] of [[7.097,.687,3.927,.19],[7.273,.851,4.245,.135],
      [7.421,.669,4.141,.193],[7.614,.822,4.391,.139]]){
      slab(s*9.585,14.301,y,w,l,h,band);
    }
    for(let k=-5;k<=5;k++){
      const d=14.3+k*.342;
      slab(s*9.749,d,7.437,.516,.219,.203,S(293,333,326,357));
    }
    for(const d of [12.332,15.481,18.475]){
      slab(s*9.813,d,8.69,.253,.71,.263,band);
      slab(s*9.791,d,9.028,.122,.611,.083,edge);
      for(const j of [-1,1])slab(s*9.786,d+j*.134,9.112,.115,.066,1.95,edge);
      slab(s*9.824,d,11.823,.279,.853,.156,band);
    }
    for(const d of [13.967,17.044]){
      for(const y of [8.71,11.476])slab(s*9.735,d,y,.73,1.919,.122,edge);
      fan(aged,s*10.017,11.487,Z+d,a,.892,.659,.186,1);
      for(const dir of [-1,1]){
        slab(s*9.772,d+dir*.794,9.181,.245,.127,1.84,shaft);
        for(const y of [9.05,10.993])slab(s*9.787,d+dir*.794,y,.401,.203,.136,band);
      }
    }
    // The broad middle panel is unfigured in the side view. Keep its
    // two slabs distinct, recessed behind the moulded stiles and cap.
    for(let k=0;k<2;k++){
      const start=12.531+k*3.019;
      const sample=k?S(346,218,428,306):S(283,216,345,304);
      panel(south,sample,s*9.627,start+1.507,13.016,2.993,2.965,a,(p,q)=>{
        const cracks=Math.min(p,1-p,q,1-q);
        return .039*Math.min(1,cracks*53)+.012*sin(PI*p)*sin(PI*q);
      },32);
    }
    for(const d of [12.508,15.539,18.581]){
      const end=d!==15.539;
      slab(s*9.644,d,12.898,end?.286:.094,end?.327:.071,3.181,shaft);
      if(end){
        slab(s*9.698,d,12.794,.39,.486,.152,edge);
        slab(s*9.671,d,15.849,.364,.407,.231,edge);
      }
    }
    for(const [y,w,h] of [[12.754,.461,.117],[12.88,.262,.103],[15.934,.347,.116],[16.092,.434,.144]])
      slab(s*9.6,15.414,y,w,6.942,h,band);
    for(const d of [13.08,15.51,17.969]){
      fan(aged,s*9.909,12.245,Z+d,a,.735,.524,.163,1);
      fan(aged,s*9.829,16.53,Z+d,a,.512,.443,.152,1);
    }
    for(const d of [14.44,17.01]){
      fan(aged,s*8.609,17.757,Z+d,a,1.146,1.129,.272,2);
      for(const j of [-1,1])pillar(s*8.416,d+j*.754,17.048,.598,.144);
    }
    // Two small deep-cut niches per return, copied from the upper pair
    // in the south elevation. The figures stand forward of the reveals.
    const middle=15.34;
    slab(s*8.213,middle,7.718,2.739,6.95,4.438,joint,.862);
    for(const y of [7.738,12.102])cornice(s*8.207,middle,y,2.774,6.966);
    slab(s*X,middle,8.256,.38,6.967,.36,S(279,524,416,549));
    for(const d of [12.36,15.491,18.467])pillar(s*X,d,8.543,3.564,.448);
    for(const [k,d] of [13.967,17.044].entries()){
      slab(s*9.594,d,8.978,.163,1.169,2.195,shaft,s>0?.823:.411);
      slab(s*9.723,d,8.818,.539,1.621,.256,band);
      for(const j of [-1,1])pillar(s*9.764,d+j*.592,9.03,2.19,.188);
      slab(s*9.785,d,11.155,.669,1.724,.223,edge);
      slab(s*9.76,d,11.349,.451,1.362,.121,shaft);
      if(s>0){
        raisedFigure(d,9.058,.932,2.067,k===1);
        continue;
      }
      panel(south,k?S(418,434,455,502):S(335,431,368,501),s*9.682,d,9.058,.932,2.067,a,
        (u,v)=>.044+.107*Math.exp(-(((u-.5)/.184)**2+((v-.804)/.158)**2))
          +.214*Math.exp(-(((u-.5)/.265)**2+((v-.575)/.229)**2))
          +.118*Math.exp(-(((Math.abs(u-.5)-.116)/.094)**2+((v-.244)/.221)**2)));
    }
  }
  // Crowning motifs follow the four bays in the head-on view. Keep the
  // small vessels free of the parapet so their silhouettes read in profile.
  function vessel(x,d,y,size){
    const profile=[[0,.115],[.064,.135],[.117,.083],[.176,.177],[.251,.216],
      [.343,.211],[.421,.139],[.459,.081],[.506,.102],[.565,.049],[.631,.004]];
    mould(south,[x,Z+d,0],profile.map(([v,r])=>[y+v*size,r*size,r*size,.84+v*.54]),
      S(337,230,382,283),6,1);
  }
  function crest(x,d,y,w,h){
    // Rolled edge, scalloped hood and the raised finial.
    fan(aged,x,y,Z+d,0,w,h,.312,2);
    vessel(x,d-.285,y+h-.056,.552);
  }
  function tablet(x,d,y,w,h,uv){
    section(x,d+.13,y,w,.476,[[0,-.025,.44],[.067,.005,.843],[.113,-.022,1],
      [h*.785,-.016,.764],[h-.027,.055,.921],[h,.047,1.07]],band);
    slab(x,d+.131,y+h-.049,w+.048,.554,.078,edge);
    panel(east,uv,x,d+.299,y,w,h,0,(u,v)=>.097+.094*sin(PI*v)*Math.abs(cos(3*PI*u)));
    slab(x,d+.145,y-.093,w+.09,.413,.126,edge);
  }
  for(const s of [-1,1]){
    // Upper wall has one narrow niche and one longer shrine on each wing.
    const d=18.49;
    const x=s*3.438;
    tablet(x,d,17.648,2.612,.647,E(387,562,479,607));
    for(const k of [-1,0,1])vessel(x+.625*k,d+.32,18.296,k===0?1.147:.889);
    crest(s*4.593,d+.27,18.081,.654,.746);
    tablet(s*6.862,d,17.55,1.756,.437,E(183,578,277,606));
    crest(s*6.862,d+.304,17.929,1.226,.985);
    slab(s*6.862,d+.028,19.097,.157,.041,.283,shaft,.061);
    for(const offset of [2.472,5.867,7.937]){
      const x=s*offset;
      slab(x,18.408,top-.099,.924,.86,.21,edge);
      crest(x,18.607,top+.031,.72,.581);
    }
    // Profiled miniature shrine roofs below the principal ledge.
    for(const [pos,w,n] of [[2.833,1.603,2],[5.602,2.198,1],[8.392,1.355,1]]){
      const x=s*pos;
      slab(x,front+.021,13.773,w*.56,.251,1.138,shaft);
      for(const k of [-1,1])pillar(x+k*w*.278,front+.135,13.826,1.058,.112);
      slab(x,front+.129,13.715,w*.798,.347,.136,edge);
      tablet(x,front,14.82,w,.474,E(203,770,318,799));
      // Worn fluted backing and a shadow line under the small carved roof.
      panel(south,S(321,238,398,288),x,front+.146,13.876,w*.531,.931,0,
        (u,v)=>.039+.024*cos(u*PI*14)+.038*sin(v*PI));
      if(n===1)crest(x,front+.389,15.02,1.661*w/2.2,1.075);
      else{
        for(const k of [-1,0,1])vessel(x+k*.371,front+.299,15.256,.846);
        for(const k of [-1,1])crest(x+k*.681,front+.301,15.097,.434,.561);
      }
    }
    // The line of putlog holes runs along the sill, below the moulding.
    slab(s*4.678,front+.035,13.573,5.618,.211,.146,edge);
    for(let k=0;k<10;k++){
      const x=s*(2.126+.536*k);
      slab(x,front+.023,12.958,.137,.039,.188,shaft,.023);
      slab(x,front+.048,13.143,.179,.067,.032,shaft,.763);
    }
    // Flanking stepped copings in front of the lower wall. Their inner
    // ends die into the wider middle course, as seen down either return.
    for(let k=0;k<11;k++){
      const x=s*(7.236+.216*k),y=9.336+.226*k;
      slab(x,18.507,y,.235,.587,.26,shaft,.824);
      slab(x,18.49,y+.248,.239,.641,.048,edge);
      slab(x,18.131,8.914,.228,.947,y-8.79,joint,.841);
    }
    // Slim corner buttresses rise from either side of the hall.
    slab(s*9.424,18.583,8.482,.476,.559,3.71,plain);
    slab(s*9.419,18.874,10.912,.171,.041,.39,shaft,.09);
    // Carved cornice and two setbacks beneath the stair entrance.
    const side=PI/2*s;
    for(const [y,h,w,depth] of [[.203,.144,2.71,.31],[.429,.099,2.74,.236],[1.91,.153,2.68,.284],
      [2.13,.241,2.71,.416],[3.053,.191,2.673,.243],[3.426,.133,2.693,.196]]){
      slab(s*9.578,17.423,y,depth,w,h,y>2?band:edge);
    }
    if(s>0){
      // The lower bay shares the same recess and turned jambs as the pair above.
      slab(9.602,17.376,3.704,.149,1.602,3.101,shaft,.832);
      slab(9.719,17.376,3.542,.536,1.803,.207,band);
      for(const j of [-1,1])pillar(9.768,17.376+j*.756,3.723,3.124,.227);
      slab(9.756,17.376,6.817,.553,1.836,.21,edge);
      slab(9.701,17.376,7.021,.432,1.546,.124,band);
      raisedFigure(17.376,3.733,1.236,3.088,true);
    }else{
      panel(south,S(378,402,470,517),s*9.59,17.376,3.597,1.894,3.981,side,
        (u,v)=>.042+.115*sin(v*PI)*sin(u*PI));
    }
    for(let k=0;k<10;k++){
      const t=12.346+.654*k;
      const uv=S(279+(k%3)*41,527,321+(k%3)*41,552);
      panel(south,uv,s*9.742,t,8.204,.653,.498,side,
        (u,v)=>.037+.123*sin(PI*v)*sin(PI*u),10);
    }
  }
  // Weathered tablets and the small recumbent profiles crowning the
  // two parapets. Use the returns from the same side survey.
  for(const s of [-1,1]){
    for(const d of [12.951,15.673,18.124]){
      slab(s*9.258,d,16.827,.832,1.063,.201,edge);
      panel(south,S(274,135,337,177),s*9.487,d,17.013,1.023,.53,s*PI/2,
        (u,v)=>.187*sin(PI*u)*sin(PI*v));
      vessel(s*9.331,d,17.031,.741);
    }
    for(const d of [13.518,16.174])crest(s*8.153,d,20.574,.869,.602);
  }
  // The side copings turn up into the upper platform. Seated figures
  // and the paired roof scrolls project at the foot of the sculpted arch.
  for(const s of [-1,1]){
    for(let k=0;k<10;k++){
      const d=13.055+.508*k;
      slab(s*9.54,d,12.436,.674,.505,.273,S(262+(k%3)*53,325,320+(k%3)*53,352));
      panel(south,S(235,322,298,362),s*9.857,d,12.51,.534,.321,s*PI/2,
        (u,v)=>.014+.086*sin(v*PI)*sin(u*PI),9);
    }
    for(const [k,x] of [3.91,6.66].entries()){
      const uv=k?E(710,395,764,461):E(384,399,447,463);
      const d=17.519;
      slab(s*x,d,20.523,1.43,1.162,.216,band);
      // Rounded, tapering back of each carving, continuous with the base.
      east.grid(22,16,(u,v)=>{
        const p=u*2*PI,r=.626*(1-.727*v+.165*sin(PI*v*3));
        return [s*x+r*sin(p),20.721+1.179*v,Z+d+r*.781*cos(p),
          uv[0]+(.5+.499*sin(p))*(uv[2]-uv[0]),uv[3]+v*(uv[1]-uv[3]),.88+.174*v];
      });
    }
    // A pair of curving rolls turns back towards the narrow central crest.
    east.grid(36,20,(u,v)=>{
      const t=s>0?u:1-u;
      const x=1.758+t*2.526;
      const angle=PI*(v-.285);
      const d=14.948+.786*cos(angle)+.219*t;
      const h=21.837+.751*sin(angle)+1.102*t**4+.196*(1-t)**4;
      const uv=E(s>0?559:381,377,s>0?648:308,427);
      return [s*x,h,Z+d,uv[0]+t*(uv[2]-uv[0]),uv[3]+v*(uv[1]-uv[3]),.699+.389*v];
    });
    // Small standing figures beside the lowest opening.
    const uv=s>0?S(416,428,456,507):S(331,429,369,503);
    panel(south,uv,s*2.178,18.261,9.52,1.051,2.154,0,
      (u,v)=>.202*sin(v*PI)*sin(u*PI)+.086*Math.exp(-34*((v-.74)**2+(u-.5)**2)));
  }
  // A pair of narrow piers carries the cornice in front of the upper
  // wall. Leave both its side reveals open to the daylight.
  for(const s of [-1,1]){
    slab(s*1.462,18.91,16.799,.964,1.843,.264,edge);
    slab(s*1.462,18.91,19.831,.982,1.916,.308,band,.865);
  }
  // Weathered iron access ladder. The foot lands on the hall roof, the
  // head hooks into the recessed middle window behind the projecting sill.
  const iron=new T.MeshStandardMaterial({color:0x554236,metalness:.58,roughness:.78});
  const rods=batch(T,g,iron);
  function bar(start,end,r,n=7){
    const axis=end.clone().sub(start).normalize();
    const p=new T.Vector3(Math.abs(axis.x)<.9?1:0,Math.abs(axis.x)<.9?0:1,0);
    const q=p.clone().cross(axis).normalize();
    p.crossVectors(axis,q);
    rods.grid(n,1,(u,v)=>{
      const angle=u*2*PI;
      const point=start.clone().lerp(end,v)
        .addScaledVector(p,r*cos(angle)).addScaledVector(q,r*sin(angle));
      return [point.x,point.y,Z+point.z,u,v,1];
    });
  }
  const point=(s,t)=>new T.Vector3(s*.364,9.384+t*3.514,23.18-t*3.852);
  for(const s of [-1,1]){
    bar(point(s,0),point(s,1),.028);
    const ledge=point(s,1),inner=new T.Vector3(s*.364,12.919,19.116);
    bar(ledge,inner,.029);
    bar(inner,new T.Vector3(s*.364,15.821,19.116),.027);
  }
  for(let k=1;k<17;k++)bar(point(-1,k/17),point(1,k/17),.019);
  const rail=(s,k)=>new T.Vector3(s*.364,12.92+.386*k,19.116);
  for(let k=0;k<8;k++)bar(rail(-1,k),rail(1,k),.019);
  // Curved service conduit from the roof light down the right-hand bay.
  const cable=new T.CatmullRomCurve3([[0,20.602,20.13],[2.29,20.241,19.94],
    [4.19,18.497,19.07],[4.39,16.49,19.251],[4.477,12.207,19.272],[4.443,9.35,19.11]]
    .map(v=>new T.Vector3(...v)));
  for(let k=0;k<36;k++)bar(cable.getPoint(k/36),cable.getPoint((k+1)/36),.016,5);
  slab(0,19.719,20.527,.538,.692,.154,shaft,.123);
  slab(0,20.016,20.626,.377,.239,.294,shaft,.146);
  rods.finish();
  south.finish();
}
