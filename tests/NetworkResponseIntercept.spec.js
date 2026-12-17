import {expect} from '@playwright/test';
import {customtest} from './UtilityPack/Fixture.js';

const fakeOrderResponse = {data:[],message:"No Orders"};
customtest('NetworkResponseIntercept', async ({authenticatedPage}) => {

    await authenticatedPage.route("https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*",
        async route => {
            const response  = await route.fetch();
            await route.fulfill({response, json: fakeOrderResponse});
        }
    )
    await authenticatedPage.getByRole('button', { name: 'Orders'}).click();
    await authenticatedPage.waitForResponse("https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*");
    expect(authenticatedPage.locator('.mt-4')).toContainText('You have No Orders to show at this time');
    console.log('Order Display', await authenticatedPage.locator('.mt-4').textContent());
});