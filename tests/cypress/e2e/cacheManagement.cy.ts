import { context } from '@jahia/cypress'
import { AdminFrame } from './page-object/AdminFrame'

/**
 * System health > Cache management. Three boxes show or hide parts of the page, and each box posts the
 * form, so the server renders the page again. The options live in the flow of the screen, so each
 * visit starts with the three boxes cleared.
 *
 * Migrated from the Selenium class SystemInformationTest (Jahia/selenium#1697): FT-003, FT-004.
 */
describe('Cache management', () => {
    context.tag('server-administration', 'administrator')

    const headers = (body: JQuery<HTMLElement>, text: string) =>
        Cypress.$(body)
            .find('th')
            .filter((_, th) => th.textContent.trim() === text)

    const managerTables = (body: JQuery<HTMLElement>) => Cypress.$(body).find('table')

    // The theme draws each box over an input of no size, so the click goes to the label, as a user's does.
    const tick = (frame: AdminFrame, box: string) => {
        frame.body().find(box).should('not.be.checked')
        frame.submit((body) => body.find(`label[for="${box.slice(1)}"]`).click())
        frame.body().find(box).should('be.checked')
    }

    const clear = (frame: AdminFrame, box: string) => {
        frame.body().find(box).should('be.checked')
        frame.submit((body) => body.find(`label[for="${box.slice(1)}"]`).click())
        frame.body().find(box).should('not.be.checked')
    }

    beforeEach(() => {
        cy.login()
    })

    it('shows and hides the actions, the configuration details and the sizes', () => {
        const frame = AdminFrame.open('cacheManagement', 'cacheManagement')
        ;['#cbActions', '#cbConfig', '#cbBytes'].forEach((box) => frame.body().find(box).should('not.be.checked'))

        tick(frame, '#cbActions')
        tick(frame, '#cbConfig')
        tick(frame, '#cbBytes')

        frame.body().should((body) => {
            const tables = managerTables(body).length
            expect(tables, 'the page lists at least one cache manager').to.be.greaterThan(0)
            expect(
                Cypress.$(body)
                    .find('a[href="#flushCaches"]')
                    .filter((_, a) => a.textContent.includes('Flush caches for')),
                'each cache manager has its flush button',
            ).to.have.length(tables)
            expect(headers(body, 'Actions'), 'each table has an Actions column').to.have.length(tables)
            expect(headers(body, 'Size'), 'each table has a Size column').to.have.length(tables)
            expect(headers(body, '?'), 'each table has a column of configuration details').to.have.length(tables)
            expect(
                Cypress.$(body).find('td a.configLink[title="Cache configuration details"]'),
                'each cache has a link to its configuration details',
            ).to.have.length.greaterThan(0)
        })

        clear(frame, '#cbActions')
        clear(frame, '#cbConfig')
        clear(frame, '#cbBytes')

        frame.body().should((body) => {
            expect(managerTables(body), 'the page still lists the cache managers').to.have.length.greaterThan(0)
            expect(
                Cypress.$(body)
                    .find('a[href="#flushAllCaches"]')
                    .filter((_, a) => a.textContent.includes('Flush all caches')),
                'the page keeps its Flush all caches button',
            ).to.have.length(1)
            expect(Cypress.$(body).find('a[href="#flushCaches"]'), 'no flush button of a cache manager').to.have.length(
                0,
            )
            expect(headers(body, 'Actions'), 'no Actions column').to.have.length(0)
            expect(headers(body, 'Size'), 'no Size column').to.have.length(0)
            expect(headers(body, '?'), 'no column of configuration details').to.have.length(0)
            expect(Cypress.$(body).find('a.configLink'), 'no link to configuration details').to.have.length(0)
        })
    })

    it('shows the configuration details of a cache', () => {
        const frame = AdminFrame.open('cacheManagement', 'cacheManagement')
        tick(frame, '#cbConfig')

        frame
            .body()
            .find('td')
            .filter((_, td) => td.textContent.trim() === 'FileLastModifiedCache')
            .closest('tr')
            .find('a.configLink[title="Cache configuration details"]')
            .click()

        frame
            .body()
            .find('h3:visible')
            .should(($title) => expect($title.text().trim()).to.eq('FileLastModifiedCache'))
        frame
            .body()
            .find('pre:visible')
            // the configuration is printed over several lines
            .should(($config) =>
                expect($config.text().replace(/\s+/g, ' ').trim()).to.eq(
                    '<cache name="FileLastModifiedCache" eternal="true"/>',
                ),
            )
    })
})
