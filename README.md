# St. Francis School website

This folder contains a local copy of the original St. Francis School website, including its Home, About, Classes, Gallery and Contact pages, original wording, photos and compiled page assets. The admin area lets you update the school details, page copy, class names, team, testimonials, vision and mission, and replace the original photos.

## Start the website

Install Node.js 20 or newer on the computer, then open a terminal in this folder and run:

```text
node server.js
```

Open `http://127.0.0.1:3000` for the public site and `http://127.0.0.1:3000/admin` to manage it. The first visit to the admin page asks you to create a username and a password of at least 12 characters. The password is stored as a salted hash in `admin-auth.json`; the original password is not written to a file.

Admin changes are saved to `site-content.json`; uploaded images go to `uploads/`. The initial reference content is in `site-defaults.json`. The uploader automatically scales photos to a maximum 1,800-pixel edge and converts them to compact WebP where supported. Keep these data files and `uploads/` with the site when backing it up. The original `content.json` from the first draft is retained separately and is no longer used by the editor.

The public pages use the original site files. Their high-resolution gallery images and key home-page photos are served as resized, compressed copies from `assets/site/` to reduce page weight while keeping the original image library intact.

The server listens on this computer only by default. To make a public deployment, host it behind HTTPS, set a private network binding and use a protected server account. Do not expose the first-time admin setup page to the public internet before creating the admin account.
