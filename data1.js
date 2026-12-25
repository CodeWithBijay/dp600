// Skill: S(domain, group, title, notes[], card[front,back], questions[])
// Question: Q(text, options[] with correct ones first, explanation, numberCorrect)
const SKILLS=[];
const Q=(q,o,e,n=1)=>({q,o,e,n});
const S=(d,g,t,notes,card,qs)=>SKILLS.push({d,g,t,notes,card,qs});

/* ---------- Domain 0: Maintain ---------- */
let G='Security and governance';
S(0,G,'Workspace-level access controls',
['Four roles, from most to least access: Admin, Member, Contributor, Viewer.',
'Admin: everything, including deleting the workspace and adding other admins. Member: can add people with Member role or lower and share items. Contributor: creates, edits and deletes items but cannot manage access.',
'Viewer: read-only consumption. Semantic model RLS applies to Viewers, not to Admins, Members or Contributors.'],
['Least-privileged workspace role that can create and edit items?','Contributor'],
[Q('A developer must create and edit lakehouses and pipelines in a workspace but must not be able to add users. Which role follows least privilege?',['Contributor','Member','Admin','Viewer'],'Contributors can author content but cannot manage workspace access. Member and Admin can.'),
Q('RLS is defined on a semantic model. For which workspace role is it enforced?',['Viewer','Contributor','Member','Admin'],'Users with edit permission on the model bypass RLS. Only read-only users such as Viewers are filtered.'),
Q('Which role is required to delete a workspace?',['Admin','Member','Contributor','Viewer'],'Only Admins can update or delete the workspace and manage other admins.')]);

S(0,G,'Item-level access controls',
['Share a single item without giving any workspace role.',
'Warehouse / SQL endpoint permissions: Read (connect only), ReadData (query with T-SQL), ReadAll (read files through OneLake APIs and Spark).',
'Semantic model: Build permission lets a user create new reports and query the model. Reshare lets them share it onward.'],
['Permission needed to build a new report on a shared semantic model?','Build'],
[Q('An analyst must connect to a shared semantic model and create their own reports. Which permission do you grant?',['Build','Read only','Reshare only','ReadAll'],'Build is what allows new content to be created on top of a model.'),
Q('A data scientist needs to read the Delta files of one lakehouse from their own Spark notebook, with no workspace role. Which item permission is needed?',['ReadAll (read all with Apache Spark / OneLake)','ReadData (read all with SQL)','Build','Reshare'],'ReadAll grants access to the underlying files. ReadData only grants T-SQL access through the SQL endpoint.'),
Q('A user must query only through the SQL analytics endpoint and see all tables. Which permission do you select when sharing?',['ReadData','ReadAll','Build','Write'],'ReadData grants SELECT over the SQL endpoint without granting file access.')]);

S(0,G,'Row, column, object and file-level access control',
['Warehouse RLS: an inline table-valued predicate function plus CREATE SECURITY POLICY.',
'Column-level security: GRANT SELECT ON dbo.T(col1, col2). Dynamic data masking hides values from users without UNMASK, but it is not a true security boundary.',
'Semantic model RLS: DAX filter in a role, often with USERPRINCIPALNAME(). OLS hides tables or columns and is authored with Tabular Editor or TMDL.',
'File/folder-level: OneLake security roles on the lakehouse.'],
['DAX function commonly used for dynamic RLS?','USERPRINCIPALNAME()'],
[Q('In a Fabric warehouse, each salesperson must see only their own rows. What do you implement?',['A security policy with a filter predicate function','Dynamic data masking','Column-level GRANT','A sensitivity label'],'RLS in the warehouse is a security policy that binds a predicate function to the table.'),
Q('Users must not even see that a Salary column exists in a semantic model. What do you use?',['Object-level security','Row-level security','Hide the column in report view','A dynamic format string'],'OLS removes the object from the metadata for the role. Hiding a column is only cosmetic and can still be queried.'),
Q('Which statements about dynamic data masking are correct? Select two.',['Users with UNMASK permission see the real values','The stored data is not changed','It encrypts the column at rest','It fully prevents inference by users who can run ad hoc queries'],'Masking is applied to query results only. Users who can filter on the column may still infer values.',2)]);

