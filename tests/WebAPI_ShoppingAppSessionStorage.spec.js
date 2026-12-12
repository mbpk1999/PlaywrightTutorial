import {test, expect, request} from '@playwright/test';

let WebContext;
test.beforeAll(async ({browser})=>{

    // Login to the application and save the storage state to a file
    const context = await browser.newContext();
    const page = await context.newPage();
     const Email = page.locator('#userEmail');
     const Password = page.locator('#userPassword');
     const LoginButton = page.locator('#login');

    await page.goto('https://rahulshettyacademy.com/client');
    await Email.fill('gojo.satoru@example.com');
    await Password.fill('Password123');
    await LoginButton.click();
    await page.waitForLoadState('networkidle');
    await context.storageState({path: 'state.json'});
    WebContext = await browser.newContext({storageState: 'state.json'});

})

test('ShoppingE2EviaSessionStorage', async () => {

    // Login to the application
    const page = await WebContext.newPage();
    await page.goto('https://rahulshettyacademy.com/client');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash');

    // Add product to cart
    await page.waitForLoadState('networkidle');
    await page.locator('.container .card-body').first().waitFor();
    const CardItems = page.locator('.container .card-body');
    console.log('All Card Titles:' , await CardItems.locator('b').allTextContents());
    const SearchItem = 'iphone 13 pro';
    const count = await CardItems.count();
    for(let i=0; i<count; i++)
    {
        const cardTitle = await CardItems.nth(i).locator('b').textContent();
        if(cardTitle.trim() === SearchItem)
        {
            await CardItems.nth(i).locator('text= Add To Cart').click();
            break;
        }
    }

    // Go to cart and verify the product is added
    await page.locator('[routerlink*="cart"]').click();
    await page.locator('div li').first().waitFor();
    const cartItemCheck = await page.locator('h3:has-text("iphone 13 pro")').isVisible();
    console.log('Cart Item Check:', cartItemCheck);
    expect(cartItemCheck).toBeTruthy();
    await page.locator('text=Checkout').click();

    //Add Payment details and place order
        //Personal Information
    await page.waitForLoadState('networkidle');
    await page.locator('div.field').filter({hasText: 'Credit Card Number '}).locator('input').fill('1234 5678 9012 3456');
    await page.locator('div.field').filter({hasText: 'Expiry Date '}).locator('select').first().selectOption('12');
    await page.locator('div.field').filter({hasText: 'Expiry Date '}).locator('select').last().selectOption('30');
    await page.locator('div.field').filter({hasText: 'CVV Code '}).locator('input').fill('123');
    await page.locator('div.field').filter({hasText: 'Name on Card '}).locator('input').fill('Gojo Satoru');
    await page.locator('div.field').filter({hasText: 'Apply Coupon '}).locator('input').fill('rahulshettyacademy');
    await page.locator('button:has-text("Apply Coupon")').click();
    await page.locator('div.field').filter({hasText: 'Apply Coupon '}).locator('p').waitFor();
    console.log('Coupon Status:', await page.locator('div.field').filter({hasText: 'Apply Coupon '}).locator('p').textContent());
    await expect(page.locator('div.field').filter({hasText: 'Apply Coupon '}).locator('p')).toHaveText('* Coupon Applied');

        //Address Information
    await expect(page.locator(".details__user label")).toHaveText('gojo.satoru@example.com');
    await page.locator("[placeholder*='Country']").pressSequentially("Ind");
    await page.locator('section .ta-item').first().waitFor();
    const CountryList = await page.locator('section .ta-item').all();
    for(const country of CountryList)
    {
        const countryName = await country.textContent();
        if(countryName.trim() === 'India')
        {
            await country.click();
            break;
        }
    }
    await page.locator('text=Place Order').click();

    // Verify order confirmation
    const OrderMsg = await page.locator('h1').textContent();
    expect(OrderMsg.trim()).toEqual('Thankyou for the order.');
    const RawOrderId = await page.locator('.em-spacer-1 .ng-star-inserted').textContent();
    const OrderId = RawOrderId.split('|')[1].trim();
    console.log('Order ID:', OrderId);

    // Go to Orders page and verify the order is listed
    await page.locator('text= Orders History Page ').click();
    await page.locator('table.ng-star-inserted tr').first().waitFor();
    const OrderList = await page.locator('table.ng-star-inserted tbody tr').all();
    for(const orderRow of OrderList)
    {
        const orderIdText = await orderRow.locator('th').textContent();
        if(orderIdText.trim() === OrderId)
        {
            console.log('Order found in history.');
            await orderRow.locator('button:has-text("View")').click();
            break;
        }
    }

    // Validate Order Summary
    const OrderSummaryId = await page.locator('.col-md-6 .-main').textContent();
    console.log('Order Summary ID:', OrderSummaryId);
    expect(OrderSummaryId.trim()).toEqual(OrderId);
    await page.pause();

});