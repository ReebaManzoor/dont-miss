class Node{constructor(task){this.task=task;this.next=null}}
class LinkedList{
  constructor(){this.head=null;this.size=0}
  insertAtHead(task){const n=new Node(task);n.next=this.head;this.head=n;this.size++}      // O(1)
  deleteById(id){                                                                            // O(n)
    let cur=this.head,prev=null;
    while(cur){if(cur.task.id===id){if(prev)prev.next=cur.next;else this.head=cur.next;this.size--;return cur.task}prev=cur;cur=cur.next}
    return null}
  findById(id){let c=this.head;while(c){if(c.task.id===id)return c.task;c=c.next}return null} // O(n)
  search(q){                                                                                 // O(n)
    q=q.trim().toLowerCase();const out=[];if(!q)return out;let c=this.head;
    while(c){const t=c.task;if(String(t.id)===q||t.title.toLowerCase().includes(q))out.push(t);c=c.next}
    return out}
  toArray(){const a=[];let c=this.head;while(c){a.push(c.task);c=c.next}return a}
}

const before=(a,b)=>a.priority!==b.priority?a.priority<b.priority:a.due!==b.due?a.due<b.due:a.id<b.id;
class PriorityQueue{
  constructor(){this.h=[]}
  peek(){return this.h[0]||null}                                   // O(1)
  push(t){this.h.push(t);this.up(this.h.length-1)}                 // O(log n)
  pop(){                                                           // O(log n)
    if(!this.h.length)return null;const top=this.h[0],last=this.h.pop();
    if(this.h.length){this.h[0]=last;this.down(0)}return top}
  remove(id){                                                      // O(n) to find, O(log n) to fix
    const i=this.h.findIndex(t=>t.id===id);if(i<0)return;
    const last=this.h.pop();if(i===this.h.length)return;
    this.h[i]=last;this.up(i);this.down(i)}
  up(i){while(i>0){const p=(i-1)>>1;if(before(this.h[i],this.h[p])){[this.h[i],this.h[p]]=[this.h[p],this.h[i]];i=p}else break}}
  down(i){const n=this.h.length;for(;;){let m=i,l=2*i+1,r=l+1;
    if(l<n&&before(this.h[l],this.h[m]))m=l;if(r<n&&before(this.h[r],this.h[m]))m=r;
    if(m===i)break;[this.h[i],this.h[m]]=[this.h[m],this.h[i]];i=m}}
}

