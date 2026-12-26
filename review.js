// Question review, December 2026. Removed and corrected questions are listed here,
// so the original files stay as they were and saved progress keys do not shift.
const REVIEW_DROP=`
# duplicates
xwr-005 26.4 30.3 17.3 8.4 28.3 28.4 39.3 9.4 5.3 16.3 19.3 19.4 18.3 14.3 14.4 13.4 13.6 31.3 31.4 33.4 36.4 35.3
10.3 11.3 29.4 32.3 38.4 xkql-002 xvlg-013 xdlm2-002
# default semantic models are no longer created automatically
xmirr-002 xmirr-004 xmirr-015 xprl-010 xdsm-001 xdsm-002 xdsm-003 xdsm-004 xfiq-016
# deployment pipelines: contributor is enough, and you can only deploy backwards into an empty stage
xgs-001 xdp-002 xgvlc-002 xdpd-004 xdpd-005 xscn-06-q2 xdp-005 xscn-19-q1 xscn-19-q2 xscn-19-q3 xdpd-011 xdpd-012
# KQL join and lookup guidance
xkqa-004 xkqa-007 xkqd-008 xkqd-024 xscn-15-q2 xscn-29-q2
# V-Order, Direct Lake rules and licensing
xspkn-014 xmdlh-014 xmdlh-022 xdl-003 xdl-004 xdl-008 xdl-011 xdl-015 xdl-017 xdl-018 xdlm-006 xdlm-015 xdlm-026
xscn-01-q3 xscn-02-q1 xscn-02-q2 xscn-02-q3
# Copilot capacity and labels
xfiq-001 xfiq-002 xfiq-006 xfiq-017 xfiq-019 xrx-014
# audit retention and capacity behaviour
xmtdp-020 xwsg-009 xmtdp-006 xmx-024 xrx-015 xmo-006 xscn-32-q2 xscn-32-q3 xscn-59-q1 xscn-59-q2
# large semantic model format
xlsm-002 xlsm-004 xlsm-007
# calculation groups can be made in Power BI Desktop
xtlpb-001 xtlpb-021 xclcg-012 xclcg-015 xclcg-020 xclcg-022 xclcg-023 xclcg-024 xclcg-025 xscn-52-q2 xscn-13-q2
# DAX and row-level security mistakes
xsx-021 xrdxs-004 xrdxs-012 xrlst-012 xrlst-016 xrlst-020 xrdx-005 xrdx-006 xrdx-007 xsmpf-001 xsmpf-012 xgs-014
# Fabric CLI, variable libraries, pipeline activities
xfbcli-002 xfbcli-003 xfbcli-004 xfbcli-005 xfbcli-009 xfbcli-014 xfbcli-017 xfbcli-018 xgvlc-016 xgvlc-017
xvlg-003 xvlg-007 xvlg-012 xscn-49-q1 xscn-60-q1
# Spark notebooks
xspkn-004 xspkn-008 xfbnb-004 xfbnb-005 xfbnb-014 xfbnb-020 xpbf-001
# mirroring, dataflows, shortcuts, Delta
xmirr-005 xmirr-019 xpbf-012 xpbf-014 xpbf-020 xpbf-030 xpbf-042 xpbf-043 xmdlh-010 xmdlh-023 xolsh-004 xolsh-018 xolsh-025 xmtdp-028
# permissions and alerts
xgs-003 xgvlc-020 xgs-028 xwsg-002 xwsg-011 xrfx-005 xrfx-006 xrfx-008
# answers such as "Both B and C" stop working when options are shuffled
xfbnb-011 xwh-008 xssch-024 xmtdp-029 xmo-004 xmo-009 xscn-33-q3
`.replace(/#.*$/gm,'').trim().split(/\s+/);

// corrections: replace text in the question, its options and explanations
const REVIEW_FIX={
 'xssch-015':[['Choose three.','Choose four.']],
 'xpipd-015':[['toString','string']],
 'xscn-46-q1':[['IsSurrent','IsCurrent']],
 'xmtdp-027':[['VACUUM — removes Delta transaction log files and Parquet files no longer referenced','VACUUM — removes Parquet data files no longer referenced']],
 'xgvlc-021':[['90-day retention for E3, 180+ days for E5','180 days by default with Audit (Standard), longer with Audit (Premium)'],['E3 licenses retain 90 days; E5 retains 180+ days.','Audit (Standard) keeps records for 180 days; Audit (Premium) can keep them longer.'],['within E3 retention','within that period']],
 'xdlm-021':[['calculated column, missing V-Order, exceeded guardrails','a SQL view, SQL row-level security, exceeded guardrails'],['calc column, V-Order, guardrails','SQL view, SQL security, guardrails']],
 'xsme-024':[['Higher PRECEDENCE applies LAST (outer); Time Calc (100) wraps Currency (50). Currency converts first, then YTD aggregates the converted values','Higher precedence is applied first, so Time Calc (100) is the outer expression and Currency (50) is nested inside it'],['higher precedence is OUTER','the higher precedence is applied first, which makes it the outer expression']],
 'xsx-010':[['the higher-precedence group is applied LAST (outermost)','the higher-precedence group is applied first, so it is the outer expression'],['lower-precedence groups are applied first (innermost), higher-precedence groups wrap the result (outermost)','the higher-precedence group is applied first and forms the outer expression, and lower-precedence groups are nested inside it']]
};

function reviewQuestions(all){
 const drop=new Set(REVIEW_DROP);
 for(let k=all.length-1;k>=0;k--)if(drop.has(all[k].id))all.splice(k,1);
 all.forEach(q=>{
  // the Fabric CLI command is "fab auth login"
  if(q.id==='xfbcli-001'){
   q.o=['`fab auth login`','`fab login`','`fab connect --tenant <tenantId>`','`az login --resource https://api.fabric.microsoft.com`'];
   q.w=['This is a correct choice.','The sign-in command sits under the auth group.','`fab connect` is not a Fabric CLI command.','`az login` signs in to the Azure CLI, a separate tool.'];
   q.e='Use `fab auth login`, then choose the browser option to sign in.';
  }
  const fix=REVIEW_FIX[q.id];if(!fix)return;
  const f=t=>typeof t==='string'?fix.reduce((s,[a,b])=>s.split(a).join(b),t):t;
  q.q=f(q.q);q.e=f(q.e);q.o=q.o.map(f);if(q.w)q.w=q.w.map(f);
 });
}
