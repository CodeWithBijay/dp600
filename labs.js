// Lab: write SQL and KQL against sample data in the browser, DAX with a text check, and Fabric exercises
const SEED=`CREATE TABLE Customers(CustomerId INT, Name TEXT, City TEXT);
INSERT INTO Customers VALUES (1,'Asha','Austin'),(2,'Ben','Chicago'),(3,'Carla','Dallas'),(4,'Dev','Chicago'),(5,'Elena',NULL);
CREATE TABLE Products(ProductId INT, Name TEXT, Category TEXT, Price INT);
INSERT INTO Products VALUES (1,'Laptop','Tech',900),(2,'Mouse','Tech',20),(3,'Desk','Home',250),(4,'Lamp','Home',40),(5,'Pen','Office',2);
CREATE TABLE Sales(SaleId INT, CustomerId INT, ProductId INT, Qty INT, Amount INT, SaleDate TEXT);
INSERT INTO Sales VALUES (1,1,1,1,900,'2025-12-20'),(2,1,2,2,40,'2026-01-05'),(3,2,3,1,250,'2026-01-18'),(4,2,4,3,120,'2026-02-02'),(5,3,1,2,1800,'2026-02-14'),(6,4,5,10,20,'2026-03-01'),(7,1,3,1,250,'2026-03-09'),(8,2,2,5,100,'2026-03-22');
CREATE TABLE Signups(Email TEXT, Name TEXT, UpdatedAt TEXT);
INSERT INTO Signups VALUES ('a@x.com','Asha','2026-01-01'),('a@x.com','Asha R','2026-03-01'),('b@x.com','Ben','2026-02-01'),('c@x.com',NULL,'2026-01-15');
CREATE TABLE Readings(Time TEXT, Device TEXT, Temp INT, Status TEXT);
INSERT INTO Readings VALUES ('2026-03-01 08:05','pump',61,'ok'),('2026-03-01 08:40','fan',35,'ok'),('2026-03-01 09:10','pump',88,'hot alert'),('2026-03-01 09:30','fan',38,'ok'),('2026-03-01 10:15','pump',93,'hot alert'),('2026-03-01 10:45','valve',50,'ok');`;
const TABLES='Customers(CustomerId, Name, City) · Products(ProductId, Name, Category, Price) · Sales(SaleId, CustomerId, ProductId, Qty, Amount, SaleDate) · Signups(Email, Name, UpdatedAt) · Readings(Time, Device, Temp, Status)';
// each task: [question, hint, model answer, order matters]
const SQLT=[
['Show Name and City of customers in Chicago.','WHERE','SELECT Name, City FROM Customers WHERE City = \'Chicago\''],
['Show Name of customers whose City is missing.','NULL needs IS, not =','SELECT Name FROM Customers WHERE City IS NULL'],
['Show Name and Price of the 3 most expensive products, highest first.','TOP 3 with ORDER BY … DESC','SELECT TOP 3 Name, Price FROM Products ORDER BY Price DESC',1],
['Total Amount of all sales made in 2026.','Use a date range','SELECT SUM(Amount) FROM Sales WHERE SaleDate >= \'2026-01-01\' AND SaleDate < \'2027-01-01\''],
['CustomerId and total Amount per customer.','GROUP BY','SELECT CustomerId, SUM(Amount) FROM Sales GROUP BY CustomerId'],
['CustomerId and total Amount, only totals over 500.','HAVING filters groups','SELECT CustomerId, SUM(Amount) FROM Sales GROUP BY CustomerId HAVING SUM(Amount) > 500'],
['Customer Name and Amount for every sale.','INNER JOIN on CustomerId','SELECT c.Name, s.Amount FROM Sales s JOIN Customers c ON c.CustomerId = s.CustomerId'],
['Names of customers who never bought anything.','LEFT JOIN, then look for NULL','SELECT c.Name FROM Customers c LEFT JOIN Sales s ON s.CustomerId = c.CustomerId WHERE s.SaleId IS NULL'],
['Category and total Amount, biggest first.','Join Sales to Products, group, order','SELECT p.Category, SUM(s.Amount) FROM Sales s JOIN Products p ON p.ProductId = s.ProductId GROUP BY p.Category ORDER BY SUM(s.Amount) DESC',1],
['Email and Name of the newest row for each Email in Signups.','ROW_NUMBER() OVER (PARTITION BY … ORDER BY … DESC)','WITH r AS (SELECT Email, Name, ROW_NUMBER() OVER (PARTITION BY Email ORDER BY UpdatedAt DESC) AS rn FROM Signups) SELECT Email, Name FROM r WHERE rn = 1'],
['SaleId, Amount and a running total of Amount in SaleId order.','SUM() OVER (ORDER BY …)','SELECT SaleId, Amount, SUM(Amount) OVER (ORDER BY SaleId) FROM Sales ORDER BY SaleId',1],
['Email and Name from Signups, showing \'Unknown\' when Name is missing.','COALESCE','SELECT Email, COALESCE(Name, \'Unknown\') FROM Signups']];
const KQLT=[
['Show all readings where Temp is above 80.','where','Readings | where Temp > 80'],
['Show only Device and Temp for the pump.','== compares, project picks columns','Readings | where Device == "pump" | project Device, Temp'],
['Readings whose Status contains "alert".','contains','Readings | where Status contains "alert"'],
['Count all readings.','count','Readings | count'],
['Average Temp per Device.','summarize … by','Readings | summarize avg(Temp) by Device'],
['The 2 hottest readings: Time, Device, Temp.','top N by, then project','Readings | top 2 by Temp desc | project Time, Device, Temp',1],
['The list of different devices.','distinct','Readings | distinct Device'],
['Add a column F = Temp * 9 / 5 + 32, then show Device and F.','extend','Readings | extend F = Temp * 9 / 5 + 32 | project Device, F'],
['Number of readings per hour.','bin(Time, 1h)','Readings | summarize count() by bin(Time, 1h)'],
['Highest Temp per Device, highest first.','summarize max, then sort by','Readings | summarize Peak = max(Temp) by Device | sort by Peak desc',1]];
// DAX: [question, hint, model answer, patterns that must appear, SQL giving the expected result]
const DAXT=[
['Write a measure expression for total sales amount.','SUM','SUM(Sales[Amount])',[/sum\(sales\[amount\]\)/],'SELECT SUM(Amount) AS Total FROM Sales'],
['Write a query that returns the whole Products table.','EVALUATE','EVALUATE Products',[/^evaluateproducts$/],'SELECT * FROM Products'],
['Total sales for the Tech category only.','CALCULATE with a column filter','CALCULATE(SUM(Sales[Amount]), Products[Category] = "Tech")',[/calculate\(/,/sum\(sales\[amount\]\)/,/products\[category\]="tech"/],'SELECT SUM(s.Amount) AS Tech FROM Sales s JOIN Products p ON p.ProductId=s.ProductId WHERE p.Category=\'Tech\''],
['Multiply Qty by Price row by row and add it up (Price is in Products).','SUMX and RELATED','SUMX(Sales, Sales[Qty] * RELATED(Products[Price]))',[/sumx\(sales,/,/sales\[qty\]/,/related\(products\[price\]\)/],'SELECT SUM(s.Qty*p.Price) AS Value FROM Sales s JOIN Products p ON p.ProductId=s.ProductId'],
['Each category with its total sales, as a query.','EVALUATE SUMMARIZECOLUMNS','EVALUATE SUMMARIZECOLUMNS(Products[Category], "Total", SUM(Sales[Amount]))',[/^evaluatesummarizecolumns\(/,/products\[category\]/,/sum\(sales\[amount\]\)/],'SELECT p.Category, SUM(s.Amount) AS Total FROM Sales s JOIN Products p ON p.ProductId=s.ProductId GROUP BY p.Category'],
['A share: [Total] divided by [Total] for all products, safe from divide by zero.','DIVIDE and ALL','DIVIDE([Total], CALCULATE([Total], ALL(Products)))',[/divide\(\[total\],/,/calculate\(\[total\],(all|removefilters)\(products\)\)/],''],
['Count how many different customers bought something.','DISTINCTCOUNT','DISTINCTCOUNT(Sales[CustomerId])',[/distinctcount\(sales\[customerid\]\)/],'SELECT COUNT(DISTINCT CustomerId) AS Buyers FROM Sales'],
['Year-to-date of [Total] using a Date table.','TOTALYTD or DATESYTD','TOTALYTD([Total], \'Date\'[Date])',[/totalytd\(\[total\],date\[date\]\)|calculate\(\[total\],datesytd\(date\[date\]\)\)/],''],
['Store [Total] in a variable and return it only when it is above 1000.','VAR … RETURN IF','VAR t = [Total]\nRETURN IF(t > 1000, t)',[/var(\w+)=\[total\]/,/returnif\(\w+>1000,\w+\)/],''],
['A query with the top 3 sales rows by Amount.','EVALUATE TOPN','EVALUATE TOPN(3, Sales, Sales[Amount], DESC)',[/^evaluatetopn\(3,sales,sales\[amount\]/],'SELECT * FROM Sales ORDER BY Amount DESC LIMIT 3']];
const FABRIC=[
['Build a lakehouse and query it',['Create a workspace on a Fabric or trial capacity.','Create a lakehouse and upload a small CSV to Files.','Right-click the file and load it to a new table.','Open the SQL analytics endpoint and run a GROUP BY query.','Try an UPDATE and read why it fails.']],
['Warehouse with security',['Create a warehouse and a table with CREATE TABLE.','Insert a few rows.','Create a view that totals sales by region.','Add a row-level security function and policy.','Mask an email column, then test with a Viewer account if you have one.']],
['Real-time data with KQL',['Create an eventhouse and its KQL database.','Load the built-in sample data.','Practise where, summarize, bin and render.','Create a materialized view.','Turn on OneLake availability.']],
['Semantic model with Direct Lake',['From your lakehouse, create a new semantic model.','Create a star: one fact and two dimensions, one-to-many.','Add three DAX measures.','Build a report and open Performance Analyzer.','Set the Direct Lake behavior and refresh the model.']]];

// KQL subset translated to SQL
function kql(src){
 const lit=[],text=src.replace(/\/\/.*$/gm,'').replace(/"([^"]*)"|'([^']*)'/g,(m,a,b)=>`§${lit.push(a??b)-1}§`);
 const q=s=>s.replace(/§(\d+)§/g,(m,n)=>`'${lit[n].replace(/'/g,"''")}'`);
 const list=s=>{const out=[];let d=0,c='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){out.push(c);c=''}else c+=ch}out.push(c);return out.map(x=>x.trim()).filter(Boolean)};
 const ex=e=>{if(/(^|[^=!<>])=(?!=)/.test(e))throw Error('Use == to compare in KQL.');
  return e.replace(/([\w]+)\s+(?:contains|has)\s+§(\d+)§/gi,(m,c,n)=>`${c} LIKE '%${lit[n].replace(/'/g,"''")}%'`).replace(/==/g,'=')
  .replace(/\bcount\(\)/gi,'COUNT(*)').replace(/\bdcount\(([^)]*)\)/gi,'COUNT(DISTINCT $1)').replace(/\bcountif\(([^)]*)\)/gi,'SUM(CASE WHEN $1 THEN 1 ELSE 0 END)')
  .replace(/\bbin\(\s*(\w+)\s*,\s*1h\s*\)/gi,"(substr($1,1,13)||':00')").replace(/\bbin\(\s*(\w+)\s*,\s*1d\s*\)/gi,'substr($1,1,10)').replace(/§(\d+)§/g,m=>q(m))};
 const named=x=>{const m=x.match(/^(\w+)\s*=(?!=)\s*([\s\S]+)$/);return m?`${ex(m[2])} AS ${m[1]}`:ex(x)};
 const[table,...ops]=text.split('|').map(x=>x.trim());
 if(!/^\w+$/.test(table))throw Error('Start with a table name, such as Readings.');
 let sql=`SELECT * FROM ${table}`;
 for(const op of ops){let m;const from=`FROM (${sql})`;
  if(m=op.match(/^where\s+([\s\S]+)$/i))sql=`SELECT * ${from} WHERE ${ex(m[1])}`;
  else if(m=op.match(/^project\s+([\s\S]+)$/i))sql=`SELECT ${list(m[1]).map(named)} ${from}`;
  else if(m=op.match(/^extend\s+([\s\S]+)$/i))sql=`SELECT *, ${list(m[1]).map(named)} ${from}`;
  else if(m=op.match(/^summarize\s+([\s\S]+)$/i)){const[a,b]=m[1].split(/\bby\b/i);const by=b?list(b):[];
   sql=`SELECT ${[...by.map(named),...list(a).map(named)]} ${from}`+(by.length?` GROUP BY ${by.map(x=>ex(x.replace(/^\w+\s*=(?!=)/,'')))}`:'')}
  else if(m=op.match(/^(?:sort|order)\s+by\s+(\w+)(?:\s+(asc|desc))?$/i))sql=`SELECT * ${from} ORDER BY ${m[1]} ${m[2]||'desc'}`;
  else if(m=op.match(/^top\s+(\d+)\s+by\s+(\w+)(?:\s+(asc|desc))?$/i))sql=`SELECT * ${from} ORDER BY ${m[2]} ${m[3]||'desc'} LIMIT ${m[1]}`;
  else if(m=op.match(/^(?:take|limit)\s+(\d+)$/i))sql=`SELECT * ${from} LIMIT ${m[1]}`;
  else if(m=op.match(/^distinct\s+([\w\s,]+)$/i))sql=`SELECT DISTINCT ${m[1]} ${from}`;
  else if(/^count$/i.test(op))sql=`SELECT COUNT(*) AS Count ${from}`;
  else throw Error(`This practice engine does not know "${q(op.split(/\s/)[0])}" the way it is written.`)}
 return sql;
}
// a few T-SQL spellings for SQLite
function tsql(src){let s=src.trim().replace(/;\s*$/,'');const m=s.match(/\bSELECT\s+TOP\s*\(?\s*(\d+)\s*\)?/i);
 if(m){if(s.match(/\bSELECT\b/gi).length>1&&!/^\s*SELECT\s+TOP/i.test(s))throw Error('In this practice engine, use TOP only in the first SELECT.');s=s.replace(m[0],'SELECT ')+' LIMIT '+m[1]}
 return s}
let sqlLib=null;
function loadSql(){return sqlLib||(sqlLib=new Promise((ok,no)=>{const t=document.createElement('script');t.src='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
 t.onload=()=>initSqlJs().then(ok,no);t.onerror=()=>{sqlLib=null;no(Error('The query engine did not load. Check your connection and try again.'))};document.head.appendChild(t)}))}
async function runSql(sql){const S=await loadSql(),db=new S.Database();try{
 db.create_function('YEAR',d=>d&&+d.slice(0,4));db.create_function('MONTH',d=>d&&+d.slice(5,7));db.create_function('ISNULL',(a,b)=>a??b);db.create_function('LEN',a=>a&&a.length);
 db.run(SEED);const st=db.prepare(sql),cols=st.getColumnNames(),rows=[];while(st.step())rows.push(st.get());st.free();return{cols,rows}}finally{db.close()}}
const same=(a,b,ordered)=>{const k=r=>r.rows.map(x=>JSON.stringify(x.map(v=>typeof v==='number'?Math.round(v*1000)/1000:v)));const x=k(a),y=k(b);if(!ordered){x.sort();y.sort()}return a.cols.length===b.cols.length&&JSON.stringify(x)===JSON.stringify(y)};
const grid=r=>`<div class="grid" tabindex="0"><table><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${r.rows.map(x=>`<tr>${x.map(v=>`<td>${v===null?'<i>NULL</i>':esc(v)}</td>`).join('')}</tr>`).join('')}</table></div><p class="mute">${r.rows.length} row${r.rows.length===1?'':'s'}</p>`;
const normDax=t=>t.toLowerCase().replace(/\/\/.*$|--.*$/gm,'').replace(/'/g,'').replace(/\s+/g,'');

const LABS={sql:['SQL',SQLT],kql:['KQL',KQLT],dax:['DAX',DAXT],fabric:['In real Fabric',FABRIC]};
let labTab='sql';const labAt={sql:0,kql:0,dax:0},drafts={};
const labDone=()=>{const all=['sql','kql','dax'].flatMap(k=>LABS[k][1].map((_,i)=>prog['lab-'+k+i]));return Math.round(100*all.filter(Boolean).length/all.length)};
function labs(){
 const tabs=`<h2>Lab</h2><div class="row">${Object.entries(LABS).map(([k,[n]])=>`<button data-lab="${k}" class="${k===labTab?'p':''}">${n}</button>`).join('')}</div>`;
 const wire=()=>$('app').querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{labTab=b.dataset.lab;labs()});
 if(labTab==='fabric'){html(tabs+`<p>Do these in Microsoft Fabric itself. You need a Fabric or trial capacity.</p>`+FABRIC.map(([t,steps])=>`<div class="card"><h3 style="margin-top:0">${esc(t)}</h3><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`).join(''));return wire()}
 const k=labTab,list=LABS[k][1],i=labAt[k];
 html(tabs+`<p class="mute">${LAB_NOTE[k]}</p><div class="row">${list.map((_,n)=>`<button data-n="${n}" class="${n===i?'p':''}" aria-label="Task ${n+1}${prog['lab-'+k+n]?', solved':''}">${prog['lab-'+k+n]?'✓':n+1}</button>`).join('')}</div>${taskCard(k,i,`Task ${i+1} of ${list.length}`)}`);
 wire();
 $('app').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{labAt[k]=+b.dataset.n;labs()});
 wireTask(k,i,()=>{labAt[k]=(i+1)%list.length;labs()});
}
const LAB_NOTE={sql:'Your query really runs, on a small SQLite engine that accepts common T-SQL such as TOP. Some Fabric T-SQL will not work here.',kql:'Your query really runs, on a practice engine that knows where, project, extend, summarize, sort, top, take, distinct and count.',dax:'DAX cannot run in a web page. Check looks for the key parts in your text, so compare with the model answer too.'};
function taskCard(k,i,title){const[task,hint]=LABS[k][1][i],id=k+i;return`<div class="card ide"><div class="ide-l"><small>Instructions</small><p><b>${title}: ${esc(task)}</b></p>
 <details><summary>Tables</summary><p>${esc(TABLES)}</p></details><details><summary>Hint</summary><p>${esc(hint)}</p></details></div><div class="ide-r"><small>Your code</small>
 <textarea id="code" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your ${LABS[k][0]} code" placeholder="Type your ${LABS[k][0]} here">${esc(drafts[id]||'')}</textarea>
 <div class="row"><button class="p" id="runB">${k==='dax'?'Check':'Run and check'}</button><button id="ansB">Show answer</button><button id="nextL">Next task →</button></div><div id="out" role="status"></div></div></div>`}
function wireTask(k,i,next){const list=LABS[k][1],answer=list[i][2],id=k+i;
 if(next)$('nextL').onclick=next;else $('nextL').hidden=true;
 $('code').oninput=e=>drafts[id]=e.target.value;
 const out=h=>{const o=$('out');if(o)o.innerHTML=h},solved=()=>{prog['lab-'+id]=1;save();if($('allT'))marks(+$('app').querySelector('[data-t].on').dataset.t);const b=$('app').querySelector(`[data-n="${i}"]`);if(b)b.textContent='✓'};
 $('ansB').onclick=async()=>{out(`<p><b>Model answer</b></p><pre>${esc(answer)}</pre>`)};
 $('runB').onclick=async()=>{const code=$('code').value.trim();if(!code)return out('<p>Type your answer first.</p>');
  try{
   if(k==='dax'){const ok=list[i][3].every(r=>r.test(normDax(code)));if(!ok)return out('<p class="bad">✗ Not yet. A key part is missing or written differently. Try the hint.</p>');
    solved();out('<p class="good">✓ The key parts are there. This is a text check, not a real run.</p>');
    if(list[i][4]){const r=await runSql(list[i][4]);$('out')&&$('out').insertAdjacentHTML('beforeend','<p>On the sample data the result would be:</p>'+grid(r))}return}
   const to=k==='kql'?kql:tsql,mine=await runSql(to(code)),want=await runSql(to(answer)),ok=same(mine,want,list[i][3]);if(ok)solved();
   out(`<p class="${ok?'good':'bad'}">${ok?'✓ Correct!':'✗ It runs, but the result is not what the task asks for.'}</p>${grid(mine)}`);
  }catch(e){out(`<p class="bad">✗ ${esc(e.message)}</p>`)}
 };
}
// which lab tasks practise which topic
const TOPIC_LABS={2:['fabric1'],13:['fabric0'],15:['fabric2'],20:['sql4','sql5'],21:['sql6','sql7'],22:['sql1','sql9','sql11'],24:['sql0','sql3'],26:['sql2','sql8','sql10'],
 27:['kql0','kql1','kql2','kql3','kql4','kql5','kql6','kql7','kql8','kql9'],28:['dax0','dax1','dax4','dax6','dax9'],29:['fabric3'],32:['dax2','dax3','dax5','dax7','dax8']};
// the Lab sub topic inside a topic page
function topicLab(i,box,at=0){
 const ids=TOPIC_LABS[i],m=ids[at].match(/^([a-z]+)(\d+)$/),k=m[1],n=+m[2];
 const pick=ids.length>1?`<div class="row">${ids.map((x,j)=>`<button data-l="${j}" class="${j===at?'p':''}" aria-label="Task ${j+1}">${prog['lab-'+x]?'✓':j+1}</button>`).join('')}</div>`:'';
 if(k==='fabric'){const[t,steps]=FABRIC[n];box.innerHTML=`<p class="mute">Do this in Microsoft Fabric itself. You need a Fabric or trial capacity.</p><div class="card"><h3 style="margin-top:0">${esc(t)}</h3><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="row"><button id="fabB"></button></p></div>`;
  const key='lab-fabric'+n,paint=()=>{const d=!!prog[key];$('fabB').textContent=d?'✓ Done (press to untick)':'Mark exercise as done';$('fabB').className=d?'':'p';$('fabB').setAttribute('aria-pressed',d)};
  $('fabB').onclick=()=>{if(prog[key])delete prog[key];else prog[key]=1;save();paint();marks(i)};paint();return}
 box.innerHTML=`<p class="mute">${LAB_NOTE[k]}</p>${pick}${taskCard(k,n,`Task ${at+1} of ${ids.length}`)}`;
 box.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>topicLab(i,box,+b.dataset.l));
 wireTask(k,n,ids.length>1?()=>topicLab(i,box,(at+1)%ids.length):null);
}
