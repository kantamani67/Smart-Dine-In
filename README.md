# Smart Dine-In

Browse Hyderabad restaurants by dish, cuisine or neighbourhood, save favourites and open a menu. The customer app includes a cart and simulated checkout. It does not submit a paid order or reserve a table.

## Restaurant discovery

The redesigned homepage loads the restaurant directory once per production page load. The previous page fetched it separately for search, chains and listings. The new layout combines these into a single searchable grid.

- Search for a name, area or cuisine. For example, “south indian” matches “south-indian”.
- Combine a cuisine with Saved to narrow the list. Hearts are stored in the current browser and shared across accounts using that browser profile.
- Select All to clear every filter. If the directory fails to load, use Try again.
- Choose a dish to open the existing dish results page.

## Run locally

Use Node.js 22 and npm. Run each service in its own terminal from the repository root.

### API

Create `Backend_Nodejs_Suby/.env` with `MONGO_URI` and `JWT_SECRET`. Use your own MongoDB connection and a private random secret. Keep this file out of Git.

```sh
cd Backend_Nodejs_Suby
npm install
npm start
```

### Customer website

Set `VITE_API_URL=http://localhost:4000` in `Smart_DineIn_React/.env.local` to use the local API. Without this setting, the client uses the existing hosted API. Restart Vite after changing it.

```sh
cd Smart_DineIn_React
npm install
npm run dev
```

The directory needs vendors with associated restaurants. A fresh database will show an empty list.

### Vendor dashboard

```sh
cd React_Suby_Backend_Dashboard
npm install
npm run dev
```

Check the dashboard’s API address before adding restaurant data. The customer app’s environment setting applies only to that app.

## Check the customer app

```sh
cd Smart_DineIn_React
node --test src/suby/discovery.test.js
npm run build
npm run preview
```

In the preview, open the Network panel and filter for `all-vendors`. Refresh the homepage and check for one request. Typing, filtering and saving should cause no further directory requests.

## Credits

Original academic project by [Pardhiv Chebrolu](https://github.com/Pardhiv-Chebrolu). This [adaptation](https://github.com/kantamani67/Smart-Dine-In) is maintained by [kantamani67](https://github.com/kantamani67). The homepage redesign, shared restaurant loading, favourites and discovery tests are additions in this version.
