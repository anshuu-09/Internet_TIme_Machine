## 🌐 Live Demo

**Explore the Internet Time Machine:** [Launch Application](https://internet-time-machine-w64k.onrender.com)

Travel back in time and explore historical versions of websites using the Wayback Machine.



# Internet Time Machine

**The internet never forgets. Explore what it used to be.**

Internet Time Machine is a dark, minimal web app that lets you search for archived versions of websites and explore snapshots from different points in time. It uses the Internet Archive's Wayback Machine CDX API to retrieve real archived captures.

## Features

- Search a website by domain or URL
- Retrieve historical captures from the Internet Archive
- Browse available snapshots grouped by year
- View capture dates and basic archive metadata
- Open an archived page in a new tab
- Copy an archived snapshot link
- Responsive dark, futuristic interface
- Friendly loading, empty and error states

## Preview

Run the app locally and search for examples such as `apple.com`, `google.com` or `microsoft.com`.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- Python
- Flask
- Requests
- Internet Archive CDX API

## Project structure

```text
internet-time-machine/
├── app.py
├── requirements.txt
├── README.md
├── LICENSE
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

## Run locally

### 1. Install Python

Install Python 3.10 or newer from [python.org](https://www.python.org/downloads/).

### 2. Open the project

Extract the ZIP file and open the `internet-time-machine` folder in VS Code.

### 3. Create a virtual environment

**Windows PowerShell:**

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use Command Prompt:

```bat
.venv\Scripts\activate.bat
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Start the application

**Windows:**

```powershell
py app.py
```

**macOS / Linux:**

```bash
python3 app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser. Keep the terminal running while using the app. Press `Ctrl + C` to stop the server.

## How it works

1. The user enters a website address in the search box.
2. Flask validates and normalizes the address.
3. The backend requests archived captures from the Wayback Machine CDX API.
4. The backend returns capture timestamps and archived URLs as JSON.
5. JavaScript groups captures by year and renders the interactive timeline.
6. Selecting **Open snapshot** opens the archived page hosted by the Internet Archive.

The app searches captures for the exact URL supplied. If you search for a domain homepage, captures of other paths on that domain may not be included.

## API endpoint

```text
GET /api/snapshots?url=example.com
```

Example response shape:

```json
{
  "url": "https://example.com",
  "snapshots": [
    {
      "timestamp": "20200101000000",
      "year": "2020",
      "date": "2020-01-01",
      "original": "https://example.com",
      "status": "200",
      "mime": "text/html",
      "archive_url": "https://web.archive.org/web/20200101000000/https://example.com"
    }
  ],
  "message": null
}
```

The actual snapshots and dates depend on what the Internet Archive has captured.

## GitHub upload

1. Create a new **public** repository on GitHub named `internet-time-machine`.
2. Do not initialize it with another README if you are pushing this folder.
3. Open the project folder in the VS Code terminal and run:

```bash
git init
git add .
git commit -m "Build Internet Time Machine"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/internet-time-machine.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Possible future upgrades

- Compare two archived dates side by side
- Add a year-by-year visual density chart
- Search subpages within a domain
- Add a random website time-travel button
- Save favourite websites locally
- Add keyboard shortcuts
- Add automated tests and deployment

## Limitations

- Results depend on the Internet Archive's available captures and service availability.
- The CDX API may rate-limit requests or occasionally be unavailable.
- Archived websites may have missing images, scripts, stylesheets or interactive features.
- This project links to archived pages; it does not recreate or host historical websites itself.

## Credits

Historical website captures are provided by the [Internet Archive Wayback Machine](https://web.archive.org/). This is an independent student project and is not affiliated with or endorsed by the Internet Archive.

## License

MIT. See [LICENSE](LICENSE).
