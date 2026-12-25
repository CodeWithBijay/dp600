W('DAX variables, iterators, filtering, windowing, information functions','These DAX tools calculate row by row, change filters, look at neighbouring rows and check context.',
'Multiplies on each row, then adds.|Multiplies two totals, which is wrong.|SUM takes a single column only.|This is not how CALCULATE works.',
'Moves a set number of rows back or forward.|Only checks for blank.|Checks for a single value.|Stacks tables.',
'Tells if the visual is grouped by that column.|Returns the signed-in user.|Changes filter direction.|Shifts dates.');
W('Calculation groups, dynamic format strings, field parameters','These reduce repeated work: reusable time logic, smart number formats and switchable fields.',
'Write the logic once and apply to any measure.|Swaps which fields show; adds no time logic.|Stores values per row.|Saves report views.',
'Lets the user switch the field on the axis.|Changes how measures calculate.|Restricts what users see.|Models many-to-many.',
'Changes the format but keeps a number.|Turns the value into text.|Breaks math and sorting.|Classifies data only.');
W('Large semantic model storage format','Large format lets a model grow past the default size limit.',
'Allows growth up to capacity limits.|A theme has no storage mode.|Affects how queries run at the source.|Version control only.',
'XMLA writes become faster.|Unrelated to colors.|Unrelated to dataflows.|Unrelated to email.',
'Memory allowed by the SKU.|Pages do not set model size.|A small connection file.|Viewer count does not cap model size.');
W('Composite models','A composite model mixes storage modes or sources in one model.',
'Adds local data on top of the shared model.|Duplicates data and loses the certified model.|Only moves items between stages.|Only connection details.',
'Marked limited across source groups.|It can be active.|It is allowed.|Cardinality is not forced.',
'Summaries are answered from memory.|Does not reduce source work.|Adds more columns to scan.|Is security, not speed.');
W('Performance of queries and report visuals','Measure first: find which visual or column is costing time and memory.',
'Times each visual.|Shows dependencies.|Moves items between stages.|Finds data items.',
'Other includes waiting for other visuals.|DAX time was short.|A down source would cause errors.|Missing RLS does not add waiting time.',
'Shows size and cardinality per column.|Shows job runs.|For streams.|Compares and deploys models.');
W('Improve DAX performance','Filter columns instead of whole tables, and calculate a value once.',
'A simple column filter, the fastest form.|Scans the whole fact table.|Iterates row by row.|Scans the table and also removes filters.',
'Calculated once and reused.|Uses memory and does not stop repeats.|For earlier row context only.|Unrelated to repetition.',
'Returns blank or a chosen value on zero.|It does not push work to the source.|It returns a number.|It has no effect on security.');
W('Direct Lake: fallback and refresh behavior','Direct Lake reads Delta files. A refresh only points to the newest files, and some cases fall back to DirectQuery.',
'Fallback is blocked; you get an error.|Allows fallback.|Dual is a different storage mode.|Framing controls data version, not fallback.',
'Users see the old version until loading is done.|Could show half-loaded data.|Unrelated to consistency.|Unrelated.',
'A view has no Delta files to read.|SQL security must be enforced by the SQL engine.|A normal measure works in Direct Lake.|Hiding is cosmetic.');
W('Direct Lake on OneLake vs on SQL analytics endpoint','OneLake flavour reads files directly and never falls back. SQL endpoint flavour can fall back.',
'Can take tables from several items.|Tied to one source item.|They differ here.|One option does support it.',
'Only this one can use DirectQuery fallback.|Has no fallback.|A template file.|For streaming data.',
'Correct: no fallback.|No gateway is needed for OneLake.|Direct Lake does not copy all data.|It reads Delta tables.');
W('Incremental refresh','Refresh only recent data and keep older partitions as they are.',
'Required reserved name.|Required reserved name.|Not a recognized name.|Not a recognized name.',
'Only recent partitions reload.|That defeats the purpose.|The policy does refresh.|Five years of data remain.',
'The source returns only the needed rows.|Visual speed is a separate matter.|Unrelated to labels.|It does not change storage mode.');
W('Delta table maintenance and time travel','Keep Delta tables healthy: compact small files and remove old ones.',
'Merges small files.|Deletes old files but does not merge live ones.|Only lists past operations.|Deletes the table.',
'Removes unreferenced files.|Compacts files; old ones remain.|Inserts and updates rows.|Collects statistics.',
'Reads version 3.|Not valid syntax.|Deletes files.|Not valid syntax.');
W('Partitioning and Spark join performance','Partition on columns you filter by, and send small tables to every worker in joins.',
'Few values, often filtered.|A folder per transaction.|Far too many values.|Many values and rarely filtered this way.',
'No need to shuffle the large table.|Copying the large table is expensive.|Creates a huge result first.|Makes it heavier.',
'Other partitions are never read.|Security still applies.|Matching files must still be read.|Conversions still happen if needed.');
W('Data profiling','Profiling checks what your data looks like: errors, empties, ranges and distributions.',
'Profiles all rows.|Affects where work runs, not profiling scope.|Adds a number column only.|Stops loading the query.',
'Includes percentiles.|Shows column types only.|Counts rows only.|Lists column names.',
'Shows valid, error and empty percentages.|Shows how values are spread.|Shows how queries connect.|Shows the M code.');
W('Medallion architecture and table clones','Bronze is raw, Silver is cleaned, Gold is ready for reporting.',
'Cleaned but not yet modeled.|Raw, unvalidated data.|Modeled for reporting.|A connection file, not a layer.',
'Zero-copy clone.|Copies all the data.|Not valid.|Loads files and duplicates data.',
'Curated for reporting.|Raw.|Raw files.|Temporary working area.');
W('Notebooks: exploring, scoring and writing data','Notebooks let you explore data, write Delta tables and run models with code.',
'Gives table and chart views.|Prints plain rows.|Prints the query plan.|Saves data.',
'Adds rows and the new column.|Removes existing rows.|Writes nothing if the table exists.|Raises an error if the table exists.',
'Supported.|Supported.|DAX has no PREDICT for this.|Not how PREDICT is called.');
W('Pipeline activities and conditions','Pipelines run steps in order; conditions decide what runs next.',
'Returns results to later steps.|Moves data and does not return the query rows like this.|Adds to a variable.|Branches on a value.',
'Runs after success or failure.|Skips the failure case.|Skips the success case.|Runs only if the earlier step was skipped.',
'Lets you pick days.|Runs every day.|Runs by hour interval.|Runs by minute interval.');
W('T-SQL functions, permissions and monitoring','Handy T-SQL for dates and row comparisons, plus the permission and view you need for upkeep.',
'Returns the first day as a date.|Returns the month number.|Returns the month name.|Returns the month number.',
'Enough to truncate, only in that schema.|Read only.|Runs procedures and functions.|Too broad.',
'Shows running requests.|Shows connections, not query progress.|Lists tables.|Lists objects.');
W('Capacity, domains and admin settings','Admins watch capacity, group workspaces and control who can do what.',
'Shows usage and throttling.|Times report visuals.|Shows dependencies.|Shows code changes.',
'Groups workspaces by business area.|Moves items between stages.|A modeling table.|A data pointer.',
'Limits creation to the pilot group.|A label does not control creation.|A workspace role, not a tenant control.|Hides model objects.');
W('Model quality and testing tools','Tools that check model quality, make bulk changes and test security.',
'Changes many objects at once.|Slow and manual.|Only times visuals.|Swaps fields in visuals.',
'Blocks automatic sums.|About model size.|About refresh.|Creates hidden date tables.',
'Shows exactly what that user sees.|Admins skip RLS, so it looks different.|Cleans files.|Does not filter rows.');
W('Power Query shaping and analytics types','Reshape and match data in Power Query, and know the four kinds of analytics.',
'New month columns are included automatically.|Future months would be missed.|Turns rows into columns.|Summarizes; does not reshape this way.',
'Matches similar text.|Stacks rows; no matching.|Makes every combination.|Removes repeats; does not join.',
'Says what happened.|Explains why.|Forecasts what will happen.|Recommends what to do.');
