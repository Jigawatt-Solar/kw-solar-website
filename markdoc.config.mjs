import { component, defineMarkdocConfig } from '@astrojs/markdoc/config';

// Custom Markdoc tags used in Keystatic rich-text fields (see contentComponents in keystatic.config.ts).
export default defineMarkdocConfig({
  tags: {
    internalLink: {
      render: component('./src/components/InternalLink.astro'),
      inline: true,
      attributes: {
        link: { type: Object, required: true },
      },
    },
  },
});