S(0,G,'Sensitivity labels',
['Labels come from Microsoft Purview Information Protection.',
'Downstream inheritance can push a label from a source item to items built on it.',
'Labels classify and, with protection policies, can restrict access. Protection follows exports to supported files such as Excel, PowerPoint and PDF.'],
['Where are Fabric sensitivity labels defined?','Microsoft Purview Information Protection'],
[Q('Where are the sensitivity labels that you apply to Fabric items created and published?',['Microsoft Purview','Fabric deployment pipelines','Workspace settings','Azure DevOps'],'Labels and their label policies are managed in the Microsoft Purview portal.'),
Q('A lakehouse is labeled Confidential and you want items created from it to receive the same label automatically. Which feature does this?',['Downstream inheritance','Endorsement','Impact analysis','Deployment rules'],'Downstream inheritance propagates labels along lineage.'),
Q('A labeled Power BI report is exported to Excel. What happens?',['The label and its protection carry to the file','The export is always blocked','The label is removed','The file is promoted'],'Supported export formats keep the sensitivity label.')]);

S(0,G,'Endorse items',
['Promoted: anyone with write permission on the item can apply it.',
'Certified: only reviewers authorized by the Fabric admin.',
'Master data: marks an authoritative source of core data; also restricted to authorized users.'],
['Who can certify an item?','Only users or groups authorized by a Fabric administrator'],
[Q('A team wants to signal that a semantic model is ready for reuse, without an admin approval process. Which endorsement fits?',['Promoted','Certified','Master data','Sensitivity label'],'Item owners and others with write permission can promote.'),
Q('Who decides which users may certify items?',['A Fabric administrator in tenant settings','Any workspace Member','The item creator','Any Viewer'],'Certification is enabled and delegated in the admin portal.'),
Q('A lakehouse table set is the single authoritative source for customer records. Which endorsement is intended for this?',['Master data','Promoted','Featured','Favorite'],'Master data designates the authoritative source for core organizational data.')]);

G='Analytics development lifecycle';
S(0,G,'Version control for a workspace',
['Workspace Git integration supports Azure DevOps and GitHub.',
'Connect in Workspace settings: repository, branch, folder. Commit sends workspace changes to Git; Update brings Git changes into the workspace.',
'Item definitions are versioned, not the data.'],
['Git providers supported by Fabric?','Azure DevOps and GitHub'],
[Q('Which two Git providers can a Fabric workspace connect to? Select two.',['Azure DevOps','GitHub','Subversion','SharePoint'],'Fabric Git integration supports Azure DevOps and GitHub.',2),
Q('A colleague merged a change into the connected branch. How do you bring it into the workspace?',['Update from Git in the Source control pane','Commit','Deploy from a pipeline','Refresh the semantic model'],'Update applies incoming repository changes to the workspace.'),
Q('A developer wants to work on a feature without affecting the shared development workspace. What is the recommended approach?',['Branch out to a separate branch and workspace','Edit directly in production','Export a PBIX to email','Disable Git integration'],'Isolated feature workspaces avoid developers overwriting each other.')]);

S(0,G,'Power BI Desktop projects (.pbip)',
['A .pbip saves the report and semantic model as folders of text files, which work well with source control.',
'The model can be stored as TMDL (one readable file per table, role and so on).',
'A .pbix is a single binary file that cannot be diffed or merged meaningfully.'],
['Why use .pbip over .pbix?','Text-based definitions that can be diffed, merged and source-controlled'],
[Q('Why would you save a Power BI file as a .pbip?',['To get text-based report and model definitions for source control','To compress the imported data','To remove the need for a capacity','To encrypt the file'],'PBIP splits the report and model into readable files.'),
Q('Which format stores semantic model metadata as readable, indentation-based files in a PBIP?',['TMDL','PBIDS','VPAX','BACPAC'],'Tabular Model Definition Language is designed for readability and merging.'),
Q('In a PBIP, where is imported data cached, and should it be committed?',['In a local cache file that .gitignore should exclude','In the TMDL files, and it must be committed','In the .pbids file','In the report JSON'],'The cache.abf file is local data and is excluded from Git by default.')]);

