// Connected diagrams for topics where one thing feeds another.
// Each line: topic number # footnote # zone | zone ... ; zone = Title > icon Name ~ what it does ; ...
const FLOWS={};
`2#Each layer narrows what the one before allowed#Who you are>👤 User or group~Signs in with a work account#Workspace and item>🏢 Workspace role~Admin, Member, Contributor or Viewer;📄 Item permission~Shares one item#Inside the data>🚧 Row and column security~Hides rows or columns;🔒 Object and file security~Blocks tables or folders
3#A label travels with the data#Source item>🏠 Lakehouse~Labelled Confidential#Built from it>🧩 Semantic model~Inherits the label;📊 Report~Inherits the label#Leaves Fabric>📁 Exported file~Excel or PDF keeps the label and protection
4#Endorsement tells people what to trust#Any item>📄 Report or model~Just created#Owner step>👍 Promoted~Owner says it is ready#Reviewer step>✅ Certified~Only approved reviewers can grant it
5#Commit goes to Git. Update brings changes back#Fabric workspace>📊 Reports and models~You edit here#Git integration>🔁 Commit and update~Moves changes both ways#Repository>🗂️ Azure DevOps or GitHub~Keeps every version and branch
7#Content moves forward one stage at a time#Development>🛠️ Dev workspace~Build and change#Test>🧪 Test workspace~Check with test data;⚙️ Deployment rules~Swap data source or parameters#Production>🚀 Prod workspace~What users see
8#Look downstream before you change anything#Upstream>🗄️ Data source~Feeds the lakehouse#The item you change>🏠 Lakehouse table~Rename or drop a column here#Downstream>🧩 Semantic models~May break;📊 Reports~May break
9#Read and write needs the capacity setting turned on#Your tools>🧰 SSMS, Tabular Editor, DAX Studio~Run on your computer#Connection>🔌 XMLA endpoint~An address for the workspace#Power BI service>🧩 Semantic model~Query, script and deploy it
10#Set up once, reuse many times#Saved files>🔌 .pbids~Stores the connection;📋 .pbit~Template without data#Shared>🧩 Shared semantic model~One set of measures#Many users>📊 Reports~Built by different people
11#The gateway lets Fabric reach a private network safely#On-premises network>🗄️ SQL Server database~Customers, stores and sales tables#Gateway layer>🔒 On-premises data gateway~Installed on a local machine#Microsoft Fabric>🔁 Pipeline copy activity~Reads the tables;🏠 Lakehouse table~Stored as Delta in OneLake;📊 Power BI~Reports and dashboards
12#Real-Time hub is where you find and connect streams#Event source>📡 Sensors or apps~Send events all the time#Stream>🌊 Eventstream~Filters and routes events#Store and show>⚡ Eventhouse~KQL database;📈 Real-time dashboard~Live view
13#Choose by the size, the changes needed and whether you want a copy#Source>🗄️ Databases and files~Where the data is now#Ways in>🔁 Pipeline~Copies large amounts;🧼 Dataflow Gen2~Transforms with little code;🔗 Shortcut~Points without copying;🪞 Mirroring~Keeps a replica in step#Fabric>🏠 OneLake~Ready for every engine
15#One copy of the data, readable by many engines#Where it is made>⚡ Eventhouse tables~KQL database;🧩 Import model tables~Semantic model#Switch on>🔁 OneLake availability~Publishes as Delta tables#Who can read it>📓 Spark and SQL~No second pipeline;📊 Direct Lake model~Reads the files
29#The mode decides where the data is read from#Data>🗄️ Source system~Database;🏠 OneLake Delta tables~Lakehouse or warehouse#Mode>📥 Import~Copy loaded into the model;📡 DirectQuery~Asks the source each time;⚡ Direct Lake~Loads columns from Delta files#Result>📊 Report~What the user sees
35#One model can mix modes#Sources>🏬 Large sales table~Stays in DirectQuery;📋 Small lookup tables~Import or Dual#Model>🧩 Composite model~Relationships join them#Use>📊 Report~One view of both
36#Measure first, then fix the slow part#Report>📊 Visual~Feels slow#Measure>⏱️ Performance Analyzer~Times each part#Find the cause>🧮 DAX query~Check in DAX Studio;🖼️ Visual rendering~Too many items on the page
38#Direct Lake on SQL can fall back. Direct Lake on OneLake does not#Delta tables>🏠 OneLake files~Updated by loads#Semantic model>🔄 Framing on refresh~Points to the newest files;⚡ Direct Lake query~Fast path#If limits are passed>🐢 DirectQuery fallback~Goes through the SQL endpoint
39#Two routes to the same data#Data>🏠 Delta tables~In OneLake#Route>⚡ Direct Lake on OneLake~Reads files, uses OneLake security;🧮 Direct Lake on SQL~Uses the SQL analytics endpoint and can fall back#Model>📊 Reports~Built on the model
40#Only recent data is reloaded#Source>🗄️ Sales history~Many years#Filter>📅 RangeStart and RangeEnd~Pass dates to the source#Model partitions>🧊 Older partitions~Kept as they are;🔥 Recent partitions~Refreshed
44#Data gets cleaner at each layer#Sources>🗄️ Apps and files~Raw systems#Lakehouse layers>🥉 Bronze~As it arrived;🥈 Silver~Cleaned and joined;🥇 Gold~Ready for reports#Use>📊 Power BI~Reads gold
46#The next step depends on what happened#Start>⏰ Schedule or trigger~Starts the pipeline#Work>🔁 Copy data~Loads files;📓 Notebook~Runs on success#If it fails>📣 Alert~Runs on the failure path
49#Check a model before people rely on it#Model>🧩 Semantic model~Tables and measures#Tools>📏 Best Practice Analyzer~Checks rules;🔬 VertiPaq Analyzer~Shows memory use;⏱️ DAX Studio~Times queries#Result>✅ Fixes~Smaller and faster
51#Overuse is paid back later#Jobs>⚙️ Queries and refreshes~Use capacity units#Capacity>🚀 Bursting~Runs faster for a while;🌊 Smoothing~Spreads the use over time#If too much#🐢
52#No copy is made#Data stays here>☁️ ADLS Gen2 or Amazon S3~External storage;🏠 Another lakehouse~Inside OneLake#Pointer>🔗 Shortcut~Looks like a folder or table#You read it>📓 Spark, SQL and Direct Lake~Read through the shortcut
53#Run it again without duplicates#Source>🗄️ Source table~Rows with a changed date#Pipeline>🔖 Read watermark~Last value loaded;🔁 Copy new rows~Only newer than that#Destination>🔀 Merge~Update or insert;💾 Save watermark~For next time
54#Folding sends the work to the source#Dataflow Gen2>🧼 Filter and select steps~You click them#Translated>🔤 One source query~Such as SQL#Source>🗄️ Database~Returns only what is needed#Destination>🏠 Lakehouse~Stores the result
55#Nothing runs until an action#Read>📁 Files or tables~Input#Transform>✂️ filter, select, join~Only planned, not run yet#Action>💾 write or show~Spark now does the work
56#Load to staging, then merge#Files>📁 CSV or Parquet~In storage#Warehouse>📥 COPY INTO~Loads a staging table;🔀 MERGE~Updates and inserts#Result>📊 Fact table~Ready to query
58#A role opens only chosen folders or tables#Person>👤 User or group~Added to the role#Role>🔑 OneLake security role~Lists allowed folders#Every engine>📓 Spark and SQL~Same rules apply`.split('\n').forEach(l=>{
 const[n,foot,...z]=l.split('#');
 FLOWS[n]={foot,zones:z.map(x=>{const[t,list='']=x.split('>');return{t,nodes:list.split(';').map(v=>{const[head,d]=v.split('~'),k=head.indexOf(' ');return{ic:head.slice(0,k),name:head.slice(k+1),d}})}})};
});
// the capacity diagram's last zone
FLOWS[51].zones[2]={t:'If too much',nodes:[{ic:'🐢',name:'Throttling',d:'Work is delayed or rejected'}]};
function flow(f){
 return`<figure class="flow"><div class="zones">${f.zones.map((z,k)=>`${k?'<span class="to" aria-hidden="true"></span>':''}<section class="zone z${k%4}"><h6>${esc(z.t)}</h6>${z.nodes.map(n=>`<div class="node"><span aria-hidden="true">${n.ic}</span><b>${esc(n.name)}</b><small>${esc(n.d)}</small></div>`).join('')}</section>`).join('')}</div><figcaption>${esc(f.foot)}</figcaption></figure>`;
}
const plainArt=art;
art=title=>{const i=SKILLS.findIndex(s=>s.t===title);return FLOWS[i]?flow(FLOWS[i]):plainArt(title)};
