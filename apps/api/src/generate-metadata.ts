import { fileURLToPath } from 'node:url';
import { PluginMetadataGenerator } from '@nestjs/cli/lib/compiler/plugins/plugin-metadata-generator.js';
import { ReadonlyVisitor } from '@nestjs/swagger/plugin';

const generator = new PluginMetadataGenerator();
generator.generate({
  visitors: [
    new ReadonlyVisitor({
      introspectComments: true,
      pathToSource: import.meta.dirname,
    }),
  ],
  outputDir: import.meta.dirname,
  watch: process.argv.includes('--watch'),
  tsconfigPath: fileURLToPath(
    new URL('../tsconfig.build.json', import.meta.url),
  ),
});
