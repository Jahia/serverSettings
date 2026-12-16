# Cypress tests

## Test tags

A test can carry tags, which it sets with `context.tag(...)` of `@jahia/cypress`. A spec migrated
from a legacy Selenium class tags each test with the `Tags` of its row in the tracking issue of
`Jahia/selenium`. A test with no tag is valid, so only part of the suite has tags, and that is
intended. A test has no `testrail-case-<n>` tag, because `jahia-reporter` sends the tags to
TestRail. `jahia-reporter` reads the tags from the JSON report of mochawesome.
