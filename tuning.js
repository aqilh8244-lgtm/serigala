// Every number that decides how the fight feels lives here.
// Distances in metres, times in seconds, angles in radians unless the name says degrees.
export const ROOM=8; // half the width of the box
export const MOVE={walk:1.336,run:4.3,accel:9,brake:13,turnWalk:11,turnRun:5.5,skidAngle:2.1,strafe:.73,back:.82,strafeMax:1.5};
export const CAM={pitch:.68,pitchMin:.44,pitchMax:1,rendah:.27,tilt:.0052, // tilt: radian setiap piksel seretan jari di kanan, atas bawah sahaja
 // kejar: undur dan pandang sedikit ke belakang supaya pengejar nampak. tangkap: rapat kepada pasangan yang bergelut
 kejar:{undur:.8,belakang:-.12,maks:.7,masuk:1.5,keluar:1,dalam:9},tangkap:{ronta:5.6,rebah:4.3,pitch:.5,sudut:1.05,putar:1.5},
 near:5.4,far:9.2,fov:40,lookAhead:.32,crowd:.3,turn:.75,kick:.035,walk:{dist:4.9,tilt:.26,y:1.05,ahead:.4}};
export const FIGHT={
 buffer:.3,          // how long a press is remembered while busy
 parry:.17,          // raise the guard this close to contact to parry
 parryStun:.8,
 dodgeTap:.2,        // letting go of block this fast, with the stick pushed, is a dodge
 dodge:{speed:4.6,time:.5,safeFrom:.04,safeTo:.34,stam:14},
 stamMax:100,stamRegen:15,stamRest:30,
 grabRange:1.0,grabCost:8,grabCool:1,holdMax:3.4,holdHits:4,
 counter:{from:.42,to:1.02,lock:.45},
 groundRange:1.5,groundMax:2,       // most blows a fallen fighter can take
 tackleSpeed:2.3,tackleRange:2.8,
 kdWindow:9,kdMax:2,                // after this many knockdowns in the window, only stagger
 playerTakes:.55};
