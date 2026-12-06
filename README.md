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
