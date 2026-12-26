// "Go deeper" detail and extra questions for the 41 exam skills, in SKILLS order.
// p: exam details, c: code or layout, l: Microsoft page used, q: [question, 'right~why', 'wrong~why', ...]
const DEEP=[];
function D(p,q,c,l){const i=DEEP.length;DEEP.push({p,c,l});
 q.forEach(([t,...o])=>{const a=o.map(x=>x.split('~'));SKILLS[i].qs.push({q:t,o:a.map(x=>x[0]),w:a.map(x=>x[1]),e:a[0][1],n:1})})}
const L='https://learn.microsoft.com/en-us/';

// Security and governance
D(['A Member can add people only at Member level or lower. Only an Admin can add another Admin.','A Contributor can create, edit and delete items but cannot add people to the workspace.','A Viewer reads lakehouse tables through the SQL analytics endpoint and cannot run a notebook or read the files in OneLake by role alone.','Give roles to security groups, not to single users. A person in several groups gets the highest role.'],
[['Sam is a Viewer through one group and a Contributor through another. What can Sam do?','What a Contributor can do~The most powerful role wins.','Only what a Viewer can do~The weaker role does not override the stronger one.','Nothing until one group is removed~Overlapping roles are allowed.'],
['A lead must be able to add new Contributors but must not delete the workspace. Which role?','Member~Members add people up to their own level but cannot delete the workspace.','Contributor~Contributors cannot add people.','Admin~Admins can delete the workspace, which is more than needed.']],null,L+'fabric/security/permission-model');
D(['Sharing gives access to one item without any workspace role.','Warehouse: Read only lets a user connect. ReadData lets them query all tables with T-SQL. ReadAll lets them read the files through OneLake or Spark.','Semantic model: Build lets a user create new reports on the model. Reshare lets them share it further.','After plain Read sharing, grant individual tables with T-SQL GRANT.'],
[['A user was shared a warehouse with no extra boxes ticked. What can they query?','Nothing until SQL permissions are granted~Read allows connecting only.','All tables~That needs ReadData.','Only views~No object access comes with plain Read.'],
['An analyst needs to build a new report on your shared model. What must they have?','Build permission~Build allows creating content on the model.','Reshare permission~Reshare is for sharing with others.','Workspace Admin~Far more than needed.']],'GRANT SELECT ON dbo.Sales TO [ana@contoso.com];',L+'fabric/data-warehouse/share-warehouse-manage-permissions');
D(['Warehouse RLS has two parts: an inline table-valued function (the test) and a security policy that attaches it to the table.','Column-level security is a GRANT with a column list. A blocked column makes SELECT * fail.','Dynamic data masking functions: default(), email(), random() and partial(). Users with UNMASK see real values.','Masking only hides what is displayed. It is not strong security, because filtering can still reveal values.','Semantic model RLS and OLS do not restrict workspace Admins, Members or Contributors.'],
[['Which statement attaches a row filter function to a warehouse table?','CREATE SECURITY POLICY~The policy binds the predicate function to the table.','GRANT SELECT~That gives access, it does not filter rows.','ALTER TABLE ADD MASKED~Masking hides column values, not rows.'],
['Users may see a table but never the Salary column. What should you use?','Column-level security with GRANT on the other columns~The column cannot be queried at all.','Dynamic data masking~Values are only disguised and can be inferred.','A report filter~Anyone querying the table still sees it.']],`CREATE FUNCTION Sec.fn_region(@region varchar(20))
RETURNS TABLE WITH SCHEMABINDING AS
RETURN SELECT 1 AS ok WHERE @region = USER_NAME() OR USER_NAME() = 'boss@contoso.com';

CREATE SECURITY POLICY SalesFilter
ADD FILTER PREDICATE Sec.fn_region(SalesRep) ON dbo.Sales
WITH (STATE = ON);

GRANT SELECT ON dbo.Staff (StaffId, Name) TO [HR];
ALTER TABLE dbo.Staff ALTER COLUMN Email ADD MASKED WITH (FUNCTION = 'email()');`,L+'fabric/data-warehouse/security');
D(['Labels come from Microsoft Purview Information Protection and must be enabled by a tenant setting.','Downstream inheritance never overwrites a label someone set by hand, and never replaces a label with a less restrictive one.','If more than 80 items are downstream, automatic downstream inheritance does not happen.','Mandatory labelling forces a label before saving. Default labelling applies one automatically.','A label classifies and protects. It does not replace access permissions.'],
[['A downstream report already has a manually set label. The model label changes. What happens to the report label?','It stays as it is~Inheritance never overwrites a manual label.','It is always replaced~Manual labels are protected.','It is removed~Labels are not removed by inheritance.'],
['What forces users to label an item before they can save it?','Mandatory labelling~Saving is blocked without a label.','Default labelling~It applies a label but does not force a choice.','Certification~That is endorsement, not labelling.']],null,L+'fabric/governance/service-security-sensitivity-label-troubleshooting');
D(['Anyone with write permission on an item can set Promoted.','Only reviewers authorised by the Fabric administrator can set Certified.','Master data marks an item as the official source of core data, such as customers or products.','Power BI dashboards cannot be promoted.','Endorsement helps discovery. It grants no access.'],
[['Who can certify a semantic model?','A reviewer authorised by the Fabric administrator~Certification is restricted.','Anyone with write permission~They can only promote.','Any Viewer~Viewers cannot endorse.'],
['An item is certified. Does this give users access to it?','No, permissions are separate~Endorsement is only a trust badge.','Yes, read access for everyone~No access is granted.','Yes, Build for everyone~Build must be granted.']],null,L+'fabric/governance/endorsement-overview');

