import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { config } from './config.js';
import * as api from './api.js';

const program = new Command();

program
  .name('izettle')
  .description('iZettle Product Library CLI — manage products, categories, discounts, and inventory')
  .version('1.0.0');

// ─── Helpers ───────────────────────────────────────────────────────────────

function requireConfig() {
  if (!config.isConfigured()) {
    console.error(chalk.red('Error: CLI is not configured.'));
    console.error(chalk.yellow('Run: izettle config set --api-key YOUR_KEY --org-id YOUR_ORG_UUID'));
    process.exit(1);
  }
}

function getOrgId() {
  return config.getOrgId();
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

function handleError(err) {
  if (err.response) {
    const status = err.response.status;
    const data = err.response.data;
    console.error(chalk.red(`API Error ${status}:`), typeof data === 'object' ? JSON.stringify(data) : data);
  } else {
    console.error(chalk.red('Error:'), err.message);
  }
  process.exit(1);
}

// ─── Config Commands ────────────────────────────────────────────────────────

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'Bearer token for iZettle API authentication')
  .option('--org-id <uuid>', 'Organization UUID (required for all API calls)')
  .action((options) => {
    if (!options.apiKey && !options.orgId) {
      console.error(chalk.red('Error: Provide at least --api-key or --org-id'));
      process.exit(1);
    }
    if (options.apiKey) {
      config.setApiKey(options.apiKey);
      console.log(chalk.green('API key saved.'));
    }
    if (options.orgId) {
      config.setOrgId(options.orgId);
      console.log(chalk.green('Organization ID saved.'));
    }
    if (config.isConfigured()) {
      console.log(chalk.cyan('Configuration complete. CLI is ready to use.'));
    } else {
      const missing = [];
      if (!config.getApiKey()) missing.push('--api-key');
      if (!config.getOrgId()) missing.push('--org-id');
      console.log(chalk.yellow(`Still missing: ${missing.join(', ')}`));
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const cfg = config.getAll();
    const apiKey = cfg.apiKey;
    const orgId = cfg.orgId;

    console.log(chalk.bold('iZettle CLI Configuration'));
    console.log(chalk.dim(`Config file: ${config.path}`));
    console.log('');
    console.log(`  API Key : ${apiKey ? chalk.green(apiKey.slice(0, 8) + '...' + apiKey.slice(-4)) : chalk.red('(not set)')}`);
    console.log(`  Org ID  : ${orgId ? chalk.green(orgId) : chalk.red('(not set)')}`);
    console.log('');
    console.log(`  Status  : ${config.isConfigured() ? chalk.green('Configured') : chalk.yellow('Incomplete')}`);
  });

configCmd
  .command('clear')
  .description('Clear all saved configuration')
  .action(() => {
    config.clear();
    console.log(chalk.green('Configuration cleared.'));
  });

// ─── Products Commands ──────────────────────────────────────────────────────

const productsCmd = program.command('products').description('Manage iZettle products');

productsCmd
  .command('list')
  .description('List all products in the library')
  .option('--limit <n>', 'Maximum number of products to return', parseInt)
  .option('--json', 'Output raw JSON')
  .action(async (options) => {
    requireConfig();
    const spinner = options.json ? null : ora('Fetching products...').start();
    try {
      const params = {};
      if (options.limit) params.limit = options.limit;
      const data = await api.listProducts(getOrgId(), params);
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      const products = Array.isArray(data) ? data : (data.products || []);
      if (products.length === 0) {
        console.log(chalk.yellow('No products found.'));
        return;
      }

      console.log(chalk.bold(`\n  Products (${products.length})\n`));
      for (const p of products) {
        const price = p.variants?.[0]?.price?.amount != null
          ? chalk.cyan(`${(p.variants[0].price.amount / 100).toFixed(2)} ${p.variants[0].price.currencyId || ''}`)
          : chalk.dim('no price');
        console.log(`  ${chalk.white(p.uuid || p.id || '')}  ${chalk.bold(p.name)}  ${price}`);
        if (p.description) {
          console.log(`    ${chalk.dim(p.description.slice(0, 80))}${p.description.length > 80 ? '…' : ''}`);
        }
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

productsCmd
  .command('get <uuid>')
  .description('Get details for a specific product')
  .option('--json', 'Output raw JSON')
  .action(async (uuid, options) => {
    requireConfig();
    const spinner = options.json ? null : ora(`Fetching product ${uuid}...`).start();
    try {
      const data = await api.getProduct(getOrgId(), uuid);
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold(`\n  Product: ${data.name}`));
      console.log(`  UUID        : ${chalk.cyan(data.uuid || uuid)}`);
      if (data.description) console.log(`  Description : ${data.description}`);
      if (data.categoryUuid) console.log(`  Category    : ${data.categoryUuid}`);
      if (data.variants?.length) {
        console.log(`\n  ${chalk.bold('Variants')} (${data.variants.length})`);
        for (const v of data.variants) {
          const price = v.price?.amount != null
            ? `${(v.price.amount / 100).toFixed(2)} ${v.price.currencyId || ''}`
            : 'no price';
          console.log(`    - ${v.name || '(default)'}  SKU: ${v.sku || '-'}  Price: ${chalk.cyan(price)}`);
        }
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

productsCmd
  .command('create <name> <price>')
  .description('Create a new product (price in minor currency units, e.g. cents)')
  .option('--description <text>', 'Product description')
  .option('--sku <sku>', 'Stock Keeping Unit identifier')
  .option('--json', 'Output raw JSON')
  .action(async (name, price, options) => {
    requireConfig();
    const spinner = options.json ? null : ora(`Creating product "${name}"...`).start();
    try {
      const productData = {
        name,
        variants: [
          {
            name,
            sku: options.sku || undefined,
            price: {
              amount: parseInt(price, 10),
            },
          },
        ],
      };
      if (options.description) productData.description = options.description;

      const data = await api.createProduct(getOrgId(), productData);
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.green(`\n  Product created successfully!`));
      console.log(`  Name : ${chalk.bold(name)}`);
      if (data && (data.uuid || data.id)) {
        console.log(`  UUID : ${chalk.cyan(data.uuid || data.id)}`);
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

productsCmd
  .command('update <uuid> <name>')
  .description('Update a product name (and optionally price)')
  .option('--price <amount>', 'New price in minor currency units (e.g. cents)', parseInt)
  .option('--json', 'Output raw JSON')
  .action(async (uuid, name, options) => {
    requireConfig();
    const spinner = options.json ? null : ora(`Updating product ${uuid}...`).start();
    try {
      const productData = { name };
      if (options.price != null) {
        productData.variants = [
          {
            name,
            price: { amount: options.price },
          },
        ];
      }

      const data = await api.updateProduct(getOrgId(), uuid, productData);
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.green(`\n  Product updated successfully!`));
      console.log(`  UUID : ${chalk.cyan(uuid)}`);
      console.log(`  Name : ${chalk.bold(name)}`);
      if (options.price != null) {
        console.log(`  Price: ${chalk.cyan(options.price)}`);
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

productsCmd
  .command('delete <uuid>')
  .description('Delete a product by UUID')
  .action(async (uuid) => {
    requireConfig();
    const spinner = ora(`Deleting product ${uuid}...`).start();
    try {
      await api.deleteProduct(getOrgId(), uuid);
      spinner.stop();
      console.log(chalk.green(`\n  Product ${chalk.cyan(uuid)} deleted.\n`));
    } catch (err) {
      spinner.stop();
      handleError(err);
    }
  });

// ─── Categories Commands ─────────────────────────────────────────────────────

const categoriesCmd = program.command('categories').description('Manage product categories');

categoriesCmd
  .command('list')
  .description('List all categories')
  .option('--json', 'Output raw JSON')
  .action(async (options) => {
    requireConfig();
    const spinner = options.json ? null : ora('Fetching categories...').start();
    try {
      const data = await api.listCategories(getOrgId());
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      const categories = Array.isArray(data) ? data : (data.categories || []);
      if (categories.length === 0) {
        console.log(chalk.yellow('No categories found.'));
        return;
      }

      console.log(chalk.bold(`\n  Categories (${categories.length})\n`));
      for (const c of categories) {
        console.log(`  ${chalk.cyan(c.uuid || c.id || '')}  ${chalk.bold(c.name)}`);
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

categoriesCmd
  .command('delete <uuid>')
  .description('Delete a category by UUID')
  .action(async (uuid) => {
    requireConfig();
    const spinner = ora(`Deleting category ${uuid}...`).start();
    try {
      await api.deleteCategory(getOrgId(), uuid);
      spinner.stop();
      console.log(chalk.green(`\n  Category ${chalk.cyan(uuid)} deleted.\n`));
    } catch (err) {
      spinner.stop();
      handleError(err);
    }
  });

// ─── Discounts Commands ──────────────────────────────────────────────────────

const discountsCmd = program.command('discounts').description('Manage product discounts');

discountsCmd
  .command('list')
  .description('List all discounts')
  .option('--json', 'Output raw JSON')
  .action(async (options) => {
    requireConfig();
    const spinner = options.json ? null : ora('Fetching discounts...').start();
    try {
      const data = await api.listDiscounts(getOrgId());
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      const discounts = Array.isArray(data) ? data : (data.discounts || []);
      if (discounts.length === 0) {
        console.log(chalk.yellow('No discounts found.'));
        return;
      }

      console.log(chalk.bold(`\n  Discounts (${discounts.length})\n`));
      for (const d of discounts) {
        const value = d.percentage != null
          ? chalk.cyan(`${d.percentage}%`)
          : d.amount?.amount != null
            ? chalk.cyan(`${(d.amount.amount / 100).toFixed(2)} ${d.amount.currencyId || ''}`)
            : chalk.dim('(no value)');
        console.log(`  ${chalk.white(d.uuid || d.id || '')}  ${chalk.bold(d.name)}  ${value}`);
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

discountsCmd
  .command('delete <uuid>')
  .description('Delete a discount by UUID')
  .action(async (uuid) => {
    requireConfig();
    const spinner = ora(`Deleting discount ${uuid}...`).start();
    try {
      await api.deleteDiscount(getOrgId(), uuid);
      spinner.stop();
      console.log(chalk.green(`\n  Discount ${chalk.cyan(uuid)} deleted.\n`));
    } catch (err) {
      spinner.stop();
      handleError(err);
    }
  });

// ─── Images Commands ─────────────────────────────────────────────────────────

const imagesCmd = program.command('images').description('Manage product library images');

imagesCmd
  .command('list')
  .description('List all images in the product library')
  .option('--json', 'Output raw JSON')
  .action(async (options) => {
    requireConfig();
    const spinner = options.json ? null : ora('Fetching images...').start();
    try {
      const data = await api.listImages(getOrgId());
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      const images = Array.isArray(data) ? data : (data.images || []);
      if (images.length === 0) {
        console.log(chalk.yellow('No images found.'));
        return;
      }

      console.log(chalk.bold(`\n  Images (${images.length})\n`));
      for (const img of images) {
        console.log(`  ${chalk.cyan(img.imageUrl || img.url || img.id || '')}  ${chalk.dim(img.imageLookupKey || img.uuid || '')}`);
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

// ─── Import Commands ─────────────────────────────────────────────────────────

const importCmd = program.command('import').description('Product import operations');

importCmd
  .command('status')
  .description('Get the current import job status')
  .option('--json', 'Output raw JSON')
  .action(async (options) => {
    requireConfig();
    const spinner = options.json ? null : ora('Fetching import status...').start();
    try {
      const data = await api.getImportStatus(getOrgId());
      if (spinner) spinner.stop();

      if (options.json) {
        printJson(data);
        return;
      }

      console.log(chalk.bold('\n  Import Status\n'));
      if (data.status) console.log(`  Status    : ${chalk.cyan(data.status)}`);
      if (data.jobId) console.log(`  Job ID    : ${data.jobId}`);
      if (data.created) console.log(`  Created   : ${data.created}`);
      if (data.updated) console.log(`  Updated   : ${data.updated}`);
      if (data.errors?.length) {
        console.log(`  Errors    : ${chalk.red(data.errors.length)}`);
        for (const e of data.errors.slice(0, 5)) {
          console.log(`    - ${typeof e === 'object' ? JSON.stringify(e) : e}`);
        }
      }
      console.log('');
    } catch (err) {
      if (spinner) spinner.stop();
      handleError(err);
    }
  });

export { program };
