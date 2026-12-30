"use strict";

{

    const data = window.TRELLO_DATA;
    const model = window.DpsModel;
    const byId = (id) => document.getElementById(id);
    const listNames = Object.fromEntries(data.lists.map((list) => [list.id, list.name]));
    const cards = data.cards;
    const weaponCategories = {
        "Loadout - Large Firearms": "Large firearm",
        "Loadout - Pistols": "Pistol",
        "Loadout - Melee Weapons": "Melee"
    };
    const weapons = cards
        .filter((card) => weaponCategories[listNames[card.idList]])
        .map((card) => model.parseWeapon(card, weaponCategories[listNames[card.idList]]))
        .sort((first, second) => first.name.localeCompare(second.name));
    const classCards = cards.filter(
        (card) => listNames[card.idList] === "Loadout - Classes & Specializations"
    );
    const deckCards = cards.filter((card) => listNames[card.idList] === "Loadout - Skill Decks");

    const classEffects = {
        Assault: [{
                id: "combat-trained",
                label: "Combat-Trained: +0.15 headshot multiplier",
                kind: "Firearm",
                head: 0.15
            },
            {
                id: "swift",
                label: "Swift Resupply: +20% reload speed",
                kind: "Firearm",
                reload: 0.2,
                tier: "assault-2"
            },
            {
                id: "contract-killer",
                label: "Contract Killer: +15% reload speed",
                kind: "Firearm",
                reload: 0.15,
                tier: "assault-2"
            },
            {
                id: "heavy-carrier",
                label: "Heavy Carrier: +25% reload speed",
                kind: "Firearm",
                reload: 0.25,
                tier: "assault-2"
            },
            {
                id: "hair-trigger",
                label: "Hair Trigger: +15% damage, +10% fire rate, plus +10% per resupplied ally while active",
                kind: "Firearm",
                damage: 0.15,
                rate: 0.1,
                tier: "assault-3",
                inputs: [{
                    key: "allies",
                    label: "Allies resupplied (0–5)",
                    max: 5
                }]
            },
            {
                id: "mini-medpak",
                label: "INVIL Mini-MedPak: +35% damage",
                kind: "Firearm",
                damage: 0.35,
                tier: "assault-3"
            },
            {
                id: "merrier",
                label: "More the Merrier: +25% damage",
                kind: "Firearm",
                damage: 0.25,
                tier: "assault-3"
            },
            {
                id: "shred",
                label: "SHRED Ammo: +75% firearm damage and +25% exposure application while active",
                kind: "Firearm",
                damage: 0.75,
                exposure: 1.25,
                tier: "assault-4"
            },
            {
                id: "storm",
                label: "Bullets & Storm: +20% fire rate and instant reload while active",
                kind: "Firearm",
                rate: 0.2,
                tier: "assault-4"
            },
            {
                id: "assault-crit",
                label: "Assault tier 4 passive: +3% firearm crit chance",
                kind: "Firearm",
                crit: 0.03
            }
        ],
        Archangel: [{
                id: "adrenaline",
                label: "Adrenaline Shot: +50% damage while healed",
                damage: 0.5,
                tier: "archangel-3"
            },
            {
                id: "surge",
                label: "Command: Surge: +50% reload speed while healed",
                reload: 0.5,
                tier: "archangel-3"
            },
            {
                id: "essence",
                label: "Berserker Essence: enhance the selected tier 3 buff"
            }
        ],
        Avenger: [{
                id: "judge",
                label: "Judge, Jury, Justice: 1.5× melee damage while rampaging",
                kind: "Melee",
                multiplier: 1.5
            },
            {
                id: "guardian",
                label: "Guardian in Exile: +15% damage per unsheltered ally while rampaging",
                inputs: [{
                    key: "allies",
                    label: "Number of unsheltered allies",
                    max: 5
                }]
            }
        ],
        Specialist: [{
            id: "viewfinder",
            label: "Stun Viewfinder: 1.35× damage against flashed anomalies",
            multiplier: 1.35
        }],
        Technician: [],
        Visionary: [{
                id: "elucidation",
                label: "Elucidation: add 5 exposure stacks per second inside the flare radius",
                exposurePerSecond: 5
            },
            {
                id: "stigmatization",
                label: "Stigmatization: 1.2× damage inside flare radius",
                multiplier: 1.2
            },
            {
                id: "castigation",
                label: "Castigation: 1.5× damage after a direct flare hit",
                multiplier: 1.5
            }
        ]
    };
    const deckEffects = {
        Contractor: [{
                id: "vek",
                label: "VEK Elite Operative: +75% firearm damage, +0.25 headshot multiplier, +25% reload speed",
                kind: "Firearm",
                damage: 0.75,
                head: 0.25,
                reload: 0.25,
                tier: "contractor"
            },
            {
                id: "enforcer",
                label: "Enforcer Sergeant Major: damage within killstreak range and reload speed during a killstreak",
                tier: "contractor",
                inputs: [{
                    key: "kills",
                    label: "Killstreak eliminations (0–40)",
                    max: 40
                }]
            },
            {
                id: "vanguard-adept",
                label: "Vanguard Unit Adept: +100% melee damage and +40% crit chance",
                kind: "Melee",
                damage: 1,
                crit: 0.4,
                tier: "contractor"
            },
            {
                id: "engineer",
                label: "A.O.F Engineer Apprentice: +50% melee damage while dashing",
                kind: "Melee",
                damage: 0.5,
                tier: "contractor"
            },
            {
                id: "gunrunner",
                label: "BlackDown Gunrunner: reload speed based on credits",
                tier: "contractor",
                inputs: [{
                    key: "credits",
                    label: "Current credits",
                    max: 1000000
                }]
            },
            {
                id: "veteran",
                label: "M.E.R.C Veteran Agent: +40% damage, +15% crit chance and +20% reload speed",
                damage: 0.4,
                crit: 0.15,
                reload: 0.2,
                tier: "contractor"
            }
        ],
        Architect: [],
        Armourer: [],
        Frontliner: [{
                id: "adaptive",
                label: "Adaptive Arsenal: 1.35× after an elimination with another weapon type",
                multiplier: 1.35
            },
            {
                id: "hellion",
                label: "Hellion: +55% firearm damage within 30 studs",
                kind: "Firearm",
                damage: 0.55
            },
            {
                id: "savage",
                label: "Savage: +25% damage while below maximum health",
                damage: 0.25
            }
        ],
        Gunslinger: [{
                id: "desperado",
                label: "Desperado: +50% pistol exposure application; only headshots can crit",
                kind: "Pistol",
                exposure: 1.5
            },
            {
                id: "fistful",
                label: "Fistful of Dollars: +20% pistol damage with at least 500 credits",
                kind: "Pistol",
                damage: 0.2
            },
            {
                id: "big-iron",
                label: "Big Iron: pistols do not lose damage beyond drop-off range",
                kind: "Pistol"
            },
            {
                id: "high-noon",
                label: "High Noon: damage for empty weapon slots",
                inputs: [{
                        key: "large",
                        label: "Empty large firearm slots (0–2)",
                        max: 2
                    },
                    {
                        key: "pistol",
                        label: "Empty pistol slots (0–1)",
                        max: 1
                    }
                ]
            },
            {
                id: "west",
                label: "I Won The West: +50% pistol damage and magazine capacity",
                kind: "Pistol",
                damage: 0.5
            }
        ],
        Juggernaut: [{
            id: "vet",
            label: "V.E.T Suit: +15% damage to special anomalies",
            damage: 0.15
        }],
        Sharpshooter: [{
                id: "prey",
                label: "Prey Disposal: 1.5× firearm damage while active",
                kind: "Firearm",
                multiplier: 1.5
            },
            {
                id: "leg-meta",
                label: "Leg Meta: leg shots deal 1.35× damage without the usual penalty",
                kind: "Firearm"
            },
            {
                id: "deadshot",
                label: "Deadshot: +0.25 firearm headshot multiplier; ignores damage falloff",
                kind: "Firearm",
                head: 0.25
            },
            {
                id: "pinpoint",
                label: "Pinpoint Precision: guaranteed crit hit after 2 seconds without firing",
                kind: "Firearm",
                firstCrit: true
            },
            {
                id: "reload-drills",
                label: "Reload Drills: +25% reload speed and two rounds per loading action",
                reload: 0.25
            }
        ],
        Utilitarian: [{
                id: "implants",
                label: "ARM Implants: +40% melee damage while using fists",
                kind: "Melee",
                weapon: "Fists",
                damage: 0.4
            },
            {
                id: "headhunter",
                label: "BL-'Headhunter' Gear: +55% damage in range and maximum firearm range damage",
                damage: 0.55
            }
        ],
        Vanguard: [{
                id: "barbarian",
                label: "Barbarian: +20% melee damage",
                kind: "Melee",
                damage: 0.2
            },
            {
                id: "singular",
                label: "Singular Strike: +1.75 to heavy attack multiplier",
                kind: "Melee",
                heavy: 1.75
            },
            {
                id: "weakness",
                label: "Weakness Analyzed: +0.25 melee headshot multiplier and double crit chance from exposure on headshots",
                kind: "Melee",
                head: 0.25,
                doubleHeadExposure: true
            },
            {
                id: "flashing",
                label: "Flashing Blade: 2× melee damage while dashing",
                kind: "Melee",
                multiplier: 2
            },
            {
                id: "boundary",
                label: "Boundary of Death: melee damage based on current health",
                kind: "Melee",
                inputs: [{
                    key: "health",
                    label: "Current health percentage",
                    min: 0,
                    max: 100,
                    defaultValue: 100
                }]
            }
        ],
        Wildcard: [{
                id: "ace-high",
                label: "Ace High: +25% exposure application",
                exposure: 1.25
            },
            {
                id: "all-in",
                label: "All In: damage based on current credits or cashed-in amount",
                inputs: [{
                    key: "credits",
                    label: "Credits available",
                    max: 1000000
                }]
            },
            {
                id: "four-kind",
                label: "Four of a Kind: critical hits deal 4× instead of 3× damage"
            },
            {
                id: "diamonds",
                label: "Four of a Kind: active Diamonds bonus (1.44× damage)",
                multiplier: 1.44
            },
            {
                id: "clubs",
                label: "Four of a Kind: active Clubs bonus (+44% crit chance)",
                crit: 0.44
            },
            {
                id: "jackpot",
                label: "Four of a Kind: additional active Jackpot bonuses (1.44× damage and +44% crit chance)",
                multiplier: 1.44,
                crit: 0.44
            },
            {
                id: "full-house",
                label: "Full House: +40% firearm damage",
                kind: "Firearm",
                damage: 0.4
            },
            {
                id: "royal",
                label: "Royal Flush: +35% damage, +8% crit chance and +40% reload speed",
                damage: 0.35,
                crit: 0.08,
                reload: 0.4
            }
        ]
    };

    let selectedWeapon = "";
    let selectedEffects = {};
    const parameterValues = {};
    const format = (number) =>
        Number.isFinite(number) ?
        number.toLocaleString(undefined, {
            maximumFractionDigits: 2
        }) :
        "—";

    function initializeDescriptions() {
        const copy = window.CALCULATOR_TEXT;
        const copyElements = Array.from(document.querySelectorAll("[data-copy]"));
        const missingCopy = !copy ?
            ["descriptions.js"] :
            copyElements.map((element) => element.dataset.copy).filter((key) => typeof copy[key] !== "string");

        if (missingCopy.length) {
            const error = document.createElement("p");
            error.setAttribute("role", "alert");
            error.textContent =
                "Cannot load interface descriptions. Check descriptions.js: " + missingCopy.join(", ");
            document.body.prepend(error);

            return false;
        }

        copyElements.forEach((element) => {
            element.textContent = copy[element.dataset.copy];
        });

        document.title = copy.title;
        byId("snapshot-date").dateTime = data.snapshotDate;
        byId("snapshot-date").textContent = data.snapshotDate;

        return true;
    }

    function addText(parent, tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text;

        if (className) {
            element.className = className;
        }

        parent.append(element);

        return element;
    }

    function sourceLink(parent, card) {
        const link = addText(parent, "a", "Read the " + card.name + " Trello card");
        link.href = card.url;
    }

    function hideEffectParameters(effectId) {
        const parameters = byId("parameters-" + effectId);

        if (parameters) {
            parameters.hidden = true;
        }
    }

    function changeEffect(effect, input) {
        if (effect.tier) {
            document.querySelectorAll('input[name="' + effect.tier + '"]').forEach((item) => {
                if (item.value !== effect.id) {
                    delete selectedEffects[item.value];
                    hideEffectParameters(item.value);
                }
            });
        }

        if (input.checked) {
            selectedEffects[effect.id] = effect;
        } else {
            delete selectedEffects[effect.id];
        }

        const parameters = byId("parameters-" + effect.id);

        if (parameters) {
            parameters.hidden = !input.checked;
        }

        updateResults();
    }

    function addEffectParameter(parent, effect, parameter) {
        const key = effect.id + "-" + parameter.key;

        if (!(key in parameterValues)) {
            parameterValues[key] = String(parameter.defaultValue ?? 0);
        }

        const label = document.createElement("label");
        label.htmlFor = key;
        label.textContent = parameter.label;
        const field = document.createElement("input");
        field.id = key;
        field.type = "number";
        field.min = String(parameter.min ?? 0);
        field.max = String(parameter.max);
        field.step = "1";
        field.value = parameterValues[key];
        field.addEventListener("input", () => {
            parameterValues[key] = field.value;
            updateResults();
        });

        parent.append(label, field);
    }

    function addGunrunnerAugments(parent) {
        const label = document.createElement("label");
        label.htmlFor = "gunrunner-augment";
        label.textContent = "Purchased Gunrunner augments";
        const select = document.createElement("select");
        select.id = "gunrunner-augment";
        [
            ["none", "None"],
            ["damage", "Damage: +40%"],
            ["critical", "Crit chance: +10%"],
            ["both", "Damage +40% and crit chance +10%"]
        ].forEach(([value, text]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = text;
            select.append(option);
        });

        select.addEventListener("change", updateResults);
        parent.append(label, select);
    }

    function addEffectParameters(parent, effect, input) {
        if (!effect.inputs) {
            return;
        }

        const parameters = document.createElement("div");
        parameters.id = "parameters-" + effect.id;
        parameters.hidden = !input.checked;
        effect.inputs.forEach((parameter) => addEffectParameter(parameters, effect, parameter));

        if (effect.id === "gunrunner") {
            addGunrunnerAugments(parameters);
        }

        parent.append(parameters);
    }

    function addEffect(parent, effect) {
        const label = document.createElement("label");
        label.className = "buff";
        const input = document.createElement("input");
        input.type = effect.tier ? "radio" : "checkbox";

        if (effect.tier) {
            input.name = effect.tier;
        }

        input.value = effect.id;
        input.checked = Boolean(selectedEffects[effect.id]);
        input.addEventListener("change", () => changeEffect(effect, input));
        label.append(input, document.createTextNode(effect.label));
        parent.append(label);
        addEffectParameters(parent, effect, input);
    }

    function createEffectTier(parent, effects, tier) {
        const groupNames = {
            "assault-2": "Assault tier 2",
            "assault-3": "Assault tier 3",
            "assault-4": "Assault tier 4",
            "archangel-3": "Archangel tier 3",
            contractor: "Contractor operative"
        };
        const group = document.createElement("fieldset");
        addText(group, "legend", groupNames[tier]);
        parent.append(group);
        const label = document.createElement("label");
        label.className = "buff";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = tier;
        input.checked = !effects.some((item) => item.tier === tier && selectedEffects[item.id]);
        input.addEventListener("change", () => {
            effects.filter((item) => item.tier === tier).forEach((item) => {
                delete selectedEffects[item.id];
                hideEffectParameters(item.id);
            });

            updateResults();
        });

        label.append(input, document.createTextNode("No selection in this group"));
        group.append(label);

        return group;
    }

    function addEffectGroup(parent, effects) {
        const groups = new Map();
        effects.forEach((effect) => {
            let destination = parent;

            if (effect.tier && !groups.has(effect.tier)) {
                groups.set(effect.tier, createEffectTier(parent, effects, effect.tier));
            }

            if (effect.tier) {
                destination = groups.get(effect.tier);
            }

            addEffect(destination, effect);
        });
    }

    function renderClasses() {
        const container = byId("class-buffs");
        classCards.forEach((card) => {
            const details = document.createElement("details");
            addText(details, "summary", card.name);
            const effects = classEffects[card.name] || [];

            if (effects.length) {
                addEffectGroup(details, effects);
            } else {
                addText(details, "p", "No direct weapon effects exist in this class.", "hint");
            }

            sourceLink(details, card);
            container.append(details);
        });
    }

    function renderDecks() {
        const container = byId("deck-buffs");
        deckCards.forEach((card) => {
            const details = document.createElement("details");
            addText(details, "summary", card.name);
            const effects = deckEffects[card.name] || [];

            if (effects.length) {
                addEffectGroup(details, effects);
            } else {
                addText(details, "p", "No direct weapon effects exist in this deck.", "hint");
            }

            sourceLink(details, card);
            container.append(details);
        });
    }

    function renderWeapons() {
        const search = byId("search").value.trim().toLocaleLowerCase();
        const matches = weapons.filter((weapon) => weapon.name.toLocaleLowerCase().includes(search));
        const select = byId("weapon");
        select.replaceChildren();
        matches.forEach((weapon) => {
            const option = document.createElement("option");
            option.value = weapon.name;
            option.textContent = weapon.name + " — " + weapon.category;
            select.append(option);
        });

        if (!matches.some((weapon) => weapon.name === selectedWeapon)) {
            selectedWeapon = matches[0]?.name || "";
        }

        select.value = selectedWeapon;
        byId("search-count").textContent =
            matches.length + (matches.length === 1 ? " weapon found" : " weapons found");
        renderWeaponInfo();
    }

    function renderWeaponModes(weapon) {
        const modeSelect = byId("weapon-mode");
        modeSelect.replaceChildren();
        weapon.modes.forEach((mode, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = mode.label;
            modeSelect.append(option);
        });

        byId("mode-row").hidden = weapon.modes.length <= 1;
        byId("health-row").hidden = !weapon.modes.some((mode) => mode.damage.healthPercent !== null);
        byId("melee-row").hidden = weapon.category !== "Melee";
        byId("heavy-rate-row").hidden = byId("attack").value !== "heavy";
    }

    function renderWeaponStats(info, weapon) {
        const list = document.createElement("dl");
        list.className = "stats";
        const stats = [
            ["Damage", weapon.damageText],
            ["Drop-off range", weapon.category === "Melee" ? "Not applicable" : weapon.distanceText],
            ["Drop-off damage", weapon.category === "Melee" ? "Not applicable" : weapon.dropText],
            ["Exposure", weapon.exposureText],
            [weapon.category === "Melee" ? "Swing rate" : "Fire rate", weapon.rateText],
            ["Magazine", weapon.category === "Melee" ? "Not applicable" : weapon.magazineText],
            ["Reload", weapon.category === "Melee" ? "Not applicable" : weapon.reloadText]
        ];

        if (weapon.headBonus) {
            stats.splice(1, 0, ["Bonus headshot multiplier", "+" + format(weapon.headBonus)]);
        }

        stats.forEach(([name, value]) => {
            const cell = document.createElement("div");
            addText(cell, "dt", name);
            addText(cell, "dd", value);
            list.append(cell);
        });

        info.append(list);
        sourceLink(info, weapon);
    }

    function renderWeaponInfo() {
        const weapon = weapons.find((item) => item.name === selectedWeapon);
        const info = byId("weapon-info");
        info.replaceChildren();

        if (!weapon) {
            byId("mode-row").hidden = true;
            byId("health-row").hidden = true;
            byId("melee-row").hidden = true;
            updateResults();

            return;
        }

        renderWeaponModes(weapon);
        renderWeaponStats(info, weapon);
        updateResults();
    }

    function appendGunrunnerAugments(effects) {
        if (!selectedEffects.gunrunner) {
            return;
        }

        const augment = byId("gunrunner-augment").value;

        if (augment === "damage" || augment === "both") {
            effects.push({
                id: "gunrunner-damage",
                label: "Gunrunner purchased damage upgrade: +40% damage",
                damage: 0.4
            });
        }

        if (augment === "critical" || augment === "both") {
            effects.push({
                id: "gunrunner-crit",
                label: "Gunrunner purchased crit upgrade: +10% crit chance",
                crit: 0.1
            });
        }
    }

    function readEffectParameters(effect) {
        for (const parameter of effect.inputs || []) {
            const raw = parameterValues[effect.id + "-" + parameter.key];
            const value = Number(raw);

            if (
                raw === "" ||
                !Number.isInteger(value) ||
                value < (parameter.min ?? 0) ||
                value > parameter.max
            ) {
                return "Enter a valid value for " + parameter.label + ".";
            }

            effect[parameter.key] = value;
        }

        return "";
    }

    function applyCreditEffect(effect) {
        if (effect.id === "gunrunner") {
            effect.reload = 0;

            if (effect.credits >= 3000) {
                effect.reload = 0.4;
            } else if (effect.credits >= 2000) {
                effect.reload = 0.2;
            } else if (effect.credits >= 1000) {
                effect.reload = 0.1;
            }
        }

        if (effect.id === "all-in") {
            effect.multiplier = 1;

            if (effect.credits >= 1000) {
                effect.multiplier = 1.5;
            } else if (effect.credits >= 650) {
                effect.multiplier = 1.2;
            } else if (effect.credits >= 375) {
                effect.multiplier = 1.1;
            }
        }
    }

    function applyDynamicEffect(effect, weapon) {
        if (effect.id === "hair-trigger") {
            effect.rate += effect.allies * 0.1;
        }

        if (effect.id === "guardian") {
            effect.damage = effect.allies * 0.15;
        }

        if (effect.id === "enforcer") {
            effect.damage = 0.2 + effect.kills * 0.02;
            effect.reload = 0.2 + effect.kills * 0.01;
        }

        if (effect.id === "high-noon") {
            effect.kind = "Firearm";
            effect.damage =
                (effect.large * 0.2 + effect.pistol * 0.1) *
                (weapon && weapon.category === "Pistol" ? 2 : 1);
        }

        applyCreditEffect(effect);
    }

    function applyBoundaryEffect(boundary, hasRoyal) {
        if (!boundary) {
            return;
        }

        if (hasRoyal) {
            boundary.multiplier = boundary.health <= 50 ? 5 : 2.5;
        } else if (boundary.health <= 25) {
            boundary.multiplier = 5;
        } else if (boundary.health <= 50) {
            boundary.multiplier = 2.5;
        } else if (boundary.health <= 75) {
            boundary.multiplier = 1.25;
        } else {
            boundary.multiplier = 1;
        }
    }

    function applyEffectInteractions(effects) {
        const has = (id) => effects.some((effect) => effect.id === id);

        if (has("essence")) {
            const adrenaline = effects.find((effect) => effect.id === "adrenaline");
            const surge = effects.find((effect) => effect.id === "surge");

            if (adrenaline) {
                adrenaline.damage += 0.25;
                adrenaline.exposure = 1.5;
            } else if (surge) {
                surge.reload = 0.65;
            } else {
                return "Berserker Essence requires Adrenaline Shot or Command: Surge.";
            }
        }

        if ((has("diamonds") || has("clubs") || has("jackpot")) && !has("four-kind")) {
            return "Diamonds, Clubs and Jackpot require Four of a Kind.";
        }

        applyBoundaryEffect(effects.find((effect) => effect.id === "boundary"), has("royal"));

        return "";
    }

    function resolvedEffects(weapon) {
        const effects = Object.values(selectedEffects).map((effect) => ({
            ...effect
        }));
        appendGunrunnerAugments(effects);

        for (const effect of effects) {
            const error = readEffectParameters(effect);

            if (error) {
                return {
                    error
                };
            }

            applyDynamicEffect(effect, weapon);
        }

        const error = applyEffectInteractions(effects);

        if (error) {
            return {
                error
            };
        }

        return {
            effects
        };
    }

    const specialEffects = new Set([
        "essence", "storm", "big-iron", "desperado", "fan-hammer", "west",
        "leg-meta", "deadshot", "pinpoint", "reload-drills", "headhunter",
        "weakness", "four-kind"
    ]);
    const percent = (value) => (value >= 0 ? "+" : "") + format(value * 100) + "%";

    function reloadInactiveReason(weapon, result) {
        if (weapon.category === "Melee") {
            return "melee cannot reload for obvious reasons";
        }

        if (result.enabledEffects.some((effect) => effect.id === "storm")) {
            return "instant reload is selected";
        }

        if (result.sustainedDps === null) {
            return "reload is not used in calculation";
        }

        return "";
    }

    function locationInactiveReasons(settings, result) {
        if (result.percentDamage) {
            return {
                head: "percentage-health damage ignores headshot bonuses",
                heavy: "percentage-health damage ignores heavy attack bonuses"
            };
        }

        return {
            head: settings.hit !== "head" ? "not a headshot" : "",
            heavy: settings.attack !== "heavy" ? "not a heavy attack" : ""
        };
    }

    function damageBuffFields(weapon, result) {
        return [{
                key: "damage",
                name: "damage",
                display: percent,
                inactive: result.percentDamage ? "percentage-health damage ignores damage bonuses" : ""
            },
            {
                key: "rate",
                name: "attack rate",
                display: percent
            },
            {
                key: "reload",
                name: "reload speed",
                display: percent,
                inactive: reloadInactiveReason(weapon, result)
            }
        ];
    }

    function criticalBuffFields(settings, result) {
        const criticalInactive =
            result.critDisabled || settings.crit === "none" || settings.crit === "always";
        const exposureInactive = result.critDisabled || settings.crit !== "average";

        return [{
                key: "crit",
                name: "critical chance",
                display: (value) => (value >= 0 ? "+" : "") + format(value * 100) + " percentage points",
                inactive: criticalInactive ? "crit chance is not used in calculation" : ""
            },
            {
                key: "exposurePerSecond",
                name: "exposure per second",
                display: (value) => "+" + format(value),
                inactive: exposureInactive ? "not used in this critical-hit calculation" : ""
            }
        ];
    }

    function locationBuffFields(settings, result) {
        const inactive = locationInactiveReasons(settings, result);
        const display = (value) => "+" + format(value);

        return [{
                key: "head",
                name: "headshot multiplier",
                display,
                inactive: inactive.head
            },
            {
                key: "heavy",
                name: "heavy attack multiplier",
                display,
                inactive: inactive.heavy
            }
        ];
    }

    function createBuffFields(weapon, settings, result) {
        const critical = criticalBuffFields(settings, result);
        const location = locationBuffFields(settings, result);

        return [...damageBuffFields(weapon, result), critical[0], ...location, critical[1]];
    }

    function describeAdditive(effect, name, field, groups) {
        if (effect[field.key] === undefined) {
            return false;
        }

        const text = name + " — " + field.name + " " + field.display(effect[field.key]);

        if (field.inactive) {
            groups.notApplied.push(text + " (" + field.inactive + ").");
        } else {
            groups.additive.push(text);
        }

        return true;
    }

    function describeMultiplier(effect, name, key, label, result, groups) {
        if (effect[key] === undefined) {
            return false;
        }

        const text = name + " — " + label + " ×" + format(effect[key]);

        if (key === "multiplier" && result.percentDamage) {
            groups.notApplied.push(text + " (percentage-health damage ignores damage bonuses).");
        } else {
            groups.multiplicative.push(text);
        }

        return true;
    }

    function categorizeBuff(effect, fields, result, groups) {
        const lastColon = effect.label.lastIndexOf(": ");
        const name = lastColon < 0 ? effect.label : effect.label.slice(0, lastColon);
        let hasNumericEffect = false;
        fields.forEach((field) => {
            hasNumericEffect = describeAdditive(effect, name, field, groups) || hasNumericEffect;
        });

        [
            ["multiplier", "damage multiplier"],
            ["exposure", "exposure application"]
        ].forEach(([key, label]) => {
            hasNumericEffect = describeMultiplier(effect, name, key, label, result, groups) || hasNumericEffect;
        });

        if (!hasNumericEffect || specialEffects.has(effect.id)) {
            groups.other.push(effect.label);
        }
    }

    function renderBuffGroup(container, title, items, emptyText) {
        addText(container, "h3", title);

        if (!items.length) {
            addText(container, "p", emptyText);

            return;
        }

        const list = document.createElement("ul");
        items.forEach((item) => addText(list, "li", item));
        container.append(list);
    }

    function renderBuffError(container, selected) {
        addText(container, "p", "Buffs cannot be calculated until the current configuration is valid.");

        if (selected.length) {
            renderBuffGroup(container, "Selected but not calculated", selected.map((effect) => effect.label), "");
        }
    }

    function renderBuffTotals(container, groups, result) {
        const effects = result.enabledEffects;
        renderBuffGroup(container, "Additive bonuses", groups.additive, "None.");
        const additiveDamage = result.percentDamage ?
            0 :
            effects.reduce((sum, effect) => sum + (effect.damage || 0), 0);
        addText(container, "p",
            "Damage bonus total: " + percent(additiveDamage) + " (×" + format(1 + additiveDamage) + ").");
        renderBuffGroup(container, "Multiplicative bonuses", groups.multiplicative, "None.");
        const damageMultiplier = result.percentDamage ?
            1 :
            effects.reduce((value, effect) => value * (effect.multiplier || 1), 1);
        addText(container, "p", "Damage multiplier total: ×" + format(damageMultiplier) + ".");

        if (groups.other.length) {
            renderBuffGroup(container, "Other selected effects", groups.other, "");
        }

        if (groups.notApplied.length) {
            renderBuffGroup(container, "Not applied", groups.notApplied, "");
        }
    }

    function renderActiveBuffs(weapon, settings, result) {
        const container = byId("active-buffs");
        container.replaceChildren();
        const selected = Object.values(selectedEffects);

        if (result.error) {
            renderBuffError(container, selected);

            return;
        }

        const groups = {
            additive: [],
            multiplicative: [],
            other: [],
            notApplied: []
        };
        const effects = result.enabledEffects;
        const fields = createBuffFields(weapon, settings, result);
        selected
            .filter((effect) => !effects.some((enabled) => enabled.id === effect.id))
            .forEach((effect) => groups.notApplied.push(effect.label + " — does not apply to this weapon."));
        effects.forEach((effect) => categorizeBuff(effect, fields, result, groups));
        renderBuffTotals(container, groups, result);
    }

    function readScenario() {
        const rawExposure = byId("exposure").value;
        const healthInput = byId("anomaly-health");
        const hasAnomalyHealth = healthInput.value !== "" || healthInput.validity.badInput;
        const anomalyHealth = healthInput.validity.badInput ? NaN : Number(healthInput.value);
        const invalidAnomalyHealth =
            hasAnomalyHealth && (!Number.isFinite(anomalyHealth) || anomalyHealth <= 0);
        const settings = {
            range: byId("range").value,
            hit: byId("hit").value,
            crit: byId("crit").value,
            exposure: rawExposure === "" ? NaN : Number(rawExposure),
            mode: Number(byId("weapon-mode").value || 0),
            attack: byId("attack").value,
            heavyRate: byId("heavy-rate").value === "" ? NaN : Number(byId("heavy-rate").value),
            targetHealth: byId("target-health").value === "" ? NaN : Number(byId("target-health").value),
            anomalyHealth: hasAnomalyHealth ? anomalyHealth : null
        };

        return {
            settings,
            hasAnomalyHealth,
            invalidAnomalyHealth
        };
    }

    function formatTtkDetails(weapon, result) {
        if (result.ttk === null || result.ttk === undefined || result.ttkError || result.error) {
            return "";
        }

        const attackName = weapon.category === "Melee" ? "swing" : "shot";
        let details = format(result.ttkAttacks) + " " + attackName;

        if (result.ttkAttacks !== 1) {
            details += "s";
        }

        if (result.ttkMagazines !== null) {
            details += ", " + format(result.ttkMagazines) + " magazine";

            if (result.ttkMagazines !== 1) {
                details += "s";
            }
        }

        return "(" + details + ")";
    }

    function renderTtk(weapon, result, scenario) {
        byId("anomaly-health").setAttribute("aria-invalid", scenario.invalidAnomalyHealth ? "true" : "false");
        let ttkText = "—";
        let ttkStatus = "";

        if (scenario.hasAnomalyHealth) {
            if (result.error) {
                ttkText = "Unavailable";
                ttkStatus = "TTK is unavailable until the other calculation errors are resolved.";
            } else if (result.ttkError) {
                ttkText = "Unavailable";
                ttkStatus = result.ttkError;
            } else {
                ttkText = format(result.ttk) + " s";
            }
        }

        byId("ttk-result").textContent = ttkText;

        const ttkDetails = formatTtkDetails(weapon, result);

        byId("ttk-details").textContent = ttkDetails;
        byId("mobile-ttk-details").textContent = ttkDetails;
        byId("ttk-status").textContent = ttkStatus;
    }

    function renderResultValues(weapon, result, scenario) {
        byId("burst-result").textContent = result.error ? "Unavailable" : format(result.firingDps);
        byId("sustained-result").textContent = result.error ? "Unavailable" : format(result.sustainedDps);

        renderTtk(weapon, result, scenario);

        ["burst", "sustained", "ttk"].forEach((name) => {
            byId("mobile-" + name + "-result").textContent = byId(name + "-result").textContent;
        });
    }

    function renderResultBreakdown(result) {
        const breakdown = byId("breakdown");
        breakdown.replaceChildren();

        if (!result.error) {
            [
                ["Non-critical damage per shot or swing", format(result.damage)],
                ["Average damage per shot or swing", format(result.expectedDamage)],
                ["Average Crit Chance", format(result.chance * 100) + "%"],
                ["Exposure applied per hit or pellet", format(result.exposurePerHit)],
                ["Attack rate used", format(result.rate) + " / min"]
            ].forEach(([name, value]) => {
                addText(breakdown, "dt", name);
                addText(breakdown, "dd", value);
            });
        }

        const warnings = byId("warnings");
        warnings.replaceChildren();
        (result.error ? [result.error] : result.warnings).forEach((warning) =>
            addText(warnings, "p", warning)
        );
    }

    function updateResults() {
        const weapon = weapons.find((item) => item.name === selectedWeapon);
        const scenario = readScenario();
        const resolved = resolvedEffects(weapon);
        const result = resolved.error ? resolved : model.calculate(weapon, scenario.settings, resolved.effects);
        renderActiveBuffs(weapon, scenario.settings, result);
        renderResultValues(weapon, result, scenario);
        renderResultBreakdown(result);
    }

    function initialize() {
        if (!initializeDescriptions()) {
            return;
        }

        byId("search").addEventListener("input", renderWeapons);
        byId("weapon").addEventListener("change", (event) => {
            selectedWeapon = event.target.value;
            renderWeaponInfo();
        });

        [
            "range",
            "hit",
            "crit",
            "exposure",
            "weapon-mode",
            "target-health",
            "anomaly-health",
            "heavy-rate"
        ].forEach((id) => byId(id).addEventListener("input", updateResults));
        byId("attack").addEventListener("input", () => {
            byId("heavy-rate-row").hidden = byId("attack").value !== "heavy";
            updateResults();
        });

        renderClasses();
        renderDecks();
        renderWeapons();
    }

    initialize();
}