# Claroline subject (BEWT `claroline-1.11.10`)

Playwright (TypeScript) port of the BEWT Claroline suite
(<https://github.com/OlianasD/BEWT>, `claroline/explicit_wait/claroline-1.11.10`,
Java + Selenium + JUnit, 40 tests). Claroline is also a subject of MAEWU
(Yandrapally & Mesbah, ICST 2021), whose per-operator DOM results can be
compared with ours.

## Run

```bash
./docker/setup.sh            # BEWT's image olianasd/claroline-strongpsw on http://localhost:3000/claroline11110/
npx playwright test          # from this directory; all 40 tests should pass
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/claroline.mlmt.json
```

`./docker/setup.sh --reset` removes the container and starts again from the
pristine image (admin / `n0tl34k3dy3t`, no other users or courses).

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`
(and of the Gherkin files): `01-add-user.spec.ts` = `Claroline_AddUserTest`, ...,
`40-remove-course.spec.ts` = `Claroline_RemoveCourseTest`. Each spec performs
the UI steps and the assertions of its Java test, with the steps of the page
objects (`src/main/java/po`) written inline so that the test-script mutation
operators (which only mutate `*.spec.ts`) see them. `tests/support/claro.ts`
holds `login` (BaseTest + `IndexPage.login`), the message locators of
`ClarolinePage`, and the test-data setup.

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share state and must run in suite order: user001 is created by test 1, Course001 by test 4, user001 enrols in test 6, Exercise 001 is created in test 8, made visible in 9, gets its questions in 10, ... | Each test creates the state it needs (`setup` fixture in `tests/support/claro.ts`) with unique names (`userQ9xxxxxxxx`, `CourseQ9xxxxxxxx`, code `CQ9XXXXXXXX`), and the fixture deletes what it created when the test ends | MultilayerMT runs tests per mutant, in parallel, repeatedly against one instance; order-dependent tests would fail for reasons unrelated to the mutant, and leftovers would grow the admin desktop and user lists over thousands of runs |
| How setup is done | (earlier tests) | Claroline 1.11 has no API: setup drives the UI with the page-object steps in a separate browser context | MultilayerMT instruments only the test's `context`/`page`; setup is neither traced nor mutated |
| Implicit state | e.g. the course of tests 18–20 also contains user001 (enrolled in test 6), which shifts rows: BEWT reads the statistics table at row `i+2` and clicks the 2nd "Unregister" icon | Reproduced: those tests also enrol a user001 equivalent | Same table rows and icons as in the suite order |
| Expected texts | Fixed names (user001, Course001, code 001, testuser1..3) | Same texts with the generated names (course codes are upper case, as Claroline stores them) | Unique names |
| First-match semantics | `findElement` returns the first match (e.g. `button[type='submit']` is the login button before the search button; two "Advanced" links) | `.first()` where the Java locator matches several elements | Playwright locators are strict |
| Locators | `@FindBy` ids, names, CSS, XPaths relative to `#claroBody`/`#courseRightContent`/`#leftContent`, a few absolute XPaths | The same ids/names/CSS/relative XPaths; the absolute exercise-answer and result XPaths are anchored at `#courseRightContent` | Absolute paths from `html/body` depend on layout wrappers |
| Alerts | `wait.waitAlert(); alert.accept()` | `page.once('dialog', d => d.accept())` before the click | Playwright handles dialogs with listeners |
| Waits | `WebDriverWait` (30 s) for visibility/clickability | Playwright auto-waiting and web-first assertions | Equivalent synchronisation |
| `assertEquals(x, getText())` / `waitForMessageToBe` | Exact visible text | `toHaveText(x)` | Same semantics |
| `RemoveEnrolMultipleUsersTest` | Asserts three times that testuser1 is gone (sic) | Kept as is | Faithful port |
| Database port | `-p 3306:3306` | Not published | Not needed, and often taken |

## MultilayerMT configuration

`../claroline.mlmt.json`. Page identity uses all query parameters (Claroline
dispatches on `cmd`, `cidReq`, `exId`, ...); `pageKeyNormalize` maps generated
names and codes (`Q9…`) and the auto-increment `user_id`/`userId` values to
placeholders so that page keys are the same in the trace run and in every mutant
run. `network.endpointQuery` is `["cmd"]`: endpoints are told apart by the
command they execute.
