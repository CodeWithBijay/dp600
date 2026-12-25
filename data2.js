G='Query and analyze data';
S(1,G,'Visual query editor',
['No-code way to query a warehouse or SQL analytics endpoint: drag tables, merge, filter, group.',
'You can view the generated SQL and save the result as a view.'],
['Can you see the SQL behind a visual query?','Yes, use View SQL'],
[Q('An analyst with no SQL skills must join two warehouse tables and group the result. What do you suggest?',['Visual query editor','KQL queryset','XMLA endpoint','Spark job definition'],'It offers Power Query style steps on warehouse data.'),
Q('In the visual query editor, which action combines Sales with Product on ProductID?',['Merge queries','Append queries','Choose columns','Keep top rows'],'Merge performs the join.'),
Q('How can you hand a visual query over to a SQL developer?',['View SQL and copy the statement','Export a .pbids','Certify the query','Take a sensitivity label'],'The editor generates T-SQL you can reuse.')]);

S(1,G,'Query data with SQL',
['Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.',
'Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG, SUM() OVER.',
'CTEs make queries readable. Cross-database queries use three-part names within a workspace.'],
['RANK vs DENSE_RANK on ties?','RANK leaves gaps after ties, DENSE_RANK does not'],
[Q('Scores are 90, 90, 80. What does RANK() ordered descending return?',['1, 1, 3','1, 1, 2','1, 2, 3','1, 2, 2'],'RANK skips numbers after ties.'),
Q('Which function returns the previous month value on the current row?',['LAG','LEAD','FIRST_VALUE','NTILE'],'LAG looks backward in the window order.'),
Q('From a warehouse, how do you query table dbo.Orders in a lakehouse of the same workspace?',['SELECT * FROM SalesLakehouse.dbo.Orders','SELECT * FROM onelake://Orders','You must copy it first','SELECT * FROM Orders@SalesLakehouse'],'Three-part naming enables cross-database queries.')]);

S(1,G,'Query data with KQL',
['Pipeline of operators: Table | where | extend | summarize | order by.',
'project selects columns; extend adds them; take returns any rows; top N by returns the highest.',
'bin() buckets time. arg_max() returns the row holding the maximum.'],
['KQL function to group timestamps into buckets?','bin()'],
[Q('Which query counts events per hour?',['Events | summarize count() by bin(Timestamp, 1h)','Events | count by Timestamp.hour','Events | project count() by 1h','Events | extend count(1h)'],'bin rounds timestamps down to the hour.'),
Q('You need the latest full reading for each DeviceId. Which is correct?',['Readings | summarize arg_max(Timestamp, *) by DeviceId','Readings | top 1 by Timestamp','Readings | summarize max(Timestamp)','Readings | take 1 by DeviceId'],'arg_max returns the whole row with the maximum timestamp per group.'),
Q('Which operator adds a calculated column and keeps all existing ones?',['extend','project','summarize','distinct'],'project keeps only listed columns; extend appends.')]);

S(1,G,'Query data with DAX',
['DAX queries start with EVALUATE and return a table.',
'SUMMARIZECOLUMNS groups and aggregates; ORDER BY sorts; DEFINE MEASURE creates query-scoped measures.',
'Use DAX query view in Power BI or the XMLA endpoint.'],
['Keyword every DAX query needs?','EVALUATE'],
[Q('Which keyword is mandatory in a DAX query?',['EVALUATE','SELECT','RETURN','MEASURE'],'EVALUATE introduces the table expression to return.'),
Q('Which function is usually used to group by columns and add aggregated values?',['SUMMARIZECOLUMNS','CALCULATE only','RELATED','CONCATENATEX'],'It is the main grouping function in DAX queries.'),
Q('How do you test a temporary measure inside a query without changing the model?',['DEFINE MEASURE before EVALUATE','CREATE MEASURE after EVALUATE','Use a calculated table','Use GRANT MEASURE'],'DEFINE creates entities that exist only for the query.')]);

