import { Router } from 'express';

import {
  ALL_TIER_IDS,
  BOOKABLE_TIER_IDS,
  FEE_CAP_BPS,
  OWNERSHIP_TIERS,
  REFERENCE_TRIP,
  SERVICE_TIERS,
  referenceQuote,
} from '@relay/shared';

export const servicesRouter: Router = Router();

/**
 * The service catalogue. The marketing site renders its Services page from
 * this, so prices on the website can never drift from prices in the engine.
 */
servicesRouter.get('/', (_req, res) => {
  res.json({
    feeCapBps: FEE_CAP_BPS,
    referenceTrip: REFERENCE_TRIP,
    ownershipTiers: Object.values(OWNERSHIP_TIERS),
    bookable: BOOKABLE_TIER_IDS,
    services: ALL_TIER_IDS.map((id) => {
      const tier = SERVICE_TIERS[id];
      const example = referenceQuote(id);
      return {
        id: tier.id,
        name: tier.name,
        icon: tier.icon,
        description: tier.description,
        tone: tier.tone,
        seats: tier.seats,
        fromCents: tier.fromCents,
        bookable: BOOKABLE_TIER_IDS.includes(id),
        example: {
          fareCents: example.fareCents,
          feeCents: example.feeCents,
          driverCents: example.driverCents,
          incumbentDriverCents: example.incumbentDriverCents,
        },
      };
    }),
  });
});
