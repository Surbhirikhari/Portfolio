# Surbhi OS 🌸

My portfolio as a pink retro desktop you can actually click around.

It opens in a 3D room built with Three.js. Click the CRT screen (or **Power on**) and the camera flies into the monitor, boots **Surbhi OS**, and drops you on a desktop with draggable windows, a start menu, falling petals, and a working terminal (type `help`).

**Live:** https://surbhirikhari.github.io/Portfolio/

## Stack

Plain HTML, CSS and JavaScript (ES modules). Three.js loads from a CDN. No build step, no frameworks.

```
index.html      page shell
css/style.css   retro desktop styles
js/scene.js     3D room (desk, CRT, cherry blossom, petals, camera fly-in)
js/desktop.js   boot screen, window manager, taskbar, terminal
js/data.js      all the content: about, experience, projects, skills
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

To update the content, edit `js/data.js`.
