// One diagram per topic. Type: f = flow, c = compare, s = levels, h = hub (first node is the centre). Node: "icon Title~detail"
const ART={};
const A=(t,type,cap,...n)=>ART[t]={type,cap,n};
A('Workspace-level access controls','s','Each level down can do less','👑 Admin~everything, incl. delete workspace','🧑‍💼 Member~adds people, shares','🛠️ Contributor~creates and edits items','👀 Viewer~reads only');
A('Item-level access controls','h','Share one item, not the workspace','📦 One item~lakehouse or warehouse','🔌 Read~connect','🔎 ReadData~query with SQL','🗂️ ReadAll~Spark and OneLake files','🧱 Build~new reports (models)');
A('Row, column, object and file-level access control','c','What each control hides','↔️ Row level~some rows hidden','↕️ Column level~some columns blocked','🙈 Object level~table or column invisible','📁 File level~some folders blocked');
A('Sensitivity labels','f','A label travels with the data','🏷️ Define~Microsoft Purview','🗄️ Apply~to an item','⬇️ Inherit~downstream items','📤 Export~file keeps label');
A('Endorse items','s','Trust badges','💎 Master data~the authoritative source','🏅 Certified~approved by reviewers','👍 Promoted~anyone with write access');
A('Version control for a workspace','f','Two-way sync','🧑‍💻 Workspace~your items','⬆️ Commit~save to Git','🌿 Git branch~Azure DevOps or GitHub','⬇️ Update~bring changes back');
A('Power BI Desktop projects (.pbip)','c','One binary file vs readable text','📦 .pbix~one file, hard to compare','📂 .pbip~folders of text, Git friendly');
A('Deployment pipelines','f','Definitions move, data does not','🧪 Development~build','🔍 Test~check','🚀 Production~users');
A('Impact analysis','f','A change upstream affects everything after it','🏞️ Lakehouse~you change this','🧠 Semantic model~affected','📊 Reports~affected','📣 Notify~tell the owners');
A('XMLA endpoint deployment and management','f','External tools reach the model','🧰 Tools~SSMS, Tabular Editor, ALM Toolkit','🚪 XMLA endpoint~set to Read Write','🧠 Semantic model~deploy and refresh');
A('Reusable assets (.pbit, .pbids, shared models)','c','What each one carries','🔌 .pbids~connection only','📐 .pbit~design, no data','🧠 Shared model~one set of measures');
A('Create a data connection','f','Private sources need a gateway','🏢 Private source~on-premises SQL','🌉 Gateway~secure bridge','☁️ Fabric~pipeline or dataflow');
A('OneLake catalog and Real-Time hub','c','Two places to discover data','📚 OneLake catalog~data at rest','⚡ Real-Time hub~data in motion');
A('Ingest or access data','c','Copy, replicate or point','📥 Copy / Dataflow~moves a copy in','🪞 Mirroring~live replica of a database','🔗 Shortcut~points, no copy','🌊 Eventstream~streaming data');
A('Choose between data stores','c','Match the store to the work','🏞️ Lakehouse~Spark, files and tables','🏛️ Warehouse~full T-SQL, transactions','⏱️ Eventhouse~KQL, events and logs');
A('OneLake integration for Eventhouse and semantic models','f','One copy, many engines','⏱️ KQL tables or 🧠 import tables','🔺 Delta in OneLake~one shared copy','🔥 Spark, SQL, Direct Lake');
A('Views, functions and stored procedures','c','Three ways to save SQL','👓 View~saved SELECT','🧮 Function~SELECT with parameters','⚙️ Procedure~multi-step changes');
A('Enrich data with new columns or tables','f','Add value before the model','📄 Source table~qty, price','➕ Transform~withColumn or CTAS','✨ Enriched table~qty, price, total');
A('Star schema for a lakehouse or warehouse','h','Numbers in the middle, descriptions around','🧾 Fact Sales~amounts and keys','📅 Date','🧍 Customer','📦 Product','🏬 Store');
A('Denormalize data','f','Three tables become one','📦 Product + 🗂️ Subcategory + 🏷️ Category','🔀 Merge','📘 One Product dimension');
A('Aggregate data','f','Many rows become a few totals','🧾 Detail rows~every sale','Σ GROUP BY~SUM, COUNT, AVG','📊 Totals~one row per group');
A('Merge or join data','c','Which rows survive','⚪ Inner~matches only','◐ Left~all left rows','⬤ Full~all rows from both','🚫 Anti~left rows with no match');
A('Duplicates, missing data and nulls','f','Clean in order','🗃️ Raw~repeats and blanks','🔢 ROW_NUMBER~keep newest','🩹 COALESCE~fill blanks','✅ Clean');
A('Convert column data types','f','Safe conversion','🔤 Text~"2026-01-05", "abc"','🔄 TRY_CAST','📅 Date~2026-01-05, NULL');
A('Filter data','f','Filter early','🗄️ 1,000,000 rows','🔻 WHERE / where / filter()','📄 Only what you need');
A('Visual query editor','f','Click instead of type','🖱️ Drag tables','🔀 Merge and group','👁️ View SQL~or save as view');
A('Query data with SQL','f','Order SQL actually runs','1️⃣ FROM','2️⃣ WHERE','3️⃣ GROUP BY','4️⃣ HAVING','5️⃣ SELECT','6️⃣ ORDER BY');
A('Query data with KQL','f','Each step feeds the next','🗃️ Table','🔻 where','➕ extend','Σ summarize','↕️ order by');
A('Query data with DAX','f','Shape of a DAX query','📝 DEFINE~optional measures','▶️ EVALUATE~required','📊 A table~SUMMARIZECOLUMNS','↕️ ORDER BY');
A('Choose a storage mode','c','Where the data is read from','🧠 Import~copy in memory','📡 DirectQuery~asks the source','🌊 Direct Lake~reads OneLake Delta','♊ Dual~either one');
A('Star schema for a semantic model','h','Filters flow from dimensions to the fact','🧾 Sales fact','📅 Date ➜ 1 to many','🧍 Customer ➜ 1 to many','📦 Product ➜ 1 to many');
A('Bridge tables and many-to-many relationships','f','A middle table links the two','🧍 Customer~one','🌉 Bridge~customer + account pairs','🏦 Account~one');
A('DAX variables, iterators, filtering, windowing, information functions','c','Five tool families','📌 VAR~calculate once','🔁 Iterators~SUMX row by row','🔻 Filters~CALCULATE, FILTER','🪟 Windows~OFFSET, RANK','❓ Information~ISINSCOPE');
A('Calculation groups, dynamic format strings, field parameters','c','Less duplication, more flexibility','🧩 Calculation group~YTD for any measure','💲 Format string~$ or €, still a number','🔀 Field parameter~swap the axis');
A('Large semantic model storage format','f','Room to grow','📦 Default~size capped','🔓 Turn on large format','🏗️ Grows to capacity limit');
A('Composite models','f','Mix sources in one model','🧠 Shared model~DirectQuery','➕ Local table~Import','🧬 Composite model');
A('Performance of queries and report visuals','f','Measure, then fix','⏱️ Performance Analyzer~find slow visual','🔬 DAX tools~study the query','🛠️ Fix~fewer visuals, better DAX');
A('Improve DAX performance','c','Slower vs faster','🐢 FILTER(whole table)~scans every row','🐇 Column filter~Product[Color]="Red"');
A('Direct Lake: fallback and refresh behavior','f','Framing, then queries','🗂️ Delta files change','🖼️ Framing~point to new files','⚡ Direct Lake query','🔁 Fallback~DirectQuery if unsupported');
A('Direct Lake on OneLake vs on SQL analytics endpoint','c','Two flavours','🌊 On OneLake~many sources, no fallback','🔌 On SQL endpoint~one source, can fall back');
A('Incremental refresh','s','Only the newest slice reloads','🔄 Last 10 days~refreshed','🧊 Older years~kept as is','🗑️ Beyond the window~removed');
A('Delta table maintenance and time travel','f','Keep tables healthy','🧩 Many small files','🗜️ OPTIMIZE~combine','🧹 VACUUM~delete old files','⏪ History~limited by VACUUM');
A('Partitioning and Spark join performance','c','Two speed-ups','🗂️ Partitioning~skip folders you do not need','📣 Broadcast join~send small table to all');
A('Data profiling','c','Three views of your data','✅ Column quality~valid, error, empty','📶 Distribution~how values spread','📋 Profile~min, max, average');
A('Medallion architecture and table clones','f','Data gets better at each layer','🥉 Bronze~raw','🥈 Silver~cleaned','🥇 Gold~ready to report');
A('Notebooks: exploring, scoring and writing data','f','A notebook workflow','📓 Read~DataFrame','👁️ display()~explore','🤖 PREDICT~score','💾 Write~Delta table');
A('Pipeline activities and conditions','c','Paths between activities','🟢 On success','🔴 On failure','🔵 On completion~either result','⚪ On skip');
A('T-SQL functions, permissions and monitoring','c','Handy tools','📊 GREATEST / LEAST~across one row','📅 DATETRUNC~first of month','🔑 ALTER~needed to truncate','🩺 dm_exec_requests~running now');
A('Capacity, domains and admin settings','h','What admins control','🛡️ Admin portal','🏢 Domains~group workspaces','🎚️ Tenant settings~who can create','📈 Capacity metrics app~throttling');
A('Model quality and testing tools','c','Check before you ship','📏 Best Practice Analyzer~rules','📜 Scripts~bulk changes','🎭 Test as role~see as a user');
A('Power Query shaping and analytics types','f','Four questions analytics answers','📖 Descriptive~what happened','🔍 Diagnostic~why','🔮 Predictive~what next','🧭 Prescriptive~what to do');
// Hand-drawn pictures for ideas that are easier to see than to read
const tbl=(name,cls)=>{const rows=[['Rep','Region','Salary'],['Asha','East','70k'],['Ben','West','65k'],['Cara','East','80k']];
 return`<div class="mini"><b>${name}</b><table>${rows.map((r,i)=>`<tr>${r.map((v,j)=>{const off=cls==='row'?i===2:cls==='col'?j===2:false;const gone=cls==='obj'&&j===2;return gone?'':`<${i?'td':'th'} class="${off?'off':''}">${off&&i?'🔒':v}</${i?'td':'th'}>`}).join('')}</tr>`).join('')}</table></div>`};