S(0,G,'Deployment pipelines',
['Move item definitions between stages, typically Development, Test, Production (2 to 10 stages).',
'Deployment rules change data source or parameter values per stage.',
'Deployment copies metadata, not data. Refresh or load data in the target afterwards.'],
['Do deployment pipelines copy data?','No, only item definitions'],
[Q('After deploying from Test to Production, the model must point at the production database. What do you configure?',['A deployment rule','A sensitivity label','An incremental refresh policy','Object-level security'],'Deployment rules override data sources or parameters in the target stage.'),
Q('You deploy a new import semantic model to an empty Production stage. What must happen before reports show data?',['Refresh the model in Production','Nothing, data is copied','Certify the model','Commit to Git'],'Pipelines deploy metadata, so the model has no data until refreshed.'),
Q('Where do you see which items differ between two stages before deploying?',['The stage comparison in the deployment pipeline','Performance Analyzer','The OneLake catalog','Real-Time hub'],'Pipelines compare paired items and flag new, different or missing ones.')]);

S(0,G,'Impact analysis',
['Lineage view shows how items connect. Impact analysis lists downstream workspaces, models and reports affected by a change.',
'Run it before changing or removing a column, table or source.',
'You can notify contacts of impacted workspaces.'],
['Tool to see what breaks if you change a lakehouse?','Impact analysis (from lineage view)'],
[Q('You plan to rename a column in a lakehouse table. What should you do first?',['Run impact analysis to find downstream items','Delete the semantic model','Certify the lakehouse','Run VACUUM'],'Impact analysis shows the dependent models and reports.'),
Q('Which view shows the flow from data source to dataflow, lakehouse, model and report?',['Lineage view','Monitoring hub','Real-Time hub','DAX query view'],'Lineage view visualizes item dependencies.'),
Q('From impact analysis, how can you warn the owners of affected content?',['Use Notify contacts','Apply a sensitivity label','Run a deployment rule','Create an alert on a visual'],'The impact analysis pane can send a message to workspace contact lists.')]);

S(0,G,'XMLA endpoint deployment and management',
['Lets external tools (SSMS, Tabular Editor, ALM Toolkit) connect to semantic models.',
'Read-write access must be enabled in capacity settings to deploy or change models.',
'Supports TMSL scripting and refreshing individual tables or partitions.'],
['Capacity setting required to deploy with Tabular Editor?','XMLA endpoint set to Read Write'],
[Q('Deployment from Tabular Editor to a workspace fails with a read-only error. What do you change?',['Set the capacity XMLA endpoint to Read Write','Make yourself a Viewer','Disable large model format','Turn off Git integration'],'Write operations over XMLA need read-write enabled on the capacity.'),
Q('You need to refresh only one partition of a large model. What can you use?',['SSMS with a TMSL refresh command over XMLA','Refresh now button','A .pbids file','Dynamic format strings'],'TMSL can target a table or partition.'),
Q('Which tool is designed to compare two semantic models and deploy only the differences?',['ALM Toolkit','Performance Analyzer','Power Query Online','Eventstream'],'ALM Toolkit does schema compare for tabular models.')]);

