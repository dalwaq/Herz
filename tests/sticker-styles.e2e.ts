import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("the sticker style picker offers Boom Boom, before As is", async ({ app, screen }) => {
  await app.open("/upload/sticker");
  const picker = screen.getByRole("group", { name: "Pick a style:" });
  const names = picker.getByRole("button");

  await expect(names).toHaveText(["DQ", "Poetic Beast", "Boom Boom", "No style As is"]);
});