// Analytics development lifecycle
D(['Providers: Azure DevOps, GitHub and GitHub Enterprise, cloud versions only.','Commit sends workspace changes to Git. Update brings Git changes into the workspace.','If both sides changed the same item, you must resolve the conflict.','Unsupported items are ignored: not synced and not deleted.','By default only workspace admins can switch or create branches. Use a separate workspace per developer or branch.'],
[['A colleague merged a change into the branch. How do you get it into the workspace?','Update from Git~Update pulls repository changes in.','Commit~Commit pushes the other way.','Deploy~Deployment pipelines move between stages, not from Git.'],
['What happens to an item type that Git integration does not support?','It is ignored but not deleted~It stays in the workspace, unsynced.','It is deleted~Nothing is removed.','The workspace cannot connect~It can still connect.']],null,L+'fabric/cicd/git-integration/intro-to-git-integration');
D(['A project has a .Report folder, a .SemanticModel folder, a .pbip pointer file and a .gitignore.','The default .gitignore excludes cache.abf (cached data) and localSettings.json.','TMDL describes the model as readable text. PBIR does the same for the report.','You can open a project from definition.pbir in the report folder.'],
[['Which file holds cached data and should stay out of Git?','cache.abf~It is in the default .gitignore.','definition.pbir~It defines the report and belongs in Git.','The .pbip file~It is a small pointer file.'],
['Why does .pbip suit teamwork better than .pbix?','Definitions are plain text, so changes can be compared and merged~Git can show line changes.','It stores more data~Its advantage is text files.','It needs no permissions~Permissions still apply.']],`Project/
  Sales.Report/
  Sales.SemanticModel/
  .gitignore        (excludes .pbi/cache.abf and .pbi/localSettings.json)
  Sales.pbip`,L+'power-bi/developer/projects/projects-overview');
D(['Items are paired by name and type (and folder path if names repeat). A paired item is overwritten on deploy.','An unpaired item with the same name is not overwritten. A copy is created.','Autobinding points a deployed report at the semantic model in the target stage.','Deployment rules are set on the target stage (Test or Production), by the item owner.','Gateway connections are not mapped for you. Set them in the target item and check refresh.'],
[['After deploying, the target workspace has two reports with the same name. Why?','The two items were not paired~Unpaired items are copied, not overwritten.','Autobinding failed~Autobinding links items, it does not duplicate them.','The model was refreshed~Refresh does not create items.'],
['Production must use a different database. Where do you set the rule?','On the Production stage~Rules belong to the target stage.','On the Development stage~The first stage has no target override.','In the Git repository~Deployment rules live in the pipeline.']],null,L+'fabric/cicd/deployment-pipelines/understand-the-deployment-process');
D(['Lineage view shows how items connect from source to report.','Impact analysis lists downstream items and workspaces, and how many people viewed them.','You can notify the contact list of affected workspaces from the panel.','Do it before renaming or removing a column, table or item.'],
[['You plan to drop a column from a lakehouse table. What do you do first?','Run impact analysis on the lakehouse~It shows what depends on it.','Drop it and wait for complaints~Reports would break.','Refresh all reports~Refresh does not show dependencies.'],
['Which view shows the chain from data source to report?','Lineage view~It draws the dependencies.','Monitoring hub~It shows run status.','Deployment pipeline~It compares stages.']]);
D(['The XMLA endpoint lets tools such as SSMS and Tabular Editor connect to a model.','It needs a Fabric capacity, Premium capacity or Premium Per User. Read-only is the default. Set it to Read Write to deploy or edit.','Connection address looks like powerbi://api.powerbi.com/v1.0/myorg/WorkspaceName.','TMSL scripts can refresh single tables or partitions.','Turn on large model storage format to make XMLA writes faster.'],
[['Tabular Editor can read the model but cannot save changes. What is the likely cause?','The XMLA endpoint is read-only~Writing needs Read Write on the capacity.','The model is certified~Endorsement does not block writes.','The report is open~Reports do not lock the model.'],
['You need to refresh only one partition. What can you use?','A TMSL refresh command through XMLA~It targets a single partition.','A report filter~Filters do not refresh.','A sensitivity label~Labels do not load data.']],`{ "refresh": { "type": "full",
    "objects": [ { "database": "Sales", "table": "Orders", "partition": "2026Q4" } ] } }`,L+'fabric/enterprise/powerbi/service-premium-connect-tools');
