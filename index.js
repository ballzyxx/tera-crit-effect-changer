'use strict';

// Crit font ids. This server's FontSwapData.xml has 1-8; 0 turns the override off.
const MAX_EFFECT = 8;
const USAGE = 'Usage: !crit [0-8]  (0 = off, 1 = dragon, 2 = phoenix, 3 = griffon, 4 = ice dragon, 5-8 = other crit fonts)';

module.exports = function Crit_Mod(mod) {

    const isValid = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_EFFECT;
    let defaultEffect = mod.settings && isValid(mod.settings.effect) ? mod.settings.effect : 1;

    function applyCritEffect() {
        if (defaultEffect > 0) {
            mod.toClient('S_FONT_SWAP_INFO', 3, {
                id: defaultEffect
            });
        }
    }

    // Rewrite every server font-swap to the chosen crit skin (including Frostbane)
    mod.hook('S_FONT_SWAP_INFO', 3, (event) => {
        if (defaultEffect > 0) {
            event.id = defaultEffect;
            return true;
        }
    });

    mod.hook('S_LOGIN', 'raw', () => {
        mod.hookOnce('S_SPAWN_ME', 'raw', () => {
            mod.setTimeout(applyCritEffect, 5000);
        });
    });

    mod.hook('S_LOAD_TOPO', 'raw', () => {
        mod.hookOnce('S_SPAWN_ME', 'raw', () => {
            mod.setTimeout(applyCritEffect, 3000);
        });
    });

    mod.command.add('crit', (arg) => {
        if (arg === undefined) {
            mod.command.message(`Current crit effect: ${defaultEffect}. ${USAGE}`);
            return;
        }
        const n = /^\d+$/.test(String(arg).trim()) ? Number(arg) : NaN;
        if (!isValid(n)) {
            mod.command.message(`"${arg}" is not a crit effect. ${USAGE}`);
            return;
        }
        defaultEffect = n;
        if (mod.settings) {
            mod.settings.effect = n;
            try { if (typeof mod.saveSettings === 'function') mod.saveSettings(); } catch (_) {}
        }
        applyCritEffect();
        mod.command.message(`Crit effect set to ${n} (saved).`);
    });
};
