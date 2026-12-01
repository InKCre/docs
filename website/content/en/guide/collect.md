---
title: Run a Collection
outline: false
description: Execute one Source collection and distinguish its Source ID from its Job ID.
---

# Run a Collection

You need a [connected interface](/guide/connect) and a configured Source.

<InterfaceGuide>
<template #web>

1. Open **Sources** and select the Source you created.
2. Open its new-collection Job dialog (**New Job**, or **New task** in newer layouts).
3. Select ordinary collection and leave run **Config** as `{}`, unless your source guide supplies
   other options. Confirm once. This configuration applies to the run, not the Source's saved
   account settings.
4. Inspect the resulting Job. Its status updates while pending/running; wait for **finished** and
   read **State** and **Logs**, including source-specific diagnostics. If a read fails, use
   **Retry** to resume observation of the same Job.
5. If creation could not be confirmed, check the Jobs list before submitting again. A timeout does
   not prove the first request did nothing.

![A finished RSS collection Job with its Source, timestamps, and state beside an empty Logs panel](/images/web/collection-job.png)

_Job Details shows the recorded status and state even when the Logs panel is empty._

The Source ID persists across runs. Each run has its own Job ID and a status recorded in the
info-base. If **Logs** shows no records for an older Job, open diagnostics by Job ID and inspect the
time range and filters. Diagnostics also depend on which backend is queried and what it retained.
Use Job Details to confirm the recorded status. A finished Job can report an empty collection.

Next: [index and search](/guide/search).

</template>
<template #cli>

First create a Source using [its setup guide](/guide/sources). Keep the returned Source ID.

1. Replace `42` with that Source ID and run:

   ```sh
   inkcre-cli source collect 42 --input-json '{}'
   ```

   The empty object uses that collector's default run options. Source-specific options belong to the
   individual guide; they are not a replacement for the Source's saved account configuration.

2. The response contains a new **Job ID**. Replace `17` with it:

   ```sh
   inkcre-cli job wait 17 --for 30s
   ```

3. Look for `status: finished`. If still `pending` or `running`, observe the same Job again. Ending
   observation does not cancel it. If it failed, inspect:

   ```sh
   inkcre-cli job get 17 --json
   ```

Read source-specific diagnostics even after success. Do not repeatedly create Jobs to work around a
provider error or an observation timeout; fix the reported cause first. Review output for private
information before sharing it.

Next: [index and search for a known item](/guide/search).

</template>
</InterfaceGuide>