// clip    animation name          t      contact time inside the clip      act   how long the blow stays live
// reach   centre to centre        arc    full angle in degrees             hits  most people one blow can catch
// in/out  playback speed before and after contact                         to    clip time after contact until free
// from    where in the clip to start  tw/fold  how the victim is thrown: twisted sideways, or folded over the blow
// hand    which limb strikes, so a combination can change sides        near  suits very close range
export const ATTACKS={
 // punches
 rjab:  {clip:'rjab',  type:'light', dmg:7, stam:5, t:.33,act:.06,reach:1.25,arc:80, hits:1,kb:1.5,hitstun:.40,stop:.045,react:'hith',in:1.5, out:1.15,to:.30,hand:'R'},
 ljab:  {clip:'ljab',  type:'light', dmg:7, stam:5, t:.40,act:.06,reach:1.2, arc:80, hits:1,kb:1.6,hitstun:.42,stop:.045,react:'hith',in:1.55,out:1.15,to:.30,hand:'L'},
 strR:  {clip:'strR',  type:'light', dmg:8, stam:6, t:.43,act:.06,reach:1.3, arc:75, hits:1,kb:2.0,hitstun:.42,stop:.05, react:'hith',in:1.6, out:1.2, to:.32,from:.06,hand:'R'},
 hookL: {clip:'hookL', type:'light', dmg:9, stam:7, t:.46,act:.07,reach:1.15,arc:110,hits:1,kb:1.9,hitstun:.48,stop:.055,react:'hith',in:1.6, out:1.15,to:.34,from:.08,tw:1.0, hand:'L'},
 bodL:  {clip:'bodL',  type:'light', dmg:8, stam:6, t:.42,act:.06,reach:1.05,arc:85, hits:1,kb:1.0,hitstun:.5, stop:.055,react:'hitc',in:1.55,out:1.15,to:.32,from:.06,fold:1,hand:'L',near:1},
 bodR:  {clip:'bodR',  type:'light', dmg:9, stam:7, t:.46,act:.06,reach:1.05,arc:85, hits:1,kb:1.1,hitstun:.52,stop:.055,react:'hitc',in:1.6, out:1.15,to:.34,from:.08,fold:1,hand:'R',near:1},
 upL:   {clip:'upL',   type:'light', dmg:9, stam:7, t:.37,act:.06,reach:1.05,arc:75, hits:1,kb:1.3,hitstun:.5, stop:.06, react:'hith',in:1.5, out:1.15,to:.36,hand:'L',near:1},
 cross: {clip:'cross', type:'heavy', dmg:14,stam:10,t:.50,act:.07,reach:1.2, arc:85, hits:1,kb:3.0,hitstun:.6, stop:.08, react:'hith',in:1.5, out:1.05,down:'falls',hand:'R'},
 hookR: {clip:'hookR', type:'heavy', dmg:14,stam:10,t:.46,act:.07,reach:1.2, arc:115,hits:2,kb:2.8,hitstun:.6, stop:.08, react:'hith',in:1.4, out:1.05,down:'falls',from:.05,tw:-1.1,hand:'R'},
 upR:   {clip:'upR',   type:'heavy', dmg:15,stam:11,t:.46,act:.07,reach:1.1, arc:75, hits:1,kb:2.4,hitstun:.65,stop:.085,react:'hith',in:1.4, out:1.05,down:'fallb',from:.04,hand:'R',near:1},
 ovr:   {clip:'ovr',   type:'heavy', dmg:15,stam:11,t:.50,act:.07,reach:1.15,arc:85, hits:1,kb:3.0,hitstun:.62,stop:.085,react:'hith',in:1.45,out:1.05,down:'falls',from:.05,tw:-.5,hand:'R'},
 hay:   {clip:'hay',   type:'heavy', dmg:18,stam:13,t:.59,act:.09,reach:1.15,arc:130,hits:2,kb:3.8,hitstun:.7, stop:.085,react:'hith',in:1.45,out:1,   down:'falls',from:.06,tw:-1.2,hand:'R'},
 // kicks
 kick:  {clip:'kick',  type:'light', dmg:10,stam:7, t:.42,act:.07,reach:1.3, arc:70, hits:1,kb:2.6,hitstun:.48,stop:.055,react:'hitc',in:1.35,out:1.15,to:.42,hand:'R'},
 lowR:  {clip:'lowR',  type:'light', dmg:8, stam:6, t:.39,act:.07,reach:1.2, arc:95, hits:1,kb:.9, hitstun:.5, stop:.05, react:'hitc',in:1.5, out:1.2, to:.34,tw:.8,low:1,hand:'R',near:1},
 frR:   {clip:'frR',   type:'light', dmg:10,stam:8, t:.55,act:.07,reach:1.25,arc:70, hits:1,kb:2.4,hitstun:.5, stop:.055,react:'hitc',in:1.7, out:1.2, to:.40,from:.14,hand:'R'},
 round: {clip:'round', type:'light', dmg:12,stam:9, t:.44,act:.09,reach:1.35,arc:130,hits:2,kb:2.8,hitstun:.52,stop:.06, react:'hitc',in:1.35,out:1.15,to:.45,tw:-.8,hand:'R'},
 midL:  {clip:'midL',  type:'light', dmg:11,stam:8, t:.59,act:.08,reach:1.35,arc:110,hits:2,kb:2.2,hitstun:.52,stop:.06, react:'hitc',in:1.65,out:1.2, to:.42,from:.18,tw:.9,fold:.6,hand:'L'},
 puntR: {clip:'puntR', type:'light', dmg:11,stam:8, t:.59,act:.07,reach:1.35,arc:75, hits:1,kb:1.8,hitstun:.55,stop:.06, react:'hitc',in:1.6, out:1.15,to:.44,from:.16,fold:1,low:1,hand:'R'},
 side:  {clip:'side',  type:'heavy', dmg:18,stam:12,t:.44,act:.07,reach:1.2, arc:70, hits:1,kb:4.2,hitstun:.65,stop:.085,react:'hitc',in:1.3, out:1,   down:'fallb',hand:'R'},
 yokR:  {clip:'yokR',  type:'heavy', dmg:17,stam:12,t:.59,act:.08,reach:1.3, arc:75, hits:1,kb:4.0,hitstun:.65,stop:.085,react:'hitc',in:1.5, out:1.05,down:'fallb',from:.1,hand:'R'},
 rnL:   {clip:'rnL',   type:'heavy', dmg:17,stam:12,t:.59,act:.09,reach:1.3, arc:125,hits:2,kb:3.2,hitstun:.65,stop:.085,react:'hith',in:1.5, out:1.05,down:'falls',from:.1,tw:1.1,hand:'L'},
 spin:  {clip:'spin',  type:'heavy', dmg:18,stam:13,t:.62,act:.09,reach:1.3, arc:140,hits:3,kb:3.6,hitstun:.65,stop:.085,react:'hith',in:1.55,out:1.25,down:'falls',from:.1,to:.75,tw:1.1,hand:'L'},
 // with something in the hand: damage and reach are scaled by WEAPONS
 batA:  {clip:'batA',  type:'light', dmg:9, stam:7, t:.23,act:.08,reach:1.25,arc:120,hits:2,kb:2.4,hitstun:.55,stop:.065,react:'hith',in:.85,out:.85,to:.18,tw:-.9,wpn:1,hand:'R'},
 batB:  {clip:'batB',  type:'light', dmg:9, stam:7, t:.24,act:.08,reach:1.25,arc:120,hits:2,kb:2.4,hitstun:.55,stop:.065,react:'hith',in:.9, out:.9, to:.24,tw:.9, wpn:1,hand:'R'},
 batC:  {clip:'batC',  type:'heavy', dmg:15,stam:12,t:.65,act:.1, reach:1.3, arc:150,hits:3,kb:4.2,hitstun:.7, stop:.09, react:'hith',in:1.5,out:1.1,to:.45,from:.12,tw:-1,down:'falls',wpn:1,hand:'R'},
 // the baseball bat, both hands on it: a full swing, the stroke back, one held longer, one from overhead
 swA:   {clip:'swA',   type:'light', dmg:11,stam:8, t:.41,act:.09,reach:1.25,arc:130,hits:3,kb:3.4,hitstun:.6, stop:.08, react:'hith',in:1.25,out:1.25,to:.3,from:.02,tw:-1.1,wpn:1,two:1,hand:'R'},
 swB:   {clip:'swB',   type:'light', dmg:11,stam:8, t:.36,act:.09,reach:1.25,arc:130,hits:3,kb:3.2,hitstun:.6, stop:.08, react:'hitc',in:1.2, out:1.2, to:.3,tw:1.1,fold:.5,wpn:1,two:1,hand:'L'},
 swC:   {clip:'swA',   type:'heavy', dmg:17,stam:13,t:.41,act:.1, reach:1.3, arc:150,hits:4,kb:5.4,hitstun:.7, stop:.12, react:'hith',in:.85,out:1.05,down:'falls',tw:-1,wpn:1,two:1,hand:'R'},
 swH:   {clip:'slam',  type:'heavy', dmg:18,stam:14,t:.74,act:.09,reach:1.2, arc:80, hits:2,kb:2.2,hitstun:.7, stop:.12, react:'hith',in:1.6, out:1.15,down:'fallb',from:.12,to:.5,wpn:1,two:1,hand:'R'},
 swR:   {clip:'swing', type:'heavy', dmg:16,stam:14,t:.66,act:.12,reach:1.25,arc:150,hits:3,kb:5,  hitstun:.7, stop:.11, react:'hitc',in:1.7, out:1.1, down:'fallb',from:.2,to:.45,run:1,wpn:1,two:1,hand:'R'},
 swS:   {clip:'swA',   type:'light', dmg:10,stam:8, t:.41,act:.09,reach:1.25,arc:170,hits:3,kb:3.6,hitstun:.65,stop:.08, react:'hith',in:1.7,out:1.25,to:.3,from:.12,tw:-1,snap:1,wpn:1,two:1,hand:'R'},
 swG:   {clip:'slam',  type:'ground',dmg:13,stam:11,t:.88,act:.05,reach:1.3, arc:120,hits:1,kb:.4, hitstun:.3, stop:.1,  react:'hitc',in:1.7, out:1.15,to:.45,from:.14,wpn:1,two:1},
 // surrounded: a quick turn on whoever is behind or beside
 snapR: {clip:'hookR', type:'light', dmg:9, stam:7, t:.46,act:.08,reach:1.3, arc:140,hits:2,kb:3.2,hitstun:.6, stop:.06, react:'hith',in:1.9,out:1.25,to:.3,from:.12,tw:-1,snap:1,hand:'R'},
 snapL: {clip:'hookL', type:'light', dmg:9, stam:7, t:.46,act:.08,reach:1.3, arc:140,hits:2,kb:3.2,hitstun:.6, stop:.06, react:'hith',in:1.9,out:1.25,to:.3,from:.12,tw:1,snap:1,hand:'L'},
 // moves the situation calls for
 // running in: a blow thrown with the whole body, or a flying side kick. Then a kick at someone on the floor
 tackle:{clip:'ovr', type:'tackle',dmg:16,stam:18,t:.50,act:.1, reach:1.1, arc:95, hits:2,kb:4.8,hitstun:.65,stop:.1,  react:'hith',in:1.35,out:1.05,down:'fallb',from:.1,to:.4,tw:-.4,hand:'R'},
 dash:  {clip:'yokR',type:'tackle',dmg:16,stam:18,t:.59,act:.1, reach:1.25,arc:85, hits:2,kb:5,  hitstun:.65,stop:.1,  react:'hitc',in:1.4, out:1.05,down:'fallb',from:.12,to:.45,hand:'R'},
 // sprinting: a leaping kick, see lompat.js
 terbang:{clip:'terbang',type:'tackle',dmg:22,stam:16,t:.34,act:.12,reach:1.35,arc:95,hits:2,kb:5,hitstun:.7,stop:.07,react:'hitc',in:1,out:1,down:'fallb',hand:'R'},
 ground:{clip:'puntR',type:'ground',dmg:9, stam:9, t:.59,act:.05,reach:1.5, arc:120,hits:1,kb:.4, hitstun:.3, stop:.09, react:'hitc',in:1.35,out:1.1, to:.4,from:.16,hand:'R'}};
