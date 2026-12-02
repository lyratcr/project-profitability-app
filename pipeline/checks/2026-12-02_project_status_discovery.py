# Project status (open item #31): read-only discovery of where "active / inactive" lives in Project Ops.
# Paste each cell into a Fabric notebook attached to LH_Corp_DataHub and run them in order.
# Nothing here writes, overwrites or deletes: only SHOW / SELECT / count. Prints no personal data.
#
# What we know (docs/04 log 2026-11-16): msdyn_project has statecode (345 projects, 312 active) and a finish date.
# What the model shows (2026-12-02): only 176 of 321 dim_project keys had Synerion hours in the last 90 days,
# so statecode alone may call active many projects that have ended. This script finds the candidate columns
# (project, project contract, contract lines), decodes their labels, and crosses them with real activity.
#
# Results (Ion ran it 2026-12-02; decisions in docs/04 #31):
# - Status lives only on dataverse_history.msdyn_project: statecode 0 = 313, 1 = 34 (347 current records);
#   statuscode 1 = 313, 2 = 18, 192350000 = 16 (labels not in the lakehouse: no option-set metadata table;
#   192350000 is probably "Closed", to confirm in Project Ops). Dates: msdyn_finish, msdyn_actualend.
#   msdyn_overallprojectstatus is set on 2 projects only; stageid is empty; aux_integrationstatus is the integration.
# - Contracts and contract lines carry no signal: salesorder statecode 0 on all 310, msdyn_psastate the same on 309;
#   salesorderdetail salesorderstatecode 0 on all 1,697, msdyn_billingstatus empty.
#   Lines have aux_contractenddate / msdyn_billingenddate (not profiled).
# - statecode overstates "active": of the 313 active records, 105 have a finish date passed, no hours in 90 days
#   and no future Backlog, and 8 more have no finish date and no activity.
# - Inactive with hours in the last 30 days: AUXIS CORP, EVO-401-02, PROMETHEUS (keys with a second, active record)
#   and GT-SECURIT (statuscode 2, 152 h).

# %% Cell 1: tables that may hold project / contract status
CAT = "LH_Corp_DataHub"
WANTED = ["project", "salesorder", "contract", "optionset", "statemetadata", "statusmetadata", "quote"]
found = {}
for schema in ["dataverse", "dataverse_history", "dataverse_lh_shortcut"]:
    try:
        names = [r["tableName"] for r in spark.sql(f"SHOW TABLES IN {CAT}.{schema}").collect()]
    except Exception as e:
        print(f"{schema}: not available ({str(e)[:100]})")
        continue
    hits = sorted(n for n in names if any(w in n.lower() for w in WANTED))
    found[schema] = hits
    print(f"{schema}: {hits}")

# %% Cell 2: helpers (latest version of each Dataverse record, deleted ones out, as the gold notebook does)
from pyspark.sql import functions as F
from pyspark.sql.window import Window

TODAY = "2026-12-01"

def latest(t):
    df = spark.table(t)
    if "Id" in df.columns and "SinkModifiedOn" in df.columns:
        df = (df.withColumn("_v", F.row_number().over(Window.partitionBy("Id").orderBy(F.col("SinkModifiedOn").desc())))
                .filter("_v = 1").drop("_v"))
    if "IsDelete" in df.columns:
        df = df.filter(F.col("IsDelete").isNull() | (F.col("IsDelete") == False))  # noqa: E712
    return df

STATUS_WORDS = ["statecode", "statuscode", "status", "stage", "state", "active", "close", "complete", "phase"]
DATE_WORDS = ["finish", "end", "start", "close", "complete", "due"]

def candidates(df, words):
    return sorted(c for c in df.columns if any(w in c.lower() for w in words))

def profile(t, link_words=("project",)):
    df = latest(t)
    print(f"\n=== {t}: {df.count():,} current rows")
    print("  links:", candidates(df, list(link_words)))
    print("  dates:", candidates(df, DATE_WORDS))
    status_cols = candidates(df, STATUS_WORDS)
    print("  status-like:", status_cols)
    for c in status_cols:
        n = df.select(c).distinct().count()
        if n <= 25:  # codes and labels only, never free text
            print(f"  -- {c} ({n} values)")
            df.groupBy(c).count().orderBy(F.col("count").desc()).show(25, truncate=60)
    return df

# %% Cell 3: projects
T_PROJECT = f"{CAT}.dataverse_history.msdyn_project"
proj = profile(T_PROJECT)

# %% Cell 4: option labels (Fabric Link writes them to metadata tables; skip if Cell 1 found none)
for schema, tables in found.items():
    for t in tables:
        if any(w in t.lower() for w in ["optionset", "statemetadata", "statusmetadata"]):
            md = spark.table(f"{CAT}.{schema}.{t}")
            ent = next((c for c in md.columns if c.lower() in ("entityname", "entity")), None)
            if not ent:
                print(f"{schema}.{t}: columns {md.columns}")
                continue
            print(f"\n=== {schema}.{t} for msdyn_project / salesorder / salesorderdetail")
            (md.filter(F.lower(F.col(ent)).isin("msdyn_project", "salesorder", "salesorderdetail"))
               .orderBy(*[c for c in md.columns if c != ent][:3]).show(200, truncate=60))

