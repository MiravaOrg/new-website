import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://miravaorg.ir',
  base: '/docs',
  trailingSlash: 'always',
  // The finished pages go to the docs folder that the landing server serves.
  outDir: '../docs',
  integrations: [
    starlight({
      title: { fa: 'مستندات Mirava', en: 'Mirava Docs' },
      favicon: '/favicon.svg',
      // Persian lives at /docs/, English at /docs/en/
      defaultLocale: 'root',
      locales: {
        root: { label: 'فارسی', lang: 'fa', dir: 'rtl' },
        en: { label: 'English', lang: 'en' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/MiravaOrg' },
        { icon: 'telegram', label: 'Telegram', href: 'https://t.me/miravaorg' },
        { icon: 'x.com', label: 'X', href: 'https://x.com/Miravaorg' },
      ],
      head: [
        // Picture shown when a docs link is shared in Telegram, X and so on.
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://miravaorg.ir/images/og.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        {
          // Umami. data-domains keeps local previews out of the statistics.
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://cloud.umami.is/script.js',
            'data-website-id': '8f7140f9-52e8-4045-b3ee-fc8803ac08ef',
            'data-domains': 'miravaorg.ir',
          },
        },
      ],
      customCss: [
        '@fontsource-variable/vazirmatn',
        '@fontsource-variable/plus-jakarta-sans',
        '@fontsource-variable/jetbrains-mono',
        './src/styles/mirava.css',
      ],
      // miravaorg.ir is dark only, so the docs are too.
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
        SiteTitle: './src/components/SiteTitle.astro',
      },
      expressiveCode: { themes: ['github-dark-default'] },
      // A page appears in the menu once its slug is listed here.
      sidebar: [
        { label: 'سایت Mirava', translations: { en: 'Mirava website' }, link: 'https://miravaorg.ir/' },
        { slug: 'index', label: 'شروع', translations: { en: 'Start here' } },
        {
          label: 'لینوکس',
          translations: { en: 'Linux' },
          items: [
            { slug: 'linux', label: 'انتخاب توزیع', translations: { en: 'Pick your distribution' } },
            'linux/ubuntu',
            'linux/debian',
            'linux/linux-mint',
            'linux/pop-os',
            'linux/kali',
            'linux/arch',
            'linux/manjaro',
            'linux/endeavouros',
            'linux/fedora',
            { slug: 'linux/rhel', label: 'RHEL' },
            'linux/rocky-almalinux',
            { slug: 'linux/opensuse', label: 'openSUSE' },
            'linux/alpine',
            'linux/gentoo',
            'linux/nixos',
            { slug: 'linux/arm', label: 'لینوکس روی ARM', translations: { en: 'Linux on ARM' } },
          ],
        },
        {
          label: 'ویندوز، macOS و FreeBSD',
          translations: { en: 'Windows, macOS, FreeBSD' },
          items: [
            { slug: 'desktop', label: 'انتخاب سیستم', translations: { en: 'Pick your system' } },
            'desktop/windows',
            'desktop/windows-server',
            { slug: 'desktop/macos', label: 'macOS' },
            'desktop/freebsd',
          ],
        },
        'language-tools',
      ],
    }),
  ],
});
