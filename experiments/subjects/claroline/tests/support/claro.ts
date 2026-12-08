/**
 * Test-data setup for the Claroline port.
 *
 * The BEWT suite is order-dependent: AddUserTest creates user001, AddCourseTest
 * creates Course001, later tests enrol user001 in it, add an exercise, answer
 * it, and so on. In this port each test creates the state it needs here, with
 * unique names, so that tests run in any order, in parallel and repeatedly
 * against the same instance (as MultilayerMT requires).
 *
 * Claroline 1.11 has no API, so setup drives the UI with the same steps as
 * BEWT's page objects, in a browser context of its own: MultilayerMT
 * instruments only the test's `context`/`page` fixtures, so setup traffic is
 * neither recorded nor mutated.
 */
import { execFileSync } from 'child_process';
import { randomBytes } from 'crypto';
import { test as base, Browser, BrowserContext, Page, expect } from '@playwright/test';

/**
 * Instance of this run: MultilayerMT runs several mutants at once and gives
 * each pool slot its own Claroline (`MLMT_SLOT`; docker/setup.sh: slot k is
 * http://localhost:(3000+k)/claroline11110/, container mlmt-claroline for
 * slot 0 and mlmt-claroline-k otherwise). A plain `npx playwright test` uses
 * slot 0 for all its workers.
 */
export const SLOT = Number(process.env.MLMT_SLOT ?? 0);
export const CONTAINER = SLOT === 0 ? 'mlmt-claroline' : `mlmt-claroline-${SLOT}`;
export const CLARO_URL = process.env.CLARO_URL || `http://localhost:${3000 + SLOT}/claroline11110/`;

export const ADMIN = 'admin';
export const PASSWORD = 'n0tl34k3dy3t';
/** BEWT's BaseTest opens this page first (it redirects to the platform home). */
export const HOME = 'claroline/index.php';

/**
 * Run-unique id. Always `Q9` + 8 hex digits: the MultilayerMT config maps it to
 * a fixed placeholder (`pageKeyNormalize`) so page keys are stable across runs.
 */
export function uid(): string {
  return 'Q9' + randomBytes(4).toString('hex');
}

/** Counterpart of BEWT's BaseTest + IndexPage.login(). */
export async function login(page: Page, user: string, password = PASSWORD): Promise<void> {
  await page.goto(HOME);
  await page.locator('#login').fill(user);
  await page.locator('#password').fill(password);
  // Selenium's findElement takes the first match (the login form precedes the search box).
  await page.locator("button[type='submit']").first().click();
}

/** Accept the next JavaScript confirm() (BEWT: wait.waitAlert(); alert.accept()). */
export function acceptNextDialog(page: Page): void {
  page.once('dialog', (d) => void d.accept());
}

export type Role = 'student' | 'courseManager' | 'platformAdmin';
export interface UserSpec {
  lastname?: string;
  firstname?: string;
  username?: string;
  role?: Role;
}
export type Registration = 'allowed' | 'key' | 'denied';
export interface CourseSpec {
  title?: string;
  code?: string;
  categories?: string[];
  registration?: Registration;
  key?: string;
}
export interface Course {
  title: string;
  code: string;
  /** Text of the course link on the desktop, e.g. "001 - Course001". */
  link: string;
}

/**
 * Drives Claroline in a separate browser context. One instance per test:
 * `await using`-style, call `close()` (done by `withSetup`).
 */
export class Setup {
  private constructor(private readonly ctx: BrowserContext, private readonly page: Page) {}

  /** Entities to delete after the test (created here or by the test itself). */
  readonly created = { users: [] as string[], courses: [] as Course[] };
  trackUser(username: string): void {
    this.created.users.push(username);
  }
  trackCourse(course: Course): void {
    this.created.courses.push(course);
  }

