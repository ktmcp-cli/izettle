# iZettle Product Library CLI

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
> — Peter Steinberger, Founder of OpenClaw

`@ktmcp-cli/izettle` is an unofficial, production-ready command-line interface for the iZettle Product Library API. Manage products, categories, discounts, and inventory from your terminal.

> **Unofficial**: This CLI is not affiliated with or endorsed by iZettle or Zettle by PayPal.

---

## Installation

```bash
npm install -g @ktmcp-cli/izettle
```

Or run without installing:

```bash
npx @ktmcp-cli/izettle --help
```

---

## Quick Start

### 1. Configure credentials

```bash
izettle config set --api-key YOUR_BEARER_TOKEN --org-id YOUR_ORG_UUID
```

### 2. Verify configuration

```bash
izettle config show
```

### 3. List your products

```bash
izettle products list
```

---

## Commands

### Configuration

```bash
# Set API key and organization UUID
izettle config set --api-key <token> --org-id <uuid>

# Show current configuration (API key is masked)
izettle config show

# Clear all saved configuration
izettle config clear
```

### Products

```bash
# List all products
izettle products list

# List with a limit
izettle products list --limit 20

# Output raw JSON
izettle products list --json

# Get a specific product
izettle products get <uuid>
izettle products get <uuid> --json

# Create a new product (price in minor currency units, e.g. cents)
izettle products create "Coffee" 350
izettle products create "Coffee" 350 --description "Fresh brewed coffee" --sku COFFEE-001

# Update a product name
izettle products update <uuid> "New Name"

# Update name and price
izettle products update <uuid> "New Name" --price 400

# Delete a product
izettle products delete <uuid>
```

### Categories

```bash
# List all categories
izettle categories list
izettle categories list --json

# Delete a category
izettle categories delete <uuid>
```

### Discounts

```bash
# List all discounts
izettle discounts list
izettle discounts list --json

# Delete a discount
izettle discounts delete <uuid>
```

### Images

```bash
# List all library images
izettle images list
izettle images list --json
```

### Import

```bash
# Check import job status
izettle import status
izettle import status --json
```

---

## API Reference

Base URL: `https://products.izettle.com`

All endpoints require the `/organizations/{organizationUuid}/` path prefix. The organization UUID is read automatically from your saved configuration.

Authentication uses a Bearer token in the `Authorization` header.

| Command | Method | Endpoint |
|---|---|---|
| `products list` | GET | `/organizations/{orgId}/products/v2` |
| `products get` | GET | `/organizations/{orgId}/products/v2/{uuid}` |
| `products create` | POST | `/organizations/{orgId}/products/v2` |
| `products update` | PUT | `/organizations/{orgId}/products/v2/{uuid}` |
| `products delete` | DELETE | `/organizations/{orgId}/products/v2/{uuid}` |
| `categories list` | GET | `/organizations/{orgId}/categories/v2` |
| `categories delete` | DELETE | `/organizations/{orgId}/categories/v2/{uuid}` |
| `discounts list` | GET | `/organizations/{orgId}/discounts` |
| `discounts delete` | DELETE | `/organizations/{orgId}/discounts/{uuid}` |
| `images list` | GET | `/organizations/{orgId}/images` |
| `import status` | GET | `/organizations/{orgId}/import/status` |

---

## Examples

### Pipe JSON output to jq

```bash
# Get all product names
izettle products list --json | jq '.[].name'

# Find products by name
izettle products list --json | jq '.[] | select(.name | contains("Coffee"))'

# Extract UUIDs
izettle products list --json | jq -r '.[].uuid'
```

### Scripting

```bash
# Delete all categories (use with care)
izettle categories list --json | jq -r '.[].uuid' | xargs -I{} izettle categories delete {}

# Export product list to CSV
izettle products list --json | jq -r '.[] | [.uuid, .name, (.variants[0].price.amount // 0)] | @csv' > products.csv
```

---

## Configuration Storage

Configuration is stored securely using the system's native config directory:

- **macOS**: `~/Library/Preferences/ktmcp-izettle/`
- **Linux**: `~/.config/ktmcp-izettle/`
- **Windows**: `%APPDATA%\ktmcp-izettle\`

---

## License

MIT — Copyright 2024 KTMCP

---

## Links

- Homepage: https://killthemcp.com/izettle-cli
- Issues: https://github.com/ktmcp-cli/izettle/issues
- iZettle API Docs: https://developer.zettle.com/docs/api/product-library


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
