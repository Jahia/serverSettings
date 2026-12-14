/**
 * A JSP screen of the server administration, in the iframe of its administration route. Each action of
 * the screen posts a form and replaces the document of the iframe, so every query goes through the
 * iframe again, and `submit` waits for the new document before the caller reads it.
 */
export class AdminFrame {
    private constructor(private readonly screen: string) {}

    /** Opens the administration route, whose iframe loads `settings.<screen>.html`. */
    static open(route: string, screen: string): AdminFrame {
        cy.visit(`/jahia/administration/${route}`)
        const frame = new AdminFrame(screen)
        frame.loaded()
        return frame
    }

    /** The body of the current document of the iframe. A chain of queries, so Cypress retries it. */
    body(): Cypress.Chainable<JQuery<HTMLElement>> {
        return cy.get(`iframe[src*="${this.screen}.html"]`, { timeout: 30000 }).its('0.contentDocument.body')
    }

    /** Runs an action that posts the screen's form, and waits until the iframe holds the new document. */
    submit(action: (body: Cypress.Chainable<JQuery<HTMLElement>>) => void): AdminFrame {
        this.body().then((body) => {
            Cypress.$(body).attr('data-cy-stale', 'true')
        })
        action(this.body())
        this.loaded()
        return this
    }

    private loaded(): void {
        cy.get(`iframe[src*="${this.screen}.html"]`, { timeout: 30000 })
            .its('0.contentDocument')
            .should((doc: Document) => {
                expect(doc.readyState, 'the document of the iframe has loaded').to.eq('complete')
                expect(doc.body, 'the iframe has a body').to.exist
                expect(doc.body.hasAttribute('data-cy-stale'), 'the iframe holds a new document').to.eq(false)
            })
    }
}
