/* Card costs: standard base-game numerical inventory, transcribed from
   https://github.com/bouk/splendimax/blob/master/Splendor%20Cards.csv
   Color order: black, blue, green, red, white. */
(function(root){'use strict';
const rows=[
['01111','02111','02012','10130','00210','00202','00300','04000'],
['10111','10121','00221','01310','20001','20200','30000','00040'],
['11110','11210','12200','11003','10020','22000','03000','00400'],
['11011','21011','21020','03101','01002','02020','00030','40000'],
['11101','11102','20102','30011','02100','00022','00003','00004'],
['02203','20303','01420','00530','00005','60000'],
['02230','32300','03005','40012','05000','06000'],
['20320','03032','20140','30050','00050','00006'],
['00233','23002','12004','05300','00500','00600'],
['30022','33020','04201','50003','50000','00060'],
['03533','00070','30360','30070'],
['50333','00007','33006','03007'],
['33350','70000','60033','70003'],
['33035','07000','06303','07300'],
['35303','00700','03630','00730']];
const colors=[0,1,4,2,3], points=[[0,0,0,0,0,0,0,1],[1,1,2,2,2,3],[3,4,4,5]];
const cards=rows.flatMap((row,i)=>row.map((cost,j)=>({tier:Math.floor(i/5),color:colors[i%5],points:points[Math.floor(i/5)][j],cost:[...cost].map(Number)}))).map((c,id)=>({...c,id}));
const nobles=['00440','30033','40004','04400','03330','03303','40040','33003','30330','04004'].map((cost,id)=>({id,cost:[...cost].map(Number)}));
const sum=a=>a.reduce((x,y)=>x+y,0), copy=a=>JSON.parse(JSON.stringify(a));
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function newGame(heroes=[0,1],r=Math.random){let decks=[0,1,2].map(t=>shuffle(cards.filter(c=>c.tier===t).map(c=>c.id),r));return {decks,board:decks.map(d=>d.splice(0,4)),nobles:shuffle(nobles.map(n=>n.id),r).slice(0,3),bank:[4,4,4,4,4,5],players:heroes.map(hero=>({hero,tokens:[0,0,0,0,0,0],owned:[],reserved:[],publicReserved:[],nobles:[]})),turn:0,round:1,phase:'play',winner:null,seq:0,event:null,log:[]}}
const bonuses=p=>Array.from({length:5},(_,i)=>p.owned.filter(id=>cards[id].color===i).length);
const score=p=>p.owned.reduce((n,id)=>n+cards[id].points,0)+p.nobles.length*3;
function payment(p,id){let c=cards[id],b=bonuses(p),pay=c.cost.map((v,i)=>Math.min(p.tokens[i],Math.max(0,v-b[i])));pay.push(sum(c.cost.map((v,i)=>Math.max(0,v-b[i]-p.tokens[i]))));return pay[5]<=p.tokens[5]?pay:null}
function finish(s){let p=s.players[s.turn],eligible=s.nobles.filter(id=>nobles[id].cost.every((n,i)=>bonuses(p)[i]>=n));if(eligible.length){s.phase='noble';return}advance(s)}
function advance(s){if(s.turn===1&&s.players.some(p=>score(p)>=15)){s.phase='over';let [a,b]=s.players,delta=score(a)-score(b)||b.owned.length-a.owned.length;s.winner=delta>0?0:delta<0?1:-1;return}s.turn=1-s.turn;if(!s.turn)s.round++;s.phase='play'}
function emit(s,ev){s.event={...ev,actor:s.turn,seq:++s.seq};s.log.unshift(s.event);s.log=s.log.slice(0,16)}
function apply(s,a,actor){if(!a||actor!==s.turn||s.phase==='over')return false;let p=s.players[actor];let id=a.id,t=a.tier;
 if(s.phase==='discard'){if(a.type!=='discard'||!Array.isArray(a.tokens)||a.tokens.length!==6||!a.tokens.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=p.tokens[i])||sum(a.tokens)!==sum(p.tokens)-10)return false;a.tokens.forEach((n,i)=>{p.tokens[i]-=n;s.bank[i]+=n});emit(s,{type:'discard',tokens:a.tokens});finish(s);return true}
 if(s.phase==='noble'){if(a.type!=='noble'||!s.nobles.includes(id)||!nobles[id].cost.every((n,i)=>bonuses(p)[i]>=n))return false;s.nobles.splice(s.nobles.indexOf(id),1);p.nobles.push(id);emit(s,{type:'noble',id});advance(s);return true}
 if(a.type==='take'){let n=a.tokens;if(!Array.isArray(n)||n.length!==5||!n.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=s.bank[i]))return false;let total=sum(n),available=s.bank.slice(0,5).filter(x=>x>0).length;let diff=n.every(x=>x<=1)&&total===Math.min(3,available)&&total>0;let double=total===2&&n.some((x,i)=>x===2&&s.bank[i]>=4);if(!diff&&!double)return false;n.forEach((x,i)=>{s.bank[i]-=x;p.tokens[i]+=x});emit(s,{type:'take',tokens:n})}
 else if(a.type==='buy'||a.type==='reserve'){let loc=s.board.findIndex(r=>r.includes(id));if(a.type==='buy'){if(!Number.isInteger(id)||!cards[id]||loc<0&&!p.reserved.includes(id))return false;let pay=payment(p,id);if(!pay)return false;pay.forEach((x,i)=>{p.tokens[i]-=x;s.bank[i]+=x});if(loc>=0){let k=s.board[loc].indexOf(id);s.board[loc][k]=s.decks[loc].shift()??null}else {p.reserved.splice(p.reserved.indexOf(id),1);p.publicReserved=(p.publicReserved||[]).filter(x=>x!==id)}p.owned.push(id);emit(s,{type:'buy',id,tokens:pay})}
 else{if(p.reserved.length>=3)return false;let blind=a.blind===true;if(blind){if(!Number.isInteger(t)||t<0||t>2||!s.decks[t].length)return false;id=s.decks[t].shift()}else{if(!Number.isInteger(id)||loc<0)return false;let k=s.board[loc].indexOf(id);s.board[loc][k]=s.decks[loc].shift()??null}p.reserved.push(id);if(!blind)(p.publicReserved||(p.publicReserved=[])).push(id);let gold=s.bank[5]>0?1:0;p.tokens[5]+=gold;s.bank[5]-=gold;emit(s,{type:'reserve',id,blind,gold,tier:cards[id].tier})}}
 else if(a.type==='pass'){if(legal(s).some(x=>x.type!=='pass'))return false;emit(s,{type:'pass'})}else return false;
 if(sum(p.tokens)>10)s.phase='discard';else finish(s);return true}
