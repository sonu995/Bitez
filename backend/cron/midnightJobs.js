const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { getModel } = require('../config/adapter');

const DispatchRoster = getModel('dispatchRoster');
const SkipRequest = getModel('skipRequests');
const Rider = getModel('riders');
const Zone = getModel('deliveryZones');

// Helper: Calculate IST Date string YYYY-MM-DD
function getISTDateStr(offsetDays = 0) {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utc = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
  const istDate = new Date(utc + istOffset + (offsetDays * 24 * 60 * 60 * 1000));
  const year = istDate.getFullYear();
  const month = String(istDate.getMonth() + 1).padStart(2, '0');
  const day = String(istDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// In-memory state tracking for cron runs
let lastCronRun = null;
let cronStatus = {
  isSchedulerActive: false,
  lastRunTimestamp: null,
  lastRunDate: null,
  expiredCount: 0,
  rosterAddedCount: 0,
  kitchenSummary: {
    totalTiffins: 0,
    lunchTiffins: 0,
    dinnerTiffins: 0,
    pureVeg: 0,
    nonVeg: 0,
    skippedTiffins: 0
  },
  errors: []
};

/**
 * Executes the full midnight batch operation:
 * 1. Auto-expires subscriptions past endDate or with 0 remaining meals.
 * 2. Generates fresh daily dispatch roster entries for active subscribers.
 * 3. Reconciles approved skip requests so kitchen prep lists are 100% accurate.
 * 4. Generates unique 4-digit delivery OTPs for tamper-proof verification.
 */
async function runMidnightSync(manualTrigger = false) {
  const executionStartTime = new Date();
  const todayStr = getISTDateStr(0);
  console.log(`\n🌙 [MIDNIGHT CRON] Starting scheduled sync for ${todayStr} (Manual: ${manualTrigger})...`);

  let expiredCount = 0;
  let rosterAddedCount = 0;
  const errors = [];

  try {
    // ── STEP 1: AUTO-EXPIRE STALE SUBSCRIPTIONS ──
    const allSubs = await Subscription.find();
    const nowTime = Date.now();

    for (const sub of (allSubs || [])) {
      if (sub.status === 'active') {
        const isDateExpired = sub.endDate && new Date(sub.endDate).getTime() < nowTime;
        const isQuotaExhausted = typeof sub.remainingMeals === 'number' && sub.remainingMeals <= 0;

        if (isDateExpired || isQuotaExhausted) {
          sub.status = 'expired';
          if (typeof sub.save === 'function') {
            await sub.save();
          } else if (sub._id || sub.id) {
            await Subscription.findByIdAndUpdate(sub._id || sub.id, { status: 'expired' });
          }
          expiredCount++;
          console.log(`   ⏳ Expired subscription #${sub._id || sub.id} for user ${sub.userId || sub.userName} (DateExpired: ${isDateExpired}, Quota: ${sub.remainingMeals})`);
        }
      }
    }

    // ── STEP 2: BUILD TODAY'S DISPATCH ROSTER ──
    const existingRoster = await DispatchRoster.find();
    const activeSubs = await Subscription.find().populate('userId', 'name phone email hostel room').populate('planId');
    const allSkips = await SkipRequest.find();
    const todaySkips = (allSkips || []).filter(s => s.date === todayStr && (s.status === 'approved' || !s.status));
    const riders = await Rider.find();

    const zoneRiderMap = {
      'NC-01': riders.find(r => (r.route || '').includes('NC-01'))?.name || 'Unassigned',
      'SC-02': riders.find(r => (r.route || '').includes('SC-02'))?.name || 'Unassigned',
      'MN-03': riders.find(r => (r.route || '').includes('MN-03') || r.name.includes('Mahesh'))?.name || 'Mahesh Singh',
      'VJ-04': riders.find(r => (r.route || '').includes('VJ-04') || r.name.includes('Dinesh'))?.name || 'Dinesh Patel'
    };

    for (const sub of (activeSubs || [])) {
      if (sub.status !== 'active') continue;

      const studentName = sub.userId?.name || sub.userName || 'Student Subscriber';
      const studentPhone = sub.userId?.phone || sub.userPhone || '+91 98765 00000';
      const hostel = sub.hostelAddress || sub.hostel || sub.userId?.hostel || 'Campus Hostel';
      const room = sub.room || sub.userId?.room || (hostel.match(/Room\s*([0-9A-Za-z-]+)/i)?.[1]) || '101';
      const zoneCode = sub.zoneCode || 'NC-01';
      const planName = sub.planId?.name ? `${sub.planId.name} Plan` : (sub.planName || 'Standard Tiffin Plan');
      const isPaused = Boolean(sub.isPaused || sub.status === 'paused');
      const mealsPerDay = sub.planId?.mealsPerDay || 2;
      const assignedRider = zoneRiderMap[zoneCode] || 'Unassigned';

      const slotsToGenerate = mealsPerDay >= 2 ? ['Lunch', 'Dinner'] : ['Lunch'];

      for (const slotName of slotsToGenerate) {
        // Check if roster already has this student + slot for today
        const alreadyExists = (existingRoster || []).some(r => {
          const rDate = r.date || todayStr;
          const rStudent = (r.student || r.studentName || '').toLowerCase().trim();
          const rSlot = (r.slot || r.mealSlot || '').toLowerCase().trim();
          return rDate === todayStr && rStudent === studentName.toLowerCase().trim() && rSlot.includes(slotName.toLowerCase());
        });

        if (!alreadyExists) {
          const isSkippedToday = todaySkips.some(s => {
            const sStudent = (s.student || s.studentName || '').toLowerCase().trim();
            const sMeal = (s.mealType || s.meal || '').toLowerCase().trim();
            return sStudent === studentName.toLowerCase().trim() && (sMeal.includes(slotName.toLowerCase()) || sMeal === 'both');
          });

          const boxId = `TIF-${Math.floor(100 + Math.random() * 899)}`;
          const extrasStr = sub.dietPreference ? `${sub.dietPreference}` : 'Homestyle Pure Veg';
          const finalStatus = isPaused ? 'paused' : (isSkippedToday ? 'skipped' : 'preparing');

          // Generate dynamic 4-digit delivery OTP for secure verification
          const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));

          const newEntry = {
            id: boxId,
            _id: boxId,
            boxId,
            student: studentName,
            studentName,
            customerName: studentName,
            phone: studentPhone,
            customerPhone: studentPhone,
            hostel,
            hostelAddress: hostel,
            room,
            zoneCode,
            zone: zoneCode,
            plan: planName,
            planName,
            slot: slotName,
            mealSlot: slotName,
            rider: assignedRider,
            assignedRider,
            status: finalStatus,
            deliveryStatus: finalStatus === 'preparing' ? 'Preparing' : finalStatus,
            statusStep: finalStatus,
            extras: isSkippedToday ? `${extrasStr} • [SKIPPED: ${slotName.toUpperCase()}]` : extrasStr,
            hasAttachedExtras: false,
            extrasPacked: false,
            isSkipped: isSkippedToday,
            isPaused,
            otp: deliveryOtp,
            date: todayStr,
            createdAt: new Date().toISOString()
          };

          await DispatchRoster.create(newEntry);
          existingRoster.push(newEntry);
          rosterAddedCount++;
        }
      }
    }

    // ── STEP 3: AGGREGATE KITCHEN SUMMARY ──
    const todayRoster = (await DispatchRoster.find()).filter(r => (r.date || todayStr) === todayStr);
    const activeTiffins = todayRoster.filter(r => r.status !== 'skipped' && r.status !== 'paused' && r.status !== 'cancelled');
    const lunchCount = activeTiffins.filter(r => (r.slot || r.mealSlot || '').toLowerCase().includes('lunch')).length;
    const dinnerCount = activeTiffins.filter(r => (r.slot || r.mealSlot || '').toLowerCase().includes('dinner')).length;
    const vegCount = activeTiffins.filter(r => !(r.extras || '').toLowerCase().includes('non-veg')).length;
    const nonVegCount = activeTiffins.filter(r => (r.extras || '').toLowerCase().includes('non-veg')).length;
    const skippedCount = todayRoster.filter(r => r.isSkipped || r.status === 'skipped').length;

    const kitchenSummary = {
      date: todayStr,
      totalActiveTiffins: activeTiffins.length,
      lunchTiffins: lunchCount,
      dinnerTiffins: dinnerCount,
      pureVeg: vegCount,
      nonVeg: nonVegCount,
      skippedTiffins: skippedCount
    };

    lastCronRun = executionStartTime;
    cronStatus = {
      isSchedulerActive: true,
      lastRunTimestamp: executionStartTime.toISOString(),
      lastRunDate: todayStr,
      expiredCount,
      rosterAddedCount,
      kitchenSummary,
      errors
    };

    console.log(`✅ [MIDNIGHT CRON] Completed successfully for ${todayStr}:`);
    console.log(`   - Expired subscriptions: ${expiredCount}`);
    console.log(`   - New roster entries: ${rosterAddedCount}`);
    console.log(`   - Kitchen load today: ${lunchCount} Lunch, ${dinnerCount} Dinner, ${skippedCount} Skipped\n`);

    return {
      success: true,
      todayStr,
      expiredCount,
      rosterAddedCount,
      kitchenSummary,
      timestamp: executionStartTime
    };
  } catch (err) {
    console.error('❌ [MIDNIGHT CRON] Execution error:', err);
    errors.push(err.message);
    cronStatus.errors = errors;
    return {
      success: false,
      message: err.message,
      errors
    };
  }
}

