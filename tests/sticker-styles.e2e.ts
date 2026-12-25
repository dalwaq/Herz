import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("the sticker style picker offers every style, ending with As is", async ({ app, screen }) => {
  await app.open("/upload/sticker");
  const picker = screen.getByRole("group", { name: "Pick a style:" });

  await expect(picker.getByRole("button")).toHaveText([
    "DQ",
    "Poetic Beast",
    "Boom Boom",
    "Snip",
    "Two Ink Tuesday",
    "Miss Compass",
    "Khait",
    "Crayon Breakfast",
    "No style As is",
  ]);
});

test("the new sticker styles show their Arabic names in Arabic", async ({ app, screen }) => {
  // Switched on the Create page first: on the sticker page the sign-up prompt covers the switch.
  await app.open("/upload");
  await screen.getByRole("button", { name: "ع" }).click();
  await app.open("/upload/sticker");
  await expect(screen.getByRole("button", { name: "بوم بوم" })).toBeVisible();
  await expect(screen.getByRole("button", { name: "الآنسة فرجار" })).toBeVisible();
  // DQ and Poetic Beast have no Arabic names, so they keep their English ones.
  await expect(screen.getByRole("button", { name: "Poetic Beast" })).toBeVisible();
});
