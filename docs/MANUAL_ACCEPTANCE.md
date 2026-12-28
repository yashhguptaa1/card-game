# 9.9 manual acceptance

Record the preview commit, browser, device and viewport before testing. Use an ordinary browser profile for persistence. Each Vercel origin has separate local storage. Sign in with the account authorized for this preview if prompted. Do not clear real saved decks.

## Deck recipes

Open Deck builder, load a starter, add the listed cards using Search and the plus control, enter a new name and choose Save deck. Back in Match setup select the saved list. The opening draw is shuffled. Use up to two exchanges, then Restart if a required card is absent. Record any CPU play that alters a score. A passed CPU and clear weather make isolated checks easier.

- [ ] **Clans**. Skellige starter plus Berserker, three Young Berserkers, Ermion and three Mardroeme. Pick Crach to avoid King Bran's weather resistance. Confirm a fourth Young Berserker is blocked and a fourth special beyond the ten-special total cannot be saved.
- [ ] **Storm**. Monsters starter plus three Skellige Storm. Choose Eredin, King of the Wild Hunt. Leave two Storm copies in the deck. Confirm the leader presents one Storm choice, cancellation preserves the deck count, and activation consumes one copy.
- [ ] **Siege**. Northern Realms starter plus one Kaedweni Siege Expert and Yennefer of Vengerberg. Verify a second Thaler is blocked. Choose Foltest, The Siegemaster. Save, reload, and try the same deck for both seats with different leaders.
- [ ] **Bond**. Skellige starter plus Cerys and a third War Longship. Play Cerys with Shield Maidens split between hand and pile. Three Maidens give 36 plus Cerys's 10 before other effects. Playing a Maiden alone never summons Cerys.

## Play scenarios

- [ ] Clans. Play a Young Berserker then Ermion. Check 8 plus 8. Add another Young Berserker and check 16 plus 16 plus 8. On a fresh deal try Mardroeme before the first Young Berserker. It should transform on arrival under the current provisional rule.
- [ ] Clans. Transform the Close Combat Berserker with Mardroeme. Expect 14 and +1 for another ordinary unit. Check that the Horn special cannot occupy the same slot. Decoy the transformed card and inspect the returned base unit. In another round Scorch it when strongest, then use Birna Bran to revive it on a clear row. Expect the original strength. Record any disagreement with Wild Hunt footage.
- [ ] Storm. Put ordinary units on Ranged and Siege. Storm affects these rows on both sides. Close Combat and Heroes keep strength. Check Fog overlap, Clear Weather and round cleanup. Repeat against King Bran and check half base strength rounded up.
- [ ] Siege. Two Catapults score 32 without other effects. Add a Siege Expert, then Siegemaster. Check 34 then 68 including the Expert. A second Horn cannot stack. With Rain and those same bonuses expect 14 total. Try passing, timeout during targeting and cancelling a leader before confirming.
- [ ] Play Thaler to the opponent and count two draws if available. When the CPU plays an ordinary Spy onto your side, Decoy and replay it. Verify Medic can retrieve an eligible discarded unit and cannot retrieve a Hero.
- [ ] Try all factions against a different faction and a mirror. Check Northern draw after a continuing win, Nilfgaard ties, Scoia'tael opener, Monsters retention and Skellige revival at round three. Finish a match, inspect round scores, restart and check leader reset.
- [ ] For an existing version-one library on the same origin, inspect the substitution notice, review the list and save. Reload and confirm names and changes persist. Use an isolated profile to test invalid data. Never share the full storage backup in a bug report.

## Physical phone

- [ ] Open the preview directly in Safari on iOS or Chrome on Android, in portrait with normal text scaling. Record OS, screen size and browser version. Check six rows, hand scrolling, tap targets, address bar expansion and safe areas. Inspect an illustration and a fallback. Close without playing.
- [ ] Rotate during targeting, return to portrait, cancel, then leave a picker open for 60 seconds. Confirm one timeout pass and no stray activation. Finish a match. Reload and check custom decks. Repeat key flows on tablet and desktop.

## Bug report

Copy this line for each finding.

Commit | device and browser | decks and leaders | round and score | steps | expected | observed | frequency | screenshot or recording
