import { customtest } from "./UtilityPack/Fixture";
import { expect } from "@playwright/test";

customtest("NetworkRequestIntercept", async ({ authenticatedPage }) => {
    await authenticatedPage.route(
        "https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=*",
        async route =>{
             route.continue({url: 'https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=6b234880e8731b3270df3e6d'});
        }
    );
    await authenticatedPage.getByRole("button", { name: "Orders" }).click();
    await authenticatedPage.getByRole("button", { name: "View" }).first().click();
    await authenticatedPage.waitForResponse(
        "https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=*"
    );
    await expect(authenticatedPage.getByText("You are not authorize to view this order")).toBeVisible();
    });