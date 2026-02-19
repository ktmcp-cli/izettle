#!/usr/bin/env node

import { program } from '../src/index.js';

program.parseAsync(process.argv).catch((err) => {
  console.error(err.message);
  process.exit(1);
});
