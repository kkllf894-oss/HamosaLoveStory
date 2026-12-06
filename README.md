# HamosaLoveStory

A .NET 8 ASP.NET Core MVC romantic website. The public source configuration is an empty template; personal content stays in local files and is excluded by `.gitignore`.

## Run locally

Install the .NET 8 SDK, restore dependencies, configure the password through User Secrets, then run:

```powershell
dotnet restore
dotnet user-secrets set "Hamosa:Password" "your-private-password" --project .\HamosaLoveStory.csproj
dotnet run
```

The app uses `appsettings.json` for the site's local content. Start from `appsettings.example.json` if you need a clean configuration template. The letter is read from `Content/letter-ar.txt` as UTF-8. Gallery images belong in `wwwroot/images/memories/`; music belongs in `wwwroot/music/`. These paths are ignored by Git, along with the personal cover image and local settings.

## Share a local preview with ngrok

Run the application in one terminal. The default HTTP profile listens on port `5049`. In another terminal, run:

```powershell
ngrok http http://127.0.0.1:5049
```

Use the HTTPS forwarding URL printed by ngrok. The app processes trusted loopback forwarded headers before HTTPS redirection, session handling, and login throttling. Stop ngrok when you finish sharing the preview. Anyone with the tunnel URL can reach the password screen.

## Privacy and access control

The timeline, gallery, song, and letter pages require an unlocked session. Session cookies are HTTP-only, SameSite strict, and expire after 30 minutes of inactivity. Password attempts are limited to five per 15 minutes per client IP. Gallery images, music files, and the personal album cover return 404 before unlock and are sent with `Cache-Control: private, no-store`.

Never commit passwords, User Secrets, local settings, private letter text, personal photos, music, or personal cover art. `appsettings.example.json` contains neutral sample values only. `Hamosa__Password` is the environment variable name for a separately managed runtime secret; never place its value in a file committed to Git.

## Deploy a shareable site with GitHub Actions and Render

GitHub Pages cannot run this ASP.NET Core MVC application. The included `render.yaml` and `Dockerfile` prepare a free Render web service; Render provides HTTPS and its free service sleeps after 15 minutes without traffic. The first visit after sleep can take about a minute to wake. No paid plan is configured.

1. Sign in to Render and connect the private `kkllf894-oss/HamosaLoveStory` GitHub repository. Create the service from the repository's Blueprint using `render.yaml`.
2. Set the required `Hamosa__Password` secret in Render's environment settings. Do not add its value to GitHub, a workflow file, or a committed configuration file.
3. Copy the service's Deploy Hook URL from its Render settings and add it to the GitHub repository as the Actions secret `RENDER_DEPLOY_HOOK_URL`.
4. Pushes to `main` run a .NET 8 build; after it succeeds, the workflow requests a Render deploy. The deployment URL appears in the Render service dashboard after its first successful deploy.

The Docker build explicitly excludes local settings, the Arabic letter, personal photos, cover art, music, and data-protection keys. Consequently, a deployment from this privacy-safe repository does not contain those personal assets or content. Do not upload those files or enter personal letter text into Render until you have decided that you want that content stored by the hosting provider. The hosted app needs its own `Hamosa__Password` value before it can serve protected pages.