// Each fighter has their own way of fighting. A combination opens, follows up and finishes: one blow is drawn
// from each list, avoiding what was just used, changing hands where it can and fitting the distance.
export const COMBO={
 club:{p:[['swA'],['swB'],['swC','swH']]},
 bat:{p:[['batA','batB'],['batB','batA'],['batC']]},
 boxer:{p:[['rjab','ljab','strR'],['ljab','hookL','bodL','upL','bodR'],['cross','hookR','upR']],k:[['kick','lowR'],['frR','midL','round'],['side','yokR']]},
 quick:{p:[['ljab','rjab'],['bodL','upL','hookL','strR'],['upR','ovr']],k:[['lowR','frR','kick'],['round','midL'],['spin','rnL','side']]},
 mauler:{p:[['strR','rjab'],['bodL','hookL','bodR'],['hay','ovr','cross']],k:[['puntR','kick'],['midL','puntR','round'],['yokR','side']]},
 scrapper:{p:[['rjab','ljab'],['strR','bodR','hookL'],['ovr','hookR','hay']],k:[['lowR','puntR'],['kick','midL'],['side','rnL']]}};
export const HOLD={p:{clip:'rjab',t:.33,dmg:8,in:1.6,stam:4,free:.3},k:{clip:'knee',t:.5,dmg:12,in:1.5,stam:6,free:.42},g:{clip:'swing',t:.52,dmg:16,in:1.45,stam:8,push:6.2}};
// How the crowd behaves
export const CROWD={
 near:9,think:[.12,.2],thinkFar:[.4,.7],
 tokens:n=>n>=4?2:1,          // attackers at once, by how many are still standing
 tokenTime:5,breather:[.35,.8],cool:[1.1,2.3],
 calm:[2.6,4.6],calmAgain:[.2,.9], // loitering before they square up: at the start, and after a lull
 warnLight:.2,warnHeavy:.45,warnGrab:.4,  // extra wind-up the player can read
 bijak:1,                     // berapa bijak mereka yang berotak (lihat BIJAK): 0 = tiada, 1 = penuh
 turnWhileHitting:3,          // rad/s, so nobody spins round in the middle of a blow
 radius:2.5,gap:1.15};        // ring distance, and the opening (radians) left as an escape route
