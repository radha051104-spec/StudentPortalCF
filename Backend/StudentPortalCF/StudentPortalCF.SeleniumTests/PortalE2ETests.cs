
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using OpenQA.Selenium.Support.UI;

namespace StudentPortalCF.SeleniumTests;

public class PortalE2ETests : IDisposable
{
    private const string Password = "Secret@123";

    private static readonly string BaseUrl =
        Environment.GetEnvironmentVariable("APP_URL")
        ?? "https://localhost:44390/";

    private readonly IWebDriver _driver;
    private readonly WebDriverWait _wait;

    public PortalE2ETests()
    {
        var options = new ChromeOptions();

        options.AddArgument("--window-size=1366,900");
        options.AddArgument("--ignore-certificate-errors");
        options.AddArgument("--disable-gpu");
        options.AddArgument("--disable-dev-shm-usage");

        _driver = new ChromeDriver(options);

        _driver.Manage().Timeouts().PageLoad =
            TimeSpan.FromSeconds(20);

        _driver.Manage().Timeouts().ImplicitWait =
            TimeSpan.Zero;

        _driver.Manage().Timeouts().AsynchronousJavaScript =
            TimeSpan.FromSeconds(10);

        _wait = new WebDriverWait(
            _driver,
            TimeSpan.FromSeconds(15)
        );

        _driver.Navigate().GoToUrl(BaseUrl);

        Js("window.localStorage.clear();");

        _driver.Navigate().Refresh();
    }

    public void Dispose()
    {
        try
        {
            _driver.Quit();
        }
        catch
        {
            // Browser may already be closed.
        }

        _driver.Dispose();
    }

    // ---------- Helpers ----------

    private IWebElement Find(string id)
    {
        return _wait.Until(d =>
        {
            try
            {
                var elements = d.FindElements(By.Id(id));

                return elements.FirstOrDefault(e => e.Displayed);
            }
            catch (StaleElementReferenceException)
            {
                return null;
            }
        })!;
    }

    private bool Exists(string id)
    {
        return _driver.FindElements(By.Id(id)).Count > 0;
    }

    private void Type(string id, string text)
    {
        var element = Find(id);

        element.Clear();
        element.SendKeys(text);
    }

    private void Click(string id)
    {
        Find(id).Click();
    }

    private static string NewEmail(string prefix)
    {
        return $"{prefix}.{Guid.NewGuid():N}@test.com";
    }

    private void Register(
        string name,
        string designation,
        string email)
    {
        Click("show-register");

        Type("reg-name", name);
        Type("reg-dob", "2000-01-15");

        new SelectElement(Find("reg-designation"))
            .SelectByText(designation);

        Type("reg-email", email);
        Type("reg-password", Password);

        Click("reg-submit");

        Find("reg-success");
    }

    private void Login(string email, string password)
    {
        Type("login-email", email);
        Type("login-password", password);

        Click("login-submit");
    }

    private void RegisterAndLogin(
        string name,
        string designation,
        string email)
    {
        Register(name, designation, email);

        // Successful registration returns to login.
        Login(email, Password);

        Find("nav-user");
    }

    private IReadOnlyCollection<IWebElement> CourseRows()
    {
        return _driver.FindElements(
            By.CssSelector("[data-testid='course-row']")
        );
    }

    // Read fresh text on every polling attempt.
    // Never reuse old row elements after React rerenders.
    private bool CourseTitleExists(string title)
    {
        try
        {
            var rows = CourseRows();

            return rows.Any(row =>
                row.Text.Contains(
                    title,
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }
        catch (StaleElementReferenceException)
        {
            return false;
        }
    }

    private IWebElement RowWithTitle(string title)
    {
        _wait.Until(d => CourseTitleExists(title));

        // Fetch a fresh element after the wait succeeds.
        return _wait.Until(d =>
        {
            try
            {
                return d.FindElements(
                    By.CssSelector("[data-testid='course-row']")
                ).FirstOrDefault(row =>
                    row.Displayed &&
                    row.Text.Contains(
                        title,
                        StringComparison.OrdinalIgnoreCase
                    )
                );
            }
            catch (StaleElementReferenceException)
            {
                return null;
            }
        })!;
    }

    private object? Js(string script)
    {
        return ((IJavaScriptExecutor)_driver)
            .ExecuteScript(script);
    }

    private string? StoredSession()
    {
        return Js(
            "return window.localStorage.getItem('studentPortalSession');"
        ) as string;
    }

    // ---------- Tests ----------

    [Fact]
    public void Registration_And_Login_Works_ForTeacherAndStudent()
    {
        var teacherEmail = NewEmail("teacher");

        RegisterAndLogin(
            "Tina Teacher",
            "Teacher",
            teacherEmail
        );

        Assert.Contains("Teacher", Find("nav-user").Text);

        Click("nav-logout");

        Find("login-email");

        var studentEmail = NewEmail("student");

        RegisterAndLogin(
            "Sam Student",
            "Student",
            studentEmail
        );

        Assert.Contains("Student", Find("nav-user").Text);
    }

    [Fact]
    public void Login_StoresJwtSession_AndWrongPasswordIsRejected()
    {
        var email = NewEmail("jwt");

        Register("Jwt User", "Student", email);

        Login(email, "WrongPassword1");

        Assert.Contains(
            "Invalid email or password",
            Find("login-error").Text
        );

        Assert.Null(StoredSession());

        Login(email, Password);

        Find("nav-user");

        var session = StoredSession();

        Assert.NotNull(session);
        Assert.Contains("\"token\"", session);
    }

    [Fact]
    public void Teacher_Can_Create_Edit_And_Delete_Course()
    {
        RegisterAndLogin(
            "Tina Teacher",
            "Teacher",
            NewEmail("crud")
        );

        var title =
            "Selenium " + Guid.NewGuid().ToString("N")[..6];

        // CREATE
        Type("course-title", title);

        Type(
            "course-description",
            "Created by Selenium"
        );

        Click("course-save");

        var row = RowWithTitle(title);

        Assert.Contains(
            "Created by Selenium",
            row.Text
        );

        // EDIT
        row.FindElement(
            By.CssSelector(".edit-btn")
        ).Click();

        var updatedTitle = title + " Updated";

        Type("course-title", updatedTitle);

        Click("course-save");

        RowWithTitle(updatedTitle);

        // DELETE
        var updatedRow = RowWithTitle(updatedTitle);

        updatedRow.FindElement(
            By.CssSelector(".delete-btn")
        ).Click();

        // Wait until React removes the course.
        _wait.Until(d => !CourseTitleExists(updatedTitle));
    }

    [Fact]
    public void Student_HasReadOnlyAccess_NoCreateUpdateDeleteControls()
    {
        RegisterAndLogin(
            "Sam Student",
            "Student",
            NewEmail("readonly")
        );

        Find("readonly-notice");

        _wait.Until(d => CourseRows().Count > 0);

        Assert.False(Exists("course-title"));

        Assert.False(Exists("course-save"));

        Assert.Empty(
            _driver.FindElements(
                By.CssSelector(".edit-btn")
            )
        );

        Assert.Empty(
            _driver.FindElements(
                By.CssSelector(".delete-btn")
            )
        );
    }

    [Fact]
    public void Logout_ClearsSession_AndReturnsToLogin()
    {
        RegisterAndLogin(
            "Tina Teacher",
            "Teacher",
            NewEmail("logout")
        );

        Assert.NotNull(StoredSession());

        Click("nav-logout");

        Find("login-email");

        Assert.Null(StoredSession());

        Assert.False(Exists("nav-user"));
    }
}
