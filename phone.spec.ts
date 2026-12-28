import { test, expect } from "@playwright/test";
test("phone match and restart", async ({ page }) => {
  // Start on the human turn so an opening CPU Spy cannot affect the placement count.
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 17;
        return a;
      },
    });
  });
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  const card = page
    .locator(".card")
    .filter({ hasNotText: /Special|Thaler|Trebuchet/ })
    .first();
  await expect(card).toBeEnabled();
  await expect(page.locator(".lane")).toHaveCount(6);
  await card.tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".card")).toHaveCount(10);
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await expect(page.locator(".aurora .tile")).toHaveCount(0);
  await card.tap();
  await page
    .getByRole("button", { name: /Play to/ })
    .first()
    .tap();
  await expect(page.locator(".aurora .tile")).toHaveCount(1);
  for (let i = 0; i < 3; i++) {
    await page.locator("aside button:enabled,h2").first().waitFor();
    if (await page.locator("h2").count()) break;
    await page.getByText("Pass", { exact: true }).first().tap();
  }
  await expect(page.locator("h2")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByText("Restart").tap();
  await expect(page.locator(".card")).toHaveCount(10);
  await expect(page.getByText("Opening hand")).toBeVisible();
});
test("timeout", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  await expect(page.locator(".card").first()).toBeEnabled();
  await expect(page.getByText("Your turn", { exact: true })).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page.locator(".aurora .player")).toContainText("Passed");
});

test("countdown stays outside turn announcements", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.locator("[aria-live] time")).toHaveCount(0);
});

test("inspect select undo restart and confirm two", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  const buttons = page.locator("[aria-pressed]");
  await expect(buttons).toHaveCount(10);
  await buttons.first().tap();
  await page.getByText("Restart").tap();
  await expect(page.locator("[aria-pressed=true]")).toHaveCount(0);
  await page.locator(".card").first().tap();
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await buttons.first().tap();
  await buttons.nth(1).tap();
  await expect(buttons.nth(2)).toBeDisabled();
  await buttons.first().tap();
  await expect(page.getByRole("status")).toContainText("1 replacement");
  await buttons.nth(2).tap();
  await expect(page.getByRole("timer")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByText("Confirm").tap();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.locator(".lane")).toHaveCount(6);
  await expect(page.locator(".card")).toHaveCount(10);
});

test("Fixed placement and effective bond strength", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 11;
        return a;
      },
    });
  });
  await page.goto("/");
  await page.getByLabel(/difficulty/i).selectOption("Easy");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  await page.locator(".card").filter({ hasText: "Dethmold" }).first().tap();
  await expect(page.getByRole("button", { name: /Play to/ })).toHaveCount(1);
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  for (let i = 0; i < 2; i++) {
    await page.locator(".card").filter({ hasText: "Catapult" }).first().tap();
    await page.getByText("Play to Siege").tap();
  }
  const siege = page.locator(".aurora .lane").last();
  await expect(siege.locator("label")).toContainText("32");
  await siege.locator(".tile").first().tap();
  await expect(page.getByRole("dialog")).toContainText("Effective strength 16");
});

test("cancel Horn while time runs and target a friendly row", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() =>
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 275;
        return a;
      },
    }),
  );
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  const horn = page.locator(".card").filter({ hasText: "Horn" });
  await horn.tap();
  await expect(page.getByRole("button", { name: /Double/ })).toHaveCount(3);
  await page.clock.fastForward(3000);
  await expect(page.getByRole("timer")).not.toHaveText("60s");
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await expect(page.locator(".card")).toHaveCount(10);
  await horn.tap();
  await page.getByText("Double Close Combat").tap();
  await expect(page.locator(".aurora .lane").first()).toContainText("Horn");
  await expect(page.locator(".card")).toHaveCount(9);
});

