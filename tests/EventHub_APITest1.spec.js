const {expect} = require('@playwright/test');
const {EventHubFixtures} = require('./UtilityPack/EventHubFixtures.js');

const SIX_EVENTS_RESPONSE = {
  data: [
    { id: 1, title: 'Tech Summit 2025', category: 'Conference', eventDate: '2025-06-01T10:00:00.000Z', venue: 'HICC', city: 'Hyderabad', price: '999', totalSeats: 200, availableSeats: 150, imageUrl: null, isStatic: false },
    { id: 2, title: 'Rock Night Live',  category: 'Concert',    eventDate: '2025-06-05T18:00:00.000Z', venue: 'Palace Grounds', city: 'Bangalore', price: '1500', totalSeats: 500, availableSeats: 300, imageUrl: null, isStatic: false },
    { id: 3, title: 'IPL Finals',       category: 'Sports',     eventDate: '2025-06-10T19:30:00.000Z', venue: 'Chinnaswamy', city: 'Bangalore', price: '2000', totalSeats: 800, availableSeats: 50, imageUrl: null, isStatic: false },
    { id: 4, title: 'UX Design Workshop', category: 'Workshop', eventDate: '2025-06-15T09:00:00.000Z', venue: 'WeWork', city: 'Mumbai', price: '500', totalSeats: 50, availableSeats: 20, imageUrl: null, isStatic: false },
    { id: 5, title: 'Lollapalooza India', category: 'Festival', eventDate: '2025-06-20T12:00:00.000Z', venue: 'Mahalaxmi Racecourse', city: 'Mumbai', price: '3000', totalSeats: 5000, availableSeats: 2000, imageUrl: null, isStatic: false },
    { id: 6, title: 'AI & ML Expo',    category: 'Conference',  eventDate: '2025-06-25T10:00:00.000Z', venue: 'Bangalore International Exhibition Centre', city: 'Bangalore', price: '750', totalSeats: 300, availableSeats: 180, imageUrl: null, isStatic: false },
  ],
  pagination: { page: 1, totalPages: 1, total: 6, limit: 12 },
};

const FOUR_EVENTS_RESPONSE = {
  data: [
    { id: 1, title: 'Tech Summit 2025', category: 'Conference', eventDate: '2025-06-01T10:00:00.000Z', venue: 'HICC', city: 'Hyderabad', price: '999', totalSeats: 200, availableSeats: 150, imageUrl: null, isStatic: false },
    { id: 2, title: 'Rock Night Live',  category: 'Concert',    eventDate: '2025-06-05T18:00:00.000Z', venue: 'Palace Grounds', city: 'Bangalore', price: '1500', totalSeats: 500, availableSeats: 300, imageUrl: null, isStatic: false },
    { id: 3, title: 'IPL Finals',       category: 'Sports',     eventDate: '2025-06-10T19:30:00.000Z', venue: 'Chinnaswamy', city: 'Bangalore', price: '2000', totalSeats: 800, availableSeats: 50, imageUrl: null, isStatic: false },
    { id: 4, title: 'UX Design Workshop', category: 'Workshop', eventDate: '2025-06-15T09:00:00.000Z', venue: 'WeWork', city: 'Mumbai', price: '500', totalSeats: 50, availableSeats: 20, imageUrl: null, isStatic: false },
  ],
  pagination: { page: 1, totalPages: 1, total: 4, limit: 12 },
};

 
EventHubFixtures('SandBox Banner Visibility Check', async ({loginEventHub}) => {

    await loginEventHub.route('**/api/events**',
        async route => {
            const response = await route.fetch();
            await route.fulfill({response, json: SIX_EVENTS_RESPONSE});
        }
    )

    await loginEventHub.getByRole('button', { name: 'Explore All Events' }).click();
    await loginEventHub.waitForResponse('**/api/events**');
    await expect(loginEventHub.locator('#event-card').filter({ hasText: 'Tech Summit 2025' })).toBeVisible();
    await expect(loginEventHub.locator('#event-card')).toHaveCount(6);

    const bannerElement = loginEventHub.getByText(/sandbox holds up to/i);
    await expect(bannerElement).toBeVisible();
    await expect(bannerElement).toContainText('9 bookings');

});

EventHubFixtures('SandBox Banner is Not Visible Check', async ({loginEventHub}) => {

    await loginEventHub.route('**/api/events**',
        async route => {
            const response = await route.fetch();
            await route.fulfill({response, json: FOUR_EVENTS_RESPONSE});
        }
    )

    await loginEventHub.getByRole('button', { name: 'Explore All Events' }).click();
    await loginEventHub.waitForResponse('**/api/events**');
    await expect(loginEventHub.locator('#event-card').filter({ hasText: 'Tech Summit 2025' })).toBeVisible();
    await expect(loginEventHub.locator('#event-card')).toHaveCount(4);

    const bannerElement = loginEventHub.getByText(/sandbox holds up to/i);
    await expect(bannerElement).not.toBeVisible();
});