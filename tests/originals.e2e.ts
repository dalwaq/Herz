import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("browse originals, filter by artist and price a framed print", async ({ app, screen }) => {
  await app.open("/feed");
  await screen.getByRole("link", { name: "Originals" }).click();
  await expect(screen.getByRole("heading", { name: "Originals" })).toBeVisible();

  // Filtering by artist shows only that artist's prints.
  await screen.getByRole("button", { name: "Artist Two" }).click();
  await expect(screen.getByText("Palm study")).toBeVisible();
  await expect(screen.getByText("Dunes at dusk")).toHaveCount(0);

  // A2 is 30.000 KD for this print; a walnut frame at A2 adds 18.000 KD.
  await screen.getByText("Palm study").click();
  await expect(screen.getByRole("heading", { name: "Palm study" })).toBeVisible();
  await screen.getByRole("button", { name: /^A2/ }).click();
  await expect(screen.getByTestId("original-total")).toHaveText(/30\.000/);
  await screen.getByRole("button", { name: "Walnut" }).click();
  await expect(screen.getByTestId("original-total")).toHaveText(/48\.000/);
  await screen.getByRole("button", { name: "More" }).click();
  await expect(screen.getByTestId("original-total")).toHaveText(/96\.000/);
});
