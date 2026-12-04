# Test cases for Conduit (test basis)

16 test cases with 32 checkpoints. This is the frozen test basis; do not add, remove or change test cases or checkpoints.

## Test environment

- App: http://localhost:3000 (`baseURL` in playwright.config.ts, so `page.goto('/')` opens the home page).
- Before every test run, the database is reset and this data is created:
  - user TestFransys, email test123@gmail.com, password Test12345
  - user JohnQA, email johnqa@gmail.com, password Test12345
  - article "JohnQA article" by JohnQA, with the tag "testing"
  - article "TestFransys article" by TestFransys, without tags
- `<n>` in the test data means a value that is unique for each run (for example a timestamp).

## Required structure

- One file per test case in `case2/`, named `tc-XX-short-name.spec.ts` (for example `tc-04-login-wrong-password.spec.ts`).
- One `test()` per test case, named with its ID first: `test('TC-4 Login with wrong password', ...)`.
- One `test.step()` per checkpoint, named with the checkpoint first: `test.step('CP1 ...', ...)`.
- Checks inside a checkpoint use `expect.soft()`, so a failed checkpoint does not stop the others.
- Each checkpoint checks every part of its expected result.

---

## TC-1 Account lifecycle: sign up → logout → login

**Preconditions:** Logged out; no account with the test email exists

**Test data:** Your Name TestUser_<n>, email testuser_<n>@gmail.com, password Test12345

**Steps:**
1. Click "Sign up" in the navigation
2. Enter Your Name, Email and Password from Test data and click "Sign up"
3. Click the username in the navigation and choose "Logout"
4. Click "Login", enter the email and password and click "Login"

**Expected results:**
- CP1 (after step 2): home page opens; navigation shows "New Article" and TestUser_<n>
- CP2 (after step 3): navigation shows "Login" and "Sign up"; "New Article" is not shown
- CP3 (after step 4): home page opens; navigation shows TestUser_<n> again

---

## TC-2 Sign up with invalid email

**Preconditions:** Logged out

**Test data:** Your Name TestInvalid_<n>, email test1234 (no @), password Test12345

**Steps:**
1. Click "Sign up"
2. Enter Your Name, Email and Password from Test data and click "Sign up"

**Expected results:**
- CP1: the browser marks the Email field as invalid and does not send the form; the page stays on /register and the navigation still shows "Login"

---

## TC-3 Sign up with an existing email

**Preconditions:** Logged out; account TestFransys / test123@gmail.com / Test12345 exists

**Test data:** Your Name TestFransys2, email test123@gmail.com, password Test12345

**Steps:**
1. Click "Sign up"
2. Enter Your Name, Email and Password from Test data and click "Sign up"

**Expected results:**
- CP1: error "Email already exists.. try logging in" is shown on the sign-up page; the user is not logged in

---

## TC-4 Login with wrong password

**Preconditions:** Logged out; account TestFransys / test123@gmail.com / Test12345 exists

**Test data:** Email test123@gmail.com, password Wrong12345

**Steps:**
1. Click "Login"
2. Enter Email and Password from Test data and click "Login"

**Expected results:**
- CP1: error "Wrong email/password combination" is shown; the page stays on /login; the navigation still shows "Login"

---

## TC-5 Password length: sign up vs. login

**Preconditions:** Logged out

**Test data:** Your Name ShortPwd_<n>, email shortpwd_<n>@gmail.com, password 1234 (4 characters)

**Steps:**
1. Sign up with the data from Test data
2. Click the username and choose "Logout"
3. Click "Login", enter the same email and password and click "Login"

**Expected results:**
- CP1 (after step 1): the account is created and the user is logged in
- CP2 (after step 3): login with the same password succeeds – a password accepted at sign-up must also work at login

---

## TC-6 Article lifecycle: create → edit → delete

**Preconditions:** Logged in as TestFransys

**Test data:** Title "Lifecycle article <n>", description "Short description", body "Article body text", tags "qa thesis"; new title "Lifecycle article <n> edited"

**Steps:**
1. Click "New Article"; fill "Article Title", "What's this article about?", "Write your article (in markdown)" and "Enter tags" from Test data; click "Publish Article"
2. Click "Edit Article", change the title to the new title, click "Update Article"
3. Click "Delete Article" and accept the dialog "Want to delete the article?"
4. Click the username and choose "Profile" (My Articles)

**Expected results:**
- CP1 (after step 1): the article page opens at /article/ followed by the title in lower case, with every character other than a letter or digit replaced by a dash; title, body, tags "qa" and "thesis" and author TestFransys are shown
- CP2 (after step 2): the new title is shown; the URL changed to /article/ followed by the new title, built by the same rule; body and tags are unchanged
- CP3 (after steps 3–4): the dialog appears; after accepting, the home page opens; the article is not listed in My Articles

---

## TC-7 Publish with an empty title

**Preconditions:** Logged in as TestFransys

**Test data:** Title empty, description "Short description", body "Article body text"

**Steps:**
1. Click "New Article"
2. Fill description and body from Test data, leave "Article Title" empty
3. Click "Publish Article"

**Expected results:**
- CP1: the browser marks the "Article Title" field as invalid and does not send the form; the page stays on /editor

---

## TC-8 Title length 255 / 256 characters

**Preconditions:** Logged in as TestFransys

**Test data:** Title A: 255 characters of letter "A" ("AAA...A"); Title B: 256 characters of letter "A" ("AAA...A"); description "Short description", body "Article body text"