D(['.pbit is a template: layout, model, queries and parameters, with no data.','.pbids is a small file holding connection details for one data source, to start users in the right place.','A shared semantic model lets many reports use one model. Changing it affects all of them.','A report connected live to a shared model is often called a thin report.'],
[['Users should open Power BI already pointed at your SQL server, then choose tables. Which file?','.pbids~It holds only the connection details.','.pbit~A template brings a whole model and layout.','.pbix~It is a full report with data.'],
['Five teams need the same measures in their own reports. Best approach?','One shared semantic model~Measures are defined once.','Five copies of the .pbix~They drift apart.','Screenshots of one report~Not reusable.']]);

// Get data
D(['A connection stores the address, authentication method, credentials and privacy level.','Use an on-premises data gateway for sources inside your network, and a virtual network gateway for private Azure networks.','Manage connections and gateways is where you share a connection with other users.','Service principal or workspace identity is better than a personal account for scheduled loads.'],
[['A source sits inside a private Azure virtual network. What do you use?','A virtual network data gateway~It is built for private Azure networks.','No gateway~The service cannot reach a private network directly.','A .pbit file~A template is not a network path.'],
['A nightly load fails whenever its owner changes their password. Better authentication?','A service principal or workspace identity~It is not tied to a person.','Another colleague account~Same problem later.','Anonymous access~Unsafe.']]);
D(['OneLake catalog is where you find and understand items: owner, endorsement, lineage and location.','Real-Time hub is where you find streams and event sources, and start an eventstream or set alerts.','Domains and endorsement badges help you filter the catalog.','Seeing an item listed does not mean you can read its data.'],
[['Where do you find a live stream of events to connect to?','Real-Time hub~It lists streaming sources.','Deployment pipeline~It promotes items.','Capacity Metrics app~It shows capacity use.'],
['You want a trusted customer table. What helps most in the OneLake catalog?','Filtering on endorsed items~Certified or master data badges mark trusted sources.','Sorting by file size~Size says nothing about trust.','Choosing the newest item~New is not trusted.']]);
D(['Shortcut: points to data where it is, with no copy. In the Tables folder it goes at the top level only, and names with spaces are not recognised as tables.','Mirroring: keeps a near real-time copy of a database in OneLake with no pipeline to build.','Copy activity or Copy job: moves large amounts of data. Dataflow Gen2: low-code transformation. Notebook: code. Eventstream: streaming.','COPY INTO loads files from storage into a warehouse table.'],
[['A shortcut in the Tables folder does not show as a table. Its name is "Sales 2026". Why?','The name contains a space~Delta table shortcuts cannot have spaces.','Shortcuts cannot be tables~They can.','The year is too new~Names have no date rule.'],
['An Azure SQL database must stay copied into Fabric in near real time, with no pipeline. Use?','Mirroring~It replicates changes continuously.','A daily Copy activity~Not near real time.','A .pbids file~It only stores a connection.']],`COPY INTO dbo.Sales
FROM 'https://account.blob.core.windows.net/data/sales/*.parquet'
WITH (FILE_TYPE = 'PARQUET');`,L+'fabric/onelake/onelake-shortcuts');
D(['Lakehouse: files and Delta tables, written with Spark. Its SQL analytics endpoint is read-only for tables.','Warehouse: full T-SQL with INSERT, UPDATE, DELETE and multi-table transactions.','Eventhouse: streaming and time-series data, queried with KQL.','SQL database: for applications that make many small transactions.','All analytics stores can expose data in OneLake in Delta format.'],
[['A team writes T-SQL and needs updates across several tables in one transaction. Choose?','Warehouse~It supports multi-table transactions.','Lakehouse SQL endpoint~It cannot write to tables.','Eventhouse~Built for streaming analysis.'],
['Millions of sensor events per minute must be queried by time. Choose?','Eventhouse~Designed for time-series with KQL.','Warehouse~Not the best fit for high-rate events.','SQL database~Built for application transactions.']],null,L+'fabric/data-engineering/lakehouse-overview');
D(['Eventhouse OneLake availability writes KQL data as Delta, so Direct Lake, Spark and warehouse can read it.','Semantic model OneLake integration writes Import tables to Delta tables in OneLake.','There is one logical copy, so you do not build a second pipeline.','Other items reach that data with a shortcut.'],
[['Spark users need data that lives in a KQL database. What do you turn on?','OneLake availability~It exposes the data as Delta.','Large model format~That is for semantic models.','Incremental refresh~That is for model loading.'],
['Which feature writes Import model tables to Delta?','OneLake integration for semantic models~It writes them automatically.','Direct Lake~It reads Delta, it does not write.','XMLA read-only~It cannot write anything.']],null,L+'fabric/real-time-intelligence/event-house-onelake-availability');

