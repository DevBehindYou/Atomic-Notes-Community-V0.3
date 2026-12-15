# IN DEVELOPMENT

## Run the Community website locally

Use Node.js 22 and npm from this folder. The checked-in npm lockfile is also used by CI.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The /app compatibility route redirects to the dedicated Flutter Web staging site. Community does not store notes. Public pages can run without production credentials. Live updates require a configured public Atomic Notes Server.

For verification, run `npm run test:models`, then `npm run build` and `npm run test:smoke`. The smoke suite starts a local production server with synthetic inputs.


**Not ready for use. Please do not download, install, deploy, or use this app or source code yet.**
