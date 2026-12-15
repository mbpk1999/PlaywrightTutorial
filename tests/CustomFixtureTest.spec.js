const {expect} = require('@playwright/test');
const {customtest} = require('./UtilityPack/Fixture.js');


customtest('Create and Validate Order using Custom Fixture', async ({authenticatedPage, createOrder, TestDataForOrder}) => {
    await authenticatedPage.goto('https://rahulshettyacademy.com/client');
    await authenticatedPage.getByRole('button', { name: 'Orders'}).click();
    await authenticatedPage.locator('table.ng-star-inserted tr').first().waitFor();
    await expect(authenticatedPage.getByText(createOrder.OrderId)).toBeVisible();

    console.log('Test Data for Order:', TestDataForOrder);
});