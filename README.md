# DITA website

The public site of the Daystar Information Technology Association, https://dita.co.ke

- `src/`: the site (React, Vite, Tailwind)
- `backend/`: the election server at https://elections-api.dita.co.ke (Express, Postgres)

## Where the content comes from

| On the site | Edited in |
| --- | --- |
| Events, dates, "Photos and slides" links | DITA server admin, Events |
| Leadership page | DITA server admin, Leaders |
| Phone, office, constitution and past projects links | DITA server admin, Website settings |
| Member and event counts | Counted live by the DITA server |
| Contact messages, event sign-ups | Saved in the DITA server admin |
| Candidates | `/elections/admin` on the site, with the admin key |
| Election name, opening and closing times | `backend/.env` |

Anything without real data is left out of the page.

## Commands

    npm install
    npm run dev
    npm run lint
    npm run build     # writes dist/

To use local servers, set `VITE_SITE_API_URL` (DITA server, ending in `/api`) and `VITE_API_URL` (election server, ending in `/api`).

## Election server

    cd backend
    cp .env.example .env      # then fill it in
    ./setup_vps.sh            # or: docker-compose up -d --build
    npm test                  # needs no database

The host's web server must send unknown addresses to `index.html`, so links such as `/events` open directly.
