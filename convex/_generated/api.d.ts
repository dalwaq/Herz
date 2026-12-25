/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as auth from "../auth.js";
import type * as authLinks from "../authLinks.js";
import type * as base64 from "../base64.js";
import type * as catalog from "../catalog.js";
import type * as designStyles from "../designStyles.js";
import type * as devAccounts from "../devAccounts.js";
import type * as guest from "../guest.js";
import type * as imagineArt from "../imagineArt.js";
import type * as imagineRestyle from "../imagineRestyle.js";
import type * as moderation from "../moderation.js";
import type * as orders from "../orders.js";
import type * as originals from "../originals.js";
import type * as printOrders from "../printOrders.js";
import type * as seed from "../seed.js";
import type * as site from "../site.js";
import type * as stickers from "../stickers.js";
import type * as styleRefs from "../styleRefs.js";
import type * as styles from "../styles.js";
import type * as users from "../users.js";
import type * as visits from "../visits.js";
import type * as wallet from "../wallet.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  auth: typeof auth;
  authLinks: typeof authLinks;
  base64: typeof base64;
  catalog: typeof catalog;
  designStyles: typeof designStyles;
  devAccounts: typeof devAccounts;
  guest: typeof guest;
  imagineArt: typeof imagineArt;
  imagineRestyle: typeof imagineRestyle;
  moderation: typeof moderation;
  orders: typeof orders;
  originals: typeof originals;
  printOrders: typeof printOrders;
  seed: typeof seed;
  site: typeof site;
  stickers: typeof stickers;
  styleRefs: typeof styleRefs;
  styles: typeof styles;
  users: typeof users;
  visits: typeof visits;
  wallet: typeof wallet;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authGoogle: import("@convex-dev/auth/components/google/_generated/component.js").ComponentApi<"authGoogle">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
