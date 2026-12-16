import { context } from '@jahia/cypress'
import { AdminFrame } from './page-object/AdminFrame'

/**
 * About Jahia > Report an issue. The screen is one link to the support portal. The spec checks the
 * link and does not follow it, because the support portal is outside Jahia.
 *
 * Migrated from the Selenium class SystemInformationTest (Jahia/selenium#1697): FT-002.
 */
describe('Report an issue', () => {
    context.tag('server-administration', 'administrator')

    it('links to the support portal in a new window', () => {
        cy.login()
        const frame = AdminFrame.open('reportAnIssue', 'reportAnIssue')

        frame.body().find('h2').should('contain.text', 'Report an issue')
        frame.body().find('a[href="http://support.jahia.com"]').should('have.length', 1)
        frame
            .body()
            .find('a[href="http://support.jahia.com"]')
            .should(($link) => expect($link.text().trim()).to.eq('Report'))
            .and('have.attr', 'target', '_blank')
    })
})