// ---------- musuh yang bijak: seorang daripada setiap `tiap` orang (yang pertama, ketiga, ...). Dia menahan pukulan Along dan membalas selepas menahan.
export const BIJAK={tiap:2,
 tahan:.5,hafal:.18,maks:.9,   // peluang menahan, tambahan bagi setiap pukulan sama jenis berturut-turut, dan had
 lindung:.6,                   // peluang menutup diri sebaik lepas dari dua pukulan yang masuk
 balas:.85,lewat:[.04,.16],    // peluang membalas selepas menahan, dan berapa lama selepas itu
 amaran:.5,                    // saat dia menyala sebelum balasan sampai: masa untuk tahan, elak atau pegang dia
 giat:.55,                      // rehat biasa antara serangan mereka, didarab
 sambung:.6,                    // peluang menyambung balasan yang masuk dengan satu pukulan lagi
 nyala:[3.4,1.3,.25],          // warna tepi badannya semasa amaran
 rehat:1.8,                    // saat antara dua balasan orang yang sama
 pilih:3,                      // meter: sejauh ini dia masih memilih Along, bukan rakan Along
 petua:3};                     // berapa kali petua ditulis pada skrin
// ---------- musuh yang garang: sebahagian lawan (yang kedua dan yang kelima) lebih rapat, lebih kerap menyerang dan mara tanpa berhenti. Kekuatan pukulan mereka sama sahaja
export const GARANG={siapa:i=>i%3===1,
 cool:.5,nafas:.7,             // rehat dia sendiri, dan jeda seluruh kumpulan selagi dia masih berdiri (didarab)
 rapat:.55,                    // meter lebih dekat dalam bulatan
 giliran:1.3,                  // lebih mudah dapat giliran
 kombo:1,laju:1.15,            // tambahan pukulan dalam satu serangan, laju semasa mara
 calm:.35};                    // masa teragak-agak pada mula lawan (didarab)