const venn=(name,note,l,m,r,id)=>`<div class="mini"><svg viewBox="0 0 120 78" role="img" aria-label="${name} join: ${note}"><defs><clipPath id="${id}"><circle cx="45" cy="39" r="33"/></clipPath></defs>
 <circle cx="45" cy="39" r="33" fill="${l?'#3b82f6':'none'}"/><circle cx="75" cy="39" r="33" fill="${r?'#3b82f6':'none'}"/><circle cx="75" cy="39" r="33" clip-path="url(#${id})" fill="${m?'#3b82f6':'var(--card)'}"/>
 <circle cx="45" cy="39" r="33" fill="none" stroke="currentColor"/><circle cx="75" cy="39" r="33" fill="none" stroke="currentColor"/></svg><b>${name}</b><small>${note}</small></div>`;
const SPECIAL={
 'Row, column, object and file-level access control':['Four places you can lock data',()=>tbl('↔️ Row level','row')+tbl('↕️ Column level','col')+tbl('🙈 Object level','obj')+`<div class="mini"><b>📁 File level</b><div class="tree">📂 Files<br>├ 📂 sales ✅<br>├ 📂 hr 🔒<br>└ 📂 finance 🔒</div></div>`],
 'Merge or join data':['The shaded area is what you get back',()=>venn('Inner','matches only',0,1,0,'v1')+venn('Left','all left rows',1,1,0,'v2')+venn('Full','everything',1,1,1,'v3')+venn('Left anti','left with no match',1,0,0,'v4')],
 'Medallion architecture and table clones':['Data climbs the podium as it improves',()=>[['🥉','Bronze','raw, as it arrived','#b4713d',70],['🥈','Silver','cleaned and joined','#8a97a8',105],['🥇','Gold','ready to report','#d99a0b',140]].map(([i,n,d,c,h])=>`<div class="step"><span>${i}</span><div style="height:${h}px;background:${c}"><b>${n}</b><small>${d}</small></div></div>`).join('')],
 'Filter data':['A funnel: less data at every step',()=>[['🗄️ 1,000,000 rows',100],['📅 where date is this year',78],['🌍 where region is East',56],['🎯 only what you need',36]].map(([t,w],i)=>`<div class="funnel g${i}" style="width:${w}%">${t}</div>`).join('')]
};
function art(title){
 const sp=SPECIAL[title];
 if(sp)return`<figure class="art x ${title.startsWith('Medallion')?'podium':title==='Filter data'?'fun':''}"><div class="box">${sp[1]()}</div><figcaption>✨ ${sp[0]}</figcaption></figure>`;
 const a=ART[title];if(!a)return'';
 const node=(n,i)=>{const[head,sub]=n.split('~'),sp=head.indexOf(' '),icon=head.slice(0,sp),name=head.slice(sp+1);
  return`<div class="nd g${i%4}" style="--d:${i*.12}s"><span class="ic" aria-hidden="true">${esc(icon)}</span><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>`};
 let body;
 if(a.type==='h'){const spokes=a.n.slice(1),N=spokes.length;
  const pos=spokes.map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/N+(N===4?Math.PI/4:0);return[50+36*Math.cos(t),50+37*Math.sin(t)]});
  body=`<svg class="rays" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pos.map(([x,y])=>`<path class="flow" d="M${x} ${y}L50 50"/>`).join('')}</svg>
  <div class="core">${node(a.n[0],0)}</div>${spokes.map((n,i)=>`<div class="sat" style="left:${pos[i][0]}%;top:${pos[i][1]}%">${node(n,i+1)}</div>`).join('')}`;
 }else body=a.n.map(node).join(a.type==='f'?'<span class="pipe" aria-hidden="true"></span>':'');
 return`<figure class="art ${a.type}"><div class="box">${body}</div><figcaption>✨ ${esc(a.cap)}</figcaption></figure>`;
}