/* ---------- App ---------- */
const list=new LinkedList(),queue=new PriorityQueue();
let nextId=1,editId=null,tab='all',query='',logs=[];
const $=s=>document.querySelector(s);
const PN={1:'High',2:'Medium',3:'Low'};
const SAY={1:'This one is urgent. Let\u2019s go!',2:'Steady pace. You\u2019ve got this!',3:'An easy one. Take your time.',0:'All clear! Add a task and I\u2019ll wake up.'};
/* Mascots: Pip (cat, high), Mimi (bunny, medium), Zen (sprout, low), Bubbles (robot, sleeping) */
function mascot(k,s){
 const C={1:['#ffb8a8','#e58f86'],2:['#d2bcff','#a98bf0'],3:['#a9e8cf','#5fb596'],0:['#b8dcff','#7fb4ec']}[k]||['#b8dcff','#7fb4ec'];
 const st=`stroke="${C[1]}" stroke-width="3"`,ink='#3b2f4a',ln=`stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"`;
 const ears={1:`<path d="M20 44L26 12L47 30ZM80 44L74 12L53 30Z" fill="${C[0]}" ${st} stroke-linejoin="round"/>`,
  2:`<ellipse cx="34" cy="22" rx="8" ry="18" fill="${C[0]}" ${st}/><ellipse cx="66" cy="22" rx="8" ry="18" fill="${C[0]}" ${st}/>`,
  3:`<path d="M50 30C48 12 62 6 72 10C70 24 60 32 50 30Z" fill="#8fd9a8" ${st}/>`,
  0:`<path d="M50 30V14" ${st}/><circle cx="50" cy="12" r="6" fill="#ffe29a" ${st}/>`}[k]||'';
 const open=`<circle cx="38" cy="58" r="5" fill="${ink}"/><circle cx="62" cy="58" r="5" fill="${ink}"/><circle cx="40" cy="56" r="1.7" fill="#fff"/><circle cx="64" cy="56" r="1.7" fill="#fff"/>`;
 const shut=`<path d="M32 59Q38 65 44 59M56 59Q62 65 68 59" ${ln}/>`;
 const face={1:open+`<path d="M31 47L44 51M69 47L56 51" ${ln}/><ellipse cx="50" cy="75" rx="4" ry="5" fill="${ink}"/><path d="M82 46Q87 55 82 58Q77 55 82 46Z" fill="#8ecbff"/>`,
  2:open+`<path d="M42 70Q50 79 58 70" ${ln}/>`,
  3:shut+`<path d="M44 72Q50 76 56 72" ${ln}/>`,
  0:shut+`<path d="M46 72Q50 74 54 72" ${ln}/><text x="74" y="36" font-size="14" font-weight="700" fill="${C[1]}" font-family="Sora,sans-serif">z</text>`}[k]||'';
 return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><ellipse cx="50" cy="94" rx="26" ry="4" fill="#0001"/>${ears}<ellipse cx="50" cy="62" rx="37" ry="32" fill="${C[0]}" ${st}/><circle cx="28" cy="68" r="5.5" fill="#ff9eb5" opacity=".6"/><circle cx="72" cy="68" r="5.5" fill="#ff9eb5" opacity=".6"/>${face}</svg>`;
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=d=>new Date(d+'T00:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const pill=p=>`<span class="pill p${p}">${PN[p]}</span>`;
const note=(m,c)=>{logs.unshift({m,c});logs=logs.slice(0,6)};

function addTask(title,description,priority,due,quiet){
  const t={id:nextId++,title,description,priority:+priority,due,status:'Pending'};
  list.insertAtHead(t);queue.push(t);
  if(!quiet)note(`Added #${t.id} to list and queue`,'O(1) + O(log n)');
}
function completeTop(){
  const t=queue.pop();if(!t)return;t.status='Completed';
  note(`Completed #${t.id} (top of queue)`,'O(log n)');render();
}
function deleteTask(id){
  const t=list.deleteById(id);if(!t)return;queue.remove(id);
  if(editId===id)resetForm();
  note(`Deleted #${id} from list and queue`,'O(n)');render();
}
function startEdit(id){
  const t=list.findById(id);if(!t)return;editId=id;
  $('#title').value=t.title;$('#desc').value=t.description;$('#pri').value=t.priority;$('#due').value=t.due;
  $('#formTitle').textContent=`Update task #${id}`;$('#save').textContent='Save changes';$('#cancel').hidden=false;
  $('#title').focus();
}
function resetForm(){
  editId=null;$('#f').reset();$('#due').value=today();$('#pri').value=2;
  $('#formTitle').textContent='Add task';$('#save').textContent='Add task';$('#cancel').hidden=true;
}
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};

$('#f').addEventListener('submit',e=>{
  e.preventDefault();
  const title=$('#title').value.trim(),desc=$('#desc').value.trim(),pri=+$('#pri').value,due=$('#due').value;
  if(!title)return;
  if(editId!==null){
    const t=list.findById(editId);
    t.title=title;t.description=desc;
    if(t.status==='Pending'&&(t.priority!==pri||t.due!==due)){queue.remove(t.id);t.priority=pri;t.due=due;queue.push(t)}
    else{t.priority=pri;t.due=due}
    note(`Updated #${t.id}`,'O(n)');
  }else addTask(title,desc,pri,due);
  resetForm();render();
});
$('#cancel').onclick=resetForm;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});

function taskRow(t){
  return `<div class="task ${t.status==='Completed'?'done':''}">
    <span class="id">${mascot(t.priority,40)}#${t.id}</span>
    <div><h3>${esc(t.title)}</h3>
      ${t.description?`<div class="meta">${esc(t.description)}</div>`:''}
      <div class="meta">${pill(t.priority)}<span>Due ${fmt(t.due)}</span><span>${t.status}</span></div></div>
    <div class="acts">${t.status==='Pending'?`<button class="btn ghost sm" data-edit="${t.id}">Edit</button>`:''}
      <button class="btn danger sm" data-del="${t.id}">Delete</button></div></div>`;
}

