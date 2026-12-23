/**
 * Feature Flag & Extensibility Configuration
 * ------------------------------------------
 * Single-outlet bakery core is enabled by default.
 * Toggle or extend these flags as the bakery grows (e.g. loyalty, delivery, multi-outlet).
 */
export interface BakeryFeatureFlags {
  /** Core storefront & product catalog */
  enableProductCatalog: boolean;
  /** Pickup cart & order placement */
  enablePickupOrdering: boolean;
  /** Daily oven batch schedule display */
  enableBakeSchedule: boolean;
  /** Custom cake & catering inquiry form */
  enableCustomCakeInquiries: boolean;
  /** Outlet manager dashboard (/admin) for inventory & orders */
  enableOutletManager: boolean;
  /** Future upgrade hooks */
  enableDeliveryZones: boolean;
  enableLoyaltyPoints: boolean;
  enableMultiOutlet: boolean;
}

export const BAKERY_FEATURES: BakeryFeatureFlags = {
  enableProductCatalog: true,
  enablePickupOrdering: true,
  enableBakeSchedule: true,
  enableCustomCakeInquiries: true,
  enableOutletManager: true,
  enableDeliveryZones: false,
  enableLoyaltyPoints: false,
  enableMultiOutlet: false,
};