/* ---------- Domain 2: Semantic models ---------- */
G='Design and build semantic models';
S(2,G,'Choose a storage mode',
['Import: fastest queries, data is a copy, needs refresh.',
'DirectQuery: queries the source live, slower, always current.',
'Direct Lake: loads Delta columns from OneLake into memory on demand; near-import speed without a data copy refresh.',
'Dual: acts as Import or DirectQuery depending on the query; useful for shared dimensions.'],
['Mode that reads Delta tables from OneLake into memory?','Direct Lake'],
[Q('Large Delta tables in OneLake need near-import performance without copying data on a schedule. Which mode?',['Direct Lake','DirectQuery','Import','Live connection to Excel'],'Direct Lake pages columns straight from Delta files.'),
Q('Data in an external Oracle database must be current to the second in reports. Which mode?',['DirectQuery','Import','Dual on all tables','A template file'],'DirectQuery reads the source at query time.'),
Q('A dimension filters both an Import fact and a DirectQuery fact. Which mode should it use?',['Dual','Import only','DirectQuery only','No mode'],'Dual avoids limited relationships in either query path.')]);

S(2,G,'Star schema for a semantic model',
['Prefer one-to-many, single-direction relationships from dimensions to facts.',
'Use a marked date table. Hide keys. Use role-playing dimensions with inactive relationships and USERELATIONSHIP.'],
['Function that activates an inactive relationship?','USERELATIONSHIP'],
[Q('Sales has OrderDate and ShipDate, both related to Date. How do you measure sales by ship date?',['CALCULATE with USERELATIONSHIP','Make both relationships active','Use a many-to-many relationship','Delete OrderDate'],'Only one relationship can be active; USERELATIONSHIP switches it inside CALCULATE.'),
Q('Which relationship is the recommended default between a dimension and a fact?',['One-to-many, single direction','Many-to-many, both directions','One-to-one, both directions','No relationship'],'It is predictable and efficient.'),
Q('Why mark a date table?',['So time intelligence works reliably on a complete, unique date column','To enable RLS','To create partitions automatically','To certify the model'],'A marked date table needs unique, contiguous dates.')]);

S(2,G,'Bridge tables and many-to-many relationships',
['A bridge (factless) table resolves many-to-many between dimensions, such as Customer and Account.',
'It typically needs a filter to pass both ways on one side, or CROSSFILTER inside a measure.',
'Facts at different grains connect through shared dimensions.'],
['How to model accounts with multiple customers?','A bridge table'],
[Q('Accounts can have several customers and customers several accounts. What is the standard design?',['A bridge table between Customer and Account','Add customer columns to the date table','Duplicate the balance per customer and SUM it','A single one-to-one relationship'],'The bridge stores each pairing once.'),
Q('Which DAX function changes filter direction only for one calculation?',['CROSSFILTER','RELATED','EARLIER','LOOKUPVALUE'],'CROSSFILTER avoids a permanent bidirectional relationship.'),
Q('What is a risk of using bidirectional relationships widely?',['Ambiguous filter paths and slower queries','Data is deleted','Refresh is impossible','Measures cannot be created'],'They can introduce ambiguity and cost.')]);

S(2,G,'DAX variables, iterators, filtering, windowing, information functions',
['VAR ... RETURN evaluates once and improves readability.',
'Iterators: SUMX, AVERAGEX, RANKX. Table filters: FILTER, ALL, REMOVEFILTERS, KEEPFILTERS.',
'Windowing: OFFSET, WINDOW, INDEX, RANK, ROWNUMBER. Information: ISBLANK, HASONEVALUE, ISINSCOPE, SELECTEDVALUE.'],
['CALCULATE does what?','Evaluates an expression in a modified filter context'],
[Q('Which measure computes revenue from quantity times price per row?',['SUMX(Sales, Sales[Qty] * Sales[Price])','SUM(Sales[Qty]) * SUM(Sales[Price])','SUM(Sales[Qty] * Sales[Price])','CALCULATE(Sales[Qty], Sales[Price])'],'SUMX iterates rows. SUM accepts only one column, and multiplying totals is wrong.'),
Q('Which function is designed to return the previous row in a sorted partition, such as prior month?',['OFFSET','ISBLANK','HASONEVALUE','UNION'],'OFFSET with -1 refers to the preceding row of the window.'),
Q('A measure should behave differently at the Product level than at the total row of a matrix. Which function helps?',['ISINSCOPE','USERPRINCIPALNAME','CROSSFILTER','DATEADD'],'ISINSCOPE detects the current grouping level.')]);

