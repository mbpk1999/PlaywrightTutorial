import {test, expect, request} from '@playwright/test';
import {customtest} from './UtilityPack/Fixture.js';


customtest('ShoppingE2EusingWebAPI', async ({page, createOrder}) => {

    
    // Login to the application
    page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    }, createOrder.token);
    await page.goto('https://rahulshettyacademy.com/client');
    await expect(page).toHaveURL('https://rahulshettyacademy.com/client/#/dashboard/dash');
     

    // Go to Orders page and verify the order is listed
    await page.getByRole('button', { name: 'Orders'}).click();
    await page.locator('table.ng-star-inserted tr').first().waitFor();
    const OrderList = await page.locator('table.ng-star-inserted tbody tr');
    // for(const orderRow of OrderList)
    // {
    //     const orderIdText = await orderRow.locator('th').textContent();
    //     if(orderIdText.trim() === createOrder.OrderId)
    //     {
    //         console.log('Order found in history.');
    //         await orderRow.locator('button:has-text("View")').click();
    //         break;
    //     }
    // }
    await OrderList.filter({hasText: createOrder.OrderId}).first().locator('button:has-text("View")').click();

    // Validate Order Summary
    const OrderSummaryId = await page.locator('.col-md-6 .-main').textContent();
    console.log('Order Summary ID:', OrderSummaryId);
    expect(OrderSummaryId.trim()).toEqual(createOrder.OrderId);
    await page.pause(); 

});



