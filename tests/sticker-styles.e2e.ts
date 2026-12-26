import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("the sticker style picker lists the free styles first, then As is, then DQ and Poetic Beast locked", async ({ app, screen }) => {
  await app.open("/upload/sticker");
  const picker = screen.getByRole("group", { name: "Pick a style:" });

  await expect(picker.getByRole("button")).toHaveText([
    /Boom Boom/,
    /Snip/,
    /Two Ink Tuesday/,
    /Miss Compass/,
    /Khait/,
    /Crayon Breakfast/,
    /As is/,
    /DQ/,
    /Poetic Beast/,
  ]);
  // The two locked styles say so, with their lollipop price.
  await expect(screen.getByRole("button", { name: "DQ: locked, unlock for 5 lollipops" })).toBeVisible();
  await expect(screen.getByRole("button", { name: "Poetic Beast: locked, unlock for 5 lollipops" })).toBeVisible();
});

test("the new sticker styles show their Arabic names in Arabic", async ({ app, screen }) => {
  // Switched on the Create page first: on the sticker page the sign-up prompt covers the switch.
  await app.open("/upload");
  await screen.getByRole("button", { name: "ع" }).click();
  await app.open("/upload/sticker");
  await expect(screen.getByRole("button", { name: "بوم بوم" })).toBeVisible();
  await expect(screen.getByRole("button", { name: "الآنسة فرجار" })).toBeVisible();
  // DQ and Poetic Beast have no Arabic names, so they keep their English ones (and are locked).
  await expect(screen.getByRole("button", { name: /^Poetic Beast: مقفل/ })).toBeVisible();
});
