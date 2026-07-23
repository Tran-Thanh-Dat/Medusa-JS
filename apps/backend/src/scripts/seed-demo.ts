import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  MedusaError,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows";

const DEMO_SALES_CHANNEL_NAME = "Vietnam Demo Sales Channel";
const DEMO_PUBLISHABLE_KEY_TITLE = "Vietnam Demo Publishable Key";
const DEMO_STORE_NAME = "Vietnam Demo Store";
const DEMO_REGION_NAME = "Vietnam";
const DEMO_STOCK_LOCATION_NAME = "Ho Chi Minh City Warehouse";

const DEMO_PRODUCTS = [
  {
    title: "Laptop Demo",
    handle: "laptop-demo",
    description: "Demo laptop for Medusa POC — suitable for development and testing.",
    sku: "DEMO-LAPTOP-001",
    priceVnd: 25_000_000,
  },
  {
    title: "Mechanical Keyboard",
    handle: "mechanical-keyboard",
    description: "Mechanical keyboard demo product with tactile switches.",
    sku: "DEMO-KB-001",
    priceVnd: 3_500_000,
  },
  {
    title: "Wireless Mouse",
    handle: "wireless-mouse",
    description: "Wireless mouse demo product for office and gaming.",
    sku: "DEMO-MOUSE-001",
    priceVnd: 850_000,
  },
  {
    title: "27-inch Monitor",
    handle: "27-inch-monitor",
    description: "27-inch display demo product for productivity setups.",
    sku: "DEMO-MONITOR-27",
    priceVnd: 12_000_000,
  },
  {
    title: "Wireless Headphone",
    handle: "wireless-headphone",
    description: "Wireless headphone demo product with noise cancellation.",
    sku: "DEMO-HEADPHONE-001",
    priceVnd: 4_500_000,
  },
] as const;

async function findExistingByField(
  container: MedusaContainer,
  entity: string,
  fields: string[],
  filter: Record<string, unknown>
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity,
    fields,
    filters: filter,
  });
  return data?.[0] ?? null;
}

