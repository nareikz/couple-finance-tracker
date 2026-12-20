# Our expenses

A shared expense tracker for a couple. Log daily spending, split bills 50/50 or assign them to one person, see a monthly pie chart by category, compare each person's share, and settle up.

It's a static web page (GitHub Pages) with a free Firebase database. Both of you sign in with Google, and the database only accepts your two accounts.

## One-time setup (about 10 minutes)

### 1. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Create a project**. Any name works, for example `couple-finance-tracker`. You can turn Google Analytics off.
2. In the left menu, open **Build › Authentication**, click **Get started**, choose **Google** as a sign-in provider, turn it on, pick your support email and click **Save**.
3. Open **Build › Firestore Database**, click **Create database**, pick a location near you (for example `asia-east2` Hong Kong), and start in **production mode**.
4. In Firestore, open the **Rules** tab. Paste the contents of [`firestore.rules`](firestore.rules), replace the two example emails with both of your Google emails, and click **Publish**.

### 2. Connect the app to Firebase
1. In Firebase, click the gear icon › **Project settings**. Under **Your apps**, click the **Web** icon (`</>`), give it a nickname and click **Register app**. You don't need Firebase Hosting.
2. Copy the values from the `firebaseConfig` it shows into [`config.js`](config.js) in this repo. On GitHub, open the file, click the pencil icon, paste, and commit.

### 3. Publish with GitHub Pages
1. GitHub Pages is free for **public** repositories. In this repo, go to **Settings › General › Danger Zone › Change visibility** and make it public. The code holds no secrets: the Firebase values are meant to be public, and your data is protected by the rules from step 1.
2. Go to **Settings › Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and click **Save**. After a minute your app is at `https://<your-username>.github.io/<repo-name>/`.
3. Back in Firebase, open **Authentication › Settings › Authorized domains**, click **Add domain**, and add `<your-username>.github.io`.

### 4. Use it
Open the link on both phones, sign in with Google, and add the page to your home screen (Share › Add to Home Screen on iPhone, or the menu › Add to home screen on Android).

## Files
- `index.html` is the app.
- `firebase.js` handles Google sign-in and the database.
- `config.js` holds your Firebase project settings.
- `firestore.rules` holds the database rules you paste into Firebase.

The free Firebase plan (Spark) includes a daily allowance of reads and writes far beyond what two people use.

## Install it on your phone
- **iPhone (Safari):** open the link, tap **Share**, then **Add to Home Screen**.
- **Android (Chrome):** open the link, tap the **⋮** menu, then **Install app** (or **Add to home screen**).

It then opens full screen from its own heart icon, with a bottom tab bar, and the app itself loads even without signal.