test("Spy draw, Siege and Medic selection on a phone", async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 17;
        return a;
      },
    });
  });
  await page.goto("/");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  const inspect = async (name: string) => {
    await expect(page.locator("aside button")).toBeEnabled();
    await page.locator(".card").filter({ hasText: name }).first().tap();
  };
  await inspect("Thaler");
  await page.getByText("Play to Siege").tap();
  await expect(page.locator(".notices")).toContainText("Drew 2");
  await expect(page.locator(".card")).toHaveCount(11);
  await inspect("Trebuchet");
  await page.getByText("Play to Siege").tap();
  await expect(page.locator(".aurora .lane").last()).toContainText("Trebuchet");
  await page.locator("aside button").tap();
  await inspect("Dun Banner Medic");
  const option = page.getByRole("button", { name: /Revive Trebuchet/ }).first();
  await expect(option).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await inspect("Dun Banner Medic");
  await page.clock.fastForward(61000);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".notices")).toContainText("timed out");
});

for (const timeout of [false, true])
  test(
    timeout
      ? "leader expires during targeting"
      : "select, cancel and activate leader",
    async ({ page }) => {
      await page.clock.install();
      await page.addInitScript(() => {
        Object.defineProperty(crypto, "getRandomValues", {
          value: (a: Uint32Array) => {
            a[0] = 17;
            return a;
          },
        });
      });
      await page.goto("/");
      await page.getByLabel("Your leader").selectOption("");
      await expect(page.getByText("Deal cards")).toBeDisabled();
      await page.getByLabel("Your leader").selectOption("solenne");
      await page.getByText("Deal cards").tap();
      await page.getByText("Confirm").tap();
      const leader = page.getByRole("button", { name: /Foltest/ });
      await expect(leader).toBeDisabled();
      await page
        .locator(".card")
        .filter({ hasText: "Trebuchet" })
        .first()
        .tap();
      await page.getByText("Play to Siege").tap();
      await leader.tap();
      await page.getByText("Cancel").tap();
      await expect(leader).toBeEnabled();
      await leader.tap();
      if (timeout) {
        await page.clock.fastForward(61000);
        await expect(page.locator(".notices")).toContainText("timed out");
      } else {
        await page.getByText("Double Siege").tap();
        await expect(leader).toContainText("Used");
        await expect(page.locator(".aurora .lane").last()).toContainText(
          "Horn",
        );
      }
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(leader).toBeDisabled();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(375);
    },
  );

test("deck builder on portrait", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Deck builder", exact: true }).tap();
  await page.getByLabel("Search").fill("Yarp");
  await page.getByLabel("Faction").selectOption("Northern Realms");
  await page.getByLabel("Rarity").selectOption("common");
  await page
    .getByRole("combobox", { name: "Row", exact: true })
    .selectOption({ label: "Close Combat" });
  await page.getByLabel("Ability").selectOption("Standard");
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator(".entry").tap();
  await expect(page.getByRole("dialog")).toContainText("Limit 1");
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  const remove = page.getByLabel("Remove Yarpen Zigrin");
  await expect(page.getByLabel("Add Yarpen Zigrin")).toBeDisabled();
  await remove.tap();
  await page.getByLabel("Search").fill("Redanian Foot Soldier");
  for (let i = 0; i < 2; i++)
    await page.getByLabel("Remove Redanian Foot Soldier").tap();
  await expect(page.getByText(/22 minimum/)).toBeVisible();
  await expect(page.getByText("Save deck")).toBeDisabled();
  await page.getByLabel("Search").fill("Yarp");
  await page.getByLabel("Add Yarpen Zigrin").tap();
  await page.getByLabel("Deck name").fill("Dawn");
  await page.getByText("Save deck").tap();
  await expect(page.getByRole("status")).toContainText("Saved Dawn");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.reload();
  await page.getByRole("button", { name: "Deck builder", exact: true }).tap();
  await page.getByLabel("Load deck").selectOption("5");
  await expect(page.getByText(/22 units/)).toBeVisible();
  await page.getByLabel("Deck name").fill("North");
  await page.getByText("Save changes").tap();
  await page.getByText("Match setup").tap();
  await page.getByLabel("CPU deck").selectOption("5");
  await expect(page.getByLabel("CPU leader")).toHaveValue("solenne");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  await expect(page.locator(".player").first()).toContainText(
    "Northern Realms",
  );
  await expect(page.locator(".player").first()).toContainText("Deck 19");
  await page.getByText("Setup", { exact: true }).tap();
  await page.getByRole("button", { name: "Deck builder", exact: true }).tap();
  await page.getByLabel("Load deck").selectOption("5");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Delete").tap();
  await page.reload();
  await expect(page.getByLabel("Your deck").locator("option")).toHaveCount(5);
});
test("damaged saved library leaves starters playable", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("game-gwent.decks", "{"));
  await page.goto("/");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Your deck").selectOption("1");
  await page.getByLabel("CPU deck").selectOption("0");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  await expect(page.locator(".player").last()).toContainText("Monsters");
  await expect(page.locator(".command button")).toContainText("Eredin");
});