// Transform data
D(['A view stores a query, not data. A stored procedure runs several steps and can change data. A function returns a value or a table.','In a lakehouse SQL analytics endpoint you can create views, functions and procedures, but cannot change table data.','A Direct Lake on SQL model that reads a view falls back to DirectQuery.','An inline table-valued function is like a view with parameters.'],
[['Which object can take parameters and be used in the FROM clause?','Table-valued function~It returns a table.','View~Views take no parameters.','Stored procedure~It cannot be selected from.'],
['Where can you NOT run UPDATE on a table?','Lakehouse SQL analytics endpoint~It is read-only for table data.','Warehouse~Updates are supported.','SQL database~Updates are supported.']],`CREATE VIEW dbo.vSales AS
SELECT OrderId, Qty * Price AS Amount FROM dbo.Orders;

CREATE PROCEDURE dbo.LoadDaily @d date AS
BEGIN
  DELETE FROM dbo.Daily WHERE Day = @d;
  INSERT INTO dbo.Daily
  SELECT OrderDate, SUM(Qty * Price) FROM dbo.Orders
  WHERE OrderDate = @d GROUP BY OrderDate;
END;`,L+'fabric/data-warehouse/tsql-surface-area');
D(['CTAS creates a new table from a SELECT in one step.','In Spark, withColumn adds or replaces a column, and lit() gives a constant.','Add a calculated column as early as you can: in the source or ETL, then Power Query, then DAX.','CASE builds categories in SQL; when().otherwise() does it in PySpark.'],
[['Which creates a new warehouse table from a query result?','CREATE TABLE AS SELECT~CTAS creates and fills it.','ALTER VIEW~Changes a view only.','GRANT~Gives permissions.'],
['A column is needed by many reports. Where should you add it?','Upstream, in the lakehouse or warehouse~Every consumer gets it.','In each report~Repeated work and mismatches.','In a slicer~A slicer cannot create columns.']],`CREATE TABLE dbo.SalesEnriched AS
SELECT *, CASE WHEN Amount > 1000 THEN 'Large' ELSE 'Small' END AS SizeBand
FROM dbo.Sales;

# PySpark
df = df.withColumn("SizeBand", when(col("Amount") > 1000, "Large").otherwise("Small"))`);
D(['Fact tables hold numbers and keys at one grain. Dimension tables hold descriptions.','SCD type 1 overwrites. SCD type 2 adds a new row with start date, end date and a current flag.','Surrogate keys keep history apart when the business key repeats.','Warehouse primary and foreign keys are declared NOT ENFORCED, so your load must prevent duplicates.'],
[['A customer moves city and old sales must stay with the old city. Use?','SCD type 2~A new row keeps history.','SCD type 1~Overwrites history.','Delete the customer~Breaks the facts.'],
['What does the grain of a fact table mean?','What one row represents~For example one order line.','The file size~Not related.','The number of dimensions~Not the grain.']],`ALTER TABLE dbo.DimCustomer
ADD CONSTRAINT PK_Cust PRIMARY KEY NONCLUSTERED (CustomerKey) NOT ENFORCED;`);
D(['Denormalising joins related tables into one wider table so queries need fewer joins.','It repeats values, which costs little in columnar storage but makes updates harder.','Snowflaked dimensions (Product, Subcategory, Category) are usually flattened into one Product dimension.','Do not flatten dimensions into the fact table in a semantic model; keep the star.'],
[['Product, Subcategory and Category are three tables. Usual design for a model?','One Product dimension~Flatten the snowflake.','Put all in the fact table~Loses the star shape.','Keep three and add more~More relationships to cross.'],
['Main drawback of denormalising?','Repeated values that are harder to update~One change touches many rows.','More joins~There are fewer.','No filtering~Filtering still works.']],`CREATE TABLE dbo.DimProductFlat AS
SELECT p.ProductKey, p.Name, s.Subcategory, c.Category
FROM dbo.Product p
JOIN dbo.Subcategory s ON p.SubId = s.SubId
JOIN dbo.Category c ON s.CatId = c.CatId;`);
D(['WHERE filters rows before grouping. HAVING filters groups after.','Every selected column must be grouped or aggregated.','COUNT(*) counts rows. COUNT(column) skips NULLs. COUNT(DISTINCT column) counts unique values.','KQL uses summarize; PySpark uses groupBy().agg().'],
[['A column has 10 rows, 2 are NULL. What does COUNT(column) return?','8~NULLs are skipped.','10~That is COUNT(*).','2~That is the number of NULLs.'],
['Which keeps only customers with total sales over 500?','HAVING SUM(Amount) > 500~It filters groups.','WHERE SUM(Amount) > 500~Aggregates are not allowed in WHERE.','ORDER BY Amount~Sorting does not filter.']],`SELECT CustomerId, COUNT(*) AS Orders, SUM(Amount) AS Total
FROM dbo.Sales
WHERE OrderDate >= '2026-01-01'
GROUP BY CustomerId
HAVING SUM(Amount) > 500;`);
D(['A filter on the right table in WHERE turns a LEFT JOIN into an inner join. Put it in ON.','Duplicate keys on one side multiply rows.','UNION removes duplicates; UNION ALL keeps them and is faster.','KQL join uses innerunique by default, which drops duplicate keys on the left. Use kind=inner for all matches.','Cross-database queries use three-part names: Database.schema.table.'],
[['What is the default join kind in KQL?','innerunique~Left-side duplicates are removed.','inner~You must ask for it.','leftouter~You must ask for it.'],
['Row count grows after a left join. Likely cause?','Duplicate keys in the right table~Each match adds a row.','Too many columns~Columns do not add rows.','NULL values on the left~They do not multiply rows.']],`SELECT c.Name, o.OrderId
FROM dbo.Customer c
LEFT JOIN dbo.Orders o
  ON o.CustomerId = c.CustomerId AND o.Year = 2026;`,L+'kusto/query/kql-quick-reference?view=microsoft-fabric');
