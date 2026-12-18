const {test, expect, request} = require('@playwright/test');


let token;
let invalidUserToken;
let bookedEventID;
const URL = 'https://api.eventhub.rahulshettyacademy.com/api/auth/login';
const getAllEventsURL = 'https://api.eventhub.rahulshettyacademy.com/api/events?page=1&limit=12';
const bookEventURL = 'https://api.eventhub.rahulshettyacademy.com/api/bookings';
const loginPayload = {email: "gojo.sataru@example.com", password: "Password@123"};
const invalidUserLoginPayload = {email: "naruto.uzumaki@example.com", password: "Password@123"};
const bookEventPayload = {
  customerName: "Gojo Sataru",
  customerEmail: "gojo.sataru@example.com",
  customerPhone: "1234567890",
  quantity: 2
};

test.beforeAll(async() =>{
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

    //Login to EventHub API using secondary/invalid user and get the token
    const InvalidloginResponse = await apiContext.post(URL,
        {
            data: invalidUserLoginPayload
        }
    )
    expect(InvalidloginResponse.ok()).toBeTruthy();
    const InvalidloginResponseJson = await InvalidloginResponse.json();
    invalidUserToken = InvalidloginResponseJson.token;
    console.log("Invalid User Token:", invalidUserToken);

    //Get all events using the token and store the first event ID for further use
    const allEventsResponse = await apiContext.get(getAllEventsURL, 
        {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });
    expect(allEventsResponse.ok()).toBeTruthy();
    const allEventsResponseJson = await allEventsResponse.json();
    console.log("First Event:", allEventsResponseJson.data[0]);
    const eventID = allEventsResponseJson.data[0].id;

    //Book the first event using the token and event ID
    const bookEventResponse = await apiContext.post(bookEventURL, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        data: {
            ...bookEventPayload,
            eventId: eventID
        }
    });
    expect(bookEventResponse.ok()).toBeTruthy();
    const bookEventResponseJson = await bookEventResponse.json();
    bookedEventID = bookEventResponseJson.data.id;
    console.log("Booked Event ID:", bookedEventID);
})

test('Check Booked Event using valid token', async ({page}) => {
    //Set the token in local storage and navigate to the EventHub dashboard
    page.addInitScript(value => {
        window.localStorage.setItem('eventhub_token', value);
    }, token);
    await page.goto(`https://eventhub.rahulshettyacademy.com/bookings/${bookedEventID}`);
    await page.waitForLoadState('networkidle');
    await expect(page.getByText(`#${bookedEventID}`, { exact: true })).toBeVisible();
});

test('Check Booked Event using invalid token', async ({page}) => {
    //Set an invalid token in local storage and navigate to the EventHub dashboard
    page.addInitScript(value => {
        window.localStorage.setItem('eventhub_token', value);
    }, invalidUserToken);
    await page.goto(`https://eventhub.rahulshettyacademy.com/bookings/${bookedEventID}`);
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('You are not authorized to view this booking.', { exact: true })).toBeVisible();
});