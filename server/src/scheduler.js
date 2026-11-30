// Scheduler deliberately does not scrape DCI or BOA by default. Add an approved
// source adapter only after its terms, permission, rate limits and attribution are recorded.
function startScheduler(){
 const minutes=Math.max(15,Number(process.env.SYNC_INTERVAL_MINUTES||360));
 console.log(`[GEM sync] Scheduler scaffold ready; interval ${minutes} minutes.`);
 console.log('[GEM sync] No external collectors are enabled. Imports remain manual/staged until approved adapters are configured.');
}
function assertPermission(activity){
 const enabled=process.env[`${activity}_IMPORT_ENABLED`]==='true';
 const permitted=process.env[`${activity}_PERMISSION_CONFIRMED`]==='true';
 if(!enabled||!permitted) throw new Error(`${activity} automated collection is disabled until the source terms and required written permission are confirmed.`);
}
module.exports={startScheduler,assertPermission};
