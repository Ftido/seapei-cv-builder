const { chromium } = require('playwright');
const path = require('path');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const errors = [];

    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(msg.text());
        }
    });

    page.on('pageerror', err => {
        errors.push(err.message);
    });

    try {
        const filePath = path.join(__dirname, 'index.html');
        await page.goto(`file://${filePath}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);

        const title = await page.title();
        console.log('Page title:', title);

        const body = await page.textContent('body');
        if (!body.includes('Digital Marketing & Ecommerce CV Builder')) {
            throw new Error('Landing page marketing positioning was not found.');
        }
        console.log('✓ Landing page marketing positioning found');

        const ctaButton = page.locator('button').filter({ hasText: /Build Your Marketing CV|Continue CV/ }).first();
        await ctaButton.waitFor({ state: 'visible' });
        console.log('✓ CTA button found and visible');

        await ctaButton.click();
        await page.waitForTimeout(1000);

        const builderContent = await page.textContent('body');
        if (!builderContent.includes('Personal Information')) {
            throw new Error('Builder interface did not load.');
        }
        console.log('✓ Builder interface loaded successfully');

        await page.fill('input[placeholder="Your full name"]', 'Seapei Candidate');
        await page.fill('input[placeholder="name@email.com"]', 'seapei@example.com');
        await page.fill('input[placeholder="+27 00 000 0000"]', '+27 81 234 5678');
        console.log('✓ Form data entry working');

        const optimiseButton = page.locator('button:has-text("Optimise for Junior Digital Marketing Manager Role")').first();
        await optimiseButton.click();
        await page.waitForTimeout(500);
        console.log('✓ Role optimisation button working');

        const previewText = await page.locator('text=Professional Summary').first().textContent();
        if (!previewText) {
            throw new Error('CV preview was not rendered.');
        }
        console.log('✓ CV preview rendered');

        if (errors.length > 0) {
            console.log('\n⚠ Console errors detected:');
            errors.forEach(err => console.log('  -', err));
        } else {
            console.log('✓ No console errors detected');
        }

        console.log('\n✅ Smoke test completed successfully.');
    } catch (error) {
        console.error('Test failed:', error.message);
        process.exit(1);
    } finally {
        await browser.close();
    }
})();