S(0,G,'Reusable assets (.pbit, .pbids, shared models)',
['.pbit: template with report, model and queries but no data; can prompt for parameters.',
'.pbids: small JSON file with connection details so users start from the right source.',
'Shared semantic model: one model serving many reports, giving one version of each measure.'],
['File that holds only data source connection details?','.pbids'],
[Q('You want users to start Power BI Desktop already pointed at the correct SQL server, and nothing else. Which file do you distribute?',['.pbids','.pbit','.pbix','.pbip'],'A PBIDS file only contains connection information.'),
Q('You want to distribute a report layout and model definition without data, prompting users for a region parameter. Which file?',['.pbit','.pbids','.csv','.pbix with data'],'Templates keep structure and parameters and exclude data.'),
Q('Several teams define Revenue differently in separate PBIX files. What best fixes this?',['Publish one shared semantic model and build thin reports on it','Give everyone Admin','Use more dashboards','Export to Excel weekly'],'A shared model centralizes measure definitions.')]);

/* ---------- Domain 1: Prepare data ---------- */
G='Get data';
S(1,G,'Create a data connection',
['A connection stores the source address and credentials and can be reused by pipelines, dataflows and models.',
'On-premises or private network sources need a data gateway: on-premises gateway or virtual network data gateway.',
'Manage them in Manage connections and gateways.'],
['What lets Fabric reach an on-premises SQL Server?','An on-premises data gateway'],
[Q('A pipeline must read from a SQL Server inside your corporate network. What is required?',['An on-premises data gateway','A OneLake shortcut to the server','An XMLA endpoint','A .pbit file'],'The gateway relays traffic securely to private sources.'),
Q('A source sits in an Azure virtual network and you do not want to install and maintain gateway software. What do you use?',['Virtual network data gateway','Personal mode gateway','Deployment rule','Eventhouse'],'The VNet data gateway is managed by Microsoft.'),
Q('Where do you centrally edit credentials for shared connections?',['Manage connections and gateways','Performance Analyzer','Model view','Lineage view only'],'Connections and their credentials are managed there.')]);

S(1,G,'OneLake catalog and Real-Time hub',
['OneLake catalog: discover and inspect data items you can access, with endorsement, owner and lineage.',
'Real-Time hub: discover and connect to streaming data (eventstreams, KQL tables, Azure event sources, Fabric events).'],
['Where do you discover data in motion?','Real-Time hub'],
[Q('Where do you find certified lakehouses and semantic models across workspaces?',['OneLake catalog','Real-Time hub','Monitoring hub','Capacity metrics app'],'The catalog is the discovery point for data items.'),
Q('Where do you browse streaming sources and connect an Azure Event Hub?',['Real-Time hub','Deployment pipelines','OneLake file explorer','DAX query view'],'Real-Time hub is the entry point for streaming data.'),
Q('Which hub shows the status of pipeline and notebook runs?',['Monitoring hub','OneLake catalog','Real-Time hub','Lineage view'],'This is a common distractor: run history lives in the Monitoring hub.')]);

S(1,G,'Ingest or access data',
['Pipeline Copy activity: high-volume movement and orchestration.',
'Dataflow Gen2: low-code Power Query transformations. Notebook: code (PySpark, SQL). Eventstream: streaming.',
'Shortcut: reference data in place without copying. Mirroring: near real-time replica of an operational database in OneLake.',
'Warehouse COPY INTO loads files from Azure storage.'],
['Access ADLS Gen2 data without copying it?','OneLake shortcut'],
[Q('Data in an S3 bucket must be queryable from a lakehouse without duplicating it. What do you create?',['A shortcut','A mirrored database','A Copy activity','A warehouse COPY INTO job'],'Shortcuts point to external storage and leave data in place.'),
Q('You need an Azure SQL Database continuously replicated into Fabric with minimal ETL effort. What do you use?',['Mirroring','A scheduled Dataflow Gen2','A .pbids file','Manual CSV upload'],'Mirroring keeps a near real-time copy in Delta format.'),
Q('Business analysts who know Power Query must cleanse data and load it to a lakehouse. What fits best?',['Dataflow Gen2','Spark job definition','Eventstream','KQL queryset'],'Dataflow Gen2 is the low-code Power Query option.')]);

