# Commerce Flow Test — Product → Cart → Checkout → Order

Manual browser test checklist for Vietnam demo POC.

## Prerequisites

- [ ] Backend running: http://localhost:9000
- [ ] Admin accessible: http://localhost:9000/app
- [ ] Storefront running: http://localhost:8000
- [ ] Demo seed completed: `pnpm seed:demo`
- [ ] Storefront `.env.local` has valid publishable key
- [ ] `NEXT_PUBLIC_DEFAULT_REGION=vn`

---

## 1. Product listing

| Step | Action | Expected | Pass |
|------|--------|----------|------|
| 1.1 | Open http://localhost:8000 | Redirects to `/vn/` | |
| 1.2 | Navigate to Store | Product grid loads | |
| 1.3 | Count products | At least 5 demo products visible | |
| 1.4 | Check prices | Prices shown in VND | |

## 2. Product detail

| Step | Action | Expected | Pass |
|------|--------|----------|------|
| 2.1 | Open a product (e.g. Laptop Demo) | PDP loads | |
| 2.2 | Select variant | Variant selectable | |
| 2.3 | Check price | VND price displayed | |
| 2.4 | Check inventory | In stock (qty > 0) | |

## 3. Cart

| Step | Action | Expected | Pass |
|------|--------|----------|------|
| 3.1 | Add product to cart | Success notification | |
| 3.2 | Open cart page | Line item visible | |
| 3.3 | Increase quantity | Subtotal updates | |
| 3.4 | Decrease quantity | Subtotal updates | |
| 3.5 | Remove and re-add | Cart reflects changes | |

## 4. Checkout

Use demo customer data:

```
Email: customer.demo@example.com
First name: Demo
Last name: Customer
Country: Vietnam
City: Ho Chi Minh City
Address: 123 Demo Street
Postal code: 700000
Phone: 0900000000
```

| Step | Action | Expected | Pass |
|------|--------|----------|------|
| 4.1 | Proceed to checkout | Checkout page loads | |
| 4.2 | Enter email | Accepted | |
| 4.3 | Enter shipping address | VN address accepted | |
| 4.4 | Select shipping method | Standard Shipping Vietnam available | |
| 4.5 | Select payment | Manual/system provider available | |
| 4.6 | Review order | Totals correct (VND) | |
| 4.7 | Complete order | Order confirmation page | |

## 5. Order verification (Admin)

| Step | Action | Expected | Pass |
|------|--------|----------|------|
| 5.1 | Login Admin | http://localhost:9000/app | |
| 5.2 | Open Orders | New order listed | |
| 5.3 | Check customer email | customer.demo@example.com | |
| 5.4 | Check line items | Correct product + qty | |
| 5.5 | Check shipping address | Ho Chi Minh City, VN | |
| 5.6 | Check currency | VND | |
| 5.7 | Check payment status | Recorded | |
| 5.8 | Check fulfillment status | Pending/created | |

---

## Failure logging template

If a step fails, record:

```
Step: 
API endpoint: 
HTTP status: 
Response body: 
Backend log excerpt: 
Browser console: 
```

Do not change multiple modules at once when debugging.

## Result

| Overall | Date | Tester |
|---------|------|--------|
| PASS / FAIL / PARTIAL | | |