// ---------- nyawa Along: pulih sendiri bila tiada lawan dekat, `pulih` sesaat, tetapi berhenti pada `had`.
// Selepas cutscene dia sambung dengan nyawa tadi tambah `babak`, sekurang-kurangnya `had`. Penuh semula hanya di markas, pada mula misi dan selepas RETRY. Hadiah selepas satu kumpulan: MISI2.heal, KEJAR.pulih, MISI3.pulih
export const NYAWA={pulih:4,had:60,babak:15};
export const ROLES={
 pressurer:  {name:'penekan',profile:'aggressive',  radius:-.25,block:.22,combo:3,heavy:.3},
 flanker:    {name:'pengepung',profile:'agile',radius:0,   block:.15,combo:2,heavy:.35},
 opportunist:{name:'pencuri peluang',profile:'nervous',radius:.35,block:.2,combo:2,heavy:.5},
 grappler:   {name:'pencekak',profile:'heavy', radius:-.1, block:.3, combo:1,heavy:.3}};
// ---------- how alive they look
export const LIFE={friend:3, // metres: a friend is only looked at this close
 
 neck:.95,pitch:.42,          // how far the head may turn and nod
 eventTime:1.3,               // how long a knockdown or a slam draws eyes
 hurtFrom:70,                 // health below which wounds begin to show
 hurtSlow:.15,tiredSlow:.1,   // most speed lost to wounds and to tiredness
 stumble:.4,stumbleSlow:.55,stiff:55,damping:6.5,maxSway:.5,
 space:1.05,spaceWeight:.35}; // gang members leave each other this much room