S(2,G,'Calculation groups, dynamic format strings, field parameters',
['Calculation group: apply logic such as YTD or YoY to any measure using SELECTEDMEASURE(). Precedence orders multiple groups.',
'Dynamic format string: a DAX expression decides the format, and the value stays numeric.',
'Field parameter: lets users swap the fields or measures shown in a visual.'],
['Function referencing the measure in a calculation item?','SELECTEDMEASURE()'],
[Q('You have 20 measures and need MTD, QTD and YTD versions of each without 60 new measures. What do you use?',['A calculation group','Field parameters','Calculated columns','Bookmarks'],'One calculation item applies to any measure.'),
Q('Users want a slicer that switches a chart axis between Region, Product and Channel. What do you use?',['A field parameter','A calculation group','Object-level security','A bridge table'],'Field parameters swap fields dynamically.'),
Q('A measure must display as $ or € by selected currency and remain numeric. What do you use?',['A dynamic format string','FORMAT() in the measure','A text column','A sensitivity label'],'FORMAT returns text; a dynamic format string keeps the number.')]);

S(2,G,'Large semantic model storage format',
['Allows models to grow beyond the default size limit, up to what the capacity SKU allows.',
'Enable in the semantic model or workspace settings. Also improves XMLA write performance.',
'Requires Fabric or Premium capacity.'],
['When enable large format?','When a model will exceed about 10 GB, or for heavy XMLA writes'],
[Q('A model is expected to grow past 10 GB after publishing. What do you enable?',['Large semantic model storage format','DirectQuery on the report theme','Query folding','Git integration'],'Large format removes the default size ceiling up to capacity limits.'),
Q('Besides size, what benefits from the large format?',['Write operations through the XMLA endpoint','Visual colors','Dataflow authoring','Email subscriptions'],'On-demand paging and better write throughput are benefits.'),
Q('What limits the maximum size of a large-format model?',['The capacity SKU memory limit','The number of report pages','The .pbids file size','The number of Viewers'],'Each SKU caps model memory.')]);

S(2,G,'Composite models',
['Combine storage modes, or add local tables to a model by using DirectQuery for semantic models.',
'Relationships across source groups are limited relationships.',
'User-defined aggregations: an Import summary over a DirectQuery detail table.'],
['Composite model means?','More than one storage mode or source group in one model'],
[Q('You need to extend a certified semantic model with a local Excel target table. What do you build?',['A composite model (DirectQuery to the semantic model plus Import)','A new copy of the warehouse','A deployment pipeline','A .pbids file'],'Composite models add local data to a remote model.'),
Q('A relationship between tables in different source groups is:',['A limited relationship','Always inactive','Not allowed','Automatically one-to-one'],'Cross-source-group relationships are limited.'),
Q('A huge DirectQuery fact is slow for summary visuals. Which composite technique helps most?',['An Import aggregation table','A bidirectional relationship','More calculated columns on the fact','OLS'],'Summary queries are answered from memory.')]);

G='Optimize enterprise-scale semantic models';
S(2,G,'Performance of queries and report visuals',
['Performance Analyzer times each visual: DAX query, visual display, other. Copy the query into DAX query view or DAX Studio.',
'Reduce visuals per page and unnecessary columns. Best Practice Analyzer finds model issues; VertiPaq Analyzer shows size.'],
['Tool that times each visual?','Performance Analyzer'],
[Q('A report page is slow. What do you use first to find the slow visual?',['Performance Analyzer','Lineage view','Deployment pipeline','OneLake catalog'],'It breaks down timing per visual.'),
Q('A visual shows a long "Other" time but short DAX query time. What is a likely cause?',['It waits on other visuals, so there are too many on the page','The DAX is inefficient','The source is down','RLS is missing'],'"Other" includes waiting for other operations.'),
Q('Which tool shows the memory used by each column?',['VertiPaq Analyzer','Monitoring hub','Real-Time hub','ALM Toolkit'],'It reports cardinality and size.')]);

