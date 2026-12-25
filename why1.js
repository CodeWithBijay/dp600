// W(topic title, simple summary, ...one line per question: a reason for each option, in the question's option order, split by |)
const W=(t,sum,...qs)=>{const s=SKILLS.find(x=>x.t===t);s.sum=sum;qs.forEach((v,i)=>s.qs[i].w=v.split('|'))};

W('Workspace-level access controls','Workspace roles decide what a person can do with everything inside one workspace. Give the smallest role that still gets the job done.',
'Can create and edit items, but cannot add people.|Can edit, but can also add users, which is more than asked.|Full control, far more than needed.|Read-only, so cannot create anything.',
'Viewers only read, so the row filter applies to them.|Can edit the model, so RLS is bypassed.|Has edit rights, so RLS is bypassed.|Has full rights, so RLS is bypassed.',
'Only Admins can delete a workspace.|Can manage content and add members, but not delete the workspace.|Manages content only.|Read-only.');
W('Item-level access controls','Item permissions share one item (a lakehouse, warehouse or model) without opening up the whole workspace.',
'Build lets a user create reports on the model.|Allows viewing, not creating new content.|Lets them share it, not build on it by itself.|Is about reading files in OneLake, not building reports on a model.',
'Opens the underlying files to Spark and OneLake.|Only allows T-SQL through the SQL endpoint.|Is for creating reports on models.|Is for passing access on to others.',
'Gives SELECT on tables through the SQL endpoint.|Also opens the raw files, which is more than needed.|Is for semantic models and reports.|Allows changing the item, which was not asked.');
W('Row, column, object and file-level access control','These controls limit what a user sees inside an item: certain rows, columns, whole objects or files.',
'Filters rows per user inside the warehouse.|Hides characters in values but still returns every row.|Limits columns, not rows.|Classifies data; it does not filter rows.',
'Removes the column completely for that role.|Filters rows; the column name stays visible.|Cosmetic only; it can still be queried.|Only changes how numbers look.',
'UNMASK shows the real values.|Masking changes query output only.|Masking is not encryption.|Filtering on the column can still reveal values.');
W('Sensitivity labels','Sensitivity labels tag data as, for example, Confidential, and the tag can follow the data to other items and exported files.',
'Labels are created and published in Purview.|Pipelines move items between stages; they do not define labels.|Settings do not create labels.|This is for code and builds.',
'Passes the label down the lineage.|Marks trust level, not sensitivity.|Shows what a change affects.|Changes data sources per stage.',
'Supported exports keep the label and protection.|Export is not blocked just because a label exists.|The label is not dropped.|Promotion is an endorsement and unrelated.');
W('Endorse items','Endorsement is a badge that tells others which items they can trust and reuse.',
'Anyone with write permission can promote, with no approval.|Needs an authorized reviewer.|Meant for authoritative core data and needs authorization.|Is about confidentiality, not reuse.',
'The Fabric admin decides who can certify.|Membership alone does not grant certification.|Creating an item does not allow certifying it.|Viewers only read.',
'Marks the single authoritative source of core data.|Says it is ready to share, not that it is the master source.|Is a display spot, not a data-authority badge.|A personal bookmark.');
W('Version control for a workspace','Git integration keeps a history of your workspace items, so teams can work safely and undo mistakes.',
'Supported.|Supported.|Not supported by Fabric Git integration.|A file store, not a supported Git provider.',
'Pulls changes from Git into the workspace.|Sends changes the other way, from workspace to Git.|Moves items between stages, not from Git.|Reloads data, not item definitions.',
'Gives an isolated place to work.|Risky and affects users at once.|No history and no merging.|Removes version control altogether.');
W('Power BI Desktop projects (.pbip)','A .pbip saves your report and model as readable text files, which Git can compare and merge.',
'Text files can be tracked and compared in Git.|It does not compress data.|A capacity is still needed to publish to Fabric.|It does not encrypt anything.',
'The readable model definition language.|A data source connection file.|A memory-analysis export.|A SQL database backup file.',
'Data cache is local only and should stay out of Git.|TMDL holds definitions, not imported data.|That file only holds connection details.|Report JSON describes visuals, not data.');
W('Deployment pipelines','Deployment pipelines move item definitions from Development to Test to Production in a controlled way.',
'Rules swap the data source for each stage.|Labels classify data; they do not switch sources.|Controls how data is partitioned and refreshed.|Controls who can see objects.',
'Only metadata was deployed, so data must be loaded.|Pipelines do not copy data.|Certification adds a badge, not data.|Git stores definitions, not data.',
'Compares the two stages item by item.|Times report visuals.|Helps find data items.|For streaming data.');
W('Impact analysis','Impact analysis shows what else could break if you change something.',
'Shows what depends on the column before you change it.|Destructive and does not solve anything.|A trust badge; it checks nothing.|Cleans old files; unrelated to renaming.',
'Draws the path from source to report.|Shows job runs and status.|For streaming sources.|For writing and testing queries.',
'Sends a message to the affected workspace contacts.|A label does not notify anyone.|Rules change sources during deployment.|Watches values, not planned changes.');
W('XMLA endpoint deployment and management','The XMLA endpoint is the door that lets external tools connect to and manage semantic models.',
'Writing through XMLA needs Read Write on the capacity.|A Viewer has even fewer rights.|Model size is not the cause of a read-only error.|Git does not control XMLA.',
'A TMSL script can refresh just one partition.|Refreshes the model, not a chosen partition.|Only stores connection details.|Only changes number display.',
'Compares models and deploys differences.|Measures report speed.|Shapes data.|Handles streaming data.');
W('Reusable assets (.pbit, .pbids, shared models)','Reusable assets save others from rebuilding: templates, connection files and shared models.',
'Holds only connection details.|A template that also holds report and model design.|A full report file with data.|A project folder with all definitions.',
'Template: design and parameters, no data.|Only connection details, no layout.|Plain data, no model or layout.|Includes the data you want to leave out.',
'One model gives one definition for everyone.|More permissions do not align definitions.|Dashboards only show visuals.|Creates even more copies.');
W('Create a data connection','A connection stores where the data is and how to sign in. Private sources need a gateway.',
'The gateway securely reaches inside your network.|A shortcut does not connect to a SQL Server.|XMLA is for semantic models.|A template file is not a network bridge.',
'Managed by Microsoft, nothing to install.|For one person, and you install it yourself.|Used during deployment, not connectivity.|A data store, not a gateway.',
'The central place for credentials.|For timing visuals.|For modeling relationships.|Shows dependencies; does not edit credentials.');
W('OneLake catalog and Real-Time hub','The OneLake catalog finds stored data. Real-Time hub finds streaming data.',
'Search and inspect data items here.|For streaming data.|For job runs.|For capacity usage.',
'The home for streaming sources.|Moves items between stages.|Browses files on your computer.|For DAX queries.',
'Lists runs and their status.|Finds data items, not runs.|Finds streams.|Shows dependencies, not run status.');
W('Ingest or access data','You can copy data in, mirror it, or just point to it with a shortcut.',
'Reads the data where it already is.|Makes a replica of databases, not a pointer to S3.|Copies the data.|Loads a copy into the warehouse.',
'Keeps a near real-time copy with little setup.|Runs on a schedule and needs design work.|Only stores connection details.|Manual and never current.',
'Low-code Power Query in the cloud.|Needs Spark coding.|Built for streams.|For querying with KQL.');
W('Choose between data stores','Pick the store by skill and workload: warehouse for T-SQL, lakehouse for Spark and files, eventhouse for streams.',
'Full T-SQL with multi-table transactions.|Its SQL endpoint cannot update tables.|Built for event data and KQL.|A model for reporting, not a transactional store.',
'Made for high-volume time-series data.|Not designed for this stream of events.|Raw files are slow to query this way.|A transformation tool, not a store.',
'Handles files and tables with Spark.|T-SQL focused and structured.|Focused on KQL and events.|A visual, not a store.');
W('OneLake integration for Eventhouse and semantic models','These switches publish data as Delta tables in OneLake, so other engines can use the same copy.',
'Exposes KQL tables to other engines.|Read-only XMLA is about models.|Tracks item definitions.|Speeds repeated queries only.',
'Writes import tables as Delta.|Speeds refresh; does not export tables.|Hides objects from users.|Lets users swap fields in visuals.',
'The open table format OneLake uses.|Not a managed table format here.|A spreadsheet format.|A model definition language, not data.');
W('Views, functions and stored procedures','These save SQL logic: views for queries, functions for parameterized tables, procedures for multi-step changes.',
'Takes parameters and can be used in FROM.|Cannot be used in a FROM clause.|A DAX calculation, not a SQL object.|A pointer to data.',
'Can run deletes and inserts together.|Only saves a SELECT.|Calculates values; changes no rows.|Only holds connection details.',
'Fails: table data is read-only there.|Allowed.|Allowed.|Allowed.');
W('Enrich data with new columns or tables','Enriching means adding useful columns or tables, ideally before the data reaches the model.',
'Adds or replaces a column.|Groups rows for totals.|Removes duplicate rows.|Removes rows that do not match.',
'Creates and fills a table in one step.|Not valid syntax.|Not valid for creating a table.|GRANT gives permissions.',
'Upstream columns work well with Direct Lake.|A filter cannot create a column.|Only shows extra info on hover.|Only styles the report.');
W('Star schema for a lakehouse or warehouse','A star schema has a central fact table of numbers surrounded by dimension tables that describe them.',
'Keeps old and new versions of the customer.|Overwrites, so history moves to the new region.|Never changes, so the move is lost.|Solves many-to-many, not history.',
'Decides what one row means.|A styling choice made much later.|Security labeling, not design grain.|Cosmetic.',
'Numbers and a date key belong in facts.|Descriptions belong in a Product dimension.|Belongs in a Customer dimension.|Belongs in a Date dimension.');
W('Denormalize data','Denormalizing combines related lookup tables into one wider table to make queries simpler.',
'One flat dimension fits a star schema.|Loses the dimension and bloats the fact.|Adds needless complexity.|Keeps the snowflake and can cause ambiguity.',
'Some repeated values, but fewer joins.|The opposite of what happens.|History is not affected.|Security still works.',
'Joins columns from another query.|Stacks rows.|Turns columns into rows.|Summarizes rows.');
W('Aggregate data','Aggregating turns many detail rows into totals, counts or averages.',
'HAVING filters after the totals are calculated.|WHERE cannot use SUM.|No grouping or total is calculated.|GROUP BY cannot take a condition like this.',
'Groups and calculates.|Only picks columns.|Only adds a column.|Returns some rows.',
'Fewer rows to read for monthly reports.|Makes scans heavier.|Does not reduce data.|Can add cost and ambiguity.');
W('Merge or join data','Joins add columns by matching keys. Union or append adds rows.',
'Keeps every product, sold or not.|Drops unsold products.|Makes every combination.|Returns only unsold products, without the sales totals.',
'Keeps only rows with no match.|Keeps only matches, the opposite.|Stacks rows; no matching.|Returns matched and unmatched from both.',
'Stacks files with the same columns.|Joins side by side on a key.|Turns values into columns.|Multiplies rows.');
W('Duplicates, missing data and nulls','Find repeated keys, decide which row to keep, and handle empty values on purpose.',
'Numbers rows per customer, newest first.|Keeps rows that differ in any column.|Numbers all rows together, so only one row is kept.|Does not pick the newest row per customer.',
'The first value that is not NULL.|Comes after 5, so never reached.|There are non-null values.|COALESCE does not add.',
'Removes repeats based on OrderID.|Removes rows with nulls.|Fills nulls; removes nothing.|distinct() takes no column names.');
W('Convert column data types','Use the right data type; it avoids errors and saves space.',
'Returns NULL for bad values.|Stops with an error.|Replaces NULLs; does not convert.|Returns NULL when two values are equal.',
'The KQL conversion function.|Not a KQL function.|Measures the gap between dates.|Groups values into buckets.',
'Far fewer unique values, so better compression.|Text usually compresses worse.|Adds more data.|Adds more data.');
W('Filter data','Filtering keeps only the rows you need. Do it as early as possible.',
'Filters by recent time and level.|filter with that condition looks for very old or invalid times.|project chooses columns, it does not filter rows.|This mixes SQL with KQL and is invalid.',
'Term match, case-insensitive and indexed.|Exact and case-sensitive.|Case-sensitive.|Case-sensitive substring match, slower.',
'The source does the filtering.|Loads more, not less.|Filtering early helps folding, not disables it.|Types are not affected.');
W('Visual query editor','Build a query by clicking instead of typing SQL.',
'No-code steps on warehouse data.|Needs KQL.|For managing semantic models.|Needs Spark code.',
'Joins the two tables.|Stacks rows instead.|Only picks columns.|Only limits rows.',
'Shows the generated SQL to copy.|Holds connection details only.|Certification is a trust badge.|A label classifies data.');
W('Query data with SQL','SQL selects, joins, groups and ranks data in tables.',
'Ties share 1 and the next rank is 3.|That is DENSE_RANK.|That is ROW_NUMBER.|Ranking does not work this way.',
'Looks back one or more rows.|Looks ahead.|Returns the first row of the window.|Splits rows into buckets.',
'Database.schema.table works across items.|Not a T-SQL address.|No copy is needed.|Not valid syntax.');
W('Query data with KQL','KQL reads like a pipeline: each step passes its result to the next.',
'bin groups times into hours.|Not valid KQL.|project cannot count like this.|extend cannot count like this.',
'Returns the whole latest row per device.|Returns only one row in total.|Returns only the time, in one row.|Not valid KQL.',
'Adds a column and keeps the rest.|Keeps only the listed columns.|Groups rows.|Removes repeats.');
W('Query data with DAX','A DAX query returns a table and starts with EVALUATE.',
'Every DAX query needs it.|That is SQL.|Only used with variables.|Only used to define a measure.',
'Groups and adds calculated values.|Changes filter context but does not group.|Fetches a value from a related table.|Joins text.',
'Creates a temporary measure for this query.|Wrong keyword and wrong position.|Changes the model.|GRANT is not for measures.');
W('Choose a storage mode','Storage mode decides where the model reads data from: memory, the source, or OneLake files.',
'Reads Delta columns straight into memory.|Queries live but is slower.|Copies data and needs refresh.|Not a storage mode for Delta tables.',
'Asks the source at query time.|Shows data only as of the last refresh.|Dual partly relies on an imported copy.|A template is not a storage mode.',
'Works with both fact tables.|Creates a limited relationship to the DirectQuery fact.|Creates a limited relationship to the Import fact.|A table always has a mode.');
W('Star schema for a semantic model','In a model, dimensions filter facts, usually one-to-many in one direction.',
'Turns on the inactive relationship for this measure.|Only one path between two tables can be active.|Not needed and confusing.|Loses order-date reporting.',
'Simple, predictable and fast.|Can cause ambiguity.|Rarely right between dimension and fact.|Filters would not flow.',
'Time functions need a complete date column.|Marking a table does not secure it.|Partitions come from other settings.|Certification is separate.');
W('Bridge tables and many-to-many relationships','A bridge table connects two things that can each have many of the other.',
'Stores each customer and account pair.|The date table is unrelated.|Counts the balance more than once.|Cannot hold many pairs.',
'Changes direction inside one measure.|Reads a value from the one side.|Refers to an earlier row context.|Searches for a value.',
'Filters can take several paths and slow down.|No data is deleted.|Refresh still works.|Measures still work.');
