const {test: base} = require('@playwright/test');
const {expect, request} = require('@playwright/test');

let token;
let OrderId;
const LoginPayload = {userEmail: "Naruto123@gmail.com", userPassword: "Naruto123"}
const OrderPayload = {
  orders: [
    {
      country: "Cuba",
      productOrderedId: "6960eae1c941646b7a8b3ed3"
    }
  ]
}

exports.customtest = base.test.extend(
    {
        authenticatedPage: async({browser}, use) => {
            const context = await browser.newContext();
            const page  = await context.newPage();
            const Email = page.locator('#userEmail');
            const Password = page.locator('#userPassword');
            const LoginButton = page.locator('#login');

            await page.goto('https://rahulshettyacademy.com/client');
            await Email.fill(LoginPayload.userEmail);
            await Password.fill(LoginPayload.userPassword);
            await LoginButton.click();
            await page.waitForLoadState('networkidle');
            await use(page);
            //teardown code if needed
            await context.close();
        },

        createOrder: async({}, use) => {
            
            const apiContext =await request.newContext();
            const LoginResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/auth/login",
                {
                    data: LoginPayload
                }
            );
            expect(LoginResponse.ok()).toBeTruthy();
            const LoginResponseJson = await LoginResponse.json();
            expect(LoginResponseJson.message).toEqual("Login Successfully");
            token = LoginResponseJson.token;

            const OrderResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/order/create-order",
                {
                    data: OrderPayload,
                    headers: {
                        'Authorization': token,
                        'Content-Type': 'application/json'
                    }
                }
            );
            expect(OrderResponse.ok()).toBeTruthy();
            const OrderResponseJson = await OrderResponse.json();
            console.log("Order Response:", OrderResponseJson);
            expect(OrderResponseJson.message).toEqual("Order Placed Successfully");
            OrderId = OrderResponseJson.orders[0];
            await use({token, OrderId});
    },

    TestDataForOrder: 
    {
        userEmail: "Naruto123@gmail.com", 
        userPassword: "Naruto123"
    }
}
)