S(2,G,'Improve DAX performance',
['Use variables to avoid repeated evaluation.',
'Filter columns, not whole tables, inside CALCULATE. Prefer DIVIDE() for safe division.',
'Avoid unnecessary iterators over large tables and context transition inside them.'],
['Safer alternative to the / operator?','DIVIDE()'],
[Q('Which filter is more efficient?',['CALCULATE([Sales], Product[Color] = "Red")','CALCULATE([Sales], FILTER(Sales, RELATED(Product[Color]) = "Red"))','SUMX(Sales, IF(RELATED(Product[Color]) = "Red", [Sales]))','CALCULATE([Sales], FILTER(ALL(Sales), RELATED(Product[Color]) = "Red"))'],'A column predicate lets the storage engine filter efficiently.'),
Q('A measure calculates [Total Sales] three times. What is the first improvement?',['Store it in a VAR','Add a calculated column','Use EARLIER','Make the relationship bidirectional'],'The variable is evaluated once.'),
Q('Why use DIVIDE(a, b) rather than a / b?',['It handles division by zero with a blank or alternate value','It always runs in the source','It returns text','It disables RLS'],'DIVIDE has built-in zero handling.')]);

S(2,G,'Direct Lake: fallback and refresh behavior',
['Refresh of a Direct Lake model is "framing": it repoints to the latest Delta files without copying data.',
'On SQL endpoint only: queries can fall back to DirectQuery (views, SQL RLS, capacity guardrails). DirectLakeBehavior: Automatic, DirectLakeOnly, DirectQueryOnly.',
'Automatic updates can be turned off to control when new data appears. V-Order and OPTIMIZE help performance.'],
['Direct Lake refresh is also called?','Framing'],
[Q('You want Direct Lake queries to fail instead of silently using DirectQuery. What do you set?',['DirectLakeBehavior = DirectLakeOnly','DirectLakeBehavior = Automatic','Storage mode = Dual','Disable framing'],'DirectLakeOnly prevents fallback and returns an error.'),
Q('An ETL job updates several tables and users must not see a half-loaded state. What do you do?',['Turn off automatic updates and refresh the model after the load finishes','Switch to DirectQuery','Enable bidirectional filters','Add more visuals'],'Controlling framing keeps the previous consistent version visible.'),
Q('Which can cause fallback to DirectQuery with Direct Lake on SQL endpoint? Select two.',['A model table based on a SQL view','Row-level security defined in the SQL endpoint','A measure using SUM','A hidden column'],'Views and SQL-based RLS cannot be served from Delta files directly.',2)]);

S(2,G,'Direct Lake on OneLake vs on SQL analytics endpoint',
['On OneLake: reads Delta directly with OneLake security, can combine tables from multiple Fabric items, no DirectQuery fallback, can be composed with Import tables.',
'On SQL analytics endpoint: uses the endpoint for discovery and permission checks, single source item, can fall back to DirectQuery.'],
['Which Direct Lake flavour can fall back to DirectQuery?','On SQL analytics endpoint'],
[Q('A model needs Direct Lake tables from two different lakehouses without shortcuts. Which option?',['Direct Lake on OneLake','Direct Lake on SQL analytics endpoint','Either, with no difference','Neither'],'Direct Lake on OneLake can source from multiple items.'),
Q('Reports must keep working through DirectQuery when a table is a SQL view. Which option?',['Direct Lake on SQL analytics endpoint','Direct Lake on OneLake','A .pbit file','Eventstream'],'Only the SQL endpoint flavour supports fallback.'),
Q('Which statement about Direct Lake on OneLake is true?',['It does not fall back to DirectQuery','It requires a gateway','It copies all data on refresh','It only supports CSV files'],'Queries are served from Delta or return an error.')]);