S(1,G,'Choose between data stores',
['Lakehouse: files and Delta tables, Spark for writes, SQL analytics endpoint is read-only for tables.',
'Warehouse: full T-SQL DML and DDL, multi-table transactions.',
'Eventhouse (KQL database): high-volume time-series, logs and telemetry.'],
['Store for T-SQL developers needing multi-table transactions?','Warehouse'],
[Q('A team writes only T-SQL and needs UPDATE statements in multi-table transactions. Which store?',['Warehouse','Lakehouse','Eventhouse','Semantic model'],'Only the warehouse offers full transactional T-SQL here.'),
Q('Millions of IoT events per minute must be queried for recent anomalies. Which store?',['Eventhouse','Warehouse','Lakehouse Files folder','Dataflow Gen2'],'Eventhouse is optimized for streaming and time-series analysis.'),
Q('Data engineers use PySpark on structured and unstructured data. Which store?',['Lakehouse','Warehouse','Eventhouse','Report'],'A lakehouse holds both files and tables and is Spark-native.')]);

S(1,G,'OneLake integration for Eventhouse and semantic models',
['Eventhouse OneLake availability exposes KQL database tables as Delta in OneLake, usable by Spark, SQL and Direct Lake.',
'Semantic model OneLake integration writes import tables to Delta tables in OneLake after refresh.',
'Both give one copy of data usable by other engines.'],
['How can Spark read KQL tables without a copy pipeline?','Turn on OneLake availability'],
[Q('Spark notebooks must read tables that live in a KQL database, with no extra pipeline. What do you enable?',['OneLake availability','XMLA read-only','Git integration','Query caching'],'It publishes the data as Delta tables in OneLake.'),
Q('Import tables of a semantic model must be queryable as Delta tables by other Fabric engines. What do you enable?',['OneLake integration for the semantic model','Incremental refresh','Object-level security','Field parameters'],'OneLake integration exports import tables to Delta.'),
Q('In what format does OneLake integration expose this data?',['Delta Parquet','CSV','Excel','TMDL'],'OneLake standardizes on Delta Parquet tables.')]);

G='Transform data';
S(1,G,'Views, functions and stored procedures',
['View: saved SELECT. Inline table-valued function: parameterized view. Stored procedure: multi-statement logic with DML.',
'Lakehouse SQL analytics endpoint allows views, functions and procedures, but not DML on Delta tables.',
'Querying a view from a Direct Lake on SQL model causes DirectQuery fallback.'],
['Which object can run INSERT/UPDATE logic with parameters?','Stored procedure'],
[Q('You need a reusable, parameterized object that returns a table and can be used in a FROM clause. What do you create?',['An inline table-valued function','A stored procedure','A measure','A shortcut'],'TVFs accept parameters and can be selected from. Procedures cannot appear in FROM.'),
Q('A nightly load must delete and reinsert rows in several warehouse tables. What should hold the logic?',['A stored procedure','A view','A scalar measure','A .pbids file'],'Procedures can contain DML and transactions, and pipelines can call them.'),
Q('Which statement fails on a lakehouse SQL analytics endpoint?',['UPDATE on a Delta table','CREATE VIEW','CREATE FUNCTION','SELECT with a join'],'Table data is read-only through the SQL analytics endpoint.')]);

S(1,G,'Enrich data with new columns or tables',
['T-SQL: CTAS (CREATE TABLE AS SELECT) creates a new transformed table.',
'PySpark: withColumn adds a derived column.',
'Prefer adding columns upstream rather than as DAX calculated columns, especially for Direct Lake.'],
['PySpark method to add a derived column?','withColumn'],
[Q('Which PySpark method adds a column computed from existing columns?',['withColumn','groupBy','dropDuplicates','filter'],'withColumn(name, expression) returns a new DataFrame with the column.'),
Q('Which T-SQL pattern creates a new warehouse table from a query in one statement?',['CREATE TABLE ... AS SELECT','CREATE VIEW ... WITH DATA','UPDATE ... OUTPUT TABLE','GRANT ... AS TABLE'],'CTAS creates and loads the table together.'),
Q('A Direct Lake model needs a Margin Band column on a large fact table. Where is it best created?',['In the lakehouse or warehouse table','As a visual-level filter','As a tooltip','As a report theme'],'Computing columns upstream keeps the model in Direct Lake and compresses better.')]);

