import de from '../../locale/de.json' with { type: 'json' };
import en from '../../locale/en.json' with { type: 'json' };
import es from '../../locale/es.json' with { type: 'json' };
import fr from '../../locale/fr.json' with { type: 'json' };
import ja from '../../locale/ja.json' with { type: 'json' };
import pt from '../../locale/pt.json' with { type: 'json' };
import ru from '../../locale/ru.json' with { type: 'json' };
import zh from '../../locale/zh.json' with { type: 'json' };
import { PLUGIN_ID } from '../core/types.js';
import { flattenDictionary } from './locale.js';
import { StyleMemoryIcon } from './logo.js';
import { StyleMemorySettingsSection } from './settings.js';
import { STYLE_MEMORY_CSS } from './styles.js';

export { RemoteCallError, rpc } from './rpc.js';
export { StyleMemoryIcon } from './logo.js';

const NS = PLUGIN_ID;
const SECTION_ID = PLUGIN_ID;
export const inject = ['connection', 'locale', 'slots'];

export function apply(ctx: any) {
  ctx.effect(() =>
    ctx.locale.register(NS, {
      de: flattenDictionary(de),
      en: flattenDictionary(en),
      es: flattenDictionary(es),
      fr: flattenDictionary(fr),
      ja: flattenDictionary(ja),
      pt: flattenDictionary(pt),
      ru: flattenDictionary(ru),
      zh: flattenDictionary(zh),
    }),
  );
  const t = ctx.locale.bind(NS);

  ctx.effect(() => {
    if (typeof document === 'undefined') return () => {};
    const style = document.createElement('style');
    style.dataset.plugin = SECTION_ID;
    style.textContent = STYLE_MEMORY_CSS;
    document.head.append(style);
    return () => style.remove();
  });

  ctx.effect(() =>
    ctx.slots.inject('settings.section', () =>
      ctx.slots.register(
        {
          name: 'settings.section',
          id: SECTION_ID,
          order: 25,
          label: () => t('settings.nav'),
          locale: NS,
          inject: () => ({ ctx, t }),
        },
        StyleMemorySettingsSection,
      ),
    ),
  );

  ctx.effect(() =>
    ctx.slots.inject('settings.section.icon', () =>
      ctx.slots.register({ name: 'settings.section.icon', id: SECTION_ID, locale: NS }, StyleMemoryIcon),
    ),
  );
}
