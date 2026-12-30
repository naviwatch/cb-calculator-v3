# DPS Calculator Equations

## Damage and attack rate

Let **D** be non-critical damage per shot or swing, **R** the attack rate per minute, **p** the average critical chance as a decimal, and **C** the critical damage multiplier (normally 3 unless you take foak which is 4)

Before crits, damage is calculated as:

`weapon damage × hit-location factor × heavy-attack factor × (1 + sum of additive damage bonuses) × product of damage multipliers`

- Headshots use `1.15 + weapon headshot bonus + sum of headshot bonuses`.
- Ordinary leg shots use `floor(damage per pellet × 0.67) × pellet count`.
  Leg Meta instead uses `damage × 1.35`.
- Percentage-health damage is `min(target maximum health × weapon percentage, per-pellet cap) × pellet count` and ignores ALL damage bonuses, hit-location bonuses, and crits.
- Attack rate is `base attacks per minute × (1 + sum of attack-rate bonuses)`.

## Firing DPS

Expected damage per attack is:

`D × (1 + p(C − 1))`

Therefore:

`Firing DPS = (R / 60) × D × (1 + p(C − 1))`

## Sustained DPS

For a firearm with magazine size **N** and adjusted reload time **T** in seconds:

`Sustained DPS = [N × D × (1 + p(C − 1))] / [60N / R + T]`

Reload time is adjusted by reload-speed bonuses.

## Average critical chance from exposure

For the *i*th consecutive hit since the last critical hit:

`Eᵢ = 1 + (i − 1)ΔE`

`pᵢ = clamp(floor(B + W × Eᵢ), 0, 100) / 100`

- **B** is innate and buff critical chance, in percentage points.
- **ΔE** is exposure gained per hit.
- **W** is 2 for a Weakness Analyzed melee headshot; otherwise 1.
- `clamp(value, 0, 100)` limits the value to the 0–100 range since crit overflow no longer exists.

The crit check happens **before** exposure is added. Any critical hit resets exposure to 1, regardless of whether the crit came from existing anomaly exposure or innate crit chance.

The long-run average critical chance is:

`p = 1 / [1 + Σₙ₌₁∞ ∏ᵢ₌₁ⁿ (1 − pᵢ)]`

## Estimated time to kill

For current anomaly health **H** and expected damage per attack **Dₑ**:

`attacks = ceil(H / Dₑ)`

`required reloads = floor((attacks − 1) / magazine size)`

`TTK = (attacks − 1) × 60 / R + required reloads × adjusted reload seconds`

TTK is an estimate based on average damage and does not fully represent crit RNG.
