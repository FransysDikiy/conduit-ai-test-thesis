# Conduit Test Plan

## Application Overview

Conduit is a blogging app (hash routes under http://localhost:3000/#/) with sign up, login, logout, global and personal feeds, popular tags, pagination (3 articles per page), article create/edit/delete, comments, favorites, follows, profiles and account settings. This plan is based only on behaviour seen in the running app.

**Starting state for every test.** Each test starts from a fresh database created by the seed test `case2/seed.spec.ts` (Playwright project `case2`), logged out, on `/`. Tests are independent and can run in any order. Because they share one database and several of them change it, reset it before each test and do not run them in parallel against the same server.

**Seeded data.**
- User `TestFransys` (test123@gmail.com / Test12345) owns "TestFransys article" (description "Article without tags", no tags).
- User `JohnQA` (johnqa@gmail.com / Test12345) owns "JohnQA article" (description "Article by JohnQA", body "Article body text", tag `testing`).
- There are no comments, favorites or follows.

**Pass / fail.** A test passes only if every expected result holds. It fails on any missing or different result.

**Known defects seen during exploration.** Tests marked `[KNOWN DEFECT]` describe the correct behaviour, so they are expected to fail on the current build. Each of these has an "Observed" note. The correct behaviour for them is a tester's judgement, because no requirements document was used.

**Automation notes.**
- "Delete Article", comment delete and logged-out favorite/follow open native browser dialogs.
- The comment delete button is an icon with no accessible name.
- The article page shows its action buttons twice (above and below the body).
- The user menu in the navigation bar opens by clicking the username.

## Test Scenarios

### 1. 1. Authentication

**Seed:** `case2/seed.spec.ts`

#### 1.1. 1.1 Sign up with new details logs the user in

**File:** `case2/auth/sign-up.spec.ts`

**Steps:**
  1. Click 'Sign up' in the navigation bar
    - expect: URL is #/register with heading 'Sign up'
    - expect: Fields 'Your Name', 'Email', 'Password', a 'Sign up' button and a 'Sign in to your account' link are shown
  2. Enter name 'NewUser', email 'newuser@example.com', password 'NewUser12345' and click 'Sign up'
    - expect: URL is #/
    - expect: Navigation shows 'New Article' and 'NewUser'; 'Login' and 'Sign up' are gone
    - expect: 'Your Feed' and 'Global Feed' tabs are shown
    - expect: Your Feed shows 'Articles not available.'

#### 1.2. 1.2 Sign up requires all fields and a valid email format

**File:** `case2/auth/sign-up-validation.spec.ts`

**Steps:**
  1. On #/register click 'Sign up' with all fields empty
    - expect: URL stays #/register
    - expect: The browser's required-field validation blocks submission
  2. Fill name and password, enter 'not-an-email' as email and click 'Sign up'
    - expect: The browser's email-format validation blocks submission
    - expect: The user is not logged in

#### 1.3. 1.3 Sign up with an already registered email is rejected

**File:** `case2/auth/sign-up-duplicate-email.spec.ts`

**Steps:**
  1. On #/register enter name 'Someone', email 'test123@gmail.com', password 'Test12345' and click 'Sign up'
    - expect: Message 'Email already exists.. try logging in' is shown
    - expect: URL stays #/register and the user stays logged out

#### 1.4. 1.4 [KNOWN DEFECT] Sign up with an already taken username is rejected

**File:** `case2/auth/sign-up-duplicate-username.spec.ts`

**Steps:**
  1. On #/register enter name 'JohnQA', email 'another_john@example.com', password 'Test12345' and click 'Sign up'
    - expect: An error says the username is taken
    - expect: URL stays #/register and no account is created
    - expect: Observed: the second 'JohnQA' account is created and logged in. Its Profile shows the original JohnQA's article and 'Edit Profile Settings', and that article shows 'Edit Article' and 'Delete Article'. Submitting an edit is refused with 'You are not the author of this article' (HTTP 403)

#### 1.5. 1.5 Log in, keep the session after reload, and log out

**File:** `case2/auth/login-logout.spec.ts`

**Steps:**
  1. Click 'Login', enter test123@gmail.com / Test12345 and click 'Login'
    - expect: URL is #/
    - expect: Navigation shows 'New Article' and 'TestFransys'
  2. Reload the page
    - expect: TestFransys is still logged in
  3. Click 'TestFransys' in the navigation bar
    - expect: Menu shows 'Profile', 'Settings' and 'Logout'
  4. Click 'Logout'
    - expect: Navigation shows 'Home', 'Login' and 'Sign up'
    - expect: Only the 'Global Feed' tab is shown
  5. Reload the page
    - expect: The user is still logged out

#### 1.6. 1.6 Log in with wrong credentials shows an error

**File:** `case2/auth/login-errors.spec.ts`

**Steps:**
  1. On #/login enter test123@gmail.com / wrongpass and click 'Login'
    - expect: Message 'Wrong email/password combination' is shown
    - expect: URL stays #/login
  2. Enter nobody@example.com / Test12345 and click 'Login'
    - expect: Message 'Email not found sign in first' is shown
    - expect: URL stays #/login and the user stays logged out

#### 1.7. 1.7 Logged-out users cannot open protected pages

**File:** `case2/auth/protected-routes.spec.ts`

**Steps:**
  1. While logged out, open #/editor
    - expect: The app redirects to #/ and no editor is shown
  2. Open #/settings
    - expect: The app redirects to #/ and no settings form is shown
  3. Open #/editor/testfransys-article
    - expect: The app redirects to #/ and the article cannot be edited

### 2. 2. Feeds, tags, pagination and navigation

**Seed:** `case2/seed.spec.ts`

#### 2.1. 2.1 Logged-out home page shows the global feed

**File:** `case2/feed/global-feed.spec.ts`

**Steps:**
  1. Open /
    - expect: Banner shows 'conduit' and 'A place to share your knowledge.'
    - expect: 'Global Feed' lists 'TestFransys article' and 'JohnQA article' with author, date, description, 'Read more...' and favorite count 0
    - expect: 'JohnQA article' shows tag 'testing'
    - expect: 'Popular Tags' contains 'testing'
    - expect: Pagination shows page 1 only, with Previous and Next disabled
  2. Click the 'JohnQA article' preview
    - expect: URL is #/article/johnqa-article with the title, body 'Article body text' and tag 'testing'
  3. Click 'Home', then the author name 'TestFransys' on a preview
    - expect: URL is #/profile/TestFransys and TestFransys's article is listed

#### 2.2. 2.2 Filter articles by a popular tag

**File:** `case2/feed/tag-filter.spec.ts`

**Steps:**
  1. On the home page click 'testing' under 'Popular Tags'
    - expect: A 'testing' tab appears next to 'Global Feed'
    - expect: Only 'JohnQA article' is listed
  2. Click 'Global Feed'
    - expect: Both seeded articles are listed again

#### 2.3. 2.3 Your Feed shows only articles by followed authors

**File:** `case2/feed/your-feed.spec.ts`

**Steps:**
  1. Log in as JohnQA
    - expect: 'Your Feed' shows 'Articles not available.'
  2. Open #/profile/TestFransys, click 'Follow TestFransys', then go Home
    - expect: 'Your Feed' lists 'TestFransys article' and not 'JohnQA article'
  3. Click 'Global Feed'
    - expect: Both seeded articles are listed
  4. Open #/profile/TestFransys, click 'Unfollow TestFransys', then go Home
    - expect: 'Your Feed' shows 'Articles not available.'

#### 2.4. 2.4 Pagination splits the feed into pages of three

**File:** `case2/feed/pagination.spec.ts`

**Steps:**
  1. Log in as TestFransys and publish two articles without tags, 'Page one' then 'Page two'
    - expect: Both are published
  2. Go Home and click 'Global Feed'
    - expect: Page 1 lists exactly three articles, newest first, starting with 'Page two'
    - expect: Pagination shows pages 1 and 2
  3. Click page 2
    - expect: Only the oldest of the four articles is listed
    - expect: Page 2 is marked as the current page
  4. Click the Previous arrow, then the Next arrow (arrows were not exercised during exploration)
    - expect: Previous returns to page 1 and Next returns to page 2

#### 2.5. 2.5 [KNOWN DEFECT] Page count matches the number of articles when an article has several tags

**File:** `case2/feed/pagination-multi-tag.spec.ts`

**Steps:**
  1. Log in as TestFransys and publish 'Two tags' with tags 'alpha' and 'beta'
    - expect: The article page shows both tags
  2. Go Home and click 'Global Feed'
    - expect: All three articles are listed
    - expect: Pagination shows page 1 only
    - expect: Observed: the API reports 4 articles and a page 2 button appears
  3. If a page 2 button is shown, click it
    - expect: No empty page can be reached
    - expect: Observed: 'Articles not available.' is shown and the pagination disappears

#### 2.6. 2.6 Unknown article, profile and route show the 404 page

**File:** `case2/feed/not-found.spec.ts`

**Steps:**
  1. Open #/article/no-such-article
    - expect: URL becomes #/not-found with '404 Not Found' and 'Go to home page'
  2. Open #/profile/NoSuchUser
    - expect: URL becomes #/not-found with '404 Not Found'
  3. Open #/no-such-route, then click 'Go to home page'
    - expect: '404 Not Found' is shown first
    - expect: The link leads to the home page

### 3. 3. Articles

**Seed:** `case2/seed.spec.ts`

#### 3.1. 3.1 Publish an article with markdown and tags

**File:** `case2/articles/create.spec.ts`

**Steps:**
  1. Log in as TestFransys and click 'New Article'
    - expect: URL is #/editor with 'Article Title', 'What's this article about?', 'Write your article (in markdown)', 'Enter tags' and 'Publish Article'
  2. Enter title 'My Probe', description 'Probe description', body '## Sub heading' then a blank line then '**bold** text'; type 'alpha beta' in tags; click 'Publish Article'
    - expect: URL is #/article/my-probe
    - expect: 'Sub heading' renders as a heading and 'bold' in bold
    - expect: Tags 'alpha' and 'beta' are listed
    - expect: Author is TestFransys and 'Edit Article' and 'Delete Article' are shown
  3. Go Home and click 'Global Feed'
    - expect: 'My Probe' is listed first with its description and tags
    - expect: 'Popular Tags' includes 'alpha' and 'beta'

#### 3.2. 3.2 Repeated tags are stored once

**File:** `case2/articles/duplicate-tags.spec.ts`

**Steps:**
  1. Log in, open #/editor, fill the required fields, type 'alpha, beta alpha' in tags and publish
    - expect: The article shows exactly two tags, 'alpha' and 'beta', with no empty tag

#### 3.3. 3.3 Required fields block publishing

**File:** `case2/articles/create-validation.spec.ts`

**Steps:**
  1. Log in, open #/editor and click 'Publish Article' with all fields empty
    - expect: URL stays #/editor
    - expect: Title, description and body are required; tags are optional
  2. Fill title and description only and click 'Publish Article'
    - expect: Required-field validation on the body blocks publishing

#### 3.4. 3.4 A duplicate title is rejected and the input is kept

**File:** `case2/articles/duplicate-title.spec.ts`

**Steps:**
  1. Log in as TestFransys, open #/editor, enter title 'TestFransys article', description 'd', body 'b' and click 'Publish Article'
    - expect: Message 'Title already exists..' is shown
    - expect: URL stays #/editor
    - expect: The entered values are still in the form

#### 3.5. 3.5 Author edits title and body

**File:** `case2/articles/edit.spec.ts`

**Steps:**
  1. Log in as TestFransys, open 'TestFransys article' and click 'Edit Article'
    - expect: URL is #/editor/testfransys-article
    - expect: The form is pre-filled with the current values
  2. Change the title to 'TestFransys updated' and the body to 'Updated body', then click 'Update Article'
    - expect: URL is #/article/testfransys-updated
    - expect: The new title and body are shown
  3. Reload the page
    - expect: The changes are still shown

#### 3.6. 3.6 [KNOWN DEFECT] Editing tags saves the new tags

**File:** `case2/articles/edit-tags.spec.ts`

**Steps:**
  1. Log in as JohnQA, open 'JohnQA article' and click 'Edit Article'
    - expect: The tags field contains 'testing'
  2. Replace the tags with 'gamma', click 'Update Article' and reload
    - expect: The article shows only the tag 'gamma'
    - expect: Observed: no error is shown and the old tags remain (seen on an article tagged 'alpha', 'beta')

#### 3.7. 3.7 Author deletes an article after confirming

**File:** `case2/articles/delete.spec.ts`

**Steps:**
  1. Log in as TestFransys, open 'TestFransys article', click 'Delete Article' and dismiss the dialog (cancel was not exercised for articles)
    - expect: The dialog reads 'Want to delete the article?'
    - expect: The article is still there
  2. Click 'Delete Article' again and accept the dialog
    - expect: The app returns to #/
    - expect: 'TestFransys article' is not in the global feed
  3. Open #/article/testfransys-article
    - expect: The 404 page is shown

#### 3.8. 3.8 Non-authors cannot edit or delete an article

**File:** `case2/articles/non-author.spec.ts`

**Steps:**
  1. Log in as JohnQA and open 'TestFransys article'
    - expect: 'Follow TestFransys' and 'Favorite' are shown
    - expect: 'Edit Article' and 'Delete Article' are not shown
  2. Open #/editor/testfransys-article directly, change the body and click 'Update Article' if the form is offered (exploration checked this refusal only with a duplicate-name account)
    - expect: The article is not changed
    - expect: If the form is offered, 'You are not the author of this article' is shown

#### 3.9. 3.9 HTML in an article body does not execute script

**File:** `case2/articles/html-injection.spec.ts`

**Steps:**
  1. Log in, publish an article whose body is <img src=x onerror="window.__xss=1">
    - expect: The article is published
  2. Open the article and read window.__xss
    - expect: window.__xss is undefined
    - expect: The rendered image has no onerror attribute

### 4. 4. Comments

**Seed:** `case2/seed.spec.ts`

#### 4.1. 4.1 Post a comment

**File:** `case2/comments/post.spec.ts`

**Steps:**
  1. Log in as TestFransys and open 'JohnQA article'
    - expect: A 'Write a comment...' box and 'Post Comment' are shown
    - expect: 'There are no comments yet...' is shown
  2. Type 'First probe comment' and click 'Post Comment'
    - expect: The comment appears with author TestFransys and the date
    - expect: The comment box is cleared
    - expect: 'There are no comments yet...' is gone
  3. Reload the page
    - expect: The comment is still shown

#### 4.2. 4.2 An empty comment is not posted

**File:** `case2/comments/empty.spec.ts`

**Steps:**
  1. Log in, open 'JohnQA article' and click 'Post Comment' with the box empty
    - expect: No comment is added
    - expect: 'There are no comments yet...' stays (no error message is shown)

#### 4.3. 4.3 Comment author deletes a comment after confirming

**File:** `case2/comments/delete.spec.ts`

**Steps:**
  1. Log in as TestFransys, post a comment on 'JohnQA article', click its delete icon and dismiss the dialog
    - expect: The dialog reads 'Want to delete the comment?'
    - expect: The comment remains
  2. Click the delete icon again and accept the dialog
    - expect: The comment is removed
    - expect: 'There are no comments yet...' is shown
    - expect: The comment does not return after reload

#### 4.4. 4.4 Users cannot delete another user's comment

**File:** `case2/comments/non-author.spec.ts`

**Steps:**
  1. Log in as TestFransys, post a comment on 'TestFransys article', then log out and log in as JohnQA
    - expect: JohnQA is logged in
  2. Open 'TestFransys article'
    - expect: The comment is visible with no delete icon

#### 4.5. 4.5 Logged-out users can read but not write comments

**File:** `case2/comments/logged-out.spec.ts`

**Steps:**
  1. Log in as TestFransys, post a comment on 'JohnQA article', log out and open that article
    - expect: The comment is visible with no delete icon
    - expect: There is no comment box
    - expect: 'Sign in or Sign up to add comments on this article.' is shown with both links

### 5. 5. Favorites, follows and profiles

**Seed:** `case2/seed.spec.ts`

#### 5.1. 5.1 Favorite an article and see it on the Favorited Articles tab

**File:** `case2/social/favorite.spec.ts`

**Steps:**
  1. Log in as JohnQA, open 'TestFransys article' and click 'Favorite ( 0 )'
    - expect: Both Favorite buttons show a count of 1
    - expect: The count is still 1 after reload
  2. Open #/profile/JohnQA and click 'Favorited Articles'
    - expect: URL is #/profile/JohnQA/favorites
    - expect: 'TestFransys article' is listed with count 1
  3. Click the heart button on that preview
    - expect: The count changes to 0
  4. Reload the page
    - expect: 'JohnQA doesn't have favorites.' is shown

#### 5.2. 5.2 Follow and unfollow an author

**File:** `case2/social/follow.spec.ts`

**Steps:**
  1. Log in as JohnQA, open #/profile/TestFransys and click 'Follow TestFransys ( 0 )'
    - expect: The button reads 'Unfollow TestFransys ( 1 )'
    - expect: It still does after reload
  2. Click 'Unfollow TestFransys ( 1 )'
    - expect: The button reads 'Follow TestFransys ( 0 )'

#### 5.3. 5.3 Logged-out favorite and follow ask the user to log in

**File:** `case2/social/logged-out.spec.ts`

**Steps:**
  1. While logged out, click the heart button on a home page preview
    - expect: An alert reads 'You need to login first'
    - expect: After closing it the count is still 0
  2. Open 'TestFransys article' and click 'Favorite ( 0 )'
    - expect: The same alert appears and the count does not change
  3. Click 'Followers ( 0 )'
    - expect: The same alert appears and the count does not change

#### 5.4. 5.4 Own and other users' profiles show the right content

**File:** `case2/social/profile.spec.ts`

**Steps:**
  1. Log in as JohnQA and choose 'Profile' from the user menu
    - expect: URL is #/profile/JohnQA
    - expect: 'Edit Profile Settings', 'My Articles' and 'Favorited Articles' are shown
    - expect: Only 'JohnQA article' is listed
  2. Click 'Edit Profile Settings'
    - expect: URL is #/settings
  3. Open #/profile/TestFransys
    - expect: A follow button is shown instead of 'Edit Profile Settings'
    - expect: Only 'TestFransys article' is listed

### 6. 6. Settings

**Seed:** `case2/seed.spec.ts`

#### 6.1. 6.1 Settings form is pre-filled and a bio change persists

**File:** `case2/settings/update-bio.spec.ts`

**Steps:**
  1. Log in as JohnQA and choose 'Settings' from the user menu
    - expect: Heading 'Your Settings'
    - expect: Name is 'JohnQA', email is 'johnqa@gmail.com'; picture URL, bio and password are empty
  2. Enter bio 'Probe bio', click 'Update Settings', reload and reopen #/settings
    - expect: The bio field contains 'Probe bio'
    - expect: Name and email are unchanged

#### 6.2. 6.2 [KNOWN DEFECT] The saved bio is shown on the profile

**File:** `case2/settings/bio-on-profile.spec.ts`

**Steps:**
  1. Log in as JohnQA, save bio 'Probe bio' in settings and open #/profile/JohnQA
    - expect: 'Probe bio' is shown on the profile
    - expect: Observed: the profile shows only the picture, name and article tabs

#### 6.3. 6.3 Change password

**File:** `case2/settings/change-password.spec.ts`

**Steps:**
  1. Log in as TestFransys, open #/settings, enter password 'Changed12345', click 'Update Settings' and log out
    - expect: The user is logged out
  2. Log in with the old password 'Test12345'
    - expect: 'Wrong email/password combination' is shown
  3. Log in with 'Changed12345'
    - expect: Login succeeds

#### 6.4. 6.4 [KNOWN DEFECT] Renaming to an existing username is rejected

**File:** `case2/settings/duplicate-username.spec.ts`

**Steps:**
  1. Log in as JohnQA, open #/settings, change the name to 'TestFransys' and click 'Update Settings'
    - expect: An error says the username is taken and the name stays 'JohnQA'
    - expect: Observed: the update succeeds (HTTP 200) and the navigation bar shows 'TestFransys' (seen with a newly registered user)
