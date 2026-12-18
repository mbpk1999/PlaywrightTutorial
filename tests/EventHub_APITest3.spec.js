const{EventHubFixtures} = require("./UtilityPack/EventHubFixtures");
const {expect} = require("@playwright/test");

EventHubFixtures("Create Event API Test", async ({loginEventHub, createEvent}) => {
    await loginEventHub.locator('#nav-events').click();
    await expect(loginEventHub.getByText(createEvent.createdEventName)).toBeVisible();
});