test("difficulty defaults to Normal and preserves selected decks", async ({
  page,
}) => {
  await page.goto("/");
  const selector = page.getByLabel("CPU difficulty");
  await expect(selector).toHaveValue("Normal");
  await page.getByLabel("CPU deck").selectOption("0");
  await selector.selectOption("Easy");
  await selector.selectOption("Hard");
  await page.getByText("Deal cards").tap();
  await expect(
    page.getByText(/Northern Realms .* Foltest.*Hard/),
  ).toBeVisible();
  await page.getByText("Confirm").tap();
  await expect(page.locator(".lane")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});

test("Eredin offers deck weather, allows cancellation and spends one card", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 17;
        return a;
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("Your deck").selectOption("1");
  await page.getByText("Deal cards").tap();
  await page.getByText("Confirm").tap();
  const leader = page.getByRole("button", { name: /Eredin/ });
  await leader.tap();
  await page.getByText("Cancel").tap();
  await leader.tap();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: /Play (Biting Frost|Torrential Rain|Impenetrable Fog|Clear Weather)/,
    })
    .first()
    .tap();
  await expect(leader).toContainText("Used");
});

for (const width of [375, 768, 1440]) {
  test("local artwork and six-row layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 960 });
    const urls = new Set<string>();
    page.on("request", (r) => {
      if (r.resourceType() === "image" && r.url().includes("/cards/"))
        urls.add(r.url());
    });
    await page.addInitScript(() =>
      Object.defineProperty(crypto, "getRandomValues", {
        value: (a: Uint32Array) => {
          a[0] = 17;
          return a;
        },
      }),
    );
    await page.goto("/");
    const loaded = async (selector: string) => {
      const art = page.locator(selector + " .artwork").first();
      await expect(art).toBeVisible();
      const id = await art.getAttribute("data-reference");
      await expect(art.locator("img")).toHaveAttribute(
        "src",
        "/cards/" + id + ".webp",
      );
      await expect
        .poll(() =>
          art
            .locator("img")
            .evaluate((img: HTMLImageElement) => img.naturalWidth),
        )
        .toBeGreaterThan(0);
    };
    await loaded(".workshop section");
    expect(urls.size).toBeLessThanOrEqual(2);
    await page
      .getByRole("button", { name: "Deck builder", exact: true })
      .click();
    await loaded(".entry");
    await page.locator(".entry").first().click();
    await loaded("dialog");
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByText("Match setup", { exact: true }).first().click();
    await page.getByText("Deal cards").click();
    await loaded(".deal");
    await page.getByText("Confirm").click();
    await loaded("footer");
    const card = page.locator(".card").filter({ hasText: "Trebuchet" }).first();
    await card.click();
    await loaded("dialog");
    await page.getByText("Play to Siege").click();
    await loaded(".aurora .tile");
    await expect(page.locator(".lane")).toHaveCount(6);
    for (const lane of await page.locator(".lane").all())
      await expect(lane).toBeInViewport({ ratio: 0.99 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.locator(".aurora .tile").first().click();
    await loaded("dialog");
  });
}
test("failed artwork keeps its layout and recovers on faction switch", async ({
  page,
}) => {
  await page.route("**/cards/nr_*.webp", (r) =>
    r.fulfill({ status: 404, body: "missing" }),
  );
  await page.goto("/");
  const frame = page.locator(".workshop section .artwork").first();
  await expect(frame.locator("img")).toHaveCount(0);
  await expect(frame.locator("i")).toBeVisible();
  const before = await frame.boundingBox();
  await page.getByLabel("Your deck").selectOption("1");
  await expect
    .poll(() =>
      frame
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  expect((await frame.boundingBox())?.height).toBe(before?.height);
  await page.getByRole("button", { name: "Deck builder", exact: true }).click();
  await page.locator(".entry").first().click();
  await expect(page.locator("dialog .artwork i")).toBeVisible();
  await expect(page.locator("dialog .artwork img")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toContainText("Yarpen Zigrin");
});

test("read-only collection filters playable cards and preserves setup", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("CPU deck").selectOption("0");
  await page.getByRole("button", { name: "Browse catalogue" }).click();
  const count = page.getByRole("status");
  await expect(count).toHaveText("185 of 185 entries");
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Collectible");
  await expect(count).toHaveText("181 of 185 entries");
  await page
    .getByRole("combobox", { name: "Faction", exact: true })
    .selectOption("Skellige");
  await page.getByLabel("Search catalogue").fill("sk_ermion");
  await expect(count).toHaveText("1 of 185 entries");
  await page.locator(".record summary").click();
  await expect(page.locator(".record")).toContainText("Playable");
  await expect(page.getByRole("button", { name: /Add / })).toHaveCount(0);
  await page.getByText("Reset filters").click();
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Token");
  await expect(page.locator(".record")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("button", { name: "Match setup" }).click();
  await expect(page.getByLabel("CPU deck")).toHaveValue("0");
});

test("five starter pairs, opening choice and passive leader on portrait", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByLabel("Your deck").locator("option")).toHaveCount(5);
  await page.getByLabel("Your deck").selectOption("3");
  await page.getByLabel("CPU deck").selectOption("4");
  await expect(page.getByText(/Always active/)).toBeVisible();
  await page.getByText("Deal cards").tap();
  await page.getByLabel("Opening player").selectOption("0");
  await page.getByText("Confirm").tap();
  await expect(page.getByText("Your turn", { exact: true })).toBeVisible();
  await expect(page.getByText(/chose you to start/)).toBeVisible();
  await expect(page.locator(".lane")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});

test("select independent mirror leaders, inspect and cancel a tutor", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 17;
        return a;
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("Your deck").selectOption("1");
  await page
    .getByLabel("Your leader")
    .selectOption("mo_eredin_destroyer_of_worlds");
  await page
    .getByLabel("CPU leader")
    .selectOption("mo_eredin_bringer_of_death");
  await page.getByRole("button", { name: /Inspect .*Destroyer/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Discard two");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByText("Deal cards").click();
  await expect(page.locator(".leaders")).toContainText("Bringer of Death");
  await page.getByText("Confirm").click();
  const leader = page.getByRole("button", { name: /Eredin/ });
  await leader.click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("fieldset button").first().click();
  await dialog.getByText("Cancel").click();
  await leader.click();
  await expect(dialog.locator("[aria-pressed=true]")).toHaveCount(0);
  await dialog.locator("fieldset button").first().click();
  await dialog.locator("fieldset button").nth(1).click();
  await dialog
    .getByRole("button", { name: /^Draw / })
    .first()
    .click();
  await expect(leader).toContainText("Used");
});
test("all 22 leaders reach the opening screen in matching factions", async ({
  page,
}) => {
  await page.goto("/");
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    await page.getByLabel("Your deck").selectOption(String(i));
    const list = await page
      .getByLabel("Your leader")
      .locator("option")
      .evaluateAll((options) =>
        options.slice(1).map((o) => ({
          name: o.textContent!,
          id: (o as HTMLOptionElement).value,
        })),
      );
    for (const l of list) {
      await page.getByLabel("Your deck").selectOption(String(i));
      await page.getByLabel("CPU deck").selectOption(String(i));
      await page.getByLabel("Your leader").selectOption(l.id);
      await page.getByLabel("CPU leader").selectOption(l.id);
      await page.getByText("Deal cards").click();
      await expect(page.locator(".leaders b")).toHaveCount(2);
      for (const slot of [0, 1])
        await expect(page.locator(".leaders b").nth(slot)).toContainText(
          l.name,
        );
      seen.add(l.id);
      await page.getByRole("button", { name: "Setup", exact: true }).click();
    }
  }
  expect(seen.size).toBe(22);
});
for (const [width, height, human, cpu] of [
  [375, 812, 4, 1],
  [768, 1024, 2, 4],
  [1440, 900, 3, 0],
]) {
  test("complete match and restart on " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() =>
      Object.defineProperty(crypto, "getRandomValues", {
        value: (a: Uint32Array) => {
          a[0] = 17;
          return a;
        },
      }),
    );
    await page.goto("/");
    if (width === 375) {
      await page
        .getByRole("button", { name: "Deck builder", exact: true })
        .click();
      await page.getByLabel("Load deck").selectOption(String(human));
      for (const title of [
        "Young Berserker",
        "Ermion",
        "Mardroeme",
        "Skellige Storm",
      ]) {
        await page.getByLabel("Search").fill(title);
        await page.getByLabel("Add " + title, { exact: true }).click();
      }
      await page.getByLabel("Deck name").fill("Storm audit");
      await page.getByText("Save deck").click();
      await expect(page.getByRole("status")).toContainText("Saved Storm audit");
      await page.reload();
    }
    await page
      .getByLabel("Your deck")
      .selectOption(width === 375 ? "5" : String(human));
    await page.getByLabel("CPU deck").selectOption(String(cpu));
    await page.getByText("Deal cards").click();
    await page.getByText("Confirm").click();
    await expect(page.locator(".lane")).toHaveCount(6);
    const pass = page.getByRole("button", { name: "Pass", exact: true });
    const end = page.locator("aside h2");
    const ready = page.locator("aside button:enabled,aside h2");
    await expect(ready).toBeVisible({ timeout: 12000 });
    const card = page
      .locator("footer .card")
      .filter({ hasNotText: /Special/ })
      .first();
    await card.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Play to|Revive/ })
      .first()
      .click();
    for (let n = 0; n < 4; n++) {
      await expect(ready).toBeVisible({ timeout: 12000 });
      if (await end.count()) break;
      await pass.click();
    }
    await expect(end).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.getByText("Restart").click();
    await expect(page.getByText("Opening hand")).toBeVisible();
  });
}
test("timeout dismisses a leader picker without activation", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() =>
    Object.defineProperty(crypto, "getRandomValues", {
      value: (a: Uint32Array) => {
        a[0] = 17;
        return a;
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("Your deck").selectOption("1");
  await page.getByText("Deal cards").click();
  await page.getByText("Confirm").click();
  const leader = page.locator(".command button").first();
  await leader.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(leader).toContainText("Passed");
});
test("legacy Northern list is reviewed before saving with a recoverable backup", async ({
  page,
}) => {
  const ids =
    "mira mira mira sora sora sora nyra nyra nyra kiri kiri luma luma nami nami eira eira yuna yuna senna senna iona wren iris frost fog rain clear horn scorch decoy".split(
      " ",
    );
  const raw = JSON.stringify({
    version: 1,
    decks: [{ name: "Legacy North", ids }],
  });
  await page.goto("/");
  await page.evaluate(
    (data) => localStorage.setItem("game-gwent.decks", data),
    raw,
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(
    "Yarpen Zigrin -> Redanian Foot Soldier",
  );
  expect(
    await page.evaluate(() => localStorage.getItem("game-gwent.decks")),
  ).toBe(raw);
  await page.getByRole("button", { name: "Deck builder", exact: true }).click();
  await page.getByLabel("Load deck").selectOption("5");
  await expect(page.getByLabel("Add Yarpen Zigrin")).toBeDisabled();
  await page.getByText("Save changes").click();
  await expect(page.getByRole("status")).toContainText("Saved Legacy North");
  expect(
    await page.evaluate(() =>
      localStorage.getItem("game-gwent.decks.before-9.9"),
    ),
  ).toBe(raw);
  await page.reload();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByLabel("Your deck").selectOption("5");
  await page.getByText("Deal cards").click();
  await expect(page.getByText("Opening hand")).toBeVisible();
});
