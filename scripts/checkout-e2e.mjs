/**
 * Full Store checkout smoke (manual payment).
 * Usage: MEDUSA_PUBLISHABLE_KEY=pk_... node scripts/checkout-e2e.mjs
 */
import { createRequire } from "module"
import path from "path"
import { fileURLToPath } from "url"

const require = createRequire(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "../apps/storefront/package.json")
)

const baseUrl = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
const key = process.env.MEDUSA_PUBLISHABLE_KEY
if (!key) {
  console.error("Set MEDUSA_PUBLISHABLE_KEY")
  process.exit(1)
}

async function api(method, pathName, body) {
  const res = await fetch(`${baseUrl}${pathName}`, {
    method,
    headers: {
      "content-type": "application/json",
      "x-publishable-api-key": key,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = { raw: text }
  }
  if (!res.ok) {
    console.error(method, pathName, res.status, JSON.stringify(json, null, 2))
    throw new Error(`${method} ${pathName} failed: ${res.status}`)
  }
  return json
}

const regions = await api("GET", "/store/regions")
const region = regions.regions[0]
console.log("region", region.id, region.currency_code)

const products = await api("GET", "/store/products?limit=5")
const product = products.products[0]
const variantId = product.variants[0].id
console.log("product", product.title, variantId)

let cart = (await api("POST", "/store/carts", { region_id: region.id })).cart
console.log("cart", cart.id)

cart = (
  await api("POST", `/store/carts/${cart.id}/line-items`, {
    variant_id: variantId,
    quantity: 1,
  })
).cart
console.log("items", cart.items?.length)

cart = (
  await api("POST", `/store/carts/${cart.id}`, {
    email: "customer.demo@example.com",
    shipping_address: {
      first_name: "Demo",
      last_name: "Customer",
      address_1: "123 Demo Street",
      city: "Ho Chi Minh City",
      country_code: "vn",
      postal_code: "700000",
      phone: "0900000000",
    },
  })
).cart
console.log("address set")

const shippingOptions = await api(
  "GET",
  `/store/shipping-options?cart_id=${cart.id}`
)
const option = shippingOptions.shipping_options?.[0]
if (!option) throw new Error("No shipping options")
console.log("shipping option", option.id, option.name)

cart = (
  await api("POST", `/store/carts/${cart.id}/shipping-methods`, {
    option_id: option.id,
  })
).cart
console.log("shipping method set")

const paymentProviders = await api(
  "GET",
  `/store/payment-providers?region_id=${region.id}`
)
console.log(
  "payment providers",
  paymentProviders.payment_providers?.map((p) => p.id)
)

await api("POST", `/store/payment-collections`, {
  cart_id: cart.id,
})

const collection = (
  await api("GET", `/store/carts/${cart.id}`, undefined)
)
// refresh cart
cart = (await api("GET", `/store/carts/${cart.id}`)).cart

const paymentCollectionId = cart.payment_collection?.id
if (!paymentCollectionId) {
  // create session via initiate payment
  console.log("cart payment_collection missing, trying initiate")
}

const session = await api(
  "POST",
  `/store/payment-collections/${cart.payment_collection.id}/payment-sessions`,
  { provider_id: "pp_system_default" }
)
console.log("payment session created")

const completed = await api("POST", `/store/carts/${cart.id}/complete`, {})
console.log(
  "COMPLETE",
  completed.type,
  completed.order?.id || completed.cart?.id || JSON.stringify(completed).slice(0, 200)
)

if (completed.type === "order" && completed.order?.id) {
  console.log("ORDER_ID=" + completed.order.id)
  console.log("ORDER_EMAIL=" + completed.order.email)
  console.log("ORDER_TOTAL=" + completed.order.total)
  console.log("ORDER_CURRENCY=" + completed.order.currency_code)
  process.exit(0)
}

console.error("Checkout did not return an order")
process.exit(1)
