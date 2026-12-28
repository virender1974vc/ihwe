'use strict';

const DEFAULT_YEAR = '2027';
const DEFAULT_EVENT_DATE = '21 - 23 August 2027';
const DEFAULT_VENUE = 'Pragati Maidan, New Delhi';

const CACHE_TTL_MS = 2 * 60 * 1000;
let cachedBranding = null;
let cacheExpiresAt = 0;
let refreshPromise = null;

function toOrdinal(n) {
    const num = parseInt(n, 10);
    if (!Number.isFinite(num)) return '10th';
    const mod100 = num % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
    switch (num % 10) {
        case 1: return `${num}st`;
        case 2: return `${num}nd`;
        case 3: return `${num}rd`;
        default: return `${num}th`;
    }
}

function buildBranding(yearStr, eventDateStr, venueStr, explicitEdition) {
    const year = String(yearStr || DEFAULT_YEAR).trim();
    const yearNum = parseInt(year, 10);
    const derivedEditionNum = Number.isFinite(yearNum) ? Math.max(1, 9 + (yearNum - 2026)) : 10;
    const edition = (explicitEdition && String(explicitEdition).trim()) || toOrdinal(derivedEditionNum);
    const eventDate = (eventDateStr || `21 – 23 August ${year}`).trim();
    const venue = (venueStr || DEFAULT_VENUE).trim();

    const rangeMatch = eventDate.match(
        /(\d{1,2})(?:st|nd|rd|th)?\s*(?:[–\-—]|to)\s*(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})/i
    );
    const startDay = rangeMatch ? parseInt(rangeMatch[1], 10) : 21;
    const endDay = rangeMatch ? parseInt(rangeMatch[2], 10) : 23;
    const monthWord = rangeMatch ? rangeMatch[3] : 'August';
    const monthTitle = monthWord.charAt(0).toUpperCase() + monthWord.slice(1).toLowerCase();
    const monthUpper = monthTitle.toUpperCase();
    const day1Date = `${startDay} ${monthTitle} ${year}`;
    const day2Date = `${Math.min(startDay + 1, endDay)} ${monthTitle} ${year}`;
    const day3Date = `${endDay} ${monthTitle} ${year}`;

    return {
        year,
        edition,
        eventDate,
        venue,
        day1Date,
        day2Date,
        day3Date,
        day1DateUpper: `${startDay} ${monthUpper} ${year}`,
        day2DateUpper: `${Math.min(startDay + 1, endDay)} ${monthUpper} ${year}`,
        day3DateUpper: `${endDay} ${monthUpper} ${year}`,
        shortTitle: `IHWE ${year}`,
        teamName: `Team IHWE ${year}`,
        fullTitle: `${edition} International Health & Wellness Expo ${year}`,
        fullTitleGlobal: `${edition} International Health & Wellness Expo ${year} (IHWE – Global Edition)`,
        fullTitleHtml: `${edition} International Health &amp; Wellness Expo ${year} (IHWE &ndash; Global Edition)`,
        copyright: `&copy; ${year} IHWE | Global Health Connect. All rights reserved.`,
        copyrightShort: `&copy; ${year} IHWE. All Rights Reserved.`,
    };
}

async function refreshEventBranding() {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
        try {
            const EventHighlights = require('../models/EventHighlights');
            const doc = await EventHighlights.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean();
            if (doc && (doc.eventDate || doc.countdownDate)) {
                const rawDate = String(doc.eventDate || '').trim();
                const yearMatch = rawDate.match(/\b(20\d{2})\b/) || String(doc.countdownDate || '').match(/\b(20\d{2})\b/);
                const year = yearMatch ? yearMatch[1] : DEFAULT_YEAR;
                const venue = [doc.venueName, doc.venueAddress].filter(Boolean).join(', ') || DEFAULT_VENUE;
                cachedBranding = buildBranding(year, rawDate || `21 – 23 August ${year}`, venue, doc.edition);
                cacheExpiresAt = Date.now() + CACHE_TTL_MS;
                return cachedBranding;
            }
        } catch (_) {
            // Fall through to Event model or defaults
        }

        try {
            const EventModel = require('../models/Event');
            const eventDocs = await EventModel.find({ status: 'active' }).lean();
            const matched = eventDocs.find((e) => String(e.paymentFilterName || e.name || '').toLowerCase().includes('ihwe'));
            if (matched && matched.startDate) {
                const start = new Date(matched.startDate);
                const end = matched.endDate ? new Date(matched.endDate) : start;
                const year = String(start.getFullYear());
                const month = start.toLocaleString('en-US', { month: 'long' });
                const eventDate = `${start.getDate()} – ${end.getDate()} ${month} ${year}`;
                cachedBranding = buildBranding(year, eventDate, matched.location || DEFAULT_VENUE);
                cacheExpiresAt = Date.now() + CACHE_TTL_MS;
                return cachedBranding;
            }
        } catch (_) {
            // Ignore DB errors when offline/initializing
        }

        cachedBranding = buildBranding(DEFAULT_YEAR, DEFAULT_EVENT_DATE, DEFAULT_VENUE);
        cacheExpiresAt = Date.now() + CACHE_TTL_MS;
        return cachedBranding;
    })().finally(() => {
        refreshPromise = null;
    });

    return refreshPromise;
}

function getEventBrandingSync(data = {}) {
    if (!cachedBranding || Date.now() > cacheExpiresAt) {
        // Trigger background refresh without blocking synchronous template rendering
        refreshEventBranding().catch(() => {});
    }
    const base = cachedBranding || buildBranding(DEFAULT_YEAR, DEFAULT_EVENT_DATE, DEFAULT_VENUE);
    if (data && data._dbShortDate) {
        const m = String(data._dbShortDate).match(/\b(20\d{2})\b/);
        if (m && m[1] !== base.year) {
            return buildBranding(m[1], data._dbShortDate, data._dbVenue || base.venue);
        }
    }
    return base;
}

async function getEventBranding(data = {}) {
    if (!cachedBranding || Date.now() > cacheExpiresAt) {
        await refreshEventBranding();
    }
    return getEventBrandingSync(data);
}

function getDayDateForNumber(dayNumber, branding, upper = false) {
    const num = parseInt(dayNumber, 10) || 1;
    const key = num === 2 ? 'day2Date' : num === 3 ? 'day3Date' : 'day1Date';
    return branding[upper ? `${key}Upper` : key];
}

module.exports = {
    getEventBrandingSync,
    getEventBranding,
    refreshEventBranding,
    buildBranding,
    toOrdinal,
    getDayDateForNumber,
};
