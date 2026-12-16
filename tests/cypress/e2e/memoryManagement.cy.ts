import { context } from '@jahia/cypress'
import { AdminFrame } from './page-object/AdminFrame'

/**
 * System health > Memory management. Each button posts to the flow of the screen, which renders the
 * page again with its result. The buttons of the thread dumps are in a panel that stays closed until
 * it is opened.
 *
 * Migrated from the Selenium class SystemInformationTest (Jahia/selenium#1697): FT-005, FT-006, FT-007.
 */
describe('Memory management', () => {
    context.tag('server-administration', 'administrator')

    const open = () => AdminFrame.open('manageMemory', 'manageMemory')

    const openThreadDumpPanel = (frame: AdminFrame) => {
        frame.body().find('a[href="#collapseTwo"]').click()
        frame.body().find('button[name="_eventId_showTD"]').should('be.visible')
    }

    beforeEach(() => {
        cy.login()
    })

    it('runs the garbage collector', () => {
        const frame = open()
        frame.submit((body) => body.find('button[name="_eventId_gc"]').click())

        frame
            .body()
            .find('.alert-success')
            .should(($alert) => expect($alert.text()).to.contain('Garbage collection triggered'))
        frame
            .body()
            .find('td')
            .filter((_, td) => td.textContent.trim() === 'Used memory')
            .next('td')
            // a size, then the same size in bytes, such as "1.18 GB (1,268,587,232 bytes)"
            .should(($value) => expect($value.text().trim()).to.match(/^\d+(\.\d+)? [KMGTPE]?B \([\d,]+ bytes\)$/))
    })

    it('shows a thread dump in the page', () => {
        const frame = open()
        frame.body().find('button[name="_eventId_showTD"]').should('not.be.visible')
        openThreadDumpPanel(frame)

        frame.submit((body) => body.find('button[name="_eventId_showTD"]').click())
        frame
            .body()
            .find('pre code')
            .should(($dump) => expect($dump.text()).to.contain('Full thread dump'))

        frame.submit((body) => body.find('button[name="_eventId_back"]').click())
        frame
            .body()
            .find('h2')
            .should(($title) => expect($title.text().trim()).to.eq('Memory and thread dumps'))
        frame.body().find('button[name="_eventId_showTD"]').should('exist')
    })

    const monitors = [
        { name: 'Error File Dumper', event: 'toggleEFD', fixture: 'errorFileDumper' },
        { name: 'Thread Dump Monitor', event: 'toggleTD', fixture: 'threadDumpMonitor' },
    ]

    monitors.forEach((monitor) => {
        describe(monitor.name, () => {
            context.tag('server-administration', 'administrator')

            const label = (started: boolean) =>
                started
                    ? `${monitor.name} is started. Click to stop it.`
                    : `${monitor.name} is stopped. Click to start it.`
            let startedAtFirst: boolean | undefined

            afterEach(() => {
                // Each click changes a state of the server: put back the state the test found, even after a failure.
                if (startedAtFirst !== undefined) {
                    cy.executeGroovy('groovy/setMemoryMonitor.groovy', {
                        MONITOR_NAME: monitor.fixture,
                        MONITOR_ACTIVE: String(startedAtFirst),
                    }).then((result) => expect(result).not.to.contain('.failed'))
                }
            })

            it('is started and stopped by its button', () => {
                const frame = open()
                const button = () => frame.body().find(`button[name="_eventId_${monitor.event}"]`)
                openThreadDumpPanel(frame)

                button().then(($button) => {
                    const text = $button.text().trim()
                    expect(text, 'the button names the state of the monitor').to.be.oneOf([label(true), label(false)])
                    startedAtFirst = text === label(true)
                })

                cy.then(() => {
                    frame.submit(() => button().click())
                    button().should(($button) => expect($button.text().trim()).to.eq(label(!startedAtFirst)))

                    frame.submit(() => button().click())
                    button().should(($button) => expect($button.text().trim()).to.eq(label(startedAtFirst)))
                })
            })
        })
    })
})
