'use strict';

const MIN_ROC = 1;
const MAX_ROC = 140;
const ROC_OFFSET = 1911;

function clampRoc(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return null;
  return Math.min(MAX_ROC, Math.max(MIN_ROC, n));
}

function rocToAd(roc) {
  return roc + ROC_OFFSET;
}

function adToRoc(ad) {
  return ad - ROC_OFFSET;
}

function stageStatus(entryAd, gradAd, refYear, refMonth) {
  const started = refYear > entryAd || (refYear === entryAd && refMonth >= 9);
  const ended = refYear > gradAd || (refYear === gradAd && refMonth > 6);
  if (ended) return 'past';
  if (started) return 'current';
  return 'upcoming';
}

function computeTimeline(rocYear, cohort = 'before', refDate = new Date()) {
  const roc = clampRoc(rocYear) ?? adToRoc(refDate.getFullYear());
  const ad = rocToAd(roc);
  const refYear = refDate.getFullYear();
  const refMonth = refDate.getMonth() + 1;
  const safeCohort = cohort === 'after' ? 'after' : 'before';
  const offset = safeCohort === 'after' ? 1 : 0;
  const diff = refYear - ad;

  const age = diff < 0
    ? { born: false, futureYears: -diff, actualMin: null, actualMax: null, nominal: null }
    : diff === 0
      ? { born: true, futureYears: 0, actualMin: 0, actualMax: 0, nominal: 1 }
      : { born: true, futureYears: 0, actualMin: diff - 1, actualMax: diff, nominal: diff + 1 };

  const stages = [
    { key: 'elementary', years: 6, entryOffset: 6, gradOffset: 12 },
    { key: 'juniorHigh', years: 3, entryOffset: 12, gradOffset: 15 },
    { key: 'seniorHigh', years: 3, entryOffset: 15, gradOffset: 18 },
    { key: 'university', years: 4, entryOffset: 18, gradOffset: 22 }
  ].map(s => {
    const entryAd = ad + s.entryOffset + offset;
    const gradAd = ad + s.gradOffset + offset;
    return {
      key: s.key,
      years: s.years,
      entryAd,
      entryRoc: adToRoc(entryAd),
      gradAd,
      gradRoc: adToRoc(gradAd),
      status: stageStatus(entryAd, gradAd, refYear, refMonth)
    };
  });

  return {
    roc,
    ad,
    cohort: safeCohort,
    refYear,
    refRoc: adToRoc(refYear),
    age,
    stages
  };
}

function parseHashState(hashStr) {
  const raw = String(hashStr || '').replace(/^#/, '');
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  let roc = null;
  if (params.has('roc')) {
    roc = clampRoc(params.get('roc'));
  } else if (params.has('year')) {
    const ad = Number(params.get('year'));
    if (Number.isFinite(ad)) roc = clampRoc(adToRoc(ad));
  }
  const cohortRaw = params.get('cohort');
  const cohort = cohortRaw === 'after' ? 'after' : cohortRaw === 'before' ? 'before' : null;
  if (roc === null && cohort === null) return null;
  return { roc, cohort };
}

if (typeof module !== 'undefined') {
  module.exports = {
    MIN_ROC,
    MAX_ROC,
    ROC_OFFSET,
    clampRoc,
    rocToAd,
    adToRoc,
    computeTimeline,
    parseHashState
  };
}