function render(){
  const all=list.toArray(),pend=queue.h.length;
  $('#sTotal').textContent=list.size;$('#sPend').textContent=pend;$('#sDone').textContent=list.size-pend;

  const top=queue.peek();
  $('#next').innerHTML=top?`<div class="who">${mascot(top.priority,104)}<div class="bubble">${SAY[top.priority]}</div></div><div class="body"><small>Do this next</small><h2>${esc(top.title)}</h2>
      ${top.description?`<p>${esc(top.description)}</p>`:''}
      <div class="meta">${pill(top.priority)}<span>Due ${fmt(top.due)}</span><span>Task #${top.id}</span></div></div>
      <button class="btn" id="doneBtn">Complete task</button>`
    :`<div class="who">${mascot(0,104)}<div class="bubble">${SAY[0]}</div></div><div class="body"><small>Do this next</small><h2>Nothing waiting</h2><p>The queue is empty. Add a task to get started.</p></div>`;
  const db=$('#doneBtn');if(db)db.onclick=completeTop;

  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));
  let h='';
  if(tab==='all'){
    const shown=query.trim()?list.search(query):all;
    h=`<input class="search" id="q" type="search" placeholder="Search by ID or title" value="${esc(query)}" aria-label="Search tasks">
      <p class="note">${query.trim()?`${shown.length} match${shown.length===1?'':'es'} found by walking the linked list, O(n).`:''}</p>`
      +(shown.length?shown.map(taskRow).join(''):`<div class="empty">${all.length?'No task matches your search.':'No tasks yet. Use the form to add your first task.'}</div>`);
  }else if(tab==='ll'){
    h=`<p class="note">Each task is a node. New tasks are inserted at the head in O(1); search and delete walk the chain in O(n).</p>`;
    if(!all.length)h+='<div class="empty">The list is empty (head → null).</div>';
    else h+=`<div class="chain"><span class="tag">HEAD</span><span class="arr">→</span>`+all.map((t,i)=>
      `<div class="node"><div class="d"><b>#${t.id} ${esc(t.title)}</b>P${t.priority} · ${t.status}</div><div class="n">next → ${i<all.length-1?'#'+all[i+1].id:'null'}</div></div><span class="arr">→</span>`).join('')+`<span class="tag">NULL</span></div>`;
  }else{
    h=`<p class="note">A min-heap stored in an array. The root (index 0) is always the next task: peek is O(1), insert and remove are O(log n). Only pending tasks live here.</p>`;
    if(!queue.h.length)h+='<div class="empty">The queue is empty.</div>';
    else{
      h+=`<h3 style="margin-bottom:8px">Heap array</h3><div class="heap">`+queue.h.map((t,i)=>`<div class="cell ${i?'':'root'}"><i>[${i}]</i><b>#${t.id}</b><i>P${t.priority} · ${t.due.slice(5)}</i></div>`).join('')+`</div>`;
      const order=[...queue.h].sort((a,b)=>before(a,b)?-1:1);
      h+=`<h3 style="margin-bottom:8px">Order tasks will come out</h3>`+order.map((t,i)=>
        `<div class="task"><span class="id">${i+1}</span><div><h3>${esc(t.title)}</h3><div class="meta">${pill(t.priority)}<span>Due ${fmt(t.due)}</span></div></div><span></span></div>`).join('');
    }
  }
  $('#view').innerHTML=h;
  const q=$('#q');if(q)q.oninput=e=>{query=e.target.value;const p=e.target.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)};
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>deleteTask(+b.dataset.del));
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>startEdit(+b.dataset.edit));
  $('#log').innerHTML=logs.length?logs.map(l=>`<li>${esc(l.m)}<em>${l.c}</em></li>`).join(''):'<li>Operations appear here with their time complexity.</li>';
}

(()=>{
  const d=n=>{const x=new Date();x.setDate(x.getDate()+n);return new Date(x-x.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
  addTask('Revise linked lists','Chapters on insertion and deletion',2,d(3),true);
  addTask('Pay hostel dues','',3,d(7),true);
  addTask('Submit DS assignment','Upload the PDF to the portal',1,d(2),true);
  addTask('Prepare for viva','Heap and priority queue questions',1,d(1),true);
  $('#crew').innerHTML=[1,2,3,0].map(k=>mascot(k,58)).join('');
  document.querySelectorAll('.pal button').forEach(b=>b.onclick=()=>{document.documentElement.dataset.pal=b.dataset.pal});
  $('#due').value=today();render();
})();