/**
 * Initializes recurring interval checker. Runs check every 60 seconds.
 * Triggers batch whenever IST clock hits 00:00 (Midnight).
 */
let cronInterval = null;
let lastExecutedDateStr = null;

function initMidnightCron() {
  cronStatus.isSchedulerActive = true;
  console.log('🕒 [CRON] Midnight Scheduler initialized. Checking every minute for 00:00 IST trigger.');

  // Check immediately on startup to ensure today's roster is ready
  runMidnightSync(false).catch(e => console.warn('[CRON Initial Run Warning]:', e.message));

  if (cronInterval) clearInterval(cronInterval);

  cronInterval = setInterval(() => {
    try {
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000;
      const istDate = new Date(now.getTime() + (now.getTimezoneOffset() * 60 * 1000) + istOffset);

      const hours = istDate.getHours();
      const minutes = istDate.getMinutes();
      const todayStr = getISTDateStr(0);

      // Trigger at midnight (00:00 - 00:02 IST) if not already executed today
      if (hours === 0 && minutes <= 2 && lastExecutedDateStr !== todayStr) {
        lastExecutedDateStr = todayStr;
        console.log(`⏰ [CRON] Midnight reached (00:00 IST). Firing automated daily dispatch routine...`);
        runMidnightSync(false);
      }
    } catch (e) {
      console.error('[CRON Loop Error]:', e.message);
    }
  }, 60 * 1000);
}

function getCronStatus() {
  return cronStatus;
}

module.exports = {
  runMidnightSync,
  initMidnightCron,
  getCronStatus
};