export default async function seedDemo({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  );

  logger.info("Starting Vietnam demo seed (idempotent)...");

  // --- Sales channel ---
  let salesChannel = await findExistingByField(
    container,
    "sales_channel",
    ["id", "name"],
    { name: DEMO_SALES_CHANNEL_NAME }
  );

  if (!salesChannel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: {
        salesChannelsData: [
          {
            name: DEMO_SALES_CHANNEL_NAME,
            description: "Demo sales channel for Vietnam POC",
          },
        ],
      },
    });
    salesChannel = result[0];
    logger.info(`Created sales channel: ${salesChannel.name}`);
  } else {
    logger.info(`Sales channel already exists: ${salesChannel.name}`);
  }

  // --- Publishable API key ---
  let publishableApiKey = await findExistingByField(
    container,
    "api_key",
    ["id", "title", "token"],
    { title: DEMO_PUBLISHABLE_KEY_TITLE }
  );

  if (!publishableApiKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: DEMO_PUBLISHABLE_KEY_TITLE,
            type: "publishable",
            created_by: "",
          },
        ],
      },
    });
    publishableApiKey = result[0];
    logger.info(`Created publishable API key: ${publishableApiKey.title}`);
  } else {
    logger.info(`Publishable API key already exists: ${publishableApiKey.title}`);
  }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [salesChannel.id],
    },
  });

  // --- Store ---
  const { data: existingStores } = await query.graph({
    entity: "store",
    fields: ["id", "name"],
  });

  if (!existingStores?.length) {
    await createStoresWorkflow(container).run({
      input: {
        stores: [
          {
            name: DEMO_STORE_NAME,
            supported_currencies: [
              { currency_code: "vnd", is_default: true },
            ],
            default_sales_channel_id: salesChannel.id,
          },
        ],
      },
    });
    logger.info(`Created store: ${DEMO_STORE_NAME}`);
  } else {
    logger.info("Store already exists — skipping store creation");
  }

  // --- Region (Vietnam / VND) ---
  let region = await findExistingByField(
    container,
    "region",
    ["id", "name", "currency_code"],
    { name: DEMO_REGION_NAME }
  );

  if (!region) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: DEMO_REGION_NAME,
            currency_code: "vnd",
            countries: ["vn"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    region = result[0];
    logger.info(`Created region: ${region.name} (VND)`);
  } else {
    logger.info(`Region already exists: ${region.name}`);
  }

  // --- Tax region ---
  const existingTax = await findExistingByField(
    container,
    "tax_region",
    ["id"],
    { country_code: "vn" }
  );

  if (!existingTax) {
    await createTaxRegionsWorkflow(container).run({
      input: [{ country_code: "vn", provider_id: "tp_system" }],
    });
    logger.info("Created tax region for VN");
  }

  // --- Stock location ---
  let stockLocation = await findExistingByField(
    container,
    "stock_location",
    ["id", "name"],
    { name: DEMO_STOCK_LOCATION_NAME }
  );

  if (!stockLocation) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: DEMO_STOCK_LOCATION_NAME,
            address: {
              city: "Ho Chi Minh City",
              country_code: "VN",
              address_1: "123 Demo Street",
            },
          },
        ],
      },
    });
    stockLocation = result[0];
    logger.info(`Created stock location: ${stockLocation.name}`);
  } else {
    logger.info(`Stock location already exists: ${stockLocation.name}`);
  }

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  });

  // --- Shipping profile ---
  let shippingProfile = (
    await query.graph({
      entity: "shipping_profile",
      fields: ["id", "name"],
    })
  ).data?.[0];

  if (!shippingProfile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: {
        data: [
          {
            name: "Default Shipping Profile",
            type: "default",
          },
        ],
      },
    });
    shippingProfile = result[0] as typeof shippingProfile;
    logger.info(`Created shipping profile: ${shippingProfile.name ?? shippingProfile.id}`);
  } else {
    logger.info(`Shipping profile already exists: ${shippingProfile.id}`);
  }

  // --- Fulfillment set + shipping option ---
  let fulfillmentSet = (
    await query.graph({
      entity: "fulfillment_set",
      fields: ["id", "name", "service_zones.id"],
      filters: { name: "Vietnam Demo Delivery" },
    })
  ).data?.[0]

  if (!fulfillmentSet) {
    fulfillmentSet = (await fulfillmentModuleService.createFulfillmentSets({
      name: "Vietnam Demo Delivery",
      type: "shipping",
      service_zones: [
        {
          name: "Vietnam",
          geo_zones: [{ country_code: "vn", type: "country" }],
        },
      ],
    })) as typeof fulfillmentSet
    logger.info("Created fulfillment set: Vietnam Demo Delivery")
  } else {
    logger.info("Fulfillment set already exists — skipping create")
  }

  try {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    })
  } catch {
    // already linked
  }

  try {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    })
  } catch {
    // already linked
  }

  const serviceZoneId =
    fulfillmentSet.service_zones?.[0]?.id ??
    (
      await query.graph({
        entity: "fulfillment_set",
        fields: ["id", "service_zones.id"],
        filters: { id: fulfillmentSet.id },
      })
    ).data?.[0]?.service_zones?.[0]?.id

  const existingShippingOption = (
    await query.graph({
      entity: "shipping_option",
      fields: ["id", "name"],
      filters: { name: "Standard Shipping Vietnam" },
    })
  ).data?.[0]

  if (!existingShippingOption) {
    if (!serviceZoneId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Missing service zone for Vietnam Demo Delivery"
      )
    }
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Standard Shipping Vietnam",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: serviceZoneId,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Standard",
            description: "Giao hàng 3-5 ngày.",
            code: "standard-vn",
          },
          prices: [{ currency_code: "vnd", amount: 50_000 }],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
      ],
    })
    logger.info("Created shipping option: Standard Shipping Vietnam")
  } else {
    logger.info(`Shipping option already exists: ${existingShippingOption.id}`)
  }

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [salesChannel.id],
    },
  });

  // --- Products (idempotent by handle) ---
  const productsToCreate: Record<string, unknown>[] = [];

  for (const demo of DEMO_PRODUCTS) {
    const existing = await findExistingByField(
      container,
      "product",
      ["id", "handle"],
      { handle: demo.handle }
    );

    if (existing) {
      logger.info(`Product already exists: ${demo.handle}`);
      continue;
    }

    productsToCreate.push({
      title: demo.title,
      handle: demo.handle,
      description: demo.description,
      status: ProductStatus.PUBLISHED,
      shipping_profile_id: shippingProfile.id,
      options: [{ title: "Default", values: ["Standard"] }],
      variants: [
        {
          title: "Standard",
          sku: demo.sku,
          options: { Default: "Standard" },
          prices: [
            { amount: demo.priceVnd, currency_code: "vnd" },
          ],
        },
      ],
      sales_channels: [{ id: salesChannel.id }],
    });
  }

  if (productsToCreate.length > 0) {
    await createProductsWorkflow(container).run({
      input: { products: productsToCreate as any },
    });
    logger.info(`Created ${productsToCreate.length} demo product(s)`);
  } else {
    logger.info("All demo products already exist — skipping");
  }

  // --- Inventory levels for new items ---
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku"],
  });

  const demoSkus: readonly string[] = DEMO_PRODUCTS.map((p) => p.sku);
  const demoInventoryItems = inventoryItems.filter(
    (item) => typeof item.sku === "string" && demoSkus.includes(item.sku)
  );

  if (demoInventoryItems.length > 0) {
    const { data: existingLevels } = await query.graph({
      entity: "inventory_level",
      fields: ["id", "inventory_item_id", "location_id"],
      filters: { location_id: stockLocation.id },
    });

    const existingItemIds = new Set(
      existingLevels?.map((l) => l.inventory_item_id) ?? []
    );

    const levelsToCreate = demoInventoryItems
      .filter((item) => !existingItemIds.has(item.id))
      .map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: 100,
        inventory_item_id: item.id,
      }));

    if (levelsToCreate.length > 0) {
      await createInventoryLevelsWorkflow(container).run({
        input: { inventory_levels: levelsToCreate },
      });
      logger.info(`Set inventory for ${levelsToCreate.length} item(s)`);
    }
  }

  logger.info("Vietnam demo seed completed.");
  logger.info(
    `Publishable API key token (copy to storefront .env.local): ${publishableApiKey.token ?? "(retrieve from Admin > Settings > Publishable API Keys)"}`
  );
}