  static async open(browser: Browser): Promise<Setup> {
    const ctx = await browser.newContext({ baseURL: CLARO_URL, viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    page.on('dialog', (d) => void d.accept());
    return new Setup(ctx, page);
  }

  async close(): Promise<void> {
    await this.ctx.close();
  }

  private current = '';
  private async as(user: string): Promise<Page> {
    if (this.current !== user) {
      if (this.current) await this.ctx.clearCookies();
      await login(this.page, user);
      await expect(this.page.getByRole('link', { name: 'Logout' })).toBeVisible();
      this.current = user;
    }
    return this.page;
  }

  private async adminPage(): Promise<Page> {
    const p = await this.as(ADMIN);
    await p.goto('claroline/admin/');
    return p;
  }

  /** AdminPage.addUser() + AdminAddNewUserPage.addNew*(). Returns the username. */
  async createUser(spec: UserSpec = {}): Promise<Required<UserSpec>> {
    const id = uid();
    const u: Required<UserSpec> = {
      lastname: spec.lastname ?? `Name${id}`,
      firstname: spec.firstname ?? `Firstname${id}`,
      username: spec.username ?? `user${id}`,
      role: spec.role ?? 'student',
    };
    const p = await this.adminPage();
    await p.getByRole('link', { name: 'Create user', exact: true }).click();
    await p.locator('#lastname').fill(u.lastname);
    await p.locator('#firstname').fill(u.firstname);
    await p.locator('#username').fill(u.username);
    await p.locator('#password').fill(PASSWORD);
    await p.locator('#password_conf').fill(PASSWORD);
    await p.locator(`#${u.role}`).click();
    await p.locator('#applyChange').click();
    await expect(p.locator('#claroBody')).toContainText('The new user has been sucessfully created');
    this.trackUser(u.username);
    return u;
  }

  /** AdminPage.addCourse() + CourseCreatePage.add*Course(). */
  async createCourse(spec: CourseSpec = {}): Promise<Course> {
    const id = uid();
    const title = spec.title ?? `Course${id}`;
    // Claroline stores (and shows) course codes in upper case.
    const code = (spec.code ?? `C${id}`).toUpperCase();
    const registration = spec.registration ?? 'allowed';
    const categories = spec.categories ?? (registration === 'allowed' ? ['Sciences', 'Economics'] : ['Humanities']);
    const p = await this.adminPage();
    await p.getByRole('link', { name: 'Create course', exact: true }).click();
    await p.locator('#course_title').fill(title);
    await p.locator('#course_officialCode').fill(code);
    for (const c of categories) {
      await p.locator('#mslist2').selectOption({ label: c });
      await p.locator('a.msremove > img').click();
    }
    if (registration === 'allowed') await p.locator('#registration_true').click();
    if (registration === 'key') {
      await p.locator('#registration_key').click();
      await p.locator('#course_registrationKey').fill(spec.key ?? PASSWORD);
    }
    if (registration === 'denied') await p.locator('#registration_false').click();
    if (registration !== 'denied') await p.locator('#access_public').click();
    await p.locator("[name='changeProperties']").click();
    await expect(p.locator('#claroBody')).toContainText(`You have just created the course website : ${code}`);
    const course = { title, code, link: `${code} - ${title}` };
    this.trackCourse(course);
    return course;
  }

  /** As `user`: DesktopPage.enrolToCourse() + AuthCoursesPage.searchCourse().enrol(). */
  async enrol(user: string, course: Course): Promise<void> {
    const p = await this.as(user);
    await p.goto('');
    await p.getByRole('link', { name: 'Enrol on a new course' }).click();
    await p.locator('#coursesearchbox_keyword').fill(course.title);
    await p.locator("button[type='submit']").first().click();
    await p.locator('img.enrolment').first().click();
    await expect(p.locator('#claroBody')).toContainText("You've been enrolled on the course");
  }

  /** Open a course tool as admin (DesktopPage.goInsideCourse() + CourseIndexPage.goTo*()). */
  private async courseTool(course: Course, tool: 'CLQWZ' | 'CLCAL' | 'CLUSR'): Promise<Page> {
    const p = await this.as(ADMIN);
    await p.goto('');
    await p.getByRole('link', { name: course.link, exact: true }).click();
    await p.locator(`#${tool}`).click();
    return p;
  }

  /** ExercisePage.newExercise() + EditExercisePage.addExercise(). */
  async createExercise(course: Course, name = 'Exercise 001'): Promise<void> {
    const p = await this.courseTool(course, 'CLQWZ');
    await p.getByRole('link', { name: 'New exercise' }).click();
    await p.locator('#title').fill(name);
    await p.locator("input[type='submit']").first().click();
    await expect(p.locator('#claroBody')).toContainText('Exercise added');
  }

  /**
   * The three questions of AddCourseExerciseQuestionsTest: MCUA (3 / -3), TF
   * (3 / -3), MCMA (3 / 0 / -3), first answer correct in each.
   */
  async addQuestions(course: Course, name = 'Exercise 001'): Promise<void> {
    const p = await this.courseTool(course, 'CLQWZ');
    await p.locator("img[alt='Modify']").nth(1).click();
    const question = async (title: string, kind: 'MCUA' | 'TF' | 'MCMA') => {
      await p.getByRole('link', { name: 'New question' }).click();
      await p.locator('#title').fill(title);
      await p.locator(`#${kind}`).click();
      await p.locator("input[type='submit']").first().click();
    };
    await question('Question 1', 'MCUA');
    await p.locator('#correct_1').click();
    await p.locator("[name='grade_1']").fill('3');
    await p.locator("[name='grade_2']").fill('-3');
    await p.locator("[name='cmdOk']").click();
    await question('Question 2', 'TF');
    await p.locator('#trueCorrect').click();
    await p.locator("[name='trueGrade']").fill('3');
    await p.locator("[name='falseGrade']").fill('-3');
    await p.locator("[name='cmdOk']").click();
    await question('Question 3', 'MCMA');
    await p.locator("[name='cmdAddAnsw']").click();
    await p.locator('#correct_1').click();
    await p.locator("[name='grade_1']").fill('3');
    await p.locator("[name='grade_2']").fill('0');
    await p.locator("[name='grade_3']").fill('-3');
    await p.locator("[name='cmdOk']").click();
    await p.getByRole('link', { name, exact: true }).click();
    await expect(p.locator('#courseRightContent > table > tbody > tr')).toHaveCount(3);
  }

  /** ExercisePage.makeExerciseVisible(). */
  async makeExerciseVisible(course: Course): Promise<void> {
    const p = await this.courseTool(course, 'CLQWZ');
    // Row 1 is the course's built-in "Sample exercise"; BEWT's [2] is Exercise 001.
    const row = p.getByRole('row').filter({ has: p.getByRole('link', { name: 'Exercise 001', exact: true }) });
    await row.locator("img[alt='Make visible']").click();
    await expect(row.locator("img[alt='Make invisible']")).toBeVisible();
  }

  /** An exercise with the three questions, visible to students. */
  async createFullExercise(course: Course): Promise<void> {
    await this.createExercise(course);
    await this.makeExerciseVisible(course);
    await this.addQuestions(course);
  }

  /**
   * As `user`: ExerciseSubmitPage.doExerciseN(a, b, c), the 1-based answer
   * chosen in each of the three questions.
   */
  async doExercise(user: string, course: Course, answers: [number, number, number]): Promise<void> {
    const p = await this.as(user);
    await p.goto('');
    await p.getByRole('link', { name: course.link, exact: true }).click();
    await p.locator('#CLQWZ').click();
    await p.getByRole('link', { name: 'Exercise 001', exact: true }).click();
    await answerExercise(p, answers);
    await expect(p.locator('#claroBody')).toContainText('Your total score is');
  }

  /** CalendarAgendaPage.addEvent(). */
  async addEvent(course: Course, title = 'Exam 001'): Promise<void> {
    const p = await this.courseTool(course, 'CLCAL');
    await p.getByRole('link', { name: 'Add an event' }).click();
    await p.locator('#title').fill(title);
    await p.locator('#fday').selectOption({ label: '31' });
    await p.locator('#fmonth').selectOption({ label: 'May' });
    await p.locator('#fyear').selectOption({ label: '2026' });
    await p.locator('#location').fill('Genoa');
    await p.locator("[name='submitEvent']").click();
    await expect(p.locator('#claroBody')).toContainText('Event added to the agenda.');
  }

  /* ------------------------------------------------------------ cleanup */

  /** Delete everything tracked (courses first: that also drops enrolments). */
  async cleanup(): Promise<void> {
    await this.deleteCourses(this.created.courses);
    await this.deleteUsers(this.created.users);
    purgeUsers(this.created.users);
  }

  /** Delete users by username (best effort; keeps the user list short). */
  async deleteUsers(usernames: string[]): Promise<void> {
    for (const u of usernames) {
      try {
        const p = await this.adminPage();
        await p.locator('#search_user').fill(u);
        await p.locator("input[type='submit']").first().click();
        const del = p.locator("img[alt='Delete']");
        if ((await del.count()) === 1) await del.click();
      } catch {
        /* ignore */
      }
    }
  }

  /** Delete courses by title (best effort). */
  async deleteCourses(courses: Course[]): Promise<void> {
    for (const c of courses) {
      try {
        const p = await this.adminPage();
        await p.locator('#search_course').fill(c.title);
        await p.locator("form[name='searchCourse'] > input[type='submit']").click();
        const del = p.locator("img[alt='Delete']");
        if ((await del.count()) === 1) await del.click();
      } catch {
        /* ignore */
      }
    }
  }
}

/**
 * Remove tracked users that the UI could not delete, directly in the
 * database (outside the browser: neither traced nor mutated). The admin user
 * list does not offer "Delete" for platform administrators (created by
 * AddMultipleUsers), so without this they pile up over repeated runs, push the
 * new users off the first page of the user list and make AddMultipleUsers
 * fail with no mutation.
 */
export function purgeUsers(usernames: string[]): void {
  const names = usernames.filter((u) => /^[A-Za-z0-9_.-]+$/.test(u));
  if (!names.length) return;
  const list = names.map((u) => `'${u}'`).join(',');
  const sql =
    `DELETE p FROM cl_user_property p JOIN cl_user u ON u.user_id = p.userId WHERE u.username IN (${list}); ` +
    `DELETE FROM cl_user WHERE username IN (${list});`;
  try {
    execFileSync('docker', ['exec', CONTAINER, 'mysql', '-uroot', '-proot', 'claroline', '-e', sql], { stdio: 'ignore' });
  } catch {
    /* best effort */
  }
}

/**
 * ExerciseSubmitPage.doExerciseN(a, b, c): in each of the three questions,
 * click the a-th/b-th/c-th answer, then submit. BEWT locates the answers with
 * absolute XPaths (form > table > tbody[n] > ... > tr[k] > td[1] > input).
 */
export async function answerExercise(page: Page, answers: [number, number, number]): Promise<void> {
  const form = page.locator('#courseRightContent form');
  for (let q = 0; q < 3; q++) {
    await form
      .locator(':scope > table > tbody')
      .nth(q)
      .locator('table > tbody > tr')
      .nth(answers[q] - 1)
      .locator('td')
      .first()
      .locator('input')
      .click();
  }
  await page.locator("[name='cmdOk']").click();
}

/**
 * `test` with a `setup` fixture: a Setup in its own browser context, which
 * deletes the users and courses it tracked when the test ends. Repeated runs
 * (one per mutant) would otherwise fill the admin's desktop and the user list.
 */
export const test = base.extend<{ setup: Setup }>({
  setup: async ({ browser }, use) => {
    const s = await Setup.open(browser);
    await use(s);
    try {
      await s.cleanup();
    } finally {
      await s.close();
    }
  },
});
export { expect };

/** Unique course names for a test that creates the course through the UI itself. */
export function newCourse(): Course {
  const id = uid();
  const code = `C${id}`.toUpperCase();
  return { title: `Course${id}`, code, link: `${code} - Course${id}` };
}

/** ClarolinePage.waitForMessageToBe(): `.//*[@id='claroBody']/div[2]/div[1]`. */
export const MESSAGE = "xpath=//*[@id='claroBody']/div[2]/div[1]";
/** ClarolinePage.getCourseMessage(): `.//*[@id='courseRightContent']/div[2]/div[1]`. */
export const COURSE_MESSAGE = "xpath=//*[@id='courseRightContent']/div[2]/div[1]";