S(1,G,'Star schema for a lakehouse or warehouse',
['Fact tables hold measures and foreign keys at a defined grain. Dimension tables hold descriptive attributes.',
'Use surrogate keys. SCD Type 1 overwrites; Type 2 keeps history with new rows and validity dates.',
'Warehouse primary and foreign keys are declared NOT ENFORCED.'],
['SCD type that preserves history?','Type 2'],
[Q('Customer moves region and past sales must stay in the old region. What do you use?',['Slowly changing dimension Type 2','Type 1','Type 0 on the fact table','A bridge table'],'Type 2 adds a new dimension row with its own surrogate key and validity range.'),
Q('What should you define first when designing a fact table?',['The grain','The report theme','The sensitivity label','The color of visuals'],'Grain states what one row represents and drives the rest of the design.'),
Q('Which belongs in a fact table?',['SalesAmount and DateKey','Product color and brand','Customer name and address','Month names'],'Facts hold numeric measures and keys to dimensions.')]);

S(1,G,'Denormalize data',
['Flatten related tables, such as Product, Subcategory and Category, into one dimension.',
'Reduces joins and simplifies models at the cost of repeated values.'],
['Turning a snowflake dimension into one table is called?','Denormalization (flattening)'],
[Q('Product, Subcategory and Category are three tables. For a star schema you should:',['Merge them into one Product dimension','Merge them into the fact table and drop keys','Create many-to-many relationships among them','Keep them and add bidirectional filters'],'A single flattened dimension is the star schema pattern.'),
Q('What is the main trade-off of denormalizing?',['Redundant data in exchange for fewer joins','Slower reads in exchange for no redundancy','Loss of all history','No security is possible'],'Attribute values repeat across rows, but queries are simpler.'),
Q('In Power Query, which operation brings Category columns into the Product query?',['Merge queries','Append queries','Unpivot','Group by'],'Merge is a join that adds columns. Append stacks rows.')]);

S(1,G,'Aggregate data',
['SQL: GROUP BY with SUM, COUNT, AVG; HAVING filters groups.',
'KQL: summarize ... by. DAX: SUMMARIZECOLUMNS. PySpark: groupBy().agg().'],
['SQL clause that filters after aggregation?','HAVING'],
[Q('Which query returns customers with total sales over 1000?',['SELECT CustomerID, SUM(Amt) FROM Sales GROUP BY CustomerID HAVING SUM(Amt) > 1000','SELECT CustomerID, SUM(Amt) FROM Sales WHERE SUM(Amt) > 1000 GROUP BY CustomerID','SELECT CustomerID FROM Sales HAVING Amt > 1000 ORDER BY Amt','SELECT CustomerID, Amt FROM Sales GROUP BY Amt > 1000'],'Conditions on aggregates belong in HAVING.'),
Q('Which KQL operator aggregates rows by group?',['summarize','project','extend','take'],'summarize computes aggregates, optionally by columns.'),
Q('A detail table has billions of rows but most reports are monthly. What improves performance?',['A pre-aggregated table at month grain','A wider detail table','More slicers','Bidirectional relationships'],'Aggregating upfront reduces rows scanned.')]);

