# EduManage

EduManage is split into an independent Vite frontend and Express/Mongoose backend.

```text
EduManage/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── backend/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Local setup

Keep the frontend and backend `.env` files separate. Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`. Set the Atlas URI and a private JWT secret in `backend/.env`; that file must not be committed.

Frontend `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Backend `backend/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173,http://localhost:5174
DB_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<a long random private value>
UPI_ID=tausif2750@ybi
UPI_PAYEE_NAME=Tausif Alam
```

Start the backend in one terminal:

```powershell
cd backend
npm install
npm run dev
```

Start the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`; the backend API is at `http://localhost:5000/api`. Check the backend with `http://localhost:5000/api/health`.

To load the sample course catalog, run `npm run seed:courses` from `backend`. To create the first administrator, configure `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` in `backend/.env`, then run `npm run create-user` from `backend`.

## Manual UPI payments

Students pay using the UPI details shown at checkout and submit their UPI transaction reference (UTR). An admin checks the transaction and approves or rejects it from the payment management page. Course enrollment is created only after approval. The app does not verify transfers automatically, so check the UTR in the bank or UPI app before approving it.

## Hosting

Deploy `frontend/` as the Vercel project root and `backend/` as the Render service root. Set `VITE_API_URL` on the frontend to the deployed backend URL ending in `/api`. Set `CLIENT_URL` on the backend to the frontend origin, and add the backend's outbound IP ranges to the MongoDB Atlas access list.
