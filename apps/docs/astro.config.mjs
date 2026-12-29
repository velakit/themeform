// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightLinksValidator from 'starlight-links-validator';
import { remarkBaseLinks } from './src/plugins/remark-base-links.mjs';

const base = '/themeform';

// https://astro.build/config
export default defineConfig({
  site: 'https://velakit.github.io',
  base,
  markdown: {
    remarkPlugins: [[remarkBaseLinks, { base }]],
  },
  integrations: [
    starlight({
      plugins: [starlightLinksValidator()],
      title: 'Themeform',
      description:
        'Light and dark design tokens around your exact brand color, solved for contrast.',
      favicon: '/favicon.svg',
      customCss: ['./src/styles/theme.css'],
      components: {
        Head: './src/components/overrides/Head.astro',
        Hero: './src/components/overrides/Hero.astro',
      },
      expressiveCode: {
        styleOverrides: {
          codeFontFamily: "'Commit Mono', ui-monospace, monospace",
          uiFontFamily: "'Schibsted Grotesk Variable', system-ui, sans-serif",
          borderRadius: '0.5rem',
          borderColor: 'var(--tf-border-default)',
          codeBackground: 'var(--tf-surface-raised)',
        },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/velakit/themeform',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/velakit/themeform/edit/main/apps/docs/',
      },
      lastUpdated: true,
      sidebar: [
        { label: 'Quickstart', slug: 'start/quickstart' },
        { label: 'Playground', slug: 'playground' },
        {
          label: 'The color model',
          items: [
            { label: 'Surfaces', slug: 'colors/surfaces' },
            { label: 'Scales', slug: 'colors/scales' },
            { label: 'Roles', slug: 'colors/roles' },
            { label: 'Contrast', slug: 'colors/contrast' },
          ],
        },
        {
          label: 'UI kits',
          items: [
            { label: 'shadcn/ui', slug: 'kits/shadcn' },
            { label: 'Spartan', slug: 'kits/spartan' },
            { label: 'Tailwind CSS', slug: 'kits/tailwind' },
          ],
        },
        {
          label: 'Adapt it',
          items: [
            { label: 'Use your own backgrounds', slug: 'adapt/backgrounds' },
            { label: 'Keep white button text', slug: 'adapt/button-text' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Command line', slug: 'reference/cli' },
            { label: 'API', slug: 'reference/api' },
            { label: 'CSS variables', slug: 'reference/css' },
          ],
        },
        { label: 'Roadmap', slug: 'roadmap' },
      ],
    }),
  ],
});
