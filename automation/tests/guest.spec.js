const {test,expect}=require('../fixtures/test');
const invalidEnquiry = require('../test-data/enquiry');

test('TC-01 public sections visible',async({page,home,attachScreenshot})=>{
  await home.open();
  for(const title of ['Welcome to Shady Meadows B&B','Our Rooms','Send Us a Message']){
    await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
  }
  await attachScreenshot('TC-01-public-sections');
});

test('TC-02 narrow viewport fits the public page',async({page,home,attachScreenshot})=>{
  await page.setViewportSize({width:390,height:844});
  await home.open();
  await expect(home.availability).toBeVisible();
  const submit=home.submit;
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport();
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow,'horizontal overflow in CSS pixels').toBeLessThanOrEqual(1);
  await attachScreenshot('TC-02-mobile-form');
});

test('TC-26 malformed email receives corrective feedback',async({page,home,attachScreenshot})=>{
  await home.open();
  await home.sendEnquiry(invalidEnquiry);
  const email = home.email;
  const nativeMessage = await email.evaluate(el=>el.validationMessage);
  if(nativeMessage) expect(await email.evaluate(el=>el.validity.typeMismatch)).toBe(true);
  else await expect(page.getByText(/must be a well-formed email|valid email address|email.*invalid/i).first()).toBeVisible();
  await expect(page.getByText(/thanks for getting in touch/i)).toHaveCount(0);
  await attachScreenshot('TC-26-validation');
});