D(['ROW_NUMBER partitioned by the key keeps one row per key, usually the newest.','DISTINCT removes rows that are identical in every column.','Test for NULL with IS NULL, not = NULL.','COALESCE returns the first non-NULL value. NULLIF(a,b) returns NULL when equal, useful to avoid dividing by zero.'],
[['Keep only the latest row per CustomerId. Which approach?','ROW_NUMBER by CustomerId ordered by date descending, keep 1~Picks the newest.','SELECT DISTINCT *~Rows that differ by date all stay.','COUNT by CustomerId~Only counts.'],
['What does Amount / NULLIF(Qty, 0) do when Qty is 0?','Returns NULL instead of an error~NULLIF turns 0 into NULL.','Returns 0~The result is NULL.','Raises an error~That is what it avoids.']],`WITH r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY UpdatedAt DESC) AS rn
  FROM dbo.Customer)
SELECT * FROM r WHERE rn = 1;`);
D(['CAST fails on a bad value. TRY_CAST returns NULL.','CONVERT adds style codes, mainly for dates.','decimal keeps exact values for money; float is approximate.','Fabric warehouse has no nvarchar or datetime types; use varchar and datetime2.'],
[['Some values are not numbers and the load must not fail. Use?','TRY_CAST~Bad values become NULL.','CAST~The query errors.','CONCAT~Builds text.'],
['Best type for money in a warehouse?','decimal(19,4)~Exact arithmetic.','float~Approximate.','varchar~Cannot be summed safely.']],`SELECT TRY_CAST(AmountText AS decimal(19,4)) AS Amount,
       CAST(OrderStamp AS date) AS OrderDate
FROM dbo.Staging;`);
D(['Filter early so less data is moved and processed.','Do not wrap the filtered column in a function; use a range instead.','BETWEEN includes both ends, which catches midnight of the end date.','Delta files that cannot match can be skipped when you filter on suitable columns.'],
[['Best filter for all of 2026 on a datetime column?','d >= 2026-01-01 AND d < 2027-01-01~Covers the whole year and allows skipping.','YEAR(d) = 2026~A function on the column hinders skipping.','d BETWEEN 2026-01-01 AND 2026-12-31~Misses most of 31 December.'],
['Where is filtering cheapest?','As close to the source as possible~Less data travels.','In the report visual~All data is loaded first.','After export~Too late.']],`SELECT * FROM dbo.Sales
WHERE OrderDate >= '2026-01-01' AND OrderDate < '2027-01-01'
  AND Region IN ('North','West');`);

