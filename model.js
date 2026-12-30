(function() {
    "use strict";

    function statLines(description, name) {
        const pattern = new RegExp("^>\\s*\\*\\*" + name + "\\*\\*:\\s*(.+)$", "gmi");

        return Array.from(description.matchAll(pattern), (match) => match[1].trim());
    }

    function numberAtStart(text) {
        const match = text && text.match(/^\s*~?\s*(\d+(?:\.\d+)?)/);

        return match ? Number(match[1]) : null;
    }

    function parseDamage(text) {
        const percentage = text.match(/([\d.]+)%\s*(?:\(x(\d+)\))?.*?up to\s+([\d.]+)/i);
        const pellets = text.match(/\(\s*[\d.]+\s*x\s*(\d+)\s*\)/i);
        const burst = text.match(/^\s*[\d.]+\s*x\s*(\d+)/i);
        let pelletCount = 1;

        if (percentage) {
            pelletCount = Number(percentage[2] || 1);
        } else if (pellets) {
            pelletCount = Number(pellets[1]);
        }

        return {
            value: numberAtStart(text),
            pellets: pelletCount,
            burst: burst ? Number(burst[1]) : 1,
            healthPercent: percentage ? Number(percentage[1]) / 100 : null,
            healthCap: percentage ? Number(percentage[3]) : null
        };
    }

    function parseRates(lines) {
        return lines.flatMap((line) => {
            if (/→|->/.test(line)) {
                return line.split(/→|->/).map((part, index) => ({
                    label: index === 0 ? "Starting fire rate" : "Maximum fire rate",
                    rate: numberAtStart(part),
                    ramp: true
                }));
            }

            return line.split("\\").map((part) => ({
                label: part.replace(/\*\*/g, "").trim(),
                rate: numberAtStart(part),
                ramp: false
            }));
        });
    }

    function parseWeapon(card, category) {
        const description = card.desc || "";
        const damageLines = statLines(description, "Damage");
        const dropLines = statLines(description, "Drop Off Damage");
        const rateLines = statLines(description, category === "Melee" ? "Swing Rate" : "Firerate");
        const magazineLines = statLines(description, "Magazine Size");
        const reloadLines = statLines(description, "Reload Time");
        const exposureLines = statLines(description, "Exposure");
        const reload = reloadLines[0] || "";
        const chambering = reload.match(/\+\s*([\d.]+)\s*s\s*Chambering/i);
        const headBonus = description.match(
            /\*\*Headshot\*\* damage multiplier is increased by \*\*([\d.]+)\*\*/i
        );
        const inherentCrit = description.match(
            /inherent chance of \*\*([\d.]+)%\*\* to deal a \*\*critical hit\*\*/i
        );
        const heavy = (damageLines[0] || "").match(/x([\d.]+)\s+with Heavy/i);
        const reloadNumber = numberAtStart(reload);
        const magazine = numberAtStart(magazineLines[0]);
        const reloadPerRound = /per (shell|bullet|round)/i.test(reload);
        const chamberSeconds = chambering ? Number(chambering[1]) : 0;
        let reloadSeconds = reloadNumber;

        if (reloadSeconds !== null && reloadPerRound) {
            reloadSeconds = magazine === null ? null : reloadSeconds * magazine;
        }

        if (reloadSeconds !== null) {
            reloadSeconds += chamberSeconds;
        }

        const rates = parseRates(rateLines);
        const modeNames = Array.from(
            description.matchAll(/^##\s*==\s*\[\s*(.*?)\s*\]\s*==/gim),
            (match) => match[1]
        );
        const modeCount = Math.max(1, damageLines.length, rates.length);
        const modes = Array.from({
            length: modeCount
        }, (unused, index) => {
            const rate = rates[Math.min(index, rates.length - 1)] || {
                label: "Default",
                rate: null
            };

            return {
                label: modeNames[index] || (modeCount > 1 ? rate.label || "Mode " + (index + 1) : "Default"),
                damage: parseDamage(damageLines[Math.min(index, damageLines.length - 1)] || ""),
                dropoff: parseDamage(dropLines[Math.min(index, dropLines.length - 1)] || ""),
                rate: rate.rate,
                ramp: rate.ramp
            };
        });
        const first = modes[0];

        return {
            name: card.name,
            url: card.url,
            category,
            modes,
            damageText: damageLines.join(" / ") || "Not documented",
            dropText: dropLines.join(" / ") || "Not documented",
            distanceText: statLines(description, "Drop Off Range").join(" / ") || "Not documented",
            rateText: rateLines.join(" / ") || "Not documented",
            exposureText: exposureLines.join(" / ") || "Not documented",
            magazineText: magazineLines.join(" / ") || "Not documented",
            reloadText: reloadLines.join(" / ") || "Not documented",
            damage: first.damage.value,
            dropoff: first.dropoff.value,
            exposure: numberAtStart(exposureLines[0]),
            rate: first.rate,
            headBonus: headBonus ? Number(headBonus[1]) : 0,
            inherentCrit: inherentCrit ? Number(inherentCrit[1]) / 100 : 0,
            cannotCrit: /\*\*Cannot\*\* land a Critical Hit/i.test(description),
            heavyMultiplier: heavy ? Number(heavy[1]) : null,
            magazine,
            reload: reloadSeconds,
            reloadPerRound,
            perRoundSeconds: reloadPerRound ? reloadNumber : null,
            chamberSeconds,
            pellets: first.damage.pellets,
            variableReload: /\\| or /i.test(reload) && !/\(Empty\)/i.test(reload),
            hasExtraMechanics: card.hasExtraMechanics
        };
    }

    function criticalChance(stacks, bonus, exposureMultiplier) {
        // Avoid losing a percentage point to floating-point rounding at integer boundaries.
        const percent = Math.floor(stacks * (exposureMultiplier || 1) + bonus * 100 + 1e-9);

        return Math.max(0, Math.min(1, percent / 100));
    }

    function averageCriticalChance(increment, bonus, exposureMultiplier) {
        if (increment === 0) {
            return criticalChance(1, bonus, exposureMultiplier);
        }
        let survival = 1;
        let expectedCycleLength = 0;
        let stacks = 1;

        for (let hit = 0; hit < 100000 && survival > 1e-12; hit += 1) {
            expectedCycleLength += survival;
            survival *= 1 - criticalChance(stacks, bonus, exposureMultiplier);
            stacks += increment;
        }

        return 1 / expectedCycleLength;
    }

    function firstShotCriticalChance(
        stacks,
        increment,
        bonus,
        pellets,
        exposureMultiplier,
        guaranteeFirst
    ) {
        let states = new Map([
            [stacks, 1]
        ]);
        let expectedCriticals = 0;

        for (let pellet = 0; pellet < pellets; pellet += 1) {
            const next = new Map();
            states.forEach((weight, current) => {
                const chance =
                    guaranteeFirst && pellet === 0 ? 1 : criticalChance(current, bonus, exposureMultiplier);
                expectedCriticals += weight * chance;
                const increased = Math.round((current + increment) * 1e8) / 1e8;
                next.set(1, (next.get(1) || 0) + weight * chance);
                next.set(increased, (next.get(increased) || 0) + weight * (1 - chance));
            });
            states = next;
        }

        return expectedCriticals / pellets;
    }

    function estimateTimeToKill(
        settings,
        expectedDamage,
        rate,
        isFirearm,
        magazine,
        instantReload,
        reloadTime
    ) {
        const emptyResult = {
            ttk: null,
            ttkError: null,
            ttkAttacks: null,
            ttkMagazines: null
        };
        const health = settings.anomalyHealth;

        if (health === undefined || health === null) {
            return emptyResult;
        }

        if (!Number.isFinite(health) || health <= 0) {
            return {
                ...emptyResult,
                ttkError: "Enter a HP that's greater than zero."
            };
        }

        if (settings.crit === "current") {
            return {
                ...emptyResult,
                ttkError: "TTK is unavailable in the next-hit-only crit scenario."
            };
        }

        if (!Number.isFinite(expectedDamage) || expectedDamage <= 0) {
            return {
                ...emptyResult,
                ttkError: "TTK is unavailable because damage per attack is zero or unknown."
            };
        }

        const attacks = Math.ceil(health / expectedDamage);

        if (!Number.isSafeInteger(attacks)) {
            return {
                ...emptyResult,
                ttkError: "Anomaly health is too large to estimate TTK."
            };
        }

        if (isFirearm && !instantReload && !magazine && attacks > 1) {
            return {
                ...emptyResult,
                ttkError: "TTK is unavailable because magazine size is unclear."
            };
        }

        const reloads = isFirearm && magazine ? Math.floor((attacks - 1) / magazine) : 0;

        if (reloads > 0 && reloadTime === null) {
            return {
                ...emptyResult,
                ttkError: "TTK is unavailable because reload duration is unclear."
            };
        }

        const ttk = ((attacks - 1) * 60) / rate + reloads * (reloadTime || 0);

        if (!Number.isFinite(ttk)) {
            return {
                ...emptyResult,
                ttkError: "TTK is too large to calculate."
            };
        }

        return {
            ttk,
            ttkError: null,
            ttkAttacks: attacks,
            ttkMagazines: isFirearm && magazine ? Math.ceil(attacks / magazine) : null
        };
    }

    function calculate(weapon, settings, effects) {
        const warnings = [];

        if (!weapon) {
            return {
                error: "Select a weapon to calculate damage."
            };
        }

        if (!Number.isFinite(settings.exposure) || settings.exposure < 0 || settings.exposure > 100) {
            return {
                error: "Enter exposure between 0 and 100."
            };
        }
        const mode = weapon.modes[settings.mode || 0];

        if (!mode) {
            return {
                error: "Select a valid weapon mode."
            };
        }
        let attackRate = mode.rate;
        const isFirearm = weapon.category !== "Melee";

        if (effects.some((effect) => effect.id === "west") && weapon.category === "Large firearm") {
            return {
                error: "I Won The West prevents the use of large firearms."
            };
        }

        if (effects.some((effect) => effect.id === "boundary") && isFirearm) {
            return {
                error: "Boundary of Death prevents the use of firearms."
            };
        }

        if (!isFirearm && settings.attack === "heavy") {
            if (weapon.heavyMultiplier === null) {
                return {
                    error: "Trello does not list a heavy attack for this weapon."
                };
            }

            if (!Number.isFinite(settings.heavyRate) || settings.heavyRate <= 0) {
                return {
                    error: "Enter a heavy attack swing rate greater than zero."
                };
            }
            attackRate = settings.heavyRate;
        }

        if (
            !Number.isFinite(attackRate) ||
            attackRate <= 0 ||
            mode.damage.value === null ||
            (settings.range === "dropoff" && isFirearm && mode.dropoff.value === null)
        ) {
            return {
                error: "Damage or attack-rate value is unavailable in Trello."
            };
        }

        if (!isFirearm && settings.hit === "leg") {
            return {
                error: "Melee leg-shot multiplier is not documented in Trello."
            };
        }

        const enabled = effects.filter(
            (effect) =>
            (!effect.kind ||
                effect.kind === weapon.category ||
                (effect.kind === "Firearm" && isFirearm)) &&
            (!effect.weapon || effect.weapon === weapon.name)
        );

        if (enabled.length !== effects.length) {
            warnings.push("Some selected effects do not apply to this weapon and were ignored.");
        }
        enabled.filter((effect) => effect.warning).forEach((effect) => warnings.push(effect.warning));

        let selectedDamage = settings.range === "dropoff" && isFirearm ? mode.dropoff : mode.damage;
        const ignoresFalloff =
            enabled.some((effect) => effect.id === "big-iron") ||
            (settings.hit === "head" && enabled.some((effect) => effect.id === "deadshot"));

        if (isFirearm && ignoresFalloff && mode.dropoff.value < mode.damage.value) {
            selectedDamage = mode.damage;
        }

        if (
            isFirearm &&
            enabled.some((effect) => effect.id === "headhunter") &&
            mode.dropoff.value > mode.damage.value
        ) {
            selectedDamage = mode.dropoff;
        }

        const percentDamage = selectedDamage.healthPercent !== null;
        let damage = selectedDamage.value;

        if (percentDamage) {
            if (!Number.isFinite(settings.targetHealth) || settings.targetHealth <= 0) {
                return {
                    error: "Enter the target's maximum health for this weapon."
                };
            }
            damage =
                Math.min(settings.targetHealth * selectedDamage.healthPercent, selectedDamage.healthCap) *
                selectedDamage.pellets;
            warnings.push(
                "Percentage-of-health damage uses the target's maximum health and ignores damage modifiers."
            );
        } else {
            if (settings.hit === "head") {
                damage *=
                    1.15 + weapon.headBonus + enabled.reduce((sum, effect) => sum + (effect.head || 0), 0);

                if (!isFirearm) {
                    warnings.push(
                        "Melee headshots are estimated using the base headshot multiplier."
                    );
                }
            }

            if (settings.hit === "leg") {
                damage = enabled.some((effect) => effect.id === "leg-meta") ?
                    damage * 1.35 :
                    Math.floor((damage / selectedDamage.pellets) * 0.67) * selectedDamage.pellets;
            }

            if (!isFirearm && settings.attack === "heavy") {
                const extraHeavy = enabled.reduce((sum, effect) => sum + (effect.heavy || 0), 0);
                damage *= weapon.heavyMultiplier + extraHeavy;
            }
            const additive = enabled.reduce((sum, effect) => sum + (effect.damage || 0), 0);
            const multiplier = enabled.reduce((value, effect) => value * (effect.multiplier || 1), 1);
            damage *= (1 + additive) * multiplier;
        }

        const speed = 1 + enabled.reduce((sum, effect) => sum + (effect.rate || 0), 0);
        const reloadSpeed = 1 + enabled.reduce((sum, effect) => sum + (effect.reload || 0), 0);
        const rate = attackRate * speed;
        const exposureMultiplier = enabled.reduce((value, effect) => value * (effect.exposure || 1), 1);
        const exposurePerHit = weapon.exposure === null ? null : weapon.exposure * exposureMultiplier;
        const exposurePerSecond = enabled.reduce(
            (sum, effect) => sum + (effect.exposurePerSecond || 0),
            0
        );
        const critBonus =
            weapon.inherentCrit + enabled.reduce((sum, effect) => sum + (effect.crit || 0), 0);
        const critExposureMultiplier = !isFirearm && settings.hit === "head" && enabled.some((effect) => effect.doubleHeadExposure) ?
            2 :
            1;
        const firstCrit = enabled.some((effect) => effect.firstCrit);

        if (firstCrit && settings.crit !== "current") {
            return {
                error: "Pinpoint Precision guarantees only the next hit. Select 'Next Hit Only' in 'Critical-hit scenario'."
            };
        }
        const critDisabled =
            weapon.cannotCrit ||
            percentDamage ||
            (enabled.some((effect) => effect.id === "desperado") &&
                weapon.category === "Pistol" &&
                settings.hit !== "head");

        if (critDisabled && settings.crit !== "none") {
            warnings.push("Critical hits do not apply to this weapon.");
        }
        let chance = 0;

        if (!critDisabled && settings.crit === "always") {
            chance = 1;
        }

        if (!critDisabled && (settings.crit === "current" || settings.crit === "average")) {
            if (exposurePerHit === null) {
                return {
                    error: "Trello does not provide the weapon's exposure."
                };
            }
            const averageIncrement =
                exposurePerHit + (exposurePerSecond * 60) / (rate * selectedDamage.pellets);
            chance =
                settings.crit === "current" ?
                firstShotCriticalChance(
                    settings.exposure,
                    exposurePerHit,
                    critBonus,
                    selectedDamage.pellets,
                    critExposureMultiplier,
                    firstCrit
                ) :
                averageCriticalChance(averageIncrement, critBonus, critExposureMultiplier);

            if (exposurePerSecond && settings.crit === "average") {
                warnings.push(
                    "Time-based exposure is approximated as evenly spaced between hits and exposure gained while reloading is excluded."
                );
            }

            if (exposurePerSecond && settings.crit === "current") {
                warnings.push("Include any existing flare exposure in the starting exposure value.");
            }
        }
        const criticalMultiplier = enabled.some((effect) => effect.id === "four-kind") ? 4 : 3;
        const expectedDamage = damage * (1 + chance * (criticalMultiplier - 1));
        const firingDps = (expectedDamage * rate) / 60;
        const instantReload = enabled.some((effect) => effect.id === "storm");
        let magazine = isFirearm ? weapon.magazine : null;

        if (magazine && enabled.some((effect) => effect.id === "west")) {
            magazine = Math.floor(magazine * 1.5);
        }
        let reloadTime = !isFirearm || instantReload ? 0 : null;

        if (
            isFirearm &&
            !instantReload &&
            magazine &&
            weapon.reload !== null &&
            !weapon.variableReload
        ) {
            let reload = weapon.reload;

            if (weapon.reloadPerRound && enabled.some((effect) => effect.id === "reload-drills")) {
                reload = Math.ceil(magazine / 2) * weapon.perRoundSeconds + weapon.chamberSeconds;
            } else if (weapon.reloadPerRound && magazine !== weapon.magazine) {
                reload = magazine * weapon.perRoundSeconds + weapon.chamberSeconds;
            }
            reloadTime = reload / reloadSpeed;
        }
        let sustainedDps = null;

        if (settings.crit === "current") {
        } else if (!isFirearm || instantReload) {
            sustainedDps = firingDps;
        } else if (magazine && reloadTime !== null) {
            if (enabled.some((effect) => effect.id === "west")) {
                warnings.push(
                    "Enlarged magazines are rounded down!"
                );
            }
            sustainedDps = (expectedDamage * magazine) / ((magazine * 60) / rate + reloadTime);
        } else {
            warnings.push("Sustained DPS is unavailable because the empty-reload cycle is unclear.");
        }
        const ttkResult = estimateTimeToKill(
            settings,
            expectedDamage,
            rate,
            isFirearm,
            magazine,
            instantReload,
            reloadTime
        );

        if (mode.ramp) {
            warnings.push(
                "This result utilizes the selected starting or maximum fire rate constant and the ramp transition is not included because I would rather shoot myself in the head."
            );
        }

        if (selectedDamage.burst > 1 || /burst/i.test(mode.label)) {
            warnings.push(
                "Damage is per bullet. The listed RPM is used continuously as pauses between bursts are not specified."
            );
        }

        if (weapon.hasExtraMechanics) {
            warnings.push(
                "Additional weapon effects such as explosions or damage over time are not included."
            );
        }

        return {
            firingDps,
            sustainedDps,
            ...ttkResult,
            damage,
            expectedDamage,
            chance,
            rate,
            exposurePerHit,
            warnings,
            enabledEffects: enabled,
            percentDamage,
            critDisabled
        };
    }

    window.DpsModel = {
        parseWeapon,
        calculate,
        averageCriticalChance,
        firstShotCriticalChance
    };
})();