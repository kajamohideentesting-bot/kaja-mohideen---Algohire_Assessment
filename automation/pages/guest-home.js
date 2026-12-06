class GuestHome {
  constructor(page) {
    this.page = page;
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.submit = page.getByRole('button', { name: 'Submit', exact: true });
    this.availability = page.getByRole('button', { name: 'Check Availability' });
    this.rooms = page.locator('#rooms');
  }

  async open() {
    await this.page.goto('/');
  }

  async sendEnquiry(data) {
    for (const [label, value] of Object.entries(data)) {
      // The deployed Message label points to a missing ID (BUG-12).
      const field = label === 'Message' ? this.page.locator('#description') : this.page.getByLabel(label, { exact: true });
      await field.fill(value);
    }
    await this.submit.click();
  }
}

module.exports = { GuestHome };