// Query and analyze data
D(['The visual query editor builds a query by dragging tables onto a canvas.','Use Merge to join, Append to stack, Group by to aggregate.','You can view the SQL it generates and save the result as a view.','Steps must fold to SQL, so some transformations are not available.'],
[['Which visual query step joins two tables?','Merge queries~Merge is a join.','Append queries~Append stacks rows.','Pivot~Reshapes columns.'],
['How do you reuse a visual query for others?','Save it as a view~Others can select from it.','Take a screenshot~Not reusable.','Export the model theme~Unrelated.']]);
D(['Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.','RANK leaves gaps after ties, DENSE_RANK does not, ROW_NUMBER is always unique.','LAG and LEAD read the previous or next row.','SUM() OVER (ORDER BY ...) makes a running total.','Recursive queries are not supported in Fabric warehouse.'],
[['Two rows tie for first. What does DENSE_RANK give the next row?','2~No gap.','3~That is RANK.','1~It is not tied.'],
['Which function gets last month value on the current row?','LAG~Looks backwards.','LEAD~Looks forwards.','NTILE~Splits into buckets.']],`SELECT Month, Sales,
  Sales - LAG(Sales) OVER (ORDER BY Month) AS Change,
  SUM(Sales) OVER (ORDER BY Month ROWS UNBOUNDED PRECEDING) AS Running
FROM dbo.Monthly;`,L+'fabric/data-warehouse/tsql-surface-area');
D(['project picks columns, extend adds them, summarize aggregates.','top 10 by X sorts and limits; take 10 returns any 10 rows.','ago(1d) means one day back. bin(Timestamp, 1h) groups by hour.','arg_max(Timestamp, *) returns the whole latest row per group.','A materialized view keeps an aggregation up to date so queries are faster. Filter on time first.'],
[['Which returns the latest full row for each device?','summarize arg_max(Timestamp, *) by DeviceId~Keeps all columns of the newest row.','summarize max(Timestamp) by DeviceId~Returns only the time.','take 1~Any single row.'],
['What makes a repeated heavy aggregation fast in an eventhouse?','A materialized view~Results are maintained incrementally.','A sensitivity label~No speed effect.','take 100~Changes the answer.']],`Readings
| where Timestamp > ago(1d)
| summarize AvgTemp = avg(Temp) by DeviceId, bin(Timestamp, 1h)
| render timechart`,L+'kusto/query/kql-quick-reference?view=microsoft-fabric');
D(['A DAX query starts with EVALUATE and returns a table.','DEFINE MEASURE creates a measure just for that query.','SUMMARIZECOLUMNS groups and adds measures. FILTER returns matching rows. TOPN returns the top rows.','ORDER BY sorts the result. DAX query view can write a tested measure back to the model.'],
[['Which keyword must a DAX query contain?','EVALUATE~It returns the result table.','SELECT~That is SQL.','project~That is KQL.'],
['How do you test a measure without saving it to the model?','DEFINE MEASURE in a DAX query~It exists only for the query.','Create a calculated table~That changes the model.','Edit the source view~Unrelated to measures.']],`DEFINE MEASURE Sales[Total] = SUM(Sales[Amount])
EVALUATE
TOPN(5,
  SUMMARIZECOLUMNS('Product'[Category], "Total", [Total]),
  [Total], DESC)
ORDER BY [Total] DESC`);