function legal(s){let p=s.players[s.turn],out=[];if(s.phase==='over')return out;if(s.phase==='noble')return s.nobles.filter(id=>nobles[id].cost.every((n,i)=>bonuses(p)[i]>=n)).map(id=>({type:'noble',id}));if(s.phase==='discard')return out;
 let avail=s.bank.slice(0,5).map((n,i)=>n?i:-1).filter(i=>i>=0),k=Math.min(3,avail.length);for(let mask=1;mask<32;mask++){let n=Array.from({length:5},(_,i)=>(mask>>i)&1);if(sum(n)===k&&n.every((v,i)=>!v||s.bank[i]))out.push({type:'take',tokens:n})}for(let i of avail)if(s.bank[i]>=4)out.push({type:'take',tokens:Array.from({length:5},(_,j)=>i===j?2:0)});
 for(let id of [...s.board.flat().filter(x=>x!==null),...p.reserved])if(payment(p,id))out.push({type:'buy',id});if(p.reserved.length<3){for(let id of s.board.flat().filter(x=>x!==null))out.push({type:'reserve',id});s.decks.forEach((d,tier)=>{if(d.length)out.push({type:'reserve',blind:true,tier})})}return out.length?out:[{type:'pass'}]}
function view(s,who){let v=copy(s);v.decks=v.decks.map(d=>d.length);v.players[1-who].reserved=v.players[1-who].reserved.map(id=>(v.players[1-who].publicReserved||[]).includes(id)?id:null);for(let e of [v.event,...v.log])if(e&&e.type==='reserve'&&e.blind&&e.actor!==who)delete e.id;return v}
function ai(s,level=1,r=Math.random){let p=s.players[s.turn],b=bonuses(p),opp=s.players[1-s.turn],ob=bonuses(opp);if(s.phase==='discard'){let n=[0,0,0,0,0,0];for(let k=sum(p.tokens)-10;k>0;k--){let j=p.tokens.map((x,i)=>x-n[i]).slice(0,5).reduce((best,x,i,a)=>x>a[best]?i:best,0);if(p.tokens[j]-n[j]<=0)j=5;n[j]++}return {type:'discard',tokens:n}}
 let actions=legal(s);if(s.phase==='noble')return actions[0];let targets=[...s.board.flat().filter(x=>x!==null),...p.reserved];const missing=(c,tok)=>Math.max(0,sum(c.cost.map((n,i)=>Math.max(0,n-b[i]-tok[i])))-tok[5]);let evals=actions.map(a=>{let value=0;if(a.type==='buy'){let c=cards[a.id];value=8+c.points*(score(p)>8?5:2.5)+(b[c.color]<3?2:0)+s.nobles.reduce((v,id)=>v+(nobles[id].cost[c.color]>b[c.color]?1:0),0);if(score(p)+c.points>=15)value+=35;if(level>=3)value+=c.points*(score(p)>=7?2:0)+s.nobles.reduce((a,id)=>a+(nobles[id].cost[c.color]===b[c.color]+1?1.7:0),0);if(c.points===0&&p.owned.length>14)value-=6}
 else if(a.type==='take'){let tok=p.tokens.map((n,i)=>n+(a.tokens[i]||0));let improvement=targets.map(id=>{let c=cards[id],before=missing(c,p.tokens),after=missing(c,tok);return (before-after)*(1+c.points*.13)+(after===0&&before>0?3:0)-after*.3});value=2+Math.max(0,...improvement)+sum(a.tokens)*.4-Math.max(0,sum(tok)-10)*1.8}
 else if(a.type==='reserve'){if(a.blind)value=-3;else{let c=cards[a.id];value=(s.bank[5]?1.8:0)+c.points*.7-missing(c,p.tokens)*.55-p.reserved.length*1.4+(payment(opp,a.id)&&c.points>=3?3:0);if(payment(p,a.id))value-=8;if(level===4&&payment(opp,a.id)&&score(opp)+c.points>=15)value+=20}}
 else value=-20;return value+r()*([18,10,4,1.1,.15][Math.max(0,Math.min(4,level))])});return actions[evals.indexOf(Math.max(...evals))]}
const api={cards,nobles,sum,bonuses,score,newGame,apply,legal,payment,view,ai,copy};if(typeof module!=='undefined')module.exports=api;else root.Splendor=api;
})(globalThis);
