import type { Locator } from '@playwright/test';

export class LocatorUtils {

    static async inspect(locator: Locator): Promise<void> {

        console.log('========== LOCATOR INSPECTION ==========');

        console.log('Locator:');
        console.log(locator.toString());

        console.log('\n--- Outer HTML ---');
        //console.log(await locator.evaluate(element => element.outerHTML));
        const outerHTML = await locator.evaluate(element => element.outerHTML);
        console.log(
            outerHTML.replace(
                /data:image\/[^;]+;base64,[^"']+/g,
                '[Base64 image omitted]'
            )
        );

        console.log('\n--- Element Attributes ---');
        console.log(await locator.evaluate(element => ({
            tag: element.tagName.toLowerCase(),
            text: element.textContent?.trim(),
            attributes: Object.fromEntries(
                Array.from(element.attributes).map(attribute => [
                    attribute.name,
                    attribute.value
                ])
            )
        })));

        console.log('\n--- Accessibility Snapshot ---');
        console.log(await locator.ariaSnapshot());

        console.log('========================================');
    }
}