// Design and build semantic models
D(['Import: fastest queries, data as fresh as the last refresh.','DirectQuery: always queries the source; slower and with some limits.','Direct Lake: loads Delta columns from OneLake on demand, with no data copy at refresh.','Dual: a table acts as Import or DirectQuery as the query needs; use it for dimensions next to DirectQuery facts.'],
[['Which mode keeps a full copy of the data in the model?','Import~Data is stored in memory.','DirectQuery~Stays at the source.','Direct Lake~Refresh copies metadata only.'],
['Dimensions are used with both Import and DirectQuery facts. Best mode?','Dual~Works either way and avoids limited relationships.','DirectQuery~Slower with import tables.','Import only~Creates limited relationships with DirectQuery facts.']],null,L+'power-bi/transform-model/desktop-storage-mode');
D(['Relate each dimension to the fact one-to-many, filtering in one direction.','Mark a date table: one row per day, no gaps.','Only one relationship between two tables can be active; use USERELATIONSHIP for the other.','Hide fact key columns and use explicit measures.'],
[['Sales has OrderDate and ShipDate to one Date table. How do you total by ship date?','CALCULATE with USERELATIONSHIP~Activates the inactive relationship for that measure.','Make both active~Only one can be.','Use bi-directional filtering~Does not activate a relationship.'],
['Which side of a star relationship is "one"?','The dimension~Each key appears once.','The fact~Keys repeat there.','Both~That would be one-to-one.']],`Shipped Amount =
CALCULATE([Total], USERELATIONSHIP(Sales[ShipDate], 'Date'[Date]))`);
D(['A bridge table lists the pairs in a many-to-many link, such as customer and account.','Enable both-direction filtering only on the bridge side that needs it, or use CROSSFILTER inside one measure.','Totals may not add up across a many-to-many, because one item counts under several parents.','Native many-to-many cardinality creates a limited relationship.'],
[['Accounts have several owners. What models this?','A bridge table of account and customer~It stores each pair.','A second fact table of balances~Does not link owners.','A one-to-one relationship~Too narrow.'],
['Need both-direction filtering in only one measure. Use?','CROSSFILTER inside CALCULATE~Limited to that measure.','Set the relationship to both~Affects everything.','RELATED~Fetches a value on the one side.']],`Balance by Customer =
CALCULATE([Balance], CROSSFILTER(Bridge[AccountKey], Account[AccountKey], BOTH))`);
D(['VAR stores a value once; it is evaluated where it is defined, so CALCULATE cannot change it later.','Iterators such as SUMX and AVERAGEX work row by row. RANKX ranks.','ALL removes filters, ALLEXCEPT keeps named columns, KEEPFILTERS intersects.','Window functions: OFFSET (relative row), INDEX (position), WINDOW (range).','Information functions: HASONEVALUE, SELECTEDVALUE, ISINSCOPE, ISBLANK.'],
[['Which returns the previous row in a sorted partition?','OFFSET with -1~Relative position.','INDEX with 1~Always the first row.','RANKX~Gives a rank.'],
['A measure must show a value only when one year is selected. Use?','HASONEVALUE or SELECTEDVALUE~They test for a single value.','SUMX~Iterates rows.','ALL~Removes filters.']],`Share of All =
VAR Cur = [Total]
VAR Everything = CALCULATE([Total], ALL('Product'))
RETURN DIVIDE(Cur, Everything)

Prior Month =
CALCULATE([Total], OFFSET(-1, ALLSELECTED('Date'[YearMonth]), ORDERBY('Date'[YearMonth])))`,L+'dax/filter-functions-dax');
D(['A calculation group applies one pattern to any measure through SELECTEDMEASURE().','Precedence sets the order when two groups apply; the higher number is applied first.','A dynamic format string is a DAX expression for the format, so the value stays a number. FORMAT() turns it into text.','A field parameter lets report users switch which fields or measures a visual shows.','Creating a calculation group turns off implicit measures.'],
[['YoY % items should show as percentages while the base measure shows currency. Use?','A dynamic format string on the calculation item~Changes display per item.','FORMAT in every measure~Returns text and breaks charts.','A new column~Formats are not stored in columns.'],
['Users want to switch a chart between Region and Category. Use?','Field parameter~It swaps the field shown.','Calculation group~It changes calculations.','Bookmarks only~Needs a copy of the visual for each.']],`-- calculation item "YOY %"
VAR py = CALCULATE(SELECTEDMEASURE(), SAMEPERIODLASTYEAR('Date'[Date]))
RETURN DIVIDE(SELECTEDMEASURE() - py, py)
-- its format string expression
"0.0%"`,L+'power-bi/transform-model/calculation-groups');
D(['The default size limit is 1 GB. Large semantic model storage format lets a model grow up to the capacity or admin limit.','Turn it on in the model settings. It needs a Fabric or Premium capacity (or PPU).','It also speeds up XMLA write operations.','It is needed for query scale-out.','Reduce size first: remove unused columns and high-cardinality detail.'],
[['Which feature needs large storage format?','Query scale-out~It is a prerequisite.','Sensitivity labels~Work without it.','Report themes~Unrelated.'],
['What reduces model size most reliably?','Removing unused high-cardinality columns~They compress badly.','Adding calculated columns~Makes it bigger.','Changing colours~No effect.']],null,L+'fabric/enterprise/powerbi/service-premium-large-models');
D(['A model is composite when it mixes storage modes, or uses DirectQuery to several sources.','Relationships across source groups are limited: no RELATED and no blank row for unmatched values.','Dual dimensions reduce limited relationships.','Aggregation tables answer summary queries from Import while detail stays in DirectQuery.','Mind security: one source may receive values from another inside its queries.'],
[['A large DirectQuery fact table is slow for monthly totals. What helps?','An Import aggregation table~Summaries come from memory.','Changing the report colour~No effect.','Adding more DirectQuery tables~Does not speed totals.'],
['What describes a limited relationship?','RELATED cannot be used across it~The one side is not guaranteed.','It is always faster~Often slower.','It needs no columns~It still joins columns.']],null,L+'power-bi/guidance/composite-model-guidance');