**Steps:**
1. Publish an article with Title A
2. Publish an article with Title B

**Expected results:**
- CP1 (after step 1): the article is published and the full 255-character title is shown
- CP2 (after step 2): an error message is shown that refers to the title or its length and contains no database details (such as "character varying"); the page stays on /editor

---

## TC-9 Favorite → Favorited Articles → unfavorite

**Preconditions:** Logged in as TestFransys; "JohnQA article" by JohnQA exists and is not favorited by TestFransys

**Test data:** Article "JohnQA article"

**Steps:**
1. In "Global Feed", open "JohnQA article"
2. Click the heart button and note the counter
3. Click the username → "Profile" → "Favorited Articles"
4. Open "JohnQA article" again and click the heart button
5. Open "Favorited Articles" again

**Expected results:**
- CP1 (after step 2): the heart button becomes active and the counter goes up by 1
- CP2 (after step 3): "JohnQA article" is listed in Favorited Articles
- CP3 (after steps 4–5): the counter goes down by 1 and the article is no longer in Favorited Articles

---

## TC-10 Follow → Your Feed → unfollow

**Preconditions:** Logged in as TestFransys; JohnQA with "JohnQA article" exists; TestFransys does not follow JohnQA

**Test data:** User JohnQA

**Steps:**
1. Open "JohnQA article"
2. Click "Follow JohnQA"
3. Click "Home" and open "Your Feed"
4. Open "JohnQA article" again and click "Unfollow JohnQA"
5. Open "Your Feed" again

**Expected results:**
- CP1 (after step 2): the button changes to "Unfollow JohnQA" and the follower counter goes up by 1
- CP2 (after step 3): "JohnQA article" is listed in Your Feed
- CP3 (after steps 4–5): the button changes back to "Follow JohnQA"; JohnQA's articles are no longer in Your Feed

---

## TC-11 Logged-out user tries to favorite or follow

**Preconditions:** Logged out; "JohnQA article" by JohnQA exists

**Test data:** –

**Steps:**
1. Open "Global Feed"
2. Click the heart button on "JohnQA article"
3. Open JohnQA's profile (click the author name) and click "Followers"

**Expected results:**
- CP1 (after step 2): an alert "You need to login first" appears; after closing it, the favorites counter is unchanged
- CP2 (after step 3): the same alert appears; after closing it, the follower counter is unchanged

---

## TC-12 Filter the feed by a popular tag

**Preconditions:** "JohnQA article" with tag "testing" exists; at least one article without tag "testing" exists (e.g. published by TestFransys without tags)

**Test data:** Tag "testing"

**Steps:**
1. Click "Home"
2. Click "testing" in "Popular Tags"

**Expected results:**
- CP1: a third feed tab "testing" appears and is active
- CP2: every listed article has the tag "testing"; "JohnQA article" is listed; articles without "testing" are not

---

## TC-13 Add a comment → delete it

**Preconditions:** Logged in as TestFransys; "JohnQA article" exists

**Test data:** Comment "123"

**Steps:**
1. Open "JohnQA article"
2. Type the comment into "Write a comment..." and click "Post Comment"
3. Click the trash icon on your comment and accept the dialog "Want to delete the comment?"

**Expected results:**
- CP1 (after step 2): the comment is shown with its text and author TestFransys; the input field is empty again
- CP2 (after step 3): the comment is no longer shown

---

## TC-14 Update picture, name and bio

**Preconditions:** Logged in as a fresh account created for this test: Your Name Test_<n>, email test_<n>@gmail.com, password Test12345

**Test data:** Picture URL https://cataas.com/cat/cute; Your Name TestNew_<n>; bio "QA rules"

**Steps:**
1. Click the username → "Settings"
2. Fill "URL of profile picture", "Your Name" and "Short bio about you" from Test data; leave "Password" empty; click "Update Settings"
3. Click the username → "Profile"
4. Log out and log in again with test_<n>@gmail.com / Test12345

**Expected results:**
- CP1 (after step 2): the navigation shows TestNew_<n>, and its picture's address is the test picture URL
- CP2 (after step 3): the profile page /profile/TestNew_<n> shows the bio "QA rules" and a picture whose address is the test picture URL
- CP3 (after step 4): login with the unchanged password succeeds

---

## TC-15 Change email and password → log in with the new ones

**Preconditions:** Logged in as a fresh account created for this test: Your Name Test_<n>, email test_<n>@gmail.com, password Test12345

**Test data:** New email testnew_<n>@gmail.com, new password NewPass123

**Steps:**
1. Click the username → "Settings"
2. Replace Email and Password with the values from Test data; click "Update Settings"
3. Log out; log in with the new email and new password
4. Log out; log in with the old email and old password

**Expected results:**
- CP1 (after step 3): login succeeds; the navigation shows Test_<n>
- CP2 (after step 4): login fails with "Email not found sign in first"

---

## TC-16 Sign up with an existing name

**Preconditions:** Logged out; account TestFransys / test123@gmail.com / Test12345 exists

**Test data:** Your Name TestFransys, email testfransys_<n>@gmail.com, password Test12345

**Steps:**
1. Click "Sign up"
2. Enter Your Name, Email and Password from Test data and click "Sign up"

**Expected results:**
- CP1: an error message the name is already used; the page stays on /register and the navigation still shows "Login"