// speed, accel, turn: against MOVE       hunch: lean of the back      crouch: metres lower on guard      give: how far a knock sways them
// nerves 0..1: glances and fidgets       look: how quickly the head follows      bounce: pace of the guard      idles: what they do when nothing happens
export const PROFILES={
 confident: {speed:1,   accel:1,   turn:1,   hunch:-.03,crouch:.02,give:1,   nerves:.2, fidget:.8,look:6, bounce:.95,walk:'walk', fight:'boxer',   idles:['neck','arms','dust','look']},
 agile:     {speed:1.05,accel:1.2, turn:1.25,hunch:.02, crouch:.03,give:1.15,nerves:.4, fidget:1.3,look:9, bounce:1.25,walk:'walkn',fight:'quick',   idles:['arms','look','neck']},
 heavy:     {speed:.93, accel:.8, turn:.8,   hunch:.08, crouch:.05,give:.6,  nerves:.15,fidget:.6,look:4.5,bounce:.75,walk:'walk', fight:'mauler',  idles:['neck','dust','look']},
 aggressive:{speed:1.03,accel:1.1, turn:1.05,hunch:.12, crouch:.05,give:.85, nerves:.15,fidget:1, look:7.5,bounce:1.1, walk:'walk', fight:'scrapper',idles:['neck','arms']},
 nervous:   {speed:1,   accel:1.1, turn:1.15,hunch:.1,  crouch:.02,give:1.3, nerves:.9, fidget:1.9,look:10,bounce:1.2, walk:'walkn',fight:'scrapper',idles:['nerv','look']}};
export const PLAYER_PROFILE=['confident','agile','heavy']; // Jeb, Kai, Bob
// ---------- things lying about. dmg and reach change the bat blows; throw is the blow when flung
export const WEAPONS={
 kayu: {name:'kayu baseball',count:2,uses:10,club:1,back:14,dmg:1.35,reach:.42,lie:.04,size:.15,speed:10,hits:1,thrown:{type:'light',dmg:14,kb:2.6,hitstun:.7,react:'hith'}},
 botol:{name:'botol',count:2,uses:2,back:12,dmg:1.45,reach:.12,lie:.04,size:.12,speed:12,hits:1,thrown:{type:'light',dmg:16,kb:1.6,hitstun:.95,react:'hith'}},
 tong: {name:'tong', count:1,uses:3,back:16,dmg:1,   reach:0,  lie:.33,size:.35,speed:8, hits:3,two:true,slow:.72,thrown:{type:'heavy',dmg:24,kb:4.2,hitstun:.7,react:'hitc',down:'falls'}}};
// ---------- lifting a man onto the shoulder. floor / hold: where in the clip it starts and when the weight comes off the ground
// fall, fallRate: where in the falling clip he is when he leaves the hands
export const LIFT={range:1.5,stam:12,drain:7,max:4.6,slow:.55,struggle:.17,
 floor:{from:.45,at:.9,rate:1.2},hold:{from:1.5,at:1.52,rate:.75},end:2.1,
 fling:{clip:'slam',t:.6,from:.1,rate:1.15,speed:5.4,up:1.5,dmg:20,hits:3,hitDmg:14,fall:.1,fallRate:.95},
 slam:{clip:'slam',t:.74,from:.1,rate:1.3,dmg:26,quake:1.5,fall:.4,fallRate:1.6},drop:8,ai:.5};