// Optimize enterprise-scale semantic models
D(['Performance Analyzer shows time per visual: DAX query, visual display and other.','"Other" is mostly waiting for other visuals. Fewer visuals reduces it.','Copy the query into DAX query view to test it.','VertiPaq Analyzer (in DAX Studio) shows which columns use memory. Best Practice Analyzer flags modelling issues.'],
[['A visual has high "DAX query" time. What do you improve?','The measure or model~The query is slow.','The theme~Affects nothing here.','The page size~Not the query.'],
['Which tool shows which columns take the most memory?','VertiPaq Analyzer~Reports size per column.','Performance Analyzer~Times visuals.','Lineage view~Shows dependencies.']]);
D(['The formula engine is single threaded; the storage engine is fast and parallel. Push work to the storage engine.','Filter columns, not whole tables, inside CALCULATE.','Store repeated results in variables.','Avoid context transition inside large iterators.','DIVIDE handles divide-by-zero.'],
[['Which filter is better inside CALCULATE?',"Sales[Qty] > 10~Filters one column.","FILTER(Sales, Sales[Qty] > 10)~Scans the whole table.","FILTER(ALL(Sales), TRUE())~Does extra work."],
['A measure is used three times inside one formula. What helps?','Put it in a VAR~Calculated once.','Repeat it~Calculated each time.','Wrap it in FORMAT~Turns it into text.']],`-- slower
Big = CALCULATE([Total], FILTER(Sales, Sales[Qty] > 10))
-- faster
Big = CALCULATE([Total], KEEPFILTERS(Sales[Qty] > 10))`);
D(['DirectLakeBehavior has three values: Automatic (default, falls back), DirectLakeOnly (errors, no fallback) and DirectQueryOnly.','It applies only to Direct Lake on SQL analytics endpoints.','Fallback happens for SQL views, SQL row-level security in the warehouse, or exceeding capacity guardrails.','Framing is the refresh: it points the model at the latest Delta files and takes seconds.','Automatic updates can be turned off so reports change only when your load is finished.'],
[['During testing you want an error when a query would fall back. Which setting?','DirectLakeOnly~Fallback is blocked.','Automatic~Falls back silently.','DirectQueryOnly~Always uses DirectQuery.'],
['Reports must not show half-loaded tables. What do you do?','Turn off automatic updates and refresh after the load~Framing happens when you choose.','Use DirectQueryOnly~Shows changes immediately.','Delete the model~Not a solution.']],null,L+'fabric/fundamentals/direct-lake-how-it-works');
D(['On OneLake: reads Delta tables directly using OneLake security. It never falls back to DirectQuery.','On SQL endpoint: uses the SQL endpoint for discovery and permission checks, and can fall back.','On OneLake can use tables from more than one Fabric item.','On OneLake, exceeding guardrails makes refresh fail until the tables are optimised.','On OneLake can be mixed with Import tables in one model.'],
[['One model needs Delta tables from two lakehouses. Which option?','Direct Lake on OneLake~It supports several sources.','Direct Lake on SQL endpoint~Tied to one SQL endpoint.','A .pbids file~Only a connection file.'],
['The model relies on SQL views. Which option can still answer queries?','Direct Lake on SQL endpoint with fallback~Views are served through DirectQuery.','Direct Lake on OneLake without fallback~It cannot use DirectQuery.','Neither, views are never readable~Fallback handles them.']],null,L+'fabric/fundamentals/direct-lake-overview');
D(['Create DateTime parameters named exactly RangeStart and RangeEnd and filter the table with them.','Use >= on one and < on the other, so no row is loaded twice.','Set how much history to store and how much to refresh.','Detect data changes refreshes only periods whose change-date column moved.','A real-time DirectQuery partition needs Premium or Fabric capacity. Query folding matters, or the source reads everything.'],
[['Which filter avoids duplicate rows at partition edges?','>= RangeStart and < RangeEnd~Each row falls in one partition.','>= RangeStart and <= RangeEnd~Boundary rows load twice.','> RangeStart and < RangeEnd~Boundary rows are lost.'],
['Keep 5 years, refresh only changed days in the last 10. What do you add?','Detect data changes~Unchanged days are skipped.','A real-time partition only~Does not check for changes.','A calculation group~Unrelated.']],`let
  Source = Sql.Database("server", "db"),
  Sales  = Source{[Schema="dbo", Item="Sales"]}[Data],
  Rows   = Table.SelectRows(Sales, each [OrderDate] >= RangeStart and [OrderDate] < RangeEnd)
in Rows`,L+'power-bi/connect-data/incremental-refresh-overview');

function deep(i){const d=DEEP[i];if(!d)return'';
 return`<div class="deep"><h4 class="kh">Go deeper: exam details</h4><p class="mute">Learn the basics above first, then these.</p><ol>${d.p.map(x=>`<li><span>${mark(x)}</span></li>`).join('')}</ol>${d.c?`<pre tabindex="0">${esc(d.c)}</pre>`:''}${d.l?`<p class="mute">Microsoft page to read: <a href="${d.l}" target="_blank" rel="noopener">${esc(d.l.split('/').pop().split('?')[0].replace(/-/g,' '))}</a></p>`:''}</div>`}
