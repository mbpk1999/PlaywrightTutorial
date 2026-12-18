const {test: base, expect, request} = require('@playwright/test');

const username = 'Gojo Sataru';
const URL = 'https://eventhub.rahulshettyacademy.com/login';
const email = 'gojo.sataru@example.com';
const password = 'Password@123';
const createEventPayload = {
  title: "Playwright DEMO Event",
  description: "A premier technology conference.",
  category: "Conference",
  venue: "Bangalore International Centre",
  city: "Bangalore",
  eventDate: "2026-12-30T09:00:00.000Z",
  price: 1500,
  totalSeats: 500,
  imageUrl: "https://example.com/banner.jpg"
}

exports.EventHubFixtures = base.test.extend(
    {
        loginEventHub: async({browser}, use) => {
            const context = await browser.newContext();
            const page = await context.newPage();
            await page.goto(URL);
            await page.getByPlaceholder('you@email.com').fill(email);
            await page.getByPlaceholder('••••••').fill(password);
            await page.getByRole('button').click();
            await expect(page).toHaveURL('https://eventhub.rahulshettyacademy.com/');
            await expect(page.locator('#user-email-display')).toHaveText(email);
            await use(page);
        },

        createEvent: async({loginEventHub}, use) => {
            let token;
            const URL = 'https://api.eventhub.rahulshettyacademy.com/api/auth/login';
            const loginPayload = {email: "gojo.sataru@example.com", password: "Password@123"};
            const apiContext = await request.newContext();
                //Login to EventHub API and get the token
                const loginResponse = await apiContext.post(URL,
                    {
                        data: loginPayload
                    }
                )
                expect(loginResponse.ok()).toBeTruthy();
                const loginResponseJson = await loginResponse.json();
                token = loginResponseJson.token;
                console.log("Token:", token);

                const createEventResponse = await apiContext.post('https://api.eventhub.rahulshettyacademy.com/api/events', 
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        data: createEventPayload
                    }
                );
                expect(createEventResponse.ok()).toBeTruthy();
                const createEventResponseJson = await createEventResponse.json();
                const createdEventID = createEventResponseJson.data.id;
                console.log("Created Event ID:", createdEventID);
                const createdEventName = createEventResponseJson.data.title;
                console.log("Created Event Name:", createdEventName);
                await use({createdEventID, createdEventName});
        }

    });