# %% Cell 5: project contracts and contract lines (Project Ops: salesorder = contract, salesorderdetail = line)
for t in [f"{CAT}.dataverse_history.salesorder", f"{CAT}.dataverse_history.salesorderdetail",
          f"{CAT}.dataverse_lh_shortcut.salesorder", f"{CAT}.dataverse_lh_shortcut.salesorderdetail",
          f"{CAT}.dataverse.salesorderdetail_clean"]:
    try:
        profile(t, link_words=("project", "salesorder", "contract"))
    except Exception as e:
        print(f"\n=== {t}: cannot read ({str(e)[:100]})")

# %% Cell 6: does statecode match reality? project key (as gold) x status x activity
# Activity from gold: Synerion hours in the last 90 / 30 days, future Backlog, last Actual.
fact = spark.table(f"{CAT}.gold.fact_profitability_metrics")
rev = spark.table(f"{CAT}.gold.fact_revenue_metrics")
act = (fact.groupBy(F.upper(F.trim("project_key")).alias("key_norm"))
           .agg(F.max("transaction_date").alias("last_hours"),
                F.sum(F.when(F.col("transaction_date") >= F.date_sub(F.lit(TODAY), 90), F.col("worked_hours"))).alias("h90"),
                F.sum(F.when(F.col("transaction_date") >= F.date_sub(F.lit(TODAY), 30), F.col("worked_hours"))).alias("h30")))
back = (rev.groupBy(F.upper(F.trim("project_key")).alias("key_norm"))
           .agg(F.sum(F.when((F.col("scenario") == "Backlog") & (F.col("transaction_date") >= F.lit(TODAY)), F.col("actual_revenue_usd"))).alias("future_backlog"),
                F.max(F.when(F.col("scenario") == "Actual", F.col("transaction_date"))).alias("last_actual")))

# set these from Cell 3 (the finish date column and any extra status column, else None)
P_FINISH = "msdyn_finish"
P_EXTRA = None   # e.g. a custom aux_ status or stage column printed in Cell 3

p = proj.withColumn("key_norm", F.upper(F.trim(F.substring("msdyn_subject", 1, 10))))
keep = ["key_norm", "statecode", "statuscode"] + [c for c in [P_FINISH, P_EXTRA] if c and c in p.columns]
x = (p.select(*keep).join(act, "key_norm", "left").join(back, "key_norm", "left")
       .withColumn("activity", F.when(F.col("h90") > 0, "hours 90d").otherwise("no hours 90d"))
       .withColumn("plan", F.when(F.col("future_backlog") > 0, "future backlog").otherwise("no future backlog")))
if P_FINISH in p.columns:
    x = x.withColumn("finish", F.when(F.col(P_FINISH) >= F.lit(TODAY), "finish ahead")
                                .when(F.col(P_FINISH).isNotNull(), "finish passed").otherwise("no finish"))
group = ["statecode", "statuscode"] + (["finish"] if P_FINISH in p.columns else []) + ([P_EXTRA] if P_EXTRA else []) + ["activity", "plan"]
print("\n=== Project Ops records: status x activity")
x.groupBy(*group).count().orderBy(*group).show(100, truncate=40)

# %% Cell 7: the disagreements, by project number only (no people)
print("Active in Project Ops but no hours in 90 days and no future Backlog:")
x.filter("statecode = 0 AND activity = 'no hours 90d' AND plan = 'no future backlog'") \
 .select("key_norm", "statuscode", *[c for c in [P_FINISH] if c in x.columns], "last_hours", "last_actual") \
 .orderBy("last_hours").show(60, truncate=False)
print("Inactive in Project Ops but hours in the last 30 days:")
x.filter("statecode <> 0 AND h30 > 0").select("key_norm", "statuscode", "last_hours", "h30").show(60, truncate=False)
print("Keys with more than one Project Ops record and mixed status:")
x.groupBy("key_norm").agg(F.countDistinct("statecode").alias("states"), F.count("*").alias("records")) \
 .filter("states > 1").show(60, truncate=False)

# %% Cell 8 (standalone): the status of one project key, e.g. one a PM closed (PEP-402-06, per Carolina, 2026-12-02)
from pyspark.sql import functions as F
from pyspark.sql.window import Window
KEY = "PEP-402-06"
p8 = spark.table("LH_Corp_DataHub.dataverse_history.msdyn_project")
p8 = (p8.withColumn("_v", F.row_number().over(Window.partitionBy("Id").orderBy(F.col("SinkModifiedOn").desc())))
        .filter("_v = 1").filter(F.col("IsDelete").isNull() | (F.col("IsDelete") == False)))  # noqa: E712
show_cols = [c for c in ["aux_projectno", "statecode", "statuscode", "msdyn_finish", "msdyn_actualend",
                         "msdyn_statusupdatedon", "modifiedon", "SinkModifiedOn"] if c in p8.columns]
p8.filter(F.upper(F.trim(F.substring("msdyn_subject", 1, 10))) == KEY).select(*show_cols).show(truncate=False)
print("statuscode by statecode, all projects:")
p8.groupBy("statecode", "statuscode").count().orderBy("statecode", "statuscode").show()
