module.exports = function Crit_Mod(mod) {

    let defaultEffect = 1; // 0=off, 1=dragon, 2=phoenix, 3=griffon, 4=icedragon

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

    mod.command.add('crit', (abn) => {
        if (abn === undefined) {
            mod.command.message(`Current default: ${defaultEffect}. Usage: !crit [0-4]`);
            return;
        }
        abn = parseInt(abn);
        defaultEffect = abn;
        applyCritEffect();
        mod.command.message(`Crit effect set to ${abn}.`);
    });
};