S(1,G,'Merge or join data',
['INNER: matches only. LEFT: all left rows. FULL: all rows from both. CROSS: every combination.',
'Anti join finds rows with no match (NOT EXISTS in SQL, leftanti in KQL and Spark).',
'UNION / Append stacks rows.'],
['Join that keeps all rows of the left table?','LEFT (OUTER) JOIN'],
[Q('You need all products, including those never sold, with their sales totals. Which join from Product to Sales?',['LEFT OUTER JOIN','INNER JOIN','CROSS JOIN','Left anti join'],'Left outer keeps every product; unsold ones get NULL.'),
Q('You need only the orders whose CustomerID does not exist in Customer. What do you use?',['A left anti join','An inner join','A union','A full inner join'],'Anti joins return left rows with no match.'),
Q('Monthly files with identical columns must become one table. Which operation?',['Append (union)','Merge','Pivot','Cross join'],'Appending stacks rows with the same schema.')]);

S(1,G,'Duplicates, missing data and nulls',
['Find duplicates: GROUP BY key HAVING COUNT(*) > 1. Remove with ROW_NUMBER() ... PARTITION BY.',
'PySpark: dropDuplicates(), fillna(), dropna().',
'COALESCE replaces NULL. NULL is never equal to anything, so use IS NULL.'],
['SQL function returning the first non-null argument?','COALESCE'],
[Q('Keep only the newest row per CustomerID. Which approach is correct?',['ROW_NUMBER() OVER (PARTITION BY CustomerID ORDER BY ModifiedDate DESC), keep 1','SELECT DISTINCT * only','ROW_NUMBER() OVER (ORDER BY CustomerID), keep 1','GROUP BY ModifiedDate'],'Partition by the key, order by recency, keep the first row. DISTINCT only removes fully identical rows.'),
Q('What does SELECT COALESCE(NULL, NULL, 5, 7) return?',['5','7','NULL','12'],'COALESCE returns the first non-null value.'),
Q('Which PySpark call removes rows that repeat the same OrderID?',['df.dropDuplicates(["OrderID"])','df.dropna()','df.fillna(0)','df.distinct("OrderID")'],'dropDuplicates accepts a subset of columns. distinct() takes none.')]);

S(1,G,'Convert column data types',
['T-SQL: CAST, CONVERT, TRY_CAST (returns NULL instead of failing).',
'PySpark: col("x").cast("int"). KQL: toint(), todouble(), todatetime(), tostring().',
'Smaller, appropriate types improve compression.'],
['Conversion that returns NULL on failure in T-SQL?','TRY_CAST or TRY_CONVERT'],
[Q('A text column contains some invalid dates. You want NULL for bad values, not an error. What do you use?',['TRY_CAST','CAST','COALESCE','NULLIF'],'TRY_CAST returns NULL when conversion fails.'),
Q('Which KQL function converts a string to a datetime?',['todatetime()','convert_date()','datediff()','bin()'],'todatetime parses the value into the datetime type.'),
Q('A column stores date and time to the second, but reports only use dates. What reduces model size most?',['Store it as a date (split off time if needed)','Convert it to text','Duplicate the column','Add a calculated column'],'Lower cardinality compresses far better.')]);

S(1,G,'Filter data',
['SQL: WHERE before grouping. KQL: where. DAX: FILTER and CALCULATE filter arguments. PySpark: filter() / where().',
'Filter early to reduce data moved and scanned.'],
['KQL operator that filters rows?','where'],
[Q('Which KQL query returns errors from the last hour?',['Logs | where Timestamp > ago(1h) and Level == "Error"','Logs | filter Timestamp < 1h','Logs | project Level == "Error"','SELECT * FROM Logs WHERE ago(1h)'],'where with ago(1h) keeps recent rows.'),
Q('In KQL, which string operator is case-insensitive and matches whole terms using the index?',['has','==','has_cs','contains_cs'],'has is term-based, case-insensitive and faster than contains.'),
Q('Why apply filters early in a Power Query against SQL Server?',['So query folding pushes them to the source','So more data loads into memory','So folding is disabled','So types are lost'],'Folded filters run at the source and return fewer rows.')]);