S(2,G,'Incremental refresh',
['Needs datetime parameters named exactly RangeStart and RangeEnd, used to filter the table.',
'Set how much history to store and how much to refresh. Query folding should work so only needed rows are read.',
'Options: detect data changes, refresh only complete periods, real-time data with DirectQuery.'],
['The two required parameter names?','RangeStart and RangeEnd'],
[Q('Which two parameters must exist to configure incremental refresh? Select two.',['RangeStart','RangeEnd','StartDate','EndDate'],'The names are reserved and case-sensitive.',2),
Q('A policy stores 5 years and refreshes 10 days. What happens on a routine refresh after the first?',['Only the last 10 days of partitions are reloaded','All 5 years reload','Nothing refreshes','Only today is kept'],'Older partitions stay as they are.'),
Q('Why does query folding matter for incremental refresh?',['So the date filter runs at the source and only needed rows are retrieved','So visuals render faster','So labels are inherited','So the model becomes Direct Lake'],'Without folding, all rows may be pulled and filtered locally.')]);

/* ---------- Code drills: [language, task, template with ___ , answers[], explanation] ---------- */
const DRILLS=[
['SQL','Total sales per customer, only customers over 1000.','SELECT CustomerID, SUM(Amount) AS Total\nFROM Sales\n___ BY CustomerID\n___ SUM(Amount) > 1000;',['GROUP','HAVING'],'HAVING filters aggregated groups.'],
['SQL','Number each customer’s orders, newest first.','SELECT *, ___() OVER (\n  ___ BY CustomerID\n  ORDER BY OrderDate DESC) AS rn\nFROM Orders;',['ROW_NUMBER','PARTITION'],'PARTITION BY restarts numbering per customer.'],
['SQL','All products, including unsold ones.','SELECT p.Name, ___(SUM(s.Amount), 0) AS Total\nFROM Product p\n___ JOIN Sales s ON s.ProductID = p.ProductID\nGROUP BY p.Name;',['COALESCE|ISNULL','LEFT|LEFT OUTER'],'LEFT JOIN keeps unsold products; COALESCE turns NULL into 0.'],
['SQL','Create a new table from a query (CTAS).','CREATE TABLE dbo.SalesClean\n___ SELECT * FROM dbo.SalesRaw WHERE Amount IS ___ NULL;',['AS','NOT'],'CTAS creates and loads in one statement.'],
['SQL','Row-level security policy in a warehouse.','CREATE SECURITY ___ SalesFilter\nADD ___ PREDICATE Security.fn_rep(SalesRep)\nON dbo.Sales WITH (STATE = ON);',['POLICY','FILTER'],'A filter predicate silently limits the rows returned.'],
['KQL','Count errors per hour over the last day.','Logs\n| ___ Timestamp > ___(1d)\n| where Level == "Error"\n| summarize count() by ___(Timestamp, 1h)',['where','ago','bin'],'ago() sets the window and bin() buckets time.'],
['KQL','Latest record for every device.','Readings\n| summarize ___(Timestamp, *) by DeviceId',['arg_max'],'arg_max returns the row with the largest timestamp.'],
['KQL','Add a column, then keep the 5 largest.','Sales\n| ___ Revenue = Qty * Price\n| ___ 5 by Revenue desc',['extend','top'],'extend adds a column; top sorts and limits.'],
['DAX','Sales for red products.','Red Sales =\n___([Total Sales], Product[Color] = "Red")',['CALCULATE'],'CALCULATE changes filter context.'],
['DAX','Row-by-row revenue with safe average price.','Revenue = ___(Sales, Sales[Qty] * Sales[Price])\nAvg Price = ___([Revenue], SUM(Sales[Qty]))',['SUMX','DIVIDE'],'SUMX iterates; DIVIDE handles zero.'],
['DAX','Sales by ship date using an inactive relationship.','Shipped =\nCALCULATE([Total Sales],\n  ___(Sales[ShipDate], \'Date\'[Date]))',['USERELATIONSHIP'],'It activates the relationship for this calculation.'],
['DAX','Query total sales by year.','___\nSUMMARIZECOLUMNS(\n  \'Date\'[Year], "Sales", [Total Sales])',['EVALUATE'],'Every DAX query starts with EVALUATE.'],
['DAX','Year-to-date calculation item.','CALCULATE(\n  ___(),\n  DATESYTD(\'Date\'[Date]))',['SELECTEDMEASURE'],'The item applies to whichever measure is in context.']
];