// ---------- sound. mix: loudness of each group; far: how fast it fades with distance
export const SOUND={master:.9,echo:.32,wet:.16,far:.12,voices:26,
 mix:{pl:.9,ph:1.1,kk:1,dp:.9,bt:1,wh:.28,wb:.42,gl:.9,tn:.85,wd:.5,wk:1,bf:.8,sl:1,bl:.7,pr:.9,wl:.95,ft:.2,gr:.6}};
export const PICK={range:1.35,t:.75,from:.3,rate:2.1,out:2.6};
export const THROW={one:{clip:'throw',t:.37,from:.04,rate:1.35},two:{clip:'slam',t:.6,from:.12,rate:1.35},range:8,cone:.7};
// ---------- rage
export const RAGE={max:100,light:3,heavy:6,ground:4,hold:4,fling:7,parry:9,ko:9,wall:5,taken:2,fresh:1.5, // fresh: extra for not repeating a blow
 time:9,takes:.3,power:1.6,roar:.5,burst:{range:2.1,dmg:12,kb:5.2},finishRange:2.3};
// Each fighter's own finishing move, a string of blows on one opponent. d: distance kept, tw/fold: how he is thrown
export const FINISH={
 boxer: {name:'Tinju Serigala',list:[{clip:'bodL',from:.1,t:.42,in:1.7,dmg:12,d:.85,fold:1},{clip:'bodR',from:.12,t:.46,in:1.8,dmg:12,d:.85,fold:1},{clip:'hookL',from:.12,t:.46,in:1.7,dmg:14,d:.92,tw:1},{clip:'upR',from:.04,t:.46,in:1.25,dmg:32,d:.9,last:1,fall:'fallb',kb:4.6}]},
 quick: {name:'Taufan Kaki',list:[{clip:'lowR',from:.08,t:.39,in:1.6,dmg:12,d:1.05,low:1,fold:.5},{clip:'midL',from:.2,t:.59,in:1.7,dmg:14,d:1.15,tw:.9},{clip:'spin',from:.1,t:.62,in:1.4,dmg:42,d:1.15,last:1,fall:'falls',kb:6}]},
 mauler:{name:'Gegar Lantai',list:[{clip:'knee',from:.1,t:.5,in:1.6,dmg:14,d:.72,fold:1},{clip:'hay',from:.12,t:.59,in:1.5,dmg:22,d:.95,fall:'fallb',kb:.8},{clip:'slam',from:.14,t:.86,in:1.3,dmg:32,d:.85,last:1,quake:2.2}]}};
// ---------- the player's own gang
export const GANG={onPlayer:{serang:2,ikut:3,pecah:1},onMate:{serang:2,ikut:1,pecah:2}, // rivals on each, by order
 stick:[3,6],rest:[.8,2.1],block:.32,dodge:.12,grab:.14,heavy:.28,follow:1.7,tandem:2.6,
 power:.6,regen:3,down:14,help:1.4,helpTime:.9,backHp:60};
export const ORDERS={serang:'Serang!',ikut:'Ikut aku!',pecah:'Berpecah!'};
export const LIGHT=[['Biasa',1],['Terang',1.25],['Paling terang',1.5]];

// berjalan sambil mencangkung semasa menyorok. diam/jalan = berapa meter badan turun (baling: gerakan itu sendiri sudah membongkok), condong = tunduk ke depan (radian), langkah = jarak kaki depan belakang,
// zon = kelajuan paling tinggi (1 = lari penuh) dalam tempat gelap, buru = berapa rendah bila berlari di tempat terang
export const CANGKUNG={diam:.44,jalan:.34,baling:.2,undur:.08,condong:.5,langkah:.12,tangan:.8,zon:.8,buru:.